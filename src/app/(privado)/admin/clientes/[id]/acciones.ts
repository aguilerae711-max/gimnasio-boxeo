"use server";

import { revalidatePath } from "next/cache";
import { casosDeBajas, casosDeOperacion } from "../../../../_servidor/contenedor";
import { mensajeDeError, requerirSesion, type EstadoFormulario } from "../../../../_servidor/sesion";

const texto = (datos: FormData, campo: string) => String(datos.get(campo) ?? "").trim();

export async function reasignarCliente(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await requerirSesion("cliente.asignar");
  const clienteId = texto(datos, "clienteId");
  try {
    await casosDeOperacion(sesion.permisos, sesion.zonaHoraria).asignarCliente.ejecutar(sesion, {
      clienteId,
      coachId: texto(datos, "coachId"),
      franjaId: texto(datos, "franjaId") || null,
      motivo: texto(datos, "motivo"),
    });
  } catch (e) {
    return { error: mensajeDeError(e) };
  }
  revalidatePath(`/admin/clientes/${clienteId}`);
  revalidatePath("/admin", "layout");
  return { ok: "Cambio guardado." };
}

export async function darDeBajaCliente(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await requerirSesion("cliente.aprobar");
  const motivo = texto(datos, "motivo");
  try {
    await casosDeBajas(sesion.permisos).bajaDeCliente.ejecutar(sesion, texto(datos, "clienteId"), motivo);
  } catch (e) {
    return { error: mensajeDeError(e), valores: { motivo } };
  }
  revalidatePath("/admin", "layout");
  return { ok: "Baja registrada." };
}

export async function reactivarCliente(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await requerirSesion("cliente.aprobar");
  try {
    await casosDeBajas(sesion.permisos).reactivarCliente.ejecutar(sesion, texto(datos, "clienteId"), texto(datos, "coachId"));
  } catch (e) {
    return { error: mensajeDeError(e) };
  }
  revalidatePath("/admin", "layout");
  return { ok: "Cliente reactivado." };
}
