import { responder } from "../../../../_servidor/conexion";
import { casosDeConexion } from "../../../../_servidor/contenedor";

export const dynamic = "force-dynamic";

/** Contrato v1: turnos de un día con su coach y su rutina por horas. Sin fecha, el de hoy. */
export const GET = (peticion: Request) =>
  responder(() => casosDeConexion().consultar.horario(peticion.headers.get("authorization"), new URL(peticion.url).searchParams.get("fecha")));
