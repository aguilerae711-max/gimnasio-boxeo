// Permisos mínimos en Google Cloud (repetirlo es seguro):
//   · app-gimnasio: con esta cuenta corre la app. Solo lee sus dos secretos y guarda y lee comprobantes.
//   · cuenta predeterminada de Compute: solo construye la imagen al publicar.
// Uso: npm run seguridad:permisos               da los permisos mínimos
//      npm run seguridad:permisos -- --retirar  además quita los de sobra a la cuenta predeterminada
//                                               (solo cuando la versión publicada ya corre como app-gimnasio)
import { execSync } from "node:child_process";

const P = "gimnasio-boxeo-1656";
const R = "us-central1";
const APP = `app-gimnasio@${P}.iam.gserviceaccount.com`;

const leer = (c) => execSync(c, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const NUMERO = leer(`gcloud projects describe ${P} --format=value(projectNumber)`);
const COMPUTE = `${NUMERO}-compute@developer.gserviceaccount.com`;

/** Cada recurso con permisos propios y cómo nombrarlo en gcloud. */
const secreto = (n) => ({ cmd: "gcloud secrets", id: `${n} --project=${P}`, sinCondicion: " --condition=None", nombre: `secreto ${n}` });
const bucket = (n) => ({ cmd: "gcloud storage buckets", id: `gs://${n}`, nombre: `bucket ${n}` });
const repositorio = { cmd: "gcloud artifacts repositories", id: `cloud-run-source-deploy --location=${R} --project=${P}`, nombre: "repositorio de imágenes" };
const proyecto = { cmd: "gcloud projects", id: P, sinCondicion: " --condition=None", nombre: "proyecto" };

function tiene({ cmd, id }, cuenta, rol) {
  const { bindings = [] } = JSON.parse(leer(`${cmd} get-iam-policy ${id} --format=json`));
  return bindings.some((b) => b.role === rol && b.members.includes(`serviceAccount:${cuenta}`));
}
function dar(recurso, cuenta, rol) {
  if (!tiene(recurso, cuenta, rol)) leer(`${recurso.cmd} add-iam-policy-binding ${recurso.id} --member=serviceAccount:${cuenta} --role=${rol}${recurso.sinCondicion ?? ""} --quiet`);
  console.log(`✓ ${cuenta.split("@")[0]}: ${rol} en ${recurso.nombre}`);
}
function quitar(recurso, cuenta, rol) {
  if (!tiene(recurso, cuenta, rol)) return;
  leer(`${recurso.cmd} remove-iam-policy-binding ${recurso.id} --member=serviceAccount:${cuenta} --role=${rol}${recurso.sinCondicion ?? ""} --quiet`);
  console.log(`− ${cuenta.split("@")[0]}: ${rol} en ${recurso.nombre}`);
}

const LEER_SECRETO = "roles/secretmanager.secretAccessor";

if (!leer(`gcloud iam service-accounts list --project=${P} --format=value(email)`).split(/\s+/).includes(APP)) {
  leer(`gcloud iam service-accounts create app-gimnasio --project=${P} --display-name="App en Cloud Run"`);
}
dar(secreto("database-url-app"), APP, LEER_SECRETO);
dar(secreto("clave-datos"), APP, LEER_SECRETO);
// Crear y leer comprobantes; sin permiso para borrarlos ni reemplazarlos.
dar(bucket(`${P}-archivos`), APP, "roles/storage.objectCreator");
dar(bucket(`${P}-archivos`), APP, "roles/storage.objectViewer");

dar(proyecto, COMPUTE, "roles/logging.logWriter");
dar(repositorio, COMPUTE, "roles/artifactregistry.writer");
dar(bucket(`run-sources-${P}-${R}`), COMPUTE, "roles/storage.objectViewer");
dar(bucket(`${P}_cloudbuild`), COMPUTE, "roles/storage.objectViewer");

if (process.argv.includes("--retirar")) {
  const actual = leer(`gcloud run services describe gimnasio-boxeo --project=${P} --region=${R} --format=value(spec.template.spec.serviceAccountName)`);
  if (actual !== APP) {
    console.error(`\n✗ La app todavía corre como ${actual}. Publica primero; no se quitó nada.\n`);
    process.exit(1);
  }
  quitar(proyecto, COMPUTE, "roles/editor");
  for (const s of ["database-url", "database-url-app", "clave-datos"]) quitar(secreto(s), COMPUTE, LEER_SECRETO);
}
