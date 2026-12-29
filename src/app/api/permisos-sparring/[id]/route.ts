import { casosDeSparring } from "../../../_servidor/contenedor";
import { sesionActual } from "../../../_servidor/sesion";

export const dynamic = "force-dynamic";

/** El permiso firmado solo lo ven la administración y el coach de ese cliente. Nunca hay enlace público al archivo. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const sesion = await sesionActual();
  if (!sesion?.gimnasioId) return new Response("Inicia sesión.", { status: 401 });
  const { id } = await params;
  const archivo = /^[0-9a-f-]{36}$/i.test(id) ? await casosDeSparring(sesion.permisos).permiso.foto({ usuarioId: sesion.usuarioId, gimnasioId: sesion.gimnasioId }, id) : null;
  if (!archivo) return new Response("No encontrado.", { status: 404 });
  return new Response(Buffer.from(archivo.contenido), {
    headers: { "Content-Type": archivo.tipo, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
