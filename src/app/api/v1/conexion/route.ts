import { responder } from "../../../_servidor/conexion";
import { casosDeConexion } from "../../../_servidor/contenedor";
import { VERSION } from "../../../version";

export const dynamic = "force-dynamic";

/** Contrato v1: dice si la llave sirve y qué permite. Sin datos del gimnasio. */
export const GET = (peticion: Request) => responder(() => casosDeConexion().consultar.estado(peticion.headers.get("authorization"), VERSION));
