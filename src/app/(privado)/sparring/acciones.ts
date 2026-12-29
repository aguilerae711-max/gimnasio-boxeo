"use server";

import { revalidatePath } from "next/cache";
import { casosDeSparring } from "../../_servidor/contenedor";
import { mensajeDeError, requerirSesion, type EstadoFormulario } from "../../_servidor/sesion";

async function hacer(datos: FormData, ok: string, accion: (p: ReturnType<typeof casosDeSparring>["permiso"], sesion: Awaited<ReturnType<typeof requerirSesion>>, clienteId: string) => Promise<void>): Promise<EstadoFormulario> {
  const sesion = await requerirSesion();
  try {
    await accion(casosDeSparring(sesion.permisos).permiso, sesion, String(datos.get("clienteId") ?? ""));
  } catch (e) {
    return { error: mensajeDeError(e) };
  }
  ["/coach", "/admin"].forEach((r) => revalidatePath(r));
  revalidatePath("/admin/clientes/[id]", "page");
  return { ok };
}

export async function subirPermiso(_: EstadoFormulario, datos: FormData) {
  const foto = datos.get("foto");
  const archivo = foto instanceof File && foto.size > 0 ? { contenido: new Uint8Array(await foto.arrayBuffer()), tipo: foto.type } : null;
  return hacer(datos, "Permiso guardado. Entrega el papel en la administración.", (p, sesion, id) => p.subir(sesion, id, archivo));
}

export async function recibirPermiso(_: EstadoFormulario, datos: FormData) {
  return hacer(datos, "Papel recibido.", (p, sesion, id) => p.recibir(sesion, id));
}

export async function quitarPermiso(_: EstadoFormulario, datos: FormData) {
  return hacer(datos, "Permiso quitado.", (p, sesion, id) => p.quitar(sesion, id));
}
