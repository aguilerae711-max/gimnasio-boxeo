import { ErrorDeDominio } from "@/shared/domain/ErrorDeDominio";
import type { Bloque } from "./Planes";

export const NIVELES_DE_FUERZA = ["Principiante", "Intermedio", "Alto", "Élite"] as const;
export type NivelDeFuerza = (typeof NIVELES_DE_FUERZA)[number];

/** Desde dónde empieza cada nivel y hasta dónde llega el rango de referencia; élite es por arriba de su número. */
export interface IndiceDeFuerza {
  codigo: string;
  nombre: string;
  mide: string;
  /** Veces el peso corporal en una repetición máxima. */
  rangos: [[number, number], [number, number], [number, number]];
  elite: number;
}

export const INDICES_DE_FUERZA: readonly IndiceDeFuerza[] = [
  { codigo: "sentadilla", nombre: "Sentadilla con barra", mide: "Pierna y potencia", rangos: [[0.75, 1], [1.25, 1.5], [1.75, 2]], elite: 2.25 },
  { codigo: "peso_muerto", nombre: "Peso muerto", mide: "Cadena posterior y torso", rangos: [[1, 1.25], [1.5, 1.75], [2, 2.25]], elite: 2.5 },
  { codigo: "banca", nombre: "Press de banca", mide: "Empuje al frente", rangos: [[0.5, 0.75], [1, 1.15], [1.25, 1.5]], elite: 1.75 },
  { codigo: "militar", nombre: "Press militar de pie", mide: "Hombro y estabilidad", rangos: [[0.35, 0.5], [0.65, 0.75], [0.85, 1]], elite: 1.15 },
  { codigo: "remo", nombre: "Remo con barra", mide: "Jalón y velocidad de mano", rangos: [[0.5, 0.65], [0.85, 1], [1.1, 1.25]], elite: 1.4 },
];

/** Dominadas estrictas: por repeticiones, o con peso extra (parte del peso corporal). */
export const DOMINADAS = { nombre: "Dominadas estrictas", mide: "Fuerza relativa", rangos: [[1, 5], [8, 12], [15, 20]], elite: 20, extraAlto: 0.25, extraElite: 0.5 } as const;

const LB_POR_KG = 2.20462;
/** Más repeticiones ya no sirven para estimar una máxima. */
export const REPS_MAX_ESTIMACION = 10;

export interface ResultadoDeFuerza {
  /** Repetición máxima estimada, en libras. */
  maximoLb: number;
  /** Veces el peso corporal. */
  veces: number;
  /** null: todavía por debajo de principiante. */
  nivel: NivelDeFuerza | null;
}

const entre = (n: number, min: number, max: number) => Number.isFinite(n) && n >= min && n <= max;
const revisarPeso = (kg: number) => {
  if (!entre(kg, 20, 250)) throw new ErrorDeDominio("peso_invalido", "El peso corporal va de 20 a 250 kg.");
};

/** El nivel más alto cuyo inicio ya alcanzó; lo que cae entre dos rangos se queda en el de abajo. */
function nivelPor(valor: number, inicios: readonly number[], elite: number): NivelDeFuerza | null {
  if (valor > elite) return "Élite";
  const alcanzados = inicios.filter((i) => valor >= i).length;
  return alcanzados ? NIVELES_DE_FUERZA[alcanzados - 1] : null;
}

/** Estima la repetición máxima (fórmula de Epley) y la compara con el peso corporal. */
export function medirFuerza(indice: IndiceDeFuerza, d: { pesoKg: number; cargaLb: number; reps: number }): ResultadoDeFuerza {
  revisarPeso(d.pesoKg);
  if (!entre(d.cargaLb, 1, 1000)) throw new ErrorDeDominio("carga_invalida", "Escribe cuánto levantó, en libras.");
  if (!Number.isInteger(d.reps) || !entre(d.reps, 1, REPS_MAX_ESTIMACION)) throw new ErrorDeDominio("reps_invalidas", "Usa de 1 a 10 repeticiones.");
  const maximoLb = d.reps === 1 ? d.cargaLb : d.cargaLb * (1 + d.reps / 30);
  // Con dos decimales, igual que en la tabla: lo que se lee es lo que decide el nivel.
  const veces = Math.round((maximoLb / (d.pesoKg * LB_POR_KG)) * 100) / 100;
  return { maximoLb: Math.round(maximoLb), veces, nivel: nivelPor(veces, indice.rangos.map((r) => r[0]), indice.elite) };
}

