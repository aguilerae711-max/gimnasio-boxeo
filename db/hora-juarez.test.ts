import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { instanteEn } from "@/shared/domain/Zona";
import { baseConMigraciones } from "./pgliteDePrueba";

const GIMNASIO = "00000000-0000-4000-8000-000000000101";

it("el gimnasio queda en hora de Juárez y los eventos conservan la hora escrita", async () => {
  const db = await baseConMigraciones();
  try {
    await db.query(
      `INSERT INTO publicacion (id, gimnasio_id, tipo, titulo, audiencia, autor_id, inicio, fin)
       VALUES (gen_random_uuid(), $1, 'evento', 'Función de enero', 'todos', '00000000-0000-4000-8000-000000000201', $2, NULL),
              (gen_random_uuid(), $1, 'evento', 'Función de julio', 'todos', '00000000-0000-4000-8000-000000000201', $3, $4)`,
      [GIMNASIO, "2027-01-15T18:00:00-06:00", "2027-07-15T18:00:00-06:00", "2027-07-15T20:00:00-06:00"],
    );
    await db.exec(readFileSync(join(__dirname, "migrations", "0022_hora_de_juarez.sql"), "utf8"));
    const { rows } = await db.query<{ inicio: Date; fin: Date | null }>("SELECT inicio, fin FROM publicacion ORDER BY inicio");
    const zona = (await db.query<{ z: string }>("SELECT zona_horaria AS z FROM gimnasio WHERE id = $1", [GIMNASIO])).rows[0].z;
    expect(zona).toBe("America/Ciudad_Juarez");
    expect(rows.map((r) => [r.inicio, r.fin])).toEqual([
      [instanteEn(zona, "2027-01-15T18:00"), null],
      [instanteEn(zona, "2027-07-15T18:00"), instanteEn(zona, "2027-07-15T20:00")],
    ]);
  } finally {
    await db.close();
  }
}, 60_000);
