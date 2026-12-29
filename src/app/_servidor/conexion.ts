import "server-only";
import { FallaDeConexion } from "@/modules/seguimiento/application/Conexion";

const SIN_CACHE = { "Cache-Control": "no-store" };

/** Responde las consultas de /api/v1. Un fallo aquí no afecta al resto de la app y nunca revela detalles internos. */
export async function responder(consulta: () => Promise<unknown>): Promise<Response> {
  try {
    return Response.json(await consulta(), { headers: SIN_CACHE });
  } catch (e) {
    if (e instanceof FallaDeConexion) {
      const extra: Record<string, string> =
        e.estado === 429 ? { "Retry-After": "3600" } : e.estado === 401 ? { "WWW-Authenticate": "Bearer" } : {};
      return Response.json({ error: e.codigo, mensaje: e.message }, { status: e.estado, headers: { ...SIN_CACHE, ...extra } });
    }
    console.error("Conexión de seguimiento:", e instanceof Error ? e.message : "error desconocido");
    return Response.json({ error: "no_disponible", mensaje: "Intenta de nuevo en 15 minutos." }, { status: 503, headers: { ...SIN_CACHE, "Retry-After": "900" } });
  }
}
