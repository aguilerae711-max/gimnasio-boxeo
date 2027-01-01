import type { Bloque } from "./Planes";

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
