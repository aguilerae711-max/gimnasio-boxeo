/** Cronómetro del coach: por rounds o siguiendo su rutina, parte por parte. */
export interface Paso {
  tipo: "trabajo" | "descanso";
  segundos: number;
  round: number;
  de: number;
}
export interface ParteDeRutina {
  minutos: number;
  rounds: number | null;
}
export interface Ritmo {
  trabajo: number;
  descanso: number;
}

/** Rounds con su descanso en medio; el último no lleva descanso. */
export function pasosDeRounds(rounds: number, { trabajo, descanso }: Ritmo): Paso[] {
  return Array.from({ length: rounds }, (_, i) => [
    { tipo: "trabajo" as const, segundos: trabajo, round: i + 1, de: rounds },
    ...(i < rounds - 1 && descanso > 0 ? [{ tipo: "descanso" as const, segundos: descanso, round: i + 1, de: rounds }] : []),
  ]).flat();
}

/** Una parte por rounds se cuenta por rounds; una por minutos, corrida. */
export const pasosDeParte = (p: ParteDeRutina, ritmo: Ritmo): Paso[] =>
  p.rounds ? pasosDeRounds(p.rounds, ritmo) : [{ tipo: "trabajo", segundos: p.minutos * 60, round: 1, de: 1 }];

export const duracion = (pasos: readonly Paso[]) => pasos.reduce((s, p) => s + p.segundos, 0);

/** En qué paso va y cuánto le queda; null cuando terminó. */
export function pasoEn(pasos: readonly Paso[], transcurrido: number): { indice: number; quedan: number } | null {
  let fin = 0;
  for (let indice = 0; indice < pasos.length; indice++) {
    fin += pasos[indice].segundos;
    if (transcurrido < fin) return { indice, quedan: fin - transcurrido };
  }
  return null;
}

/**
 * Si empezaron tarde o una parte se alargó, recorta por igual lo que falta para terminar a la hora.
 * Nada desaparece: cada parte conserva al menos 1 round o 2 minutos. Nunca alarga.
 */
export function ajustar<P extends ParteDeRutina>(faltan: readonly P[], minutosDisponibles: number, ritmo: Ritmo): P[] {
  const minutosDe = (p: ParteDeRutina) => duracion(pasosDeParte(p, ritmo)) / 60;
  const total = faltan.reduce((s, p) => s + minutosDe(p), 0);
  if (total <= minutosDisponibles) return [...faltan];
  const factor = Math.max(0, minutosDisponibles) / total;
  return faltan.map((p) => {
    if (p.rounds) {
      const rounds = Math.max(1, Math.floor(p.rounds * factor));
      return { ...p, rounds, minutos: Math.ceil(minutosDe({ ...p, rounds })) };
    }
    return { ...p, minutos: Math.min(p.minutos, Math.max(2, Math.floor(p.minutos * factor))) };
  });
}

export const reloj = (segundos: number) => {
  const s = Math.max(0, Math.ceil(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
