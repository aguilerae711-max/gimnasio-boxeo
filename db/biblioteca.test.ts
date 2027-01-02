import type postgres from "postgres";
import { GRUPOS, normalizar } from "@/modules/biblioteca/domain/Biblioteca";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  AsignarEquipo,
  QuitarRutina,
  GuardarEquipo,
  DarAccesoBiblioteca,
  FormalizarEjercicio,
  FusionarEjercicio,
  GuardarPlanDeTrabajo,
  GuardarRutina,
  MantenerPlan,
  PonerRutinas,
  ProponerEjercicio,
  RevisarPlan,
  type DependenciasBiblioteca,
} from "@/modules/biblioteca/application/Biblioteca";
import { DIBUJOS } from "@/app/_ui/dibujos";
import { CODIGOS_MUSCULO, esMusculo } from "@/modules/biblioteca/domain/Musculos";
import { RAZONES, SUSTENTOS, valorar } from "@/modules/biblioteca/domain/Importancia";
import { TABLAS_DE_NIVELES } from "@/modules/biblioteca/domain/NivelesDeFuerza";
import { bloqueDeFuerza, DIAS_DE_FUERZA } from "@/modules/biblioteca/domain/PlanDeFuerza";
import { claveTurno, type Rutina } from "@/modules/biblioteca/domain/Planes";
import { BibliotecaPostgres, ConsultasBiblioteca } from "@/modules/biblioteca/infrastructure/BibliotecaPostgres";
import { AsignarTurno } from "@/modules/operacion/application/Operacion";
import { OperacionPostgres } from "@/modules/operacion/infrastructure/OperacionPostgres";
import { AuditoriaPostgres, autorizacionConPermisos, idsAleatorios } from "@/shared/infrastructure/comunes";
import { servidorDePrueba } from "./pgliteDePrueba";

const GIMNASIO = "00000000-0000-4000-8000-000000000101";
const IVAN = "00000000-0000-4000-8000-000000000201";
const MIKE = "00000000-0000-4000-8000-000000000202";
const CHATO = "00000000-0000-4000-8000-000000000203";
const admin = { usuarioId: IVAN, gimnasioId: GIMNASIO };
const mike = { usuarioId: MIKE, gimnasioId: GIMNASIO };
const chato = { usuarioId: CHATO, gimnasioId: GIMNASIO };
const ADMIN = ["biblioteca.proponer", "biblioteca.formalizar", "plan.enviar", "plan.aprobar", "horario.asignar"];
const COACH = ["biblioteca.proponer", "plan.enviar"];

