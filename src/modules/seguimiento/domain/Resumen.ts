import { Fecha } from "@/shared/domain/Fecha";

/**
 * Resumen del contrato v1. Es la única pieza que arma la respuesta: las pantallas no la tocan.
 * Dentro de v1 solo se agregan campos; quitar, renombrar o cambiar el significado de uno exige v2.
 * Todo se calcula al cierre del día pedido, en la zona del gimnasio. Sin nombres de clientes ni dinero.
 */

export const PILARES = ["fuerza", "velocidad", "resistencia", "estrategia"] as const;
type Pilar = (typeof PILARES)[number];
type PorPilar = Record<Pilar, number | null>;

/** Con menos personas, «el promedio del grupo» sería el resultado de alguien. */
export const MINIMO_DE_CLIENTES = 5;
const DIAS_PARA_RENOVAR = 7;
const DIAS_VENCIDO = 3;

/** Todas las fechas son días AAAA-MM-DD en la zona del gimnasio. Pagos y evaluaciones llegan ya cortados al día pedido. */
export interface DatosDelResumen {
  coaches: { id: string; apodo: string | null }[];
  clientes: { id: string; coachId: string; activo: boolean; creado: string }[];
  /** Entradas y salidas de cada cliente, en orden; también las posteriores al día pedido. */
  movimientos: { clienteId: string; tipo: "alta" | "baja" | "regreso"; dia: string }[];
  asignaciones: { clienteId: string; coachId: string; desde: string; hasta: string | null }[];
  /** Pagos confirmados. */
  pagos: { clienteId: string; coachId: string; centavos: number; cargaInicial: boolean; pagado: string; confirmado: string; cubreHasta: string }[];
  /** Evaluaciones cerradas, de la más antigua a la más reciente. */
  evaluaciones: { clienteId: string; coachId: string; periodo: string; calificaciones: PorPilar }[];
}

export interface Retencion {
  vencieron: number;
  renovaron: number;
  enPlazo: number;
}

const unDecimal = (n: number) => Math.round(n * 10) / 10 + 0;
const sumar = (dia: string, dias: number) => Fecha.de(dia).sumarDias(dias).valor;

function agrupar<T extends { clienteId: string }>(filas: readonly T[]): Map<string, T[]> {
  const m = new Map<string, T[]>();
  for (const f of filas) m.set(f.clienteId, [...(m.get(f.clienteId) ?? []), f]);
  return m;
}

/** Promedio por pilar; null en cada pilar que no junte el mínimo de clientes. */
function promediar(filas: readonly PorPilar[]): PorPilar {
  return Object.fromEntries(
    PILARES.map((p) => {
      const valores = filas.map((f) => f[p]).filter((v): v is number => v !== null);
      return [p, valores.length < MINIMO_DE_CLIENTES ? null : unDecimal(valores.reduce((a, b) => a + b, 0) / valores.length)];
    }),
  ) as PorPilar;
}

