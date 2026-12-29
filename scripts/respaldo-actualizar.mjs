// Actualiza solo la imagen del respaldo nocturno y corre uno de prueba.
// No toca contraseñas ni secretos (eso lo hace seguridad:configurar, que renueva la contraseña de la base).
// Uso: npm run respaldo:actualizar
import { execSync } from "node:child_process";

const P = "gimnasio-boxeo-1656";
const R = "us-central1";
const IMAGEN = `${R}-docker.pkg.dev/${P}/cloud-run-source-deploy/respaldo-nocturno`;
const correr = (c) => execSync(c, { stdio: "inherit" });

correr(`gcloud builds submit respaldo --tag=${IMAGEN} --project=${P} --region=${R}`);
correr(`gcloud run jobs update respaldo-nocturno --image=${IMAGEN} --project=${P} --region=${R} --quiet`);
correr(`gcloud run jobs execute respaldo-nocturno --project=${P} --region=${R} --wait`);
console.log("\n✓ Respaldo actualizado; el de prueba terminó bien.\n");
