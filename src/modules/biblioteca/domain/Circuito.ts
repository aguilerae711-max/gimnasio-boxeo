/** Reparte al grupo por estaciones cuando una parte usa equipo del que hay poco (una sola barra, por ejemplo). */
import { pasosDeParte, pasosDeRounds, type ParteDeRutina, type Paso, type Ritmo } from "./Cronometro";

export interface EquipoLimitado {
  id: string;
  nombre: string;
  cantidad: number;
}
export interface EjercicioDeParte {
  nombre: string;
  detalle: string;
  equipo: EquipoLimitado | null;
}
export interface Estacion {
  /** null: sin equipo limitado. */
  equipo: EquipoLimitado | null;
  ejercicios: EjercicioDeParte[];
}

/** Los que se turnan un mismo equipo sin enfriarse: uno trabaja y dos descansan o ayudan. */
export const POR_EQUIPO = 3;
/** Con esto se completan las estaciones: hay espacio y costales de sobra. */
export const RELLENO = ["Costal", "Sombra", "Saltar la cuerda", "Lagartijas", "Plancha"];
const MAX_ESTACIONES = 8;
const DESCANSO_MINIMO = 30;
const TRABAJO_MINIMO = 45;

/**
 * Estaciones de la parte, o null si no hacen falta: nada es limitado o alcanza turnándose.
 * Todo lo que usa el mismo equipo queda en una sola estación, así nunca lo piden dos equipos a la vez.
 */
export function armarCircuito(ejercicios: readonly EjercicioDeParte[], personas: number): Estacion[] | null {
  const limitadas = new Map<string, Estacion>();
  for (const e of ejercicios) {
    if (!e.equipo) continue;
    const s = limitadas.get(e.equipo.id) ?? { equipo: e.equipo, ejercicios: [] };
    s.ejercicios.push(e);
    limitadas.set(e.equipo.id, s);
  }
  if (limitadas.size === 0) return null;
  const caben = POR_EQUIPO * Math.min(...[...limitadas.values()].map((s) => s.equipo!.cantidad));
  if (personas <= caben) return null;

  const total = Math.min(Math.max(Math.ceil(personas / caben), limitadas.size + 1), Math.max(MAX_ESTACIONES, limitadas.size + 1));
  const sinLimite = ejercicios.filter((e) => !e.equipo);
  const usados = new Set(sinLimite.map((e) => e.nombre));
  const relleno = RELLENO.filter((n) => !usados.has(n)).map((nombre) => ({ nombre, detalle: "", equipo: null }));
  const cuantas = total - limitadas.size;
  while (sinLimite.length < cuantas) sinLimite.push(relleno.shift() ?? { nombre: "Sombra", detalle: "", equipo: null });
  const libres: Estacion[] = Array.from({ length: cuantas }, (_, i) => ({ equipo: null, ejercicios: sinLimite.filter((_, k) => k % cuantas === i) }));

  // Alterna: después de la barra toca algo sin ella.
  const conEquipo = [...limitadas.values()];
  const orden: Estacion[] = [];
  while (conEquipo.length || libres.length) orden.push(...conEquipo.splice(0, 1), ...libres.splice(0, 1));
  return orden;
}

/** Cada quien pasa por todas las estaciones las mismas veces, dentro del tiempo de la parte. */
export function pasosDeCircuito(p: ParteDeRutina, estaciones: number, ritmo: Ritmo): Paso[] {
  const descanso = Math.max(DESCANSO_MINIMO, ritmo.descanso);
  if (p.rounds) return pasosDeRounds(Math.max(1, Math.floor(p.rounds / estaciones)) * estaciones, { trabajo: ritmo.trabajo, descanso });
  const tiempo = p.minutos * 60 + descanso;
  const rounds = Math.max(1, Math.round(tiempo / (estaciones * (ritmo.trabajo + descanso)))) * estaciones;
  const cabe = Math.floor((tiempo / rounds - descanso) / 15) * 15;
  return pasosDeRounds(rounds, { trabajo: Math.max(TRABAJO_MINIMO, Math.min(ritmo.trabajo, cabe)), descanso });
}

export const pasosDe = (p: ParteDeRutina, circuito: readonly Estacion[] | null, ritmo: Ritmo) =>
  circuito ? pasosDeCircuito(p, circuito.length, ritmo) : pasosDeParte(p, ritmo);

/** Equipo (1, 2, 3…) que está en la estación durante ese round; en cada cambio avanza a la siguiente. */
export const equipoEn = (estacion: number, round: number, estaciones: number) => ((((estacion - (round - 1)) % estaciones) + estaciones) % estaciones) + 1;

/** Cuántas personas tiene cada equipo; el que llega entra al más corto. */
export const tamanos = (personas: number, equipos: number) => Array.from({ length: equipos }, (_, i) => Math.floor(personas / equipos) + (i < personas % equipos ? 1 : 0));
export const equipoParaElQueLlega = (personas: number, equipos: number) => (personas % equipos) + 1;

/** Lo que se hace en la estación en ese round: sus ejercicios se reparten entre las vueltas. */
export function tocaEn(s: Estacion, round: number, estaciones: number, rounds: number): EjercicioDeParte[] {
  const vueltas = Math.max(1, Math.ceil(rounds / estaciones));
  const vuelta = Math.floor((round - 1) / estaciones);
  const tocan = s.ejercicios.filter((_, k) => k % vueltas === vuelta);
  return tocan.length ? tocan : [s.ejercicios[vuelta % s.ejercicios.length]];
}