export function armarResumen(d: DatosDelResumen, fecha: string, zonaHoraria: string, generadoEn: Date) {
  const mes = fecha.slice(0, 7);
  const movimientos = agrupar(d.movimientos);
  const asignaciones = agrupar(d.asignaciones);
  const pagos = agrupar(d.pagos);
  const evaluaciones = agrupar(d.evaluaciones);
  const sinDato: { campo: string; motivo: string }[] = [];

  const clientes = d.clientes.map((c) => {
    const todos = movimientos.get(c.id) ?? [];
    // Los primeros clientes son anteriores a la bitácora: su alta es el día en que se registraron.
    const alta = todos.find((m) => m.tipo === "alta")?.dia ?? (c.activo || todos.length > 0 ? c.creado : null);
    const suyos = todos.filter((m) => m.dia <= fecha);
    return {
      ...c,
      altaEnElMes: alta !== null && alta <= fecha && alta.startsWith(mes),
      activoEseDia: alta !== null && alta <= fecha && suyos.at(-1)?.tipo !== "baja",
      bajaEnElMes: suyos.some((m) => m.tipo === "baja" && m.dia.startsWith(mes)),
    };
  });
  const activos = clientes.filter((c) => c.activoEseDia);
  const coachActual = new Map(d.clientes.map((c) => [c.id, c.coachId]));
  /** Quién era su coach al terminar ese día. */
  const coachEl = (clienteId: string, dia: string) =>
    (asignaciones.get(clienteId) ?? []).find((a) => a.desde <= dia && (a.hasta === null || a.hasta > dia))?.coachId ?? coachActual.get(clienteId);

  // Lo que se le venció a cada cliente en el mes, si renovó a tiempo y a qué coach le cuenta.
  const vencimientos = [...pagos].flatMap(([clienteId, suyos]) => {
    const vencio = suyos.map((p) => p.cubreHasta).filter((h) => h.startsWith(mes) && h <= fecha).sort().at(-1);
    if (!vencio) return [];
    const limite = sumar(vencio, DIAS_PARA_RENOVAR);
    const renovo = suyos.some((p) => p.cubreHasta > vencio && p.pagado <= limite);
    return [{ coachId: coachEl(clienteId, vencio), renovo, enPlazo: !renovo && fecha < limite }];
  });
  const retencion = (v: typeof vencimientos): Retencion => ({
    vencieron: v.length,
    renovaron: v.filter((x) => x.renovo).length,
    enPlazo: v.filter((x) => x.enPlazo).length,
  });

  const pagadoHasta = (clienteId: string) => (pagos.get(clienteId) ?? []).map((p) => p.cubreHasta).sort().at(-1) ?? null;
  const vigencias = activos.map((c) => pagadoHasta(c.id)).filter((v): v is string => v !== null);
  // La carga inicial es dinero de antes de usar la app: no cuenta como ingreso.
  const ingresos = d.pagos.filter((p) => !p.cargaInicial && p.confirmado.startsWith(mes));
  const suma = (lista: typeof ingresos) => lista.reduce((t, p) => t + p.centavos, 0);
  const total = suma(ingresos);
  const delMes = d.evaluaciones.filter((e) => e.periodo === mes);
  const evaluados = (lista: typeof delMes) => new Set(lista.map((e) => e.clienteId)).size;

  sinDato.push({ campo: "gimnasio.ingresoMesPorcentajeDelObjetivo", motivo: "sin_objetivo_fijado" });

  const pilares = (campo: string, filas: readonly PorPilar[], motivo: string): PorPilar | null => {
    const promedio = promediar(filas);
    const faltan = PILARES.filter((p) => promedio[p] === null);
    if (faltan.length === PILARES.length) {
      sinDato.push({ campo, motivo });
      return null;
    }
    for (const p of faltan) sinDato.push({ campo: `${campo}.${p}`, motivo });
    return promedio;
  };

  const coaches = d.coaches.map((c, i) => {
    const suyos = activos.filter((x) => coachEl(x.id, fecha) === c.id);
    const evaluacionesDelMes = delMes.filter((e) => e.coachId === c.id);
    // Avance: la primera evaluación contra la última, de los mismos clientes.
    const avances = suyos.flatMap((x) => {
      const suyas = evaluaciones.get(x.id) ?? [];
      if (suyas.length < 2) return [];
      const [antes, ahora] = [suyas[0].calificaciones, suyas[suyas.length - 1].calificaciones];
      return [Object.fromEntries(PILARES.map((p) => [p, antes[p] === null || ahora[p] === null ? null : ahora[p] - antes[p]])) as PorPilar];
    });
    if (total === 0) sinDato.push({ campo: `coaches[${i}].porcentajeDelIngresoMes`, motivo: "sin_pagos_en_el_mes" });
    return {
      coach: c.apodo ?? "Sin apodo",
      clientesActivos: suyos.length,
      retencionMes: retencion(vencimientos.filter((v) => v.coachId === c.id)),
      evaluacionesMes: evaluados(evaluacionesDelMes),
      porcentajeDelIngresoMes: total === 0 ? null : unDecimal((suma(ingresos.filter((p) => p.coachId === c.id)) / total) * 100),
      promedioPilares: pilares(`coaches[${i}].promedioPilares`, evaluacionesDelMes.map((e) => e.calificaciones), "menos_de_5_clientes_evaluados"),
      avancePilares: pilares(`coaches[${i}].avancePilares`, avances, "menos_de_5_clientes_con_dos_evaluaciones"),
    };
  });

  return {
    contrato: "v1" as const,
    fecha,
    generadoEn: generadoEn.toISOString().replace(/\.\d{3}Z$/, "Z"),
    zonaHoraria,
    gimnasio: {
      clientesActivos: activos.length,
      altasMes: clientes.filter((c) => c.altaEnElMes).length,
      bajasMes: clientes.filter((c) => c.bajaEnElMes).length,
      pagosConfirmadosDia: d.pagos.filter((p) => !p.cargaInicial && p.confirmado === fecha).length,
      // Se llenará cuando la app tenga un objetivo de ingreso; hoy el gimnasio no ha fijado ninguno.
      ingresoMesPorcentajeDelObjetivo: null as number | null,
      vencenEn7Dias: vigencias.filter((v) => v > fecha && v <= sumar(fecha, 7)).length,
      vencidosSinRenovar3Dias: vigencias.filter((v) => v <= sumar(fecha, -DIAS_VENCIDO)).length,
      retencionMes: retencion(vencimientos),
      evaluacionesMes: evaluados(delMes),
    },
    coaches,
    sinDato,
  };
}

export type Resumen = ReturnType<typeof armarResumen>;
