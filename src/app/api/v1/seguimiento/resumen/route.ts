import { responder } from "../../../../_servidor/conexion";
import { casosDeConexion } from "../../../../_servidor/contenedor";

export const dynamic = "force-dynamic";

/** Contrato v1: resumen del gimnasio y de cada coach al cierre de un día. Sin fecha, el de ayer. */
export const GET = (peticion: Request) =>
  responder(() => casosDeConexion().consultar.resumen(peticion.headers.get("authorization"), new URL(peticion.url).searchParams.get("fecha")));
