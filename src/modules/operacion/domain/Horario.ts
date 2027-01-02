import { ErrorDeDominio } from "@/shared/domain/ErrorDeDominio";

export const NOMBRE_DIA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"] as const;

/** Lugar del día en la semana: el lunes es 0 y el domingo 6. */
export const ordenEnSemana = (dia: number) => (dia + 6) % 7;

export const aMinutos = (hora: string) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));
export const aHora = (minutos: number) => `${String(Math.floor(minutos / 60) % 24).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;

/** "18:25" en la zona del gimnasio. */
export const horaEn = (zonaHoraria: string, ahora: Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: zonaHoraria, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(ahora);

export function momentoDelTurno(t: { inicio: string; fin: string }, ahora: string): "ahora" | "sigue" | "termino" {
  return ahora < t.inicio ? "sigue" : ahora < t.fin ? "ahora" : "termino";
}

/** Los turnos de un día por horario, de la mañana a la noche; en cada uno, los coaches que lo dan. */
export function porHorario<T extends { inicio: string; fin: string }>(turnos: readonly T[]): { inicio: string; fin: string; turnos: T[] }[] {
  const g = new Map<string, { inicio: string; fin: string; turnos: T[] }>();
  for (const t of turnos) {
    const clave = `${t.inicio}-${t.fin}`;
    const actual = g.get(clave) ?? { inicio: t.inicio, fin: t.fin, turnos: [] };
    actual.turnos.push(t);
    g.set(clave, actual);
  }
  return [...g.values()].sort((a, b) => a.inicio.localeCompare(b.inicio) || a.fin.localeCompare(b.fin));
}

export interface Franja {
  id: string;
  inicio: string; // "08:00"
  fin: string; // "10:00"
}

export interface AsignacionDeTurno {
  id: string;
  coachId: string;
  franjaId: string;
  diaSemana: number;
  cupoMax: number | null;
}

/**
 * El horario vigente del gimnasio: qué días opera, sus franjas y qué coaches dan cada turno.
 * Varios coaches pueden compartir un día y franja; el mismo coach no se repite en la misma celda.
 */
export class Horario {
  constructor(
    readonly dias: readonly number[],
    readonly franjas: readonly Franja[],
    readonly asignaciones: readonly AsignacionDeTurno[],
  ) {}

  validarNueva(nueva: { coachId: string; franjaId: string; diaSemana: number; cupoMax: number | null }): void {
    if (!this.dias.includes(nueva.diaSemana)) {
      throw new ErrorDeDominio("dia_cerrado", `El gimnasio no abre el ${NOMBRE_DIA[nueva.diaSemana]?.toLowerCase() ?? "día indicado"}.`);
    }
    if (!this.franjas.some((f) => f.id === nueva.franjaId)) {
      throw new ErrorDeDominio("franja_invalida", "Esa franja no existe o está desactivada.");
    }
    if (this.asignaciones.some((a) => a.coachId === nueva.coachId && a.franjaId === nueva.franjaId && a.diaSemana === nueva.diaSemana)) {
      throw new ErrorDeDominio("turno_repetido", "Ese coach ya tiene ese turno.");
    }
    if (nueva.cupoMax !== null && (!Number.isInteger(nueva.cupoMax) || nueva.cupoMax < 1 || nueva.cupoMax > 100)) {
      throw new ErrorDeDominio("cupo_invalido", "El cupo debe ser un número entre 1 y 100, o dejarse vacío.");
    }
  }

  /** Días en que un coach da clase en una franja: así se sabe cuándo entrena su cliente. */
  diasDe(coachId: string, franjaId: string): number[] {
    return this.asignaciones
      .filter((a) => a.coachId === coachId && a.franjaId === franjaId)
      .map((a) => a.diaSemana)
      .sort((a, b) => a - b);
  }

  turnosDe(coachId: string): AsignacionDeTurno[] {
    const inicio = (t: AsignacionDeTurno) => this.franja(t.franjaId)?.inicio ?? "";
    return this.asignaciones
      .filter((a) => a.coachId === coachId)
      .sort((a, b) => ordenEnSemana(a.diaSemana) - ordenEnSemana(b.diaSemana) || inicio(a).localeCompare(inicio(b)));
  }

  franja(franjaId: string): Franja | undefined {
    return this.franjas.find((f) => f.id === franjaId);
  }
}

/** "Lunes, Miércoles y Viernes" */
export function listaDeDias(dias: readonly number[]): string {
  const nombres = dias.map((d) => NOMBRE_DIA[d]);
  const seguidos = dias.length > 2 && dias.every((d, i) => i === 0 || ordenEnSemana(d) === ordenEnSemana(dias[i - 1]) + 1);
  if (seguidos) return `${nombres[0]} a ${nombres.at(-1)}`;
  return nombres.length <= 1 ? (nombres[0] ?? "") : `${nombres.slice(0, -1).join(", ")} y ${nombres.at(-1)}`;
}
