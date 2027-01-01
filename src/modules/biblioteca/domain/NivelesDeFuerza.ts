import { ErrorDeDominio } from "@/shared/domain/ErrorDeDominio";

export type Rama = "M" | "F";
/** Cada nivel y a qué porcentaje de quienes registran su marca supera. */
export const NIVELES_DE_FUERZA = [
  { nombre: "Principiante", supera: 5 },
  { nombre: "Novato", supera: 20 },
  { nombre: "Intermedio", supera: 50 },
  { nombre: "Avanzado", supera: 80 },
  { nombre: "Élite", supera: 95 },
] as const;

type Cinco = readonly [number, number, number, number, number];
/** `peso`: veces el peso corporal en una repetición máxima. `reps`: repeticiones seguidas; 0 quiere decir "menos de 1". */
export interface TablaDeNiveles {
  nombre: string;
  mide: "peso" | "reps";
  M: Cinco;
  F: Cinco;
  /** Parte final de la dirección en StrengthLevel. */
  pagina: string;
}

/**
 * Niveles publicados por StrengthLevel (strengthlevel.com/strength-standards), consultados el 1 de enero de 2027.
 * Son de gente que entrena en gimnasio y registra sus marcas, no de boxeadores. Se copian tal cual: si cambian, se actualiza la fecha.
 */
export const FUENTE_NIVELES = { nombre: "StrengthLevel", fecha: "enero de 2027", url: "https://strengthlevel.com/strength-standards/" };
export const TABLAS_DE_NIVELES = {
  sentadilla: { nombre: "Sentadilla con barra", mide: "peso", M: [0.75, 1.25, 1.75, 2.25, 2.75], F: [0.5, 0.75, 1.25, 1.75, 2.25], pagina: "squat" },
  peso_muerto: { nombre: "Peso muerto", mide: "peso", M: [1, 1.5, 2, 2.5, 3.25], F: [0.75, 1, 1.5, 2, 2.5], pagina: "deadlift" },
  banca: { nombre: "Press de banca", mide: "peso", M: [0.5, 1, 1.25, 1.5, 2], F: [0.3, 0.5, 0.75, 1.1, 1.45], pagina: "bench-press" },
  militar: { nombre: "Press militar con barra", mide: "peso", M: [0.4, 0.55, 0.8, 1.05, 1.3], F: [0.25, 0.35, 0.5, 0.7, 0.9], pagina: "military-press" },
  remo: { nombre: "Remo con barra", mide: "peso", M: [0.5, 0.75, 1, 1.5, 1.75], F: [0.3, 0.45, 0.7, 0.95, 1.25], pagina: "bent-over-row" },
  dominadas: { nombre: "Dominadas agarre prono", mide: "reps", M: [0, 7, 13, 21, 30], F: [0, 0, 6, 12, 19], pagina: "pull-ups" },
  dominadas_supino: { nombre: "Dominadas agarre supino", mide: "reps", M: [1, 7, 13, 21, 30], F: [0, 1, 6, 11, 17], pagina: "chin-ups" },
  lagartijas: { nombre: "Lagartijas", mide: "reps", M: [5, 19, 39, 62, 87], F: [0, 7, 18, 31, 47], pagina: "push-ups" },
  rumano: { nombre: "Peso muerto rumano", mide: "peso", M: [0.75, 1, 1.5, 2, 2.75], F: [0.5, 0.75, 1, 1.5, 2], pagina: "romanian-deadlift" },
  empuje_cadera: { nombre: "Empuje de cadera con barra", mide: "peso", M: [0.5, 1.25, 1.75, 2.75, 3.75], F: [0.5, 1, 1.75, 2.5, 3.25], pagina: "hip-thrust" },
  banca_cerrado: { nombre: "Press de banca agarre cerrado", mide: "peso", M: [0.5, 0.75, 1.25, 1.5, 2], F: [0.3, 0.5, 0.75, 1.05, 1.35], pagina: "close-grip-bench-press" },
  remo_piso: { nombre: "Remo explosivo desde el piso", mide: "peso", M: [0.5, 0.75, 1.25, 1.5, 1.75], F: [0.4, 0.55, 0.8, 1.05, 1.35], pagina: "pendlay-row" },
  bulgara: { nombre: "Sentadilla búlgara con barra", mide: "peso", M: [0.25, 0.5, 0.75, 1.25, 2], F: [0.15, 0.35, 0.6, 0.9, 1.3], pagina: "bulgarian-split-squat" },
} as const satisfies Record<string, TablaDeNiveles>;

export type CodigoTabla = keyof typeof TABLAS_DE_NIVELES;
export const tablaDe = (codigo: string | null | undefined): TablaDeNiveles | null => (codigo && Object.hasOwn(TABLAS_DE_NIVELES, codigo) ? TABLAS_DE_NIVELES[codigo as CodigoTabla] : null);

const LB_POR_KG = 2.20462;
/** Más repeticiones ya no sirven para estimar una máxima. */
export const REPS_MAX_ESTIMACION = 10;
const entre = (n: number, min: number, max: number) => Number.isFinite(n) && n >= min && n <= max;

/** El nivel más alto que ya alcanzó; null si aún no llega al primero. */
function nivelPor(valor: number, niveles: Cinco) {
  return NIVELES_DE_FUERZA[niveles.filter((n) => valor >= n).length - 1] ?? null;
}

/** Nivel de una marca con peso. La máxima se estima con la fórmula de Epley. */
export function medirPeso(tabla: TablaDeNiveles, rama: Rama, d: { pesoKg: number; cargaLb: number; reps: number }) {
  if (!entre(d.pesoKg, 20, 250)) throw new ErrorDeDominio("peso_invalido", "El peso corporal va de 20 a 250 kg.");
  if (!entre(d.cargaLb, 1, 1000)) throw new ErrorDeDominio("carga_invalida", "Escribe cuánto levantó, en libras.");
  if (!Number.isInteger(d.reps) || !entre(d.reps, 1, REPS_MAX_ESTIMACION)) throw new ErrorDeDominio("reps_invalidas", "Usa de 1 a 10 repeticiones.");
  const maximoLb = d.reps === 1 ? d.cargaLb : d.cargaLb * (1 + d.reps / 30);
  // Con dos decimales, igual que en la tabla: lo que se lee es lo que decide el nivel.
  const veces = Math.round((maximoLb / (d.pesoKg * LB_POR_KG)) * 100) / 100;
  return { maximoLb: Math.round(maximoLb), veces, nivel: nivelPor(veces, tabla[rama]) };
}

/** Nivel de una marca por repeticiones. Sin completar una, todavía no hay nivel. */
export function medirReps(tabla: TablaDeNiveles, rama: Rama, reps: number) {
  if (!Number.isInteger(reps) || !entre(reps, 0, 300)) throw new ErrorDeDominio("reps_invalidas", "Escribe las repeticiones, de 0 a 300.");
  return reps === 0 ? null : nivelPor(reps, tabla[rama]);
}
