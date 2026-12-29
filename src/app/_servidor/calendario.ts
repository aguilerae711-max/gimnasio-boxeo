import { enfoquePrincipal } from "@/modules/biblioteca/domain/Planes";
import { ordenEnSemana } from "@/modules/operacion/domain/Horario";
import { Fecha } from "@/shared/domain/Fecha";
import { casosDeBiblioteca, casosDeOperacion } from "./contenedor";

/**
 * Lo que muestra el calendario de rutinas: el mismo para coach, clientes y administración.
 * Cambia solo el alcance: un coach (y, para el cliente, su horario) o todos.
 */
export async function datosCalendario(
  sesion: { gimnasioId: string; zonaHoraria: string; permisos: readonly string[] },
  alcance: { coachId?: string; franjaId?: string; meses?: string[] },
) {
  const { consultas } = casosDeBiblioteca(sesion.permisos, sesion.zonaHoraria);
  const hoy = Fecha.hoyEn(sesion.zonaHoraria, new Date());
  const claves = alcance.meses ?? [hoy.mes, Fecha.de(`${hoy.mes}-01`).sumarMeses(1).mes];
  const [horario, ...porMes] = await Promise.all([
    casosDeOperacion(sesion.permisos, sesion.zonaHoraria).repositorio.horario(sesion.gimnasioId),
    ...claves.map((mes) => consultas.turnosConRutina(sesion.gimnasioId, mes, alcance.coachId ?? null)),
  ]);
  const meses = claves.map((mes, i) => ({ mes, turnos: porMes[i].filter((t) => !alcance.franjaId || t.franjaId === alcance.franjaId) }));
  const ids = [...new Set(meses.flatMap((m) => m.turnos.flatMap((t) => (t.rutinaId ? [t.rutinaId] : []))))];
  const rutinas = (await consultas.rutinasPorId(sesion.gimnasioId, ids)).map((r) => ({ ...r, enfoque: enfoquePrincipal(r.bloques) }));
  return { hoy: hoy.valor, dias: [...horario.dias].sort((a, b) => ordenEnSemana(a) - ordenEnSemana(b)), meses, rutinas };
}
