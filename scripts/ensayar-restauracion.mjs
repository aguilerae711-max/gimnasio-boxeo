// Ensaya la restauración de un respaldo en una base VACÍA y aparte, y revisa que quede utilizable.
// Nunca restaura sobre una base con tablas, así que no puede pisar producción.
// Uso: RESTAURAR_EN=postgres://... node scripts/ensayar-restauracion.mjs respaldo.sql.gz
// Requiere psql y que la base destino tenga el rol app_gimnasio (en una rama de Neon ya viene).
import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { pipeline } from "node:stream/promises";
import { createGunzip } from "node:zlib";
import postgres from "postgres";

const archivo = process.argv[2];
const url = process.env.RESTAURAR_EN;
if (!archivo || !url) {
  console.error("Uso: RESTAURAR_EN=postgres://... node scripts/ensayar-restauracion.mjs respaldo.sql.gz");
  process.exit(1);
}
const sql = postgres(url, { max: 1, onnotice: () => {} });
try {
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM pg_tables WHERE schemaname = 'public'`;
  if (n > 0) throw new Error(`La base destino ya tiene ${n} tablas. Usa una vacía.`);
  const [rol] = await sql`SELECT 1 FROM pg_roles WHERE rolname = 'app_gimnasio'`;
  if (!rol) throw new Error("Falta el rol app_gimnasio en la base destino.");

  const inicio = Date.now();
  const psql = spawn("psql", [url, "-X", "-q", "-v", "ON_ERROR_STOP=1", "--single-transaction"], { stdio: ["pipe", "ignore", "inherit"] });
  const fin = new Promise((ok, mal) => psql.on("error", mal).on("close", ok));
  // Neon incluye permisos de sus roles internos, que nadie más puede aplicar: esas líneas se omiten.
  async function* sinRolesInternos(entrada) {
    for await (const linea of createInterface({ input: entrada, crlfDelay: Infinity })) {
      if (!/^ALTER DEFAULT PRIVILEGES FOR ROLE "?cloud_admin"? /.test(linea)) yield `${linea}\n`;
    }
  }
  await pipeline(createReadStream(archivo), createGunzip(), sinRolesInternos, psql.stdin);
  if ((await fin) !== 0) throw new Error("psql no pudo restaurar el respaldo.");

  const tablas = await sql`SELECT tablename AS t FROM pg_tables WHERE schemaname = 'public' ORDER BY 1`;
  let filas = 0;
  for (const { t } of tablas) filas += (await sql`SELECT count(*)::int AS n FROM public.${sql(t)}`)[0].n;
  const [r] = await sql`
    SELECT (SELECT count(*)::int FROM public.schema_migraciones) AS migraciones,
           (SELECT count(*)::int FROM pg_policies WHERE schemaname = 'public') AS politicas,
           has_table_privilege('app_gimnasio', 'public.cliente', 'SELECT') AS lee,
           has_table_privilege('app_gimnasio', 'public.auditoria', 'DELETE') AS borra_auditoria,
           has_table_privilege('app_gimnasio', 'public.rol_permiso', 'INSERT') AS se_da_permisos`;
  // Como la app: sin gimnasio elegido no debe ver a ningún cliente.
  // En Neon la cuenta dueña no puede actuar como la app: se le permite solo en esta transacción, que se deshace.
  let sinGimnasio = null;
  const deshacer = new Error("deshacer");
  await sql
    .begin(async (tx) => {
      await tx`GRANT app_gimnasio TO CURRENT_USER WITH SET TRUE`;
      await tx`SET LOCAL ROLE app_gimnasio`;
      sinGimnasio = (await tx`SELECT count(*)::int AS n FROM public.cliente`)[0].n;
      throw deshacer;
    })
    .catch((e) => {
      if (e !== deshacer) throw e;
    });
  console.log(`Restaurado en ${((Date.now() - inicio) / 1000).toFixed(1)} s: ${tablas.length} tablas, ${filas} filas, ${r.migraciones} migraciones, ${r.politicas} políticas RLS.`);
  if (!r.lee || r.borra_auditoria || r.se_da_permisos || r.politicas === 0 || sinGimnasio !== 0) {
    throw new Error(`Los permisos no quedaron bien: ${JSON.stringify({ ...r, sinGimnasio })}`);
  }
  console.log("✓ La base restaurada es utilizable y respeta los permisos de la app.");
} catch (e) {
  console.error(`✗ ${e.message}`);
  process.exitCode = 1;
} finally {
  await sql.end();
}