/** Nivel en dominadas; con peso extra basta una repetición para contar el porcentaje. */
export function medirDominadas(d: { pesoKg: number; reps: number; extraLb: number }): NivelDeFuerza | null {
  revisarPeso(d.pesoKg);
  if (!Number.isInteger(d.reps) || !entre(d.reps, 0, 100)) throw new ErrorDeDominio("reps_invalidas", "Escribe las repeticiones, de 0 a 100.");
  if (!entre(d.extraLb, 0, 500)) throw new ErrorDeDominio("carga_invalida", "El peso extra va de 0 a 500 libras.");
  const extra = d.reps > 0 ? Math.round((d.extraLb / (d.pesoKg * LB_POR_KG)) * 100) / 100 : 0;
  if (extra >= DOMINADAS.extraElite) return "Élite";
  const porReps = nivelPor(d.reps, DOMINADAS.rangos.map((r) => r[0]), DOMINADAS.elite);
  return porReps !== "Élite" && extra >= DOMINADAS.extraAlto ? "Alto" : porReps;
}

export interface DiaDeFuerza {
  letra: "A" | "B" | "C";
  titulo: string;
  enfoque: string;
  minutos: number;
  /** `equipo` solo lo ve el equipo: el peso de cada cliente lo decide su coach. */
  ejercicios: { nombre: string; cuanto: string; equipo?: string }[];
}

export const DIAS_DE_FUERZA: readonly DiaDeFuerza[] = [
  {
    letra: "A",
    titulo: "Piernas y empuje",
    enfoque: "Llevar la fuerza del piso al puño.",
    minutos: 50,
    ejercicios: [
      { nombre: "Sentadilla con peso", cuanto: "4 × 5, descanso 2.5 min", equipo: "Barra sobre la espalda; sube explosivo" },
      { nombre: "Zancada hacia atrás", cuanto: "3 × 8 por pierna", equipo: "Discos; también puede ser sentadilla búlgara" },
      { nombre: "Press de banca agarre cerrado", cuanto: "4 × 6", equipo: "Barra" },
      { nombre: "Empuje de barra a un brazo", cuanto: "3 × 8 por brazo", equipo: "Barra apoyada en esquina o disco" },
      { nombre: "Empuje al frente con liga", cuanto: "3 × 12 por lado", equipo: "Liga; también puede ser golpe con liga" },
    ],
  },
  {
    letra: "B",
    titulo: "Espalda, jalón y guardia",
    enfoque: "Regresar rápido la mano, postura y hombros que aguantan.",
    minutos: 50,
    ejercicios: [
      { nombre: "Peso muerto", cuanto: "4 × 5, descanso 2.5 min", equipo: "Barra" },
      { nombre: "Remo explosivo desde el piso", cuanto: "4 × 6 a 8", equipo: "Barra" },
      { nombre: "Dominadas agarre prono", cuanto: "3 series, hasta perder la técnica", equipo: "También supino; con peso si pasa de 12" },
      { nombre: "Jalón de liga a la cara", cuanto: "3 × 15 a 20", equipo: "Liga" },
      { nombre: "Sombra con mancuernas", cuanto: "3 × 2 min, descanso 30 s", equipo: "Mancuernas de 5 lb; golpes rectos" },
    ],
  },
  {
    letra: "C",
    titulo: "Hombro, torso y estabilidad",
    enfoque: "Los dos lados parejos, prevención y aguante a los impactos.",
    minutos: 50,
    ejercicios: [
      { nombre: "Press militar con barra", cuanto: "4 × 6", equipo: "Barra, sin impulso de piernas" },
      { nombre: "Peso muerto a una pierna", cuanto: "3 × 8 por pierna", equipo: "Disco o barra ligera" },
      { nombre: "Vuelos laterales", cuanto: "3 × 12, en circuito", equipo: "Mancuernas de 10 o 15 lb" },
      { nombre: "Vuelos frontales", cuanto: "3 × 12, en circuito", equipo: "Mancuernas de 10 o 15 lb" },
      { nombre: "Elevación de talones", cuanto: "3 × 15 a 20", equipo: "Barra o discos" },
      { nombre: "Elevación de puntas en pared", cuanto: "3 × 15 a 20" },
      { nombre: "Cuello con liga", cuanto: "3 × 15 s por lado", equipo: "Liga, 4 direcciones" },
      { nombre: "Plancha con arrastre de disco", cuanto: "3 × 12 pasadas", equipo: "Disco" },
    ],
  },
];

/** El día de fuerza como bloque de una rutina. Si un ejercicio ya no está en la biblioteca, se omite. */
export function bloqueDeFuerza(dia: DiaDeFuerza, ejercicios: readonly { id: string; nombre: string }[]): Bloque {
  const id = new Map(ejercicios.map((e) => [e.nombre, e.id]));
  return {
    tipo: "fuerza",
    minutos: dia.minutos,
    rounds: null,
    descripcion: "Empieza con tu lado menos hábil y haz lo mismo con el otro.",
    elementos: dia.ejercicios.flatMap((e) => (id.has(e.nombre) ? [{ ejercicioId: id.get(e.nombre)!, combinacion: null, modalidad: "individual" as const, detalle: e.cuanto }] : [])),
  };
}