describe("biblioteca, rutinas y planes en Postgres", () => {
  let sql: postgres.Sql;
  let cerrar: () => Promise<void>;
  let ahora: Date;
  let d: (permisos: string[]) => DependenciasBiblioteca;
  let consultas: ConsultasBiblioteca;
  let escalera: string;
  let sombraMike: string;
  let sombra: string;
  let rutinaA: string;
  let rutinaB: string;
  let turnos: string[];

  const rutina = (nombre: string, ejercicioId: string | null, combinacion: string | null = null): Rutina => ({
    nombre,
    descripcion: "",
    bloques: [
      { tipo: "calentamiento", minutos: 20, rounds: null, descripcion: "Movilidad", elementos: [] },
      { tipo: "estrategia", minutos: 60, rounds: 6, descripcion: "", elementos: [{ ejercicioId, combinacion, modalidad: "grupal", detalle: "6 rounds" }] },
    ],
  });

  beforeAll(async () => {
    ({ sql, cerrar } = await servidorDePrueba(55_438));
    ahora = new Date("2026-11-20T18:00:00Z");
    d = (permisos) => ({
      repositorio: new BibliotecaPostgres(sql),
      autorizacion: autorizacionConPermisos(permisos),
      auditoria: new AuditoriaPostgres(sql),
      reloj: { ahora: () => ahora },
      ids: idsAleatorios,
      zonaHoraria: "America/Mexico_City",
    });
    consultas = new ConsultasBiblioteca(sql);
  }, 60_000);

  afterAll(() => cerrar());

  it("el glosario trae los 11 golpes con sus nombres alternos, incluido el volado", async () => {
    const glosario = await consultas.glosario(GIMNASIO);
    expect(glosario.map((g) => g.codigo)).toEqual(["1", "2", "1-2", "3", "4", "5", "6", "1c", "2c", "3c", "4c", "V"]);
    expect(glosario.find((g) => g.codigo === "V")).toMatchObject({ nombre: "Volado", alias: ["Golpe en arco por arriba", "Overhand"] });
  });

  it("todos los ejercicios básicos con grupo usan uno de su pilar, sin nombres repetidos", async () => {
    const lista = await consultas.ejercicios(GIMNASIO);
    for (const e of lista) if (e.grupo) expect(GRUPOS[e.categoria], e.nombre).toContain(e.grupo);
    expect(lista.filter((e) => !e.grupo && GRUPOS[e.categoria]).map((e) => e.nombre)).toEqual([]);
    expect(new Set(lista.map((e) => normalizar(e.nombre))).size).toBe(lista.length);
    const nombres = [...lista.map((e) => e.nombre), ...lista.flatMap((e) => e.alias)].map(normalizar);
    expect(new Set(nombres).size).toBe(nombres.length);
    // Cada grupo de la pantalla tiene al menos un ejercicio.
    for (const [pilar, grupos] of Object.entries(GRUPOS)) for (const g of grupos) expect(lista.some((e) => e.categoria === pilar && e.grupo === g), `${pilar} ${g}`).toBe(true);
  });

  it("cada ejercicio básico trae su dibujo, sus pasos y el error a evitar, y ninguno indica pesos", async () => {
    const lista = await consultas.ejercicios(GIMNASIO);
    expect(lista.filter((e) => !e.dibujo || !Object.hasOwn(DIBUJOS, e.dibujo) || (e.ejecucion?.split("\n").length ?? 0) < 3 || !e.erroresComunes || !e.descripcion).map((e) => e.nombre)).toEqual([]);
    const usados = new Set(lista.map((e) => e.dibujo));
    expect(Object.keys(DIBUJOS).filter((k) => !usados.has(k))).toEqual([]);
    expect(lista.filter((e) => /\bkg\b/.test(`${e.descripcion} ${e.ejecucion}`)).map((e) => e.nombre)).toEqual([]);
  });

  it("todo ejercicio básico de fuerza dice qué músculos trabaja, y cada músculo del mono tiene con qué trabajarse", async () => {
    const lista = await consultas.ejercicios(GIMNASIO);
    expect(lista.filter((e) => e.categoria === "fuerza" && e.musculos.length === 0).map((e) => e.nombre)).toEqual([]);
    expect(lista.flatMap((e) => e.musculos).filter((m) => !esMusculo(m))).toEqual([]);
    expect(CODIGOS_MUSCULO.filter((m) => !lista.some((e) => e.musculos.includes(m)))).toEqual([]);
  });

  it("cada básico tiene su importancia y su porqué; los estudios y las tablas de niveles están en algún ejercicio", async () => {
    const lista = await consultas.ejercicios(GIMNASIO);
    expect(lista.filter((e) => !e.importancia || (e.razon && !Object.hasOwn(RAZONES, e.razon)) || (e.sustento && !Object.hasOwn(SUSTENTOS, e.sustento))).map((e) => e.nombre)).toEqual([]);
    // Solo la fuerza se explica por el músculo; lo demás dice qué aporta en la pelea.
    expect(lista.filter((e) => e.categoria !== "fuerza" && !e.razon).map((e) => e.nombre)).toEqual([]);
    expect(Object.fromEntries(lista.filter((e) => ["Sentadillas", "Dominadas agarre prono", "Curl de bíceps", "Entrada y salida"].includes(e.nombre)).map((e) => [e.nombre, valorar(e).nivel]))).toEqual({ Sentadillas: 3, "Dominadas agarre prono": 2, "Curl de bíceps": 1, "Entrada y salida": 3 });
    expect(Object.keys(SUSTENTOS).filter((s) => !lista.some((e) => e.sustento === s))).toEqual([]);
    expect(lista.flatMap((e) => e.tablaNiveles ?? []).sort()).toEqual(Object.keys(TABLAS_DE_NIVELES).sort());
    // Las variantes de una familia están en el mismo grupo: si no, se verían separadas.
    for (const [f, es] of Map.groupBy(lista.filter((e) => e.familia), (e) => e.familia)) expect(new Set(es.map((e) => `${e.categoria}/${e.grupo}`)).size, f!).toBe(1);
  });

  it("los días A, B y C encuentran todos sus ejercicios en la biblioteca", async () => {
    const lista = await consultas.ejercicios(GIMNASIO);
    for (const d of DIAS_DE_FUERZA) expect(bloqueDeFuerza(d, lista).elementos, d.letra).toHaveLength(d.ejercicios.length);
  });

  it("proponer avisa de parecidos (también con el glosario) y deja guardar si es distinto", async () => {
    const proponer = new ProponerEjercicio(d(COACH));
    await expect(proponer.ejecutar(mike, { nombre: "Manoplas", descripcion: "Combinaciones con manoplas.", categoria: "fuerza", esDistinto: false })).rejects.toThrow(/Se parece a: Manopleo/);
    await expect(proponer.ejecutar(mike, { nombre: "Overhand", descripcion: "Golpe en arco por encima.", categoria: "estrategia", esDistinto: false })).rejects.toThrow(/Volado \(golpe\)/);
    await expect(proponer.ejecutar(mike, { nombre: "Saltos al cajón", descripcion: "Saltos explosivos.", categoria: "tecnica", esDistinto: true })).rejects.toThrow(/pilar/);
    escalera = await proponer.ejecutar(mike, { nombre: "Conos en zigzag", descripcion: "Pasos rápidos entre conos.", categoria: "velocidad/Pies rápidos", esDistinto: false });
    sombraMike = await proponer.ejecutar(mike, { nombre: "Sombra al espejo", descripcion: "Sombra mirando la guardia en el espejo.", categoria: "estrategia", esDistinto: true });
    const ej = (await consultas.ejercicios(GIMNASIO)).find((e) => e.id === escalera);
    expect(ej).toMatchObject({ categoria: "velocidad", grupo: "Pies rápidos", estado: "propuesto", visibilidad: "privado", autor: "Mike" });
  });

  it("Mike usa su propuesta de inmediato; Chato no la ve hasta que se formaliza y tiene acceso", async () => {
    rutinaA = await new GuardarRutina(d(COACH)).ejecutar(mike, null, rutina("A · Técnica y saco", escalera));
    await expect(new GuardarRutina(d(COACH)).ejecutar(chato, null, rutina("Prueba", escalera))).rejects.toThrow(/no está disponible/);

    await new FormalizarEjercicio(d(ADMIN)).ejecutar(admin, escalera, {
      nombre: "Conos en zigzag",
      descripcion: "Pasos rápidos entre conos.",
      ejecucion: "Dos pies por cuadro, brazos en guardia.",
      errores: "Mirar los pies.",
      nivel: "inicial",
      categoria: "velocidad",
      visibilidad: "compartido",
      alias: ["Cone drill"],
    });
    await expect(new GuardarRutina(d(COACH)).ejecutar(chato, null, rutina("Prueba", escalera))).rejects.toThrow(/no está disponible/);
    await new DarAccesoBiblioteca(d(ADMIN)).ejecutar(admin, (await new BibliotecaPostgres(sql).coachDelUsuario(GIMNASIO, CHATO))!.id, true);
    await expect(new GuardarRutina(d(COACH)).ejecutar(chato, null, rutina("Prueba", escalera))).resolves.toBeDefined();
  });

  it("las combinaciones se validan con el glosario", async () => {
    await expect(new GuardarRutina(d(COACH)).ejecutar(mike, null, rutina("Combos", null, "1-2-9"))).rejects.toThrow(/número 9/);
    rutinaB = await new GuardarRutina(d(COACH)).ejecutar(mike, null, rutina("B · Manoplas", sombraMike));
  });

  it("al fusionar, el nombre queda como alias y la rutina pasa al ejercicio oficial", async () => {
    sombra = (await consultas.ejercicios(GIMNASIO)).find((e) => e.nombre === "Sombra")!.id;
    await new FusionarEjercicio(d(ADMIN)).ejecutar(admin, sombraMike, sombra);
    const lista = await consultas.ejercicios(GIMNASIO);
    expect(lista.find((e) => e.id === sombra)?.alias).toContain("Sombra al espejo");
    expect(lista.some((e) => e.id === sombraMike)).toBe(false);
    const coachMike = (await new BibliotecaPostgres(sql).coachDelUsuario(GIMNASIO, MIKE))!.id;
    const b = (await consultas.rutinas(GIMNASIO, coachMike)).find((r) => r.id === rutinaB)!;
    expect(b.bloques[1].elementos[0]).toMatchObject({ ejercicioId: sombra, ejercicio: "Sombra" });
  });

  it("plan de noviembre: se envía, la administración pide cambios, se corrige y se aprueba", async () => {
    const repo = new BibliotecaPostgres(sql);
    const coachMike = (await repo.coachDelUsuario(GIMNASIO, MIKE))!.id;
    const f18 = (await new OperacionPostgres(sql).horario(GIMNASIO)).franjas.find((f) => f.inicio === "18:00")!.id;
    const asignar = new AsignarTurno({ repositorio: new OperacionPostgres(sql), autorizacion: autorizacionConPermisos(ADMIN), auditoria: new AuditoriaPostgres(sql), reloj: { ahora: () => ahora }, ids: idsAleatorios });
    for (const dia of [1, 3]) await asignar.ejecutar(admin, { coachId: coachMike, franjaId: f18, diaSemana: dia, cupoMax: null });
    turnos = [claveTurno(1, f18), claveTurno(3, f18)];

    const guardar = new GuardarPlanDeTrabajo(d(COACH));
    await expect(guardar.ejecutar(mike, { mes: "2026-11", esFijo: true, asignaciones: new Map([[turnos[0], rutinaA]]), enviar: true })).rejects.toThrow(/cada turno/);
    const { id, estado } = await guardar.ejecutar(mike, { mes: "2026-11", esFijo: true, asignaciones: new Map([[turnos[0], rutinaA], [turnos[1], rutinaA]]), enviar: true });
    expect(estado).toBe("enviado");
    await expect(guardar.ejecutar(mike, { mes: "2026-11", esFijo: true, asignaciones: new Map(), enviar: false })).rejects.toThrow(/en revisión/);

    await expect(new RevisarPlan(d(ADMIN)).ejecutar(admin, id, "pedir_cambios", " ")).rejects.toThrow(/qué cambios/);
    await new RevisarPlan(d(ADMIN)).ejecutar(admin, id, "pedir_cambios", "El miércoles pon manoplas");
    await guardar.ejecutar(mike, { mes: "2026-11", esFijo: true, asignaciones: new Map([[turnos[0], rutinaA], [turnos[1], rutinaB]]), enviar: true });
    await new RevisarPlan(d(ADMIN)).ejecutar(admin, id, "aprobar", "");
    expect((await repo.plan(GIMNASIO, coachMike, "2026-11"))?.estado).toBe("aprobado");
  });

  it("hay una barra de pesas y una de dominadas; solo la administración las cambia y la rutina las trae", async () => {
    const equipo = await consultas.equipo(GIMNASIO);
    expect(equipo.map((q) => [q.nombre, q.cantidad])).toEqual([["Barra de dominadas", 1], ["Barra de pesas", 1]]);
    const lista = await consultas.ejercicios(GIMNASIO);
    const usan = (id: string) => lista.filter((e) => e.equipoId === id).map((e) => e.nombre);
    expect(usan(equipo[0].id)).toHaveLength(11);
    expect(usan(equipo[1].id)).toHaveLength(12);

    const nueva = { id: equipo[1].id, nombre: "Barra de pesas", cantidad: 2 };
    await expect(new GuardarEquipo(d(COACH)).ejecutar(mike, nueva)).rejects.toThrow(/permiso/);
    await expect(new GuardarEquipo(d(ADMIN)).ejecutar(admin, { ...nueva, cantidad: 0 })).rejects.toThrow(/1 a 50/);
    await expect(new GuardarEquipo(d(ADMIN)).ejecutar(admin, { id: null, nombre: "Barra de pesas", cantidad: 1 })).rejects.toThrow(/Ya hay/);
    await expect(new GuardarEquipo(d(ADMIN)).ejecutar(admin, { ...nueva, nombre: "Barra de dominadas" })).rejects.toThrow(/Ya hay/);
    await new GuardarEquipo(d(ADMIN)).ejecutar(admin, nueva);

    await expect(new AsignarEquipo(d(COACH)).ejecutar(mike, escalera, equipo[1].id)).rejects.toThrow(/permiso/);
    await expect(new AsignarEquipo(d(ADMIN)).ejecutar(admin, escalera, IVAN)).rejects.toThrow(/No existe/);
    await new AsignarEquipo(d(ADMIN)).ejecutar(admin, escalera, equipo[1].id);
    const [completa] = await consultas.rutinasPorId(GIMNASIO, [rutinaA]);
    expect(completa.bloques[1].elementos.map((e) => e.equipo)).toContainEqual(nueva);
    await new AsignarEquipo(d(ADMIN)).ejecutar(admin, escalera, null);
    await new GuardarEquipo(d(ADMIN)).ejecutar(admin, { ...nueva, cantidad: 1 });
  });

  it("el día 25 se mantiene el plan fijo: diciembre queda aprobado con las mismas rutinas", async () => {
    ahora = new Date("2026-11-25T18:00:00Z");
    const r = await new MantenerPlan(d(COACH)).ejecutar(mike);
    expect(r).toEqual({ mes: "2026-12", completo: true });
    const repo = new BibliotecaPostgres(sql);
    const coachMike = (await repo.coachDelUsuario(GIMNASIO, MIKE))!.id;
    const diciembre = (await repo.plan(GIMNASIO, coachMike, "2026-12"))!;
    expect(diciembre.estado).toBe("aprobado");
    expect([...diciembre.asignaciones.values()]).toEqual(expect.arrayContaining([rutinaA, rutinaB]));
    await expect(new MantenerPlan(d(COACH)).ejecutar(mike)).rejects.toThrow(/Ya tienes plan/);
  });

  it("un coach quita su rutina solo si no está en ningún turno; queda archivada, no borrada", async () => {
    const quitar = new QuitarRutina(d(COACH));
    await expect(quitar.ejecutar(chato, rutinaA)).rejects.toThrow(/no es tuya/);
    await expect(quitar.ejecutar(mike, rutinaA)).rejects.toThrow(/uno de tus turnos/);
    const libre = await new GuardarRutina(d(COACH)).ejecutar(mike, null, rutina("De paso", null, "1-2"));
    await quitar.ejecutar(mike, libre);
    expect((await consultas.rutinasParaElegir(GIMNASIO, null)).map((r) => r.id)).not.toContain(libre);
    expect((await consultas.rutinasPorId(GIMNASIO, [libre]))).toHaveLength(1);
    await expect(quitar.ejecutar(mike, libre)).rejects.toThrow();
  });

  it("el calendario usa el último plan aprobado, nunca un borrador, y solo del coach pedido", async () => {
    const repo = new BibliotecaPostgres(sql);
    const coachMike = (await repo.coachDelUsuario(GIMNASIO, MIKE))!.id;
    const coachChato = (await repo.coachDelUsuario(GIMNASIO, CHATO))!.id;
    ahora = new Date("2026-12-20T18:00:00Z");
    await new GuardarPlanDeTrabajo(d(COACH)).ejecutar(mike, { mes: "2027-01", esFijo: true, asignaciones: new Map([[turnos[0], rutinaB]]), enviar: false });
    const enero = await consultas.turnosConRutina(GIMNASIO, "2027-01", coachMike);
    expect(enero.map((t) => [t.dia, t.inicio, t.coach, t.rutinaId])).toEqual([[1, "18:00", "Mike", rutinaA], [3, "18:00", "Mike", rutinaB]]);
    expect((await consultas.turnosConRutina(GIMNASIO, "2026-10", null)).map((t) => t.rutinaId)).toEqual([null, null]);
    expect(await consultas.turnosConRutina(GIMNASIO, "2027-01", coachChato)).toEqual([]);
    expect((await consultas.rutinasPorId(GIMNASIO, [rutinaB]))[0].bloques[1].elementos[0].ejercicio).toBe("Sombra");
    expect(await consultas.rutinasPorId(GIMNASIO, [])).toEqual([]);
  });

  it("un turno nuevo se llena con el plan ya aprobado, vale para el mes siguiente y respeta lo ya elegido", async () => {
    const repo = new BibliotecaPostgres(sql);
    const coachMike = (await repo.coachDelUsuario(GIMNASIO, MIKE))!.id;
    const coachChato = (await repo.coachDelUsuario(GIMNASIO, CHATO))!.id;
    const poner = new PonerRutinas(d(COACH));
    const franja = (await new OperacionPostgres(sql).horario(GIMNASIO)).franjas.find((f) => f.inicio !== "18:00")!.id;
    const nuevo = claveTurno(1, franja);
    const uno = (turno: string, rutina: string) => ({ coachId: null, mes: "2026-12", asignaciones: new Map([[turno, rutina]]) });
    await expect(poner.ejecutar(mike, uno(nuevo, rutinaA))).rejects.toThrow(/ya no está en el horario/);
    await new AsignarTurno({ repositorio: new OperacionPostgres(sql), autorizacion: autorizacionConPermisos(ADMIN), auditoria: new AuditoriaPostgres(sql), reloj: { ahora: () => ahora }, ids: idsAleatorios }).ejecutar(admin, { coachId: coachMike, franjaId: franja, diaSemana: 1, cupoMax: null });

    expect(await poner.ejecutar(mike, uno(nuevo, rutinaA))).toEqual({ vigente: true });
    const diciembre = (await repo.plan(GIMNASIO, coachMike, "2026-12"))!;
    expect(diciembre).toMatchObject({ estado: "aprobado" });
    expect(Object.fromEntries(diciembre.asignaciones)).toEqual({ [turnos[0]]: rutinaA, [turnos[1]]: rutinaB, [nuevo]: rutinaA });
    // Enero (borrador) tenía otra rutina en el primer turno: se respeta; el nuevo se agrega.
    await poner.ejecutar(mike, uno(turnos[0], rutinaA));
    const enero = (await repo.plan(GIMNASIO, coachMike, "2027-01"))!;
    expect(enero.estado).toBe("borrador");
    expect(Object.fromEntries(enero.asignaciones)).toEqual({ [turnos[0]]: rutinaB, [nuevo]: rutinaA });
    // Noviembre no cambia.
    expect((await repo.plan(GIMNASIO, coachMike, "2026-11"))!.asignaciones.has(nuevo)).toBe(false);

    // Otro coach no puede; la administración sí, pero solo con rutinas de ese coach.
    await expect(poner.ejecutar(chato, { ...uno(nuevo, rutinaB), coachId: coachMike })).rejects.toThrow();
    await expect(new PonerRutinas(d(ADMIN)).ejecutar(admin, { ...uno(nuevo, idsAleatorios.nuevo()), coachId: coachMike })).rejects.toThrow(/no es de este coach/);
    await new PonerRutinas(d(ADMIN)).ejecutar(admin, { ...uno(nuevo, rutinaB), coachId: coachMike });
    expect((await repo.plan(GIMNASIO, coachMike, "2026-12"))!.asignaciones.get(nuevo)).toBe(rutinaB);
    expect((await repo.plan(GIMNASIO, coachMike, "2027-01"))!.asignaciones.get(nuevo)).toBe(rutinaB);

    // Sin plan aprobado, lo del coach queda en borrador y nadie más lo ve todavía.
    await new AsignarTurno({ repositorio: new OperacionPostgres(sql), autorizacion: autorizacionConPermisos(ADMIN), auditoria: new AuditoriaPostgres(sql), reloj: { ahora: () => ahora }, ids: idsAleatorios }).ejecutar(admin, { coachId: coachChato, franjaId: franja, diaSemana: 5, cupoMax: null });
    const deChato = (await consultas.rutinasParaElegir(GIMNASIO, coachChato))[0].id;
    expect(await poner.ejecutar(chato, uno(claveTurno(5, franja), deChato))).toEqual({ vigente: false });
    expect((await repo.plan(GIMNASIO, coachChato, "2026-12"))!.estado).toBe("borrador");
  });
});

describe("nombres de las rutinas de Mike", () => {
  it("quedan por lo que trabajan y un número, sin el día", async () => {
    const { sql, cerrar } = await servidorDePrueba(55_450);
    const coach = (await new BibliotecaPostgres(sql).coachDelUsuario(GIMNASIO, MIKE))!.id;
    expect((await new ConsultasBiblioteca(sql).rutinasParaElegir(GIMNASIO, coach)).map((r) => r.nombre)).toEqual(["Estrategia 1", "Fuerza 1", "Resistencia 1", "Sparring 1", "Velocidad 1"]);
    await cerrar();
  }, 60_000);
});
