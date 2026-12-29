import { enfoquePrincipal } from "@/modules/biblioteca/domain/Planes";
import { ordenEnSemana } from "@/modules/operacion/domain/Horario";
import { Fecha } from "@/shared/domain/Fecha";
import { casosDeBiblioteca, casosDeOperacion } from "./contenedor";

/**
 * Lo que muestra el calendario de rutinas: el mismo para coach, clientes y administración.
 * Cambia solo el alcance: un coach (y, para el cliente, su horario) o todos.
 * Los nombres de los clientes solo se piden para el coach y la administración.
 */
export async function datosCalendario(
  sesion: { gimnasioId: string; zonaHoraria: string; permisos: readonly string[] },
  alcance: { coachId?: string; franjaId?: string; meses?: string[]; conClientes?: boolean },
) {
  const { consultas } = casosDeBiblioteca(sesion.permisos, sesion.zonaHoraria);
  const operacion = casosDeOperacion(sesion.permisos, sesion.zonaHoraria);
  const hoy = Fecha.hoyEn(sesion.zonaHoraria, new Date());
  const claves = alcance.meses ?? [hoy.mes, Fecha.de(`${hoy.mes}-01`).sumarMeses(1).mes];
  const [horario, clientes, ...porMes] = await Promise.all([
    operacion.repositorio.horario(sesion.gimnasioId),
    alcance.conClientes ? operacion.consultas.clientesPorTurno(sesion.gimnasioId, alcance.coachId ?? null) : [],
    ...claves.map((mes) => consultas.turnosConRutina(sesion.gimnasioId, mes, alcance.coachId ?? null)),
  ]);
  const nombres = (t: { coachId: string; franjaId: string }) =>
    alcance.conClientes ? clientes.filter((c) => c.coachId === t.coachId && c.franjaId === t.franjaId).map((c) => c.nombre) : undefined;
  const meses = claves.map((mes, i) => ({
    mes,
    turnos: porMes[i].filter((t) => !alcance.franjaId || t.franjaId === alcance.franjaId).map((t) => ({ ...t, clientes: nombres(t) })),
  }));
  const ids = [...new Set(meses.flatMap((m) => m.turnos.flatMap((t) => (t.rutinaId ? [t.rutinaId] : []))))];
  const rutinas = (await consultas.rutinasPorId(sesion.gimnasioId, ids)).map((r) => ({ ...r, enfoque: enfoquePrincipal(r.bloques) }));
  return { hoy: hoy.valor, dias: [...horario.dias].sort((a, b) => ordenEnSemana(a) - ordenEnSemana(b)), meses, rutinas };
}

export type DatosCalendario = Awaited<ReturnType<typeof datosCalendario>>;
