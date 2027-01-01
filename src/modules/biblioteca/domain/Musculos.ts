/**
 * Los músculos del cuerpo y qué tanto los usa el boxeo:
 * El rojo sigue a los estudios de Importancia.ts: la fuerza del golpe se asocia con piernas y tronco, no con la fuerza máxima de brazos.
 * 1 (rojo) de ahí sale la fuerza del golpe; 2 (naranja) velocidad, guardia y movimiento; 3 (azul) estabilidad y prevención; null, los demás.
 */
export type NivelDeUso = 1 | 2 | 3;
export interface Musculo {
  nombre: string;
  nivel: NivelDeUso | null;
  /** Para qué sirve al boxear. */
  para: string;
}

export const MUSCULOS = {
  cuadriceps: { nombre: "Cuádriceps", nivel: 1, para: "Empujan el piso: ahí empieza la fuerza del golpe y cada entrada." },
  gluteo: { nombre: "Glúteos", nivel: 1, para: "Giran y extienden la cadera; son el motor del recto de atrás y de los ganchos." },
  isquios: { nombre: "Isquiotibiales", nivel: 1, para: "Impulsan la cadera al frente y frenan la rodilla al cambiar de dirección." },
  oblicuos: { nombre: "Oblicuos", nivel: 1, para: "Pasan el giro de la cadera a los hombros y protegen los costados." },
  pecho: { nombre: "Pecho", nivel: 2, para: "Empuja el recto y cierra el gancho." },
  triceps: { nombre: "Tríceps", nivel: 2, para: "Estira el brazo: le da final al jab y al recto." },
  hombro: { nombre: "Hombros", nivel: 2, para: "Lanzan el golpe y mantienen la guardia arriba todo el round." },
  dorsal: { nombre: "Dorsales", nivel: 2, para: "Regresan la mano a la guardia y unen la cadera con el brazo." },
  trapecio: { nombre: "Trapecio", nivel: 2, para: "Sostiene hombros y cuello cuando la guardia pesa." },
  abdomen: { nombre: "Abdomen", nivel: 1, para: "Aguanta golpes al cuerpo y une piernas con brazos." },
  pantorrilla: { nombre: "Pantorrillas", nivel: 2, para: "Te mantienen sobre la punta y dan el primer paso." },
  cuello: { nombre: "Cuello", nivel: 3, para: "Sujeta la cabeza cuando recibes un golpe." },
  manguito: { nombre: "Manguito rotador", nivel: 3, para: "Cuida el hombro al frenar cada golpe." },
  serrato: { nombre: "Serrato", nivel: 3, para: "Lleva el omóplato al frente y alarga el recto." },
  antebrazo: { nombre: "Antebrazos", nivel: 3, para: "Cierran el puño y mantienen firme la muñeca al pegar." },
  lumbar: { nombre: "Espalda baja", nivel: 3, para: "Mantiene el torso firme al girar, agacharte y levantar." },
  tibial: { nombre: "Tibial", nivel: 3, para: "Controla la punta del pie al frenar y cambiar de paso." },
  biceps: { nombre: "Bíceps", nivel: null, para: "Mantiene doblado el codo en ganchos y uppercuts." },
  romboides: { nombre: "Romboides", nivel: null, para: "Juntan los omóplatos y ayudan a la postura." },
  flexor: { nombre: "Flexores de cadera", nivel: null, para: "Suben la rodilla y ayudan a mover rápido las piernas." },
  aductores: { nombre: "Aductores", nivel: null, para: "Mantienen la base cerrada y estable al moverte de lado." },
} as const satisfies Record<string, Musculo>;

export type CodigoMusculo = keyof typeof MUSCULOS;
export const CODIGOS_MUSCULO = Object.keys(MUSCULOS) as CodigoMusculo[];
export const esMusculo = (c: string): c is CodigoMusculo => Object.hasOwn(MUSCULOS, c);
