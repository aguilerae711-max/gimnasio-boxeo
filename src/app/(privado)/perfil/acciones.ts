"use server";

import { revalidatePath } from "next/cache";
import { casosDeAcceso, casosDeClientes, casosDeOperacion } from "../../_servidor/contenedor";
import { esSuperadministrador, mensajeDeError, requerirSesion, type EstadoFormulario } from "../../_servidor/sesion";

const texto = (datos: FormData, campo: string) => String(datos.get(campo) ?? "");

export async function inscribirmeComoCliente(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await requerirSesion();
  try {
    const r = await casosDeClientes()
      .inscribirme(sesion.permisos)
      .ejecutar(sesion, { coachId: texto(datos, "coachId"), sexo: texto(datos, "sexo") as "F" | "M" | "", aceptaReglamento: datos.get("reglamento") === "si", aceptaPrivacidad: datos.get("privacidad") === "si", quiereSparring: datos.get("sparring") === "si" });
    revalidatePath("/", "layout");
    return {
      ok:
        r.estado === "activo"
          ? "Listo: ya tienes «Entreno» arriba del menú. Asígnate tu horario desde tu ficha en Personas → Clientes."
          : "Listo: tu inscripción quedó por aprobar en la administración.",
    };
  } catch (e) {
    return { error: mensajeDeError(e) };
  }
}

/** Lo usa el cliente para su perfil y la administración desde la ficha del cliente. */
export async function guardarPerfilCliente(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await requerirSesion();
  const valores = {
    fechaNacimiento: texto(datos, "fechaNacimiento"),
    contactoEmergencia: texto(datos, "contactoEmergencia"),
    notasMedicas: texto(datos, "notasMedicas"),
    tutor: texto(datos, "tutor"),
    sexo: texto(datos, "sexo") as "F" | "M" | "",
  };
  try {
    await casosDeOperacion(sesion.permisos, sesion.zonaHoraria).perfilCliente().ejecutar(sesion, texto(datos, "clienteId"), valores);
  } catch (e) {
    return { error: mensajeDeError(e), valores };
  }
  revalidatePath("/perfil");
  revalidatePath("/admin/clientes/[id]", "page");
  return { ok: "Perfil guardado." };
}

export async function elegirHorario(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await requerirSesion();
  const operacion = casosDeOperacion(sesion.permisos, sesion.zonaHoraria);
  try {
    const yo = await operacion.consultas.clienteDelUsuario(sesion.gimnasioId, sesion.usuarioId);
    await operacion.elegirHorario.ejecutar(sesion, yo?.clienteId ?? "", String(datos.get("franja") ?? ""));
  } catch (e) {
    return { error: mensajeDeError(e) };
  }
  ["/cliente", "/coach", "/coach/clientes", "/coach/plan", "/admin"].forEach((r) => revalidatePath(r));
  return { ok: "Listo." };
}

export async function aceptarPrivacidad(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await requerirSesion();
  if (datos.get("privacidad") !== "si") return { error: "Marca la casilla para aceptar el aviso." };
  try {
    await casosDeClientes().aceptarPrivacidad.ejecutar(sesion);
  } catch (e) {
    return { error: mensajeDeError(e) };
  }
  revalidatePath("/cliente");
  return { ok: "Gracias." };
}

export async function cambiarMiUsuario(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await requerirSesion();
  try {
    const usuario = await (await casosDeAcceso()).cambiarUsuario.ejecutar(sesion, texto(datos, "usuario"));
    revalidatePath("/perfil");
    return { ok: usuario ? `Listo: ya puedes entrar como ${usuario}.` : "Quitaste tu usuario; entras con tu correo." };
  } catch (e) {
    return { error: mensajeDeError(e) };
  }
}

export async function guardarPerfilCoach(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await requerirSesion();
  try {
    await casosDeOperacion(sesion.permisos, sesion.zonaHoraria).perfilCoach.ejecutar(sesion, {
      bio: texto(datos, "bio"),
      especialidad: texto(datos, "especialidad"),
    });
  } catch (e) {
    return { error: mensajeDeError(e) };
  }
  revalidatePath("/perfil");
  return { ok: "Perfil guardado. Así apareces en la página pública." };
}

/** Quien administra y también da clases se suma como coach con su misma cuenta. */
export async function tambienDoyClases(_: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const sesion = await requerirSesion();
  if (!sesion.roles.includes("admin") || esSuperadministrador(sesion)) return { error: "Esta opción es para quien administra el gimnasio." };
  try {
    await (await casosDeAcceso()).tambienDoyClases(sesion.permisos).ejecutar(sesion, { apodo: texto(datos, "apodo") });
  } catch (e) {
    return { error: mensajeDeError(e) };
  }
  revalidatePath("/", "layout");
  return { ok: "Listo: ya tienes «Doy clases» arriba del menú, con tu enlace para invitar clientes." };
}
