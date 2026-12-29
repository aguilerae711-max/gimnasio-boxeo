import type postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { tokensAleatorios } from "@/modules/acceso/infrastructure/AccesoPostgres";
import { CancelarLlave, ConsultarSeguimiento, CrearLlave } from "@/modules/seguimiento/application/Conexion";
import { SeguimientoPostgres } from "@/modules/seguimiento/infrastructure/SeguimientoPostgres";
import { enGimnasio } from "@/shared/infrastructure/baseDeDatos";
import { Fecha } from "@/shared/domain/Fecha";
import { AuditoriaPostgres, autorizacionConPermisos, idsAleatorios } from "@/shared/infrastructure/comunes";
import { servidorDePrueba } from "./pgliteDePrueba";

const GIMNASIO = "00000000-0000-4000-8000-000000000101";
const SISTEMA = "00000000-0000-4000-8000-000000000201";
const MIKE = "00000000-0000-4000-8000-000000000202";
const actor = { usuarioId: SISTEMA, gimnasioId: GIMNASIO };
const DIA = 86_400_000;

describe("conexión de solo lectura", () => {
  let sql: postgres.Sql;
  let cerrar: () => Promise<void>;
  let ahora = new Date();
  const casos = (permisos = ["sistema.administrar"]) => {
    const d = {
      conexion: new SeguimientoPostgres(sql), secretos: tokensAleatorios, ids: idsAleatorios,
      autorizacion: autorizacionConPermisos(permisos), auditoria: new AuditoriaPostgres(sql), reloj: { ahora: () => ahora },
    };
    return { crear: new CrearLlave(d), cancelar: new CancelarLlave(d), consultar: new ConsultarSeguimiento(d), llaves: d.conexion };
  };
  const con = (llave: string) => `Bearer ${llave}`;
  const enGym = <T>(f: (tx: postgres.TransactionSql) => Promise<T>) => enGimnasio(sql, GIMNASIO, f);
  let llave: string;

  beforeAll(async () => {
    ({ sql, cerrar } = await servidorDePrueba(55_448));
    // Cinco clientes de Mike con dos evaluaciones y un pago; todo pasó ayer en Juárez.
    await enGym(async (tx) => {
      const [coach] = await tx<{ id: string }[]>`SELECT id FROM coach WHERE usuario_id = ${MIKE}`;
      const plan = idsAleatorios.nuevo();
      await tx`INSERT INTO plan_membresia (id, gimnasio_id, nombre, precio_centavos, unidad, cantidad) VALUES (${plan}, ${GIMNASIO}, 'Mensual', 98765, 'meses', 1)`;
      for (let i = 1; i <= 5; i++) {
        const [u, c] = [idsAleatorios.nuevo(), idsAleatorios.nuevo()];
        await tx`INSERT INTO usuario (id, nombre, correo, telefono, estado) VALUES (${u}, ${"Secreto Apellido" + i}, ${`secreto${i}@correo.mx`}, '5599887766', 'activo')`;
        await tx`
          INSERT INTO cliente (id, gimnasio_id, usuario_id, coach_id, estado, reglamento_version, reglamento_aceptado_en, creado_en)
          VALUES (${c}, ${GIMNASIO}, ${u}, ${coach.id}, 'activo', '1', now(), now() - interval '70 days')`;
        await tx`INSERT INTO asignacion_coach_cliente (id, gimnasio_id, cliente_id, coach_id, desde, motivo) VALUES (${idsAleatorios.nuevo()}, ${GIMNASIO}, ${c}, ${coach.id}, now() - interval '70 days', 'x')`;
        await tx`
          INSERT INTO pago (id, gimnasio_id, cliente_id, coach_cliente_id, plan_id, monto_centavos, fecha_pago, metodo, recibido_por, estado,
                            periodo_desde, periodo_hasta, fecha_confirmacion, comision_pb, comision_centavos, reportado_por)
          SELECT ${idsAleatorios.nuevo()}, ${GIMNASIO}, ${c}, ${coach.id}, ${plan}, 98765, ayer, 'efectivo', 'administracion', 'confirmado',
                 ayer, ayer + 29, ayer, 5000, 49382, ${SISTEMA}
          FROM (SELECT (now() AT TIME ZONE 'America/Ciudad_Juarez')::date - 1 AS ayer) x`;
        for (const [dias, valor] of [[60, 5], [1, 7]] as const) {
          const s = idsAleatorios.nuevo();
          await tx`
            INSERT INTO sesion_evaluacion (id, gimnasio_id, cliente_id, coach_id, evaluador_id, bateria_id, tipo, periodo, estado, iniciada_en, finalizada_en)
            SELECT ${s}, ${GIMNASIO}, ${c}, ${coach.id}, ${MIKE}, (SELECT id FROM bateria LIMIT 1), 'mensual',
                   to_char((now() - ${dias} * interval '1 day') AT TIME ZONE 'America/Ciudad_Juarez', 'YYYY-MM'), 'parcial', en, en
            FROM (SELECT now() - ${dias} * interval '1 day' AS en) x`;
          await tx`INSERT INTO puntaje_test (sesion_id, gimnasio_id, clave, valor) VALUES (${s}, ${GIMNASIO}, 'tactica', ${valor}), (${s}, ${GIMNASIO}, 'adaptabilidad', ${valor})`;
          await tx`INSERT INTO puntaje_pilar (sesion_id, gimnasio_id, pilar, indice, completo) VALUES (${s}, ${GIMNASIO}, 'estrategia', 100, true)`;
        }
      }
    });
    ({ llave } = await casos().crear.ejecutar(actor));
  }, 60_000);

  afterAll(() => cerrar());

  it("solo el sistema crea llaves, y la base guarda la huella, nunca la llave", async () => {
    await expect(casos(["cliente.aprobar"]).crear.ejecutar(actor)).rejects.toThrow(/permiso/);
    expect(llave).toMatch(/^dbc_[\w-]{43}$/);
    const todo = await enGym(async (tx) => JSON.stringify([await tx`SELECT * FROM llave_conexion`, await tx`SELECT * FROM auditoria`]));
    expect(todo).not.toContain(llave);
    expect(todo).toContain(tokensAleatorios.huella(llave));
  });

  it("dice qué permite, sin datos del gimnasio", async () => {
    const r = await casos().consultar.estado(con(llave), "9.9.9");
    expect(r).toEqual({ conectado: true, contrato: "v1", versionApp: "9.9.9", llaveVence: expect.stringMatching(/^\d{4}-\d\d-\d\d$/), entradas: [{ ruta: "/api/v1/seguimiento/resumen", metodo: "GET" }, { ruta: "/api/v1/seguimiento/horario", metodo: "GET" }] });
  });

  it("entrega el resumen de ayer sin nombres, contactos ni importes", async () => {
    const r = await casos().consultar.resumen(con(llave), null);
    const mike = r.coaches.find((c) => c.coach === "Mike")!;
    expect(r.gimnasio).toMatchObject({ clientesActivos: 5, pagosConfirmadosDia: 5, evaluacionesMes: 5, ingresoMesPorcentajeDelObjetivo: null });
    expect(mike).toMatchObject({ clientesActivos: 5, porcentajeDelIngresoMes: 100, evaluacionesMes: 5 });
    expect(mike.promedioPilares).toEqual({ fuerza: null, velocidad: null, resistencia: null, estrategia: 7 });
    expect(mike.avancePilares?.estrategia).toBe(2);
    expect(JSON.stringify(r)).not.toMatch(/Secreto|Apellido|correo|5599887766|98765|49382/);
  });

  it("entrega el horario de un día con varios turnos: coach, cuántos y su rutina por horas, sin nombres de clientes", async () => {
    await enGym(async (tx) => {
      // Mike da dos turnos los lunes; sus cinco clientes van al de la tarde.
      const [coach] = await tx<{ id: string }[]>`SELECT id FROM coach WHERE usuario_id = ${MIKE}`;
      const franjas = await tx<{ id: string }[]>`SELECT id FROM franja_horaria WHERE gimnasio_id = ${GIMNASIO} AND activa ORDER BY orden`;
      const [temprano, tarde] = [franjas[0].id, franjas.at(-1)!.id];
      for (const f of [tarde, temprano]) {
        await tx`
          INSERT INTO asignacion_horario (id, gimnasio_id, coach_id, franja_id, dia_semana, creado_por)
          SELECT ${idsAleatorios.nuevo()}, ${GIMNASIO}, ${coach.id}, ${f}, 1, ${SISTEMA}
          WHERE NOT EXISTS (SELECT 1 FROM asignacion_horario WHERE coach_id = ${coach.id} AND franja_id = ${f} AND dia_semana = 1 AND hasta IS NULL)`;
      }
      await tx`UPDATE asignacion_coach_cliente SET franja_id = ${tarde} WHERE coach_id = ${coach.id} AND hasta IS NULL`;
      const [rutina, bloque, plan] = [idsAleatorios.nuevo(), idsAleatorios.nuevo(), idsAleatorios.nuevo()];
      await tx`INSERT INTO rutina (id, gimnasio_id, coach_id, nombre) VALUES (${rutina}, ${GIMNASIO}, ${coach.id}, 'Lunes · Prueba')`;
      await tx`INSERT INTO rutina_bloque (id, rutina_id, gimnasio_id, orden, tipo, minutos, descripcion) VALUES (${bloque}, ${rutina}, ${GIMNASIO}, 1, 'fuerza', 30, 'Cuidar a Secreto')`;
      await tx`INSERT INTO plan_trabajo (id, gimnasio_id, coach_id, mes, estado) VALUES (${plan}, ${GIMNASIO}, ${coach.id}, to_char(now() AT TIME ZONE 'America/Ciudad_Juarez', 'YYYY-MM'), 'aprobado')
               ON CONFLICT DO NOTHING`;
      await tx`
        INSERT INTO plan_turno (plan_id, gimnasio_id, dia_semana, franja_id, rutina_id)
        SELECT id, ${GIMNASIO}, 1, ${tarde}, ${rutina} FROM plan_trabajo WHERE coach_id = ${coach.id} AND estado = 'aprobado' ORDER BY mes DESC LIMIT 1
        ON CONFLICT (plan_id, dia_semana, franja_id) DO UPDATE SET rutina_id = EXCLUDED.rutina_id`;
    });
    const hoy = Fecha.hoyEn("America/Ciudad_Juarez", ahora);
    const lunes = Array.from({ length: 7 }, (_, i) => hoy.sumarDias(i)).find((f) => new Date(`${f.valor}T12:00:00Z`).getUTCDay() === 1)!;
    const c = casos().consultar;
    const r = await c.horario(con(llave), lunes.valor);
    const mike = r.turnos.filter((t) => t.coach === "Mike");
    expect(r).toMatchObject({ contrato: "v1", fecha: lunes.valor, dia: "lunes", abre: true });
    expect(mike.length).toBeGreaterThanOrEqual(2);
    expect(r.turnos.map((t) => t.inicio)).toEqual(r.turnos.map((t) => t.inicio).sort());
    const tarde = mike.at(-1)!;
    expect(tarde).toMatchObject({ clientesAsignados: 5, rutina: "Prueba", partes: [{ desde: tarde.inicio, pilar: "fuerza", rounds: null, ejercicios: [] }] });
    expect(mike[0].clientesAsignados).toBe(0);
    expect(JSON.stringify(r)).not.toMatch(/Secreto|Apellido|correo|5599887766|98765/);
    expect((await c.horario(con(llave), null)).fecha).toBe(hoy.valor);
    for (const f of [hoy.sumarDias(-1).valor, hoy.sumarDias(32).valor, "mañana"]) await expect(c.horario(con(llave), f)).rejects.toMatchObject({ estado: 400, codigo: "fecha_invalida" });
    await expect(c.horario(null, null)).rejects.toMatchObject({ estado: 401 });
    expect(await new SeguimientoPostgres(sql).horarioDel("00000000-0000-4000-8000-000000000999", lunes.valor)).toEqual({ abre: false, turnos: [] });
  });

  it("rechaza sin llave, con otra llave, fechas malas, de hoy o muy viejas", async () => {
    const c = casos().consultar;
    await expect(c.resumen(null, null)).rejects.toMatchObject({ estado: 401, codigo: "llave_requerida" });
    await expect(c.resumen("Basic abc", null)).rejects.toMatchObject({ codigo: "llave_requerida" });
    await expect(c.resumen(con("dbc_inventada"), null)).rejects.toMatchObject({ estado: 401, codigo: "llave_invalida" });
    for (const f of ["ayer", "2027-02-30", "", "2999-01-01", "2020-01-01", ahora.toISOString().slice(0, 10)]) {
      await expect(c.resumen(con(llave), f)).rejects.toMatchObject({ estado: 400, codigo: "fecha_invalida" });
    }
  });

  it("cada consulta queda en la auditoría con la fecha pedida", async () => {
    const filas = await enGym((tx) => tx`SELECT despues FROM auditoria WHERE accion = 'conexion.consulta' AND despues->>'ruta' LIKE '%resumen' ORDER BY id LIMIT 1`);
    expect(filas[0].despues).toEqual({ ruta: "/api/v1/seguimiento/resumen", fecha: expect.stringMatching(/^\d{4}-\d\d-\d\d$/) });
  });

  it("dos llaves a la vez, no tres; una cancelada deja de servir al instante", async () => {
    const segunda = await casos().crear.ejecutar(actor);
    await expect(casos().crear.ejecutar(actor)).rejects.toThrow(/dos llaves/);
    const [{ id }] = await sql<{ id: string }[]>`SELECT id FROM llave_de_conexion(${tokensAleatorios.huella(segunda.llave)})`;
    await casos().cancelar.ejecutar(actor, id);
    await expect(casos().consultar.resumen(con(segunda.llave), null)).rejects.toMatchObject({ codigo: "llave_cancelada" });
    await expect(casos().cancelar.ejecutar(actor, id)).rejects.toThrow(/ya no está vigente/);
    expect(await casos().llaves.llaves(GIMNASIO)).toHaveLength(1);
  });

  it("la llave vence a los 90 días", async () => {
    const real = ahora;
    ahora = new Date(real.getTime() + 90 * DIA + 1000);
    await expect(casos().consultar.estado(con(llave), "x")).rejects.toMatchObject({ codigo: "llave_vencida" });
    ahora = real;
  });

  it("la app no puede alargar, mover ni borrar una llave, y otro gimnasio no la ve", async () => {
    await expect(enGym((tx) => tx`UPDATE llave_conexion SET expira_en = expira_en + interval '1 day'`)).rejects.toThrow(/permission denied/);
    await expect(enGym((tx) => tx`UPDATE llave_conexion SET gimnasio_id = gimnasio_id`)).rejects.toThrow(/permission denied/);
    await expect(enGym((tx) => tx`DELETE FROM llave_conexion`)).rejects.toThrow(/permission denied/);
    const otro = "00000000-0000-4000-8000-000000000999";
    expect(await enGimnasio(sql, otro, (tx) => tx`SELECT 1 FROM llave_conexion`)).toHaveLength(0);
    expect(await sql`SELECT 1 FROM llave_conexion`).toHaveLength(0);
    const ajeno = await new SeguimientoPostgres(sql).datosAl(otro, "America/Ciudad_Juarez", "2027-01-01");
    expect(Object.values(ajeno).flat()).toHaveLength(0);
  });

  it("se detiene a las 60 consultas por hora", async () => {
    let hechas = 0;
    await expect((async () => {
      for (;;) { await casos().consultar.estado(con(llave), "x"); hechas++; }
    })()).rejects.toMatchObject({ estado: 429, codigo: "demasiadas_consultas" });
    expect(hechas).toBeLessThan(60);
    const [{ n }] = await enGym((tx) => tx<{ n: number }[]>`SELECT count(*)::int AS n FROM auditoria WHERE accion = 'conexion.consulta'`);
    expect(n).toBe(60);
  });
});
