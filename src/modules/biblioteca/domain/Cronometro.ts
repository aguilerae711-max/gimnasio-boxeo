/** Campana del coach: libre por rounds, o junto con el programa del turno según la hora. */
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

/** En qué parte de la rutina va el turno según la hora; null antes de empezar, al terminar la rutina o al acabar el turno. */
export function parteEnPrograma(partes: readonly { minutos: number }[], turno: { inicio: number; fin: number }, segundoDelDia: number): { indice: number; van: number; quedan: number } | null {
  let desde = turno.inicio;
  for (let indice = 0; indice < partes.length; indice++) {
    const hasta = Math.min(turno.fin, desde + partes[indice].minutos * 60);
    if (segundoDelDia >= desde && segundoDelDia < hasta) return { indice, van: segundoDelDia - desde, quedan: hasta - segundoDelDia };
    desde = hasta;
  }
  return null;
}

/** Segundos desde la medianoche en la zona del gimnasio. */
export function segundoDelDia(zonaHoraria: string, ms: number): number {
  const [h, m, s] = new Intl.DateTimeFormat("en-GB", { timeZone: zonaHoraria, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(ms).split(":").map(Number);
  return h * 3600 + m * 60 + s + (ms % 1000) / 1000;
}

export const reloj = (segundos: number) => {
  const s = Math.max(0, Math.ceil(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
