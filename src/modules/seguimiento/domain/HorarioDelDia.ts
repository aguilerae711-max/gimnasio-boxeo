import { nombreEnDia, partesConHora } from "@/modules/biblioteca/domain/Planes";
import { NOMBRE_DIA } from "@/modules/operacion/domain/Horario";

/**
 * Horario de un día para supervisión, dentro del contrato v1: qué coach está en cada turno y qué parte de su rutina toca a cada hora.
 * Es lo planeado, no lo que ocurrió. Lleva cuántos clientes tienen ese horario, nunca sus nombres ni si asistieron.
 */
export interface DatosDelHorario {
  /** El gimnasio opera ese día de la semana. */
  abre: boolean;
  turnos: {
    inicio: string;
    fin: string;
    coach: string | null;
    clientes: number;
    rutina: string | null;
    partes: { tipo: string; minutos: number; rounds: number | null; ejercicios: string[] }[];
  }[];
}

export function armarHorario(d: DatosDelHorario, fecha: string, zonaHoraria: string, generadoEn: Date) {
  const dia = new Date(`${fecha}T12:00:00Z`).getUTCDay();
  return {
    contrato: "v1" as const,
    fecha,
    dia: NOMBRE_DIA[dia].toLowerCase(),
    generadoEn: generadoEn.toISOString().replace(/\.\d{3}Z$/, "Z"),
    zonaHoraria,
    abre: d.abre,
    turnos: (d.abre ? d.turnos : []).map((t) => ({
      inicio: t.inicio,
      fin: t.fin,
      coach: t.coach ?? "Sin apodo",
      clientesAsignados: t.clientes,
      rutina: t.rutina === null ? null : nombreEnDia(t.rutina, dia),
      partes: partesConHora(t.partes, t).map((p) => ({ desde: p.desde, hasta: p.hasta, pilar: p.tipo, rounds: p.rounds, ejercicios: p.ejercicios })),
    })),
  };
}

export type HorarioDelDia = ReturnType<typeof armarHorario>;
