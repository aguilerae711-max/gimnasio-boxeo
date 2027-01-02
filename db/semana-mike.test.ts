import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { validarRutina, type Rutina } from "@/modules/biblioteca/domain/Planes";
import { baseConMigraciones } from "./pgliteDePrueba";

const GIMNASIO = "00000000-0000-4000-8000-000000000101";
const MIKE = "00000000-0000-4000-8000-000000000202";
const leer = (archivo: string) => readFileSync(join(__dirname, "migrations", archivo), "utf8");
const migracion = leer("0021_semana_de_mike.sql");
const cantidades = leer("0024_cantidades_de_mike.sql");

describe("semana del coach Mike", () => {
  let db: PGlite;
  const contar = async (consulta: string) => (await db.query<{ n: number }>(consulta)).rows[0].n;
  // Vuelve a aplicar la migración sobre una base donde Mike ya tiene turnos, y al final deshace todo.
  const conTurnos = async (preparar: string, revisar: () => Promise<void>) => {
    await db.exec("BEGIN");
    try {
      await db.exec(`
        INSERT INTO asignacion_horario (id, gimnasio_id, coach_id, franja_id, dia_semana, creado_por)
        SELECT gen_random_uuid(), '${GIMNASIO}', c.id, f.id, d, '${MIKE}' FROM coach c, franja_horaria f, generate_series(1, 6) d
        WHERE c.usuario_id = '${MIKE}' AND f.orden <= 2;
        DELETE FROM bloque_elemento; DELETE FROM rutina_bloque; DELETE FROM rutina; ${preparar}`);
      await db.exec(migracion);
      await revisar();
    } finally {
      await db.exec("ROLLBACK");
    }
  };

  beforeAll(async () => {
    db = await baseConMigraciones();
  }, 60_000);
  afterAll(() => db.close());

  it("la «Fuerza lunes» que quede se archiva y sus turnos pasan a Fuerza 1; si es la única, cambia de nombre", async () => {
    const quitar = leer("0036_quitar_fuerza_lunes.sql");
    const crear = (nombre: string) => `INSERT INTO rutina (id, gimnasio_id, coach_id, nombre) SELECT gen_random_uuid(), '${GIMNASIO}', id, '${nombre}' FROM coach WHERE usuario_id = '${MIKE}';`;
    const vigentes = async () => (await db.query<{ nombre: string }>("SELECT nombre FROM rutina WHERE NOT archivada AND nombre ILIKE '%fuerza%' ORDER BY nombre")).rows.map((r) => r.nombre);
    await db.exec("BEGIN");
    try {
      await db.exec(`${crear("fuerza Lunes")}
        INSERT INTO plan_trabajo (id, gimnasio_id, coach_id, mes, estado) SELECT gen_random_uuid(), '${GIMNASIO}', id, '2031-01', 'aprobado' FROM coach WHERE usuario_id = '${MIKE}';
        INSERT INTO plan_turno (plan_id, gimnasio_id, dia_semana, franja_id, rutina_id)
        SELECT p.id, '${GIMNASIO}', 1, f.id, r.id FROM plan_trabajo p, franja_horaria f, rutina r WHERE p.mes = '2031-01' AND f.orden = 1 AND r.nombre = 'fuerza Lunes';`);
      await db.exec(quitar);
      expect(await vigentes()).toEqual(["Fuerza 1"]);
      expect(await contar("SELECT count(*)::int AS n FROM plan_turno pt JOIN plan_trabajo p ON p.id = pt.plan_id AND p.mes = '2031-01' JOIN rutina r ON r.id = pt.rutina_id AND r.nombre = 'Fuerza 1'")).toBe(1);
      await db.exec(`UPDATE rutina SET archivada = true WHERE nombre ILIKE '%fuerza%'; ${crear("Lunes fuerza")}`);
      await db.exec(quitar);
      expect(await vigentes()).toEqual(["Fuerza 1"]);
    } finally {
      await db.exec("ROLLBACK");
    }
  });

  it("trae cinco rutinas válidas de 120 minutos, con todos sus ejercicios", async () => {
    const { rows } = await db.query<{ nombre: string; descripcion: string; bloques: Rutina["bloques"] }>(`
      SELECT r.nombre, r.descripcion, jsonb_agg(jsonb_build_object('tipo', b.tipo, 'minutos', b.minutos, 'rounds', b.rounds, 'descripcion', b.descripcion,
        'elementos', (SELECT coalesce(jsonb_agg(jsonb_build_object('ejercicioId', ejercicio_id, 'combinacion', combinacion, 'detalle', detalle)), '[]') FROM bloque_elemento WHERE bloque_id = b.id)) ORDER BY b.orden) AS bloques
      FROM rutina r JOIN rutina_bloque b ON b.rutina_id = r.id JOIN coach c ON c.id = r.coach_id WHERE c.usuario_id = '${MIKE}' GROUP BY r.id`);
    expect(rows).toHaveLength(5);
    for (const r of rows) {
      expect(() => validarRutina(r)).not.toThrow();
      expect(r.bloques.reduce((s, b) => s + b.minutos, 0), r.nombre).toBe(120);
      expect(r.bloques.every((b) => b.elementos.length > 0 && (b.rounds === null || b.minutos === b.rounds * 4)), r.nombre).toBe(true);
    }
    expect(await contar("SELECT count(*)::int AS n FROM bloque_elemento")).toBe(47);
  });

  it("pone la rutina de cada día en sus turnos y deja el plan aprobado, sin duplicar ejercicios", async () => {
    const antes = await contar("SELECT count(*)::int AS n FROM ejercicio");
    await conTurnos("", async () => {
      const { rows } = await db.query<{ dia: number; nombre: string; estado: string }>(
        "SELECT pt.dia_semana AS dia, r.nombre, p.estado FROM plan_turno pt JOIN plan_trabajo p ON p.id = pt.plan_id JOIN rutina r ON r.id = pt.rutina_id ORDER BY 1",
      );
      expect(rows).toHaveLength(10);
      expect(rows.every((f) => f.estado === "aprobado")).toBe(true);
      const dias = ["", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];
      expect(rows.every((f) => f.nombre.startsWith(dias[f.dia]))).toBe(true);
      expect(await contar("SELECT count(*)::int AS n FROM ejercicio")).toBe(antes);
    });
  });

  it("completa cuánto se hace, sin tocar lo que Mike ya editó", async () => {
    const vacios = "SELECT count(*)::int AS n FROM bloque_elemento WHERE detalle = ''";
    expect(await contar("SELECT count(*)::int AS n FROM bloque_elemento WHERE detalle = '5 rounds'")).toBe(1);
    await conTurnos("", async () => {
      const antes = await contar(vacios);
      await db.exec("UPDATE rutina SET cambiada_en = creada_en + interval '1 minute' WHERE nombre LIKE 'Lunes%'");
      await db.exec(cantidades);
      expect(await contar(vacios)).toBe(antes - 13);
      await db.exec("UPDATE rutina SET cambiada_en = creada_en");
      await db.exec(cantidades);
      expect(await contar(vacios)).toBe(antes - 17);
      // Lo único sin cantidad son bloques que ya van por rounds.
      expect(await contar("SELECT count(*)::int AS n FROM bloque_elemento el JOIN rutina_bloque b ON b.id = el.bloque_id WHERE el.detalle = '' AND b.rounds IS NULL")).toBe(0);
      expect(await contar("SELECT count(*)::int AS n FROM rutina_bloque WHERE descripcion LIKE '6 vueltas%'")).toBe(1);
    });
  });

  it("si Mike ya tenía plan este mes, no lo toca", async () => {
    await conTurnos(
      `INSERT INTO plan_trabajo (id, gimnasio_id, coach_id, mes, estado) SELECT gen_random_uuid(), '${GIMNASIO}', id, to_char(now() AT TIME ZONE 'America/Mexico_City', 'YYYY-MM'), 'borrador' FROM coach WHERE usuario_id = '${MIKE}';`,
      async () => {
        expect(await contar("SELECT count(*)::int AS n FROM plan_trabajo WHERE estado = 'borrador'")).toBe(1);
        expect(await contar("SELECT count(*)::int AS n FROM plan_trabajo")).toBe(1);
        expect(await contar("SELECT count(*)::int AS n FROM plan_turno")).toBe(0);
        expect(await contar("SELECT count(*)::int AS n FROM rutina")).toBe(5);
      },
    );
  });
});
