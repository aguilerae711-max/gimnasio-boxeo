import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { armarResumen, type DatosDelResumen } from "./Resumen";

const A = "coach-a";
const B = "coach-b";
const ZONA = "America/Ciudad_Juarez";
const pago = (clienteId: string, pagado: string, cubreHasta: string, extra: Partial<DatosDelResumen["pagos"][number]> = {}) => ({
  clienteId, coachId: A, centavos: 60_000, cargaInicial: false, pagado, confirmado: pagado, cubreHasta, ...extra,
});
const deA = ["c1", "c2", "c3", "c4", "c5"];

const datos = (): DatosDelResumen => ({
  coaches: [{ id: A, apodo: "Coach A" }, { id: B, apodo: "Coach B" }],
  clientes: [
    ...[...deA, "c7"].map((id) => ({ id, coachId: A, activo: id !== "c7", creado: "2027-01-10" })),
    { id: "c6", coachId: B, activo: true, creado: "2027-03-04" },
  ],
  movimientos: [
    ...[...deA, "c7"].map((clienteId) => ({ clienteId, tipo: "alta" as const, dia: "2027-01-10" })),
    { clienteId: "c6", tipo: "alta", dia: "2027-03-05" },
    { clienteId: "c7", tipo: "baja", dia: "2027-03-20" },
  ],
  asignaciones: [
    ...[...deA, "c7"].map((clienteId) => ({ clienteId, coachId: A, desde: "2027-01-10", hasta: null })),
    { clienteId: "c6", coachId: B, desde: "2027-03-04", hasta: null },
  ],
  pagos: [
    pago("c1", "2027-02-11", "2027-03-10"), pago("c1", "2027-03-12", "2027-04-11"), // renovó dos días tarde
    pago("c2", "2027-02-28", "2027-03-28"), // venció hace 3 días: aún en plazo
    pago("c3", "2027-02-06", "2027-03-05"), // no renovó
    pago("c4", "2027-03-31", "2027-04-30"), // paga hoy
    pago("c5", "2027-03-01", "2027-04-05", { cargaInicial: true }), // no es ingreso
    pago("c6", "2027-03-06", "2027-04-05", { coachId: B, centavos: 30_000 }),
    pago("c7", "2027-02-16", "2027-03-15"), // se dio de baja
  ],
  evaluaciones: [
    ...deA.map((clienteId) => ({ clienteId, coachId: A, periodo: "2027-01", calificaciones: { fuerza: 5, velocidad: 6, resistencia: 5, estrategia: clienteId === "c5" ? null : 5 } })),
    ...deA.map((clienteId) => ({ clienteId, coachId: A, periodo: "2027-03", calificaciones: { fuerza: 7, velocidad: 6.5, resistencia: 5.5, estrategia: clienteId === "c5" ? null : 6 } })),
  ],
});
const resumen = (d = datos(), fecha = "2027-03-31") => armarResumen(d, fecha, ZONA, new Date("2027-04-01T14:47:03.250Z"));

describe("contrato v1 del resumen", () => {
  it("es idéntico al ejemplo guardado: si esto falla, el cambio debe salir como v2", () => {
    const guardado = JSON.parse(readFileSync(join(__dirname, "contrato-v1.json"), "utf8"));
    expect(JSON.parse(JSON.stringify(resumen()))).toEqual(guardado);
  });

  it("nunca lleva dinero", () => {
    expect(JSON.stringify(resumen())).not.toMatch(/centavos|moneda|MXN|monto|comision/i);
  });
});

describe("cálculos del resumen", () => {
  it("renovar cuenta hasta el séptimo día y luego deja de estar en plazo", () => {
    const con = (dia: string, pagado?: string) => {
      const d = datos();
      d.pagos = [pago("c2", "2027-02-11", "2027-03-10"), ...(pagado ? [pago("c2", pagado, "2027-04-20")] : [])];
      return resumen(d, dia).gimnasio.retencionMes;
    };
    expect(con("2027-03-16")).toEqual({ vencieron: 1, renovaron: 0, enPlazo: 1 });
    expect(con("2027-03-17")).toEqual({ vencieron: 1, renovaron: 0, enPlazo: 0 });
    expect(con("2027-03-31", "2027-03-17")).toEqual({ vencieron: 1, renovaron: 1, enPlazo: 0 });
    expect(con("2027-03-31", "2027-03-18")).toEqual({ vencieron: 1, renovaron: 0, enPlazo: 0 });
  });

  it("lo que vence el último día del mes cuenta en ese mes", () => {
    const d = datos();
    d.pagos = [pago("c2", "2027-03-01", "2027-03-31")];
    expect(resumen(d).gimnasio.retencionMes).toEqual({ vencieron: 1, renovaron: 0, enPlazo: 1 });
  });

  it("si cambió de coach, el vencimiento cuenta para quien lo tenía entonces", () => {
    const d = datos();
    d.pagos = [pago("c3", "2027-02-06", "2027-03-05")];
    d.asignaciones = [{ clienteId: "c3", coachId: A, desde: "2027-01-10", hasta: "2027-03-20" }, { clienteId: "c3", coachId: B, desde: "2027-03-20", hasta: null }];
    d.clientes.find((c) => c.id === "c3")!.coachId = B;
    const [a, b] = resumen(d).coaches;
    expect([a.retencionMes.vencieron, b.retencionMes.vencieron]).toEqual([1, 0]);
    expect([a.clientesActivos, b.clientesActivos]).toEqual([4, 2]);
  });

  it("al pedir un día pasado no cuenta a quien entró después, y sí a quien se fue después", () => {
    expect(resumen(datos(), "2027-03-04").gimnasio).toMatchObject({ clientesActivos: 6, altasMes: 0, bajasMes: 0 });
  });

  it("quien regresa vuelve a contar como activo, sin ser alta nueva", () => {
    const d = datos();
    d.movimientos.push({ clienteId: "c7", tipo: "regreso", dia: "2027-03-25" });
    expect(resumen(d).gimnasio).toMatchObject({ clientesActivos: 7, altasMes: 1, bajasMes: 1 });
  });

  it("los clientes anteriores a la bitácora cuentan desde su registro; los pendientes, no", () => {
    const d = datos();
    d.movimientos = [];
    expect(resumen(d).gimnasio).toMatchObject({ clientesActivos: 6, altasMes: 1 });
  });

  it("con cuatro evaluados no hay promedio, y sin pagos el porcentaje va vacío con su motivo", () => {
    const d = datos();
    d.pagos = [];
    d.evaluaciones = d.evaluaciones.filter((e) => e.clienteId !== "c1");
    const r = resumen(d);
    expect(r.coaches[0]).toMatchObject({ evaluacionesMes: 4, promedioPilares: null, avancePilares: null, porcentajeDelIngresoMes: null });
    expect(r.sinDato).toContainEqual({ campo: "coaches[1].porcentajeDelIngresoMes", motivo: "sin_pagos_en_el_mes" });
  });
});
