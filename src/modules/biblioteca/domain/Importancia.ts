import { esMusculo, MUSCULOS } from "./Musculos";

/**
 * Qué tanto importa un ejercicio para boxear: 3 alta, 2 media, 1 complemento. Todos tienen nivel.
 * Fuerza: por los dos músculos que más trabaja (rojo del mono, alta; naranja, media; los demás, complemento); los sostenidos llegan a media.
 * Lo demás: por lo que aporta en la pelea, según la teoría del boxeo (RAZONES).
 * Los estudios (SUSTENTOS) solo acompañan; no deciden el nivel. Lo que sí exige fuente es el nivel por peso corporal (NivelesDeFuerza.ts).
 */
export type NivelImportancia = 1 | 2 | 3;
export const IMPORTANCIA: Record<NivelImportancia, string> = { 3: "Alta", 2: "Media", 1: "Complemento" };

export interface Sustento {
  /** Lo que encontró el estudio, sin agregarle. */
  dice: string;
  fuentes: readonly { cita: string; pubmed: number }[];
}

export const SUSTENTOS = {
  piernas_max: { dice: "En 28 boxeadores muy entrenados, los de más fuerza de piernas pegaban más fuerte.", fuentes: [{ cita: "Dunn y otros, 2022", pubmed: 32218063 }] },
  piernas_exp: { dice: "Ocho boxeadores de selección pegaron cerca de 8% más fuerte tras tres sesiones de potencia; lo ganado en piernas pasó al golpe.", fuentes: [{ cita: "Loturco y otros, 2021", pubmed: 31009434 }] },
  brazos_exp: { dice: "En brazos, la fuerza explosiva se asocia con pegar más fuerte; la máxima no.", fuentes: [{ cita: "Beattie y Ruddock, 2022", pubmed: 35836314 }] },
  brazos_max: { dice: "En 28 boxeadores muy entrenados, tener más fuerza de brazos no se relacionó con pegar más fuerte.", fuentes: [{ cita: "Dunn y otros, 2022", pubmed: 32218063 }] },
  tronco: { dice: "Con piernas y tronco cansados el golpe perdió fuerza, sobre todo en rectos de atrás y ganchos.", fuentes: [{ cita: "Dunn y otros, 2021", pubmed: 33858296 }] },
  saltos: { dice: "Ocho semanas de cuerda o de saltos mejoraron la velocidad del jab y la reacción en boxeadores juveniles.", fuentes: [{ cita: "Chottidao y otros, 2022", pubmed: 35685089 }] },
  sprints: {
    dice: "Cuatro semanas de series de 3 segundos a tope en el costal subieron la velocidad del golpe en boxeadores de élite; en otro estudio con 18 boxeadores subieron la fuerza y el ritmo que sostienen.",
    fuentes: [{ cita: "Tian y otros, 2026", pubmed: 42416338 }, { cita: "Kamandulis y otros, 2018", pubmed: 28800004 }],
  },
  mancuerna: {
    dice: "En 20 peleadores de élite de muay thai, un trabajo por intervalos con sombra de guantes con peso y patadas al costal subió la potencia anaeróbica. En boxeadores, lanzar o empujar una mancuerna ligera aceleró el recto por unos minutos.",
    fuentes: [{ cita: "Tengku Sulaiman y otros, 2026", pubmed: 42245086 }, { cita: "Jin y otros, 2025", pubmed: 40756588 }],
  },
  rectos: { dice: "En boxeo varonil de élite, los ganadores tiraron más rectos en el primer round y conectaron más en el tercero.", fuentes: [{ cita: "Davis y otros, 2018", pubmed: 30480653 }] },
  contra: { dice: "Los ganadores hicieron más bloqueos con contragolpe y más combinaciones: defenderse sirve cuando inicia un ataque.", fuentes: [{ cita: "Davis y otros, 2013", pubmed: 22869640 }] },
  pivote: { dice: "En las finales del Mundial femenil 2023, pivotear y salir hacia atrás, sobre todo con contragolpe, se asoció con ganar.", fuentes: [{ cita: "Martusciello y otros, 2025", pubmed: 40981049 }] },
  desvio: { dice: "En las finales del Mundial femenil 2023, los desvíos y el contragolpe de un solo golpe se asociaron con perder.", fuentes: [{ cita: "Martusciello y otros, 2025", pubmed: 40981049 }] },
  ritmo: { dice: "Un combate varonil de élite pide cerca de 1.5 acciones por segundo: unos 21 golpes y 56 movimientos de cadera por minuto.", fuentes: [{ cita: "Davis y otros, 2018", pubmed: 30480653 }] },
  cuello: { dice: "En deportistas de preparatoria, cada libra más de fuerza de cuello se asoció con 5% menos probabilidad de conmoción. No se midió en boxeo.", fuentes: [{ cita: "Collins y otros, 2014", pubmed: 24930131 }] },
  desplazamiento: { dice: "En 20 boxeadores, 4 semanas de trabajo por intervalos mejoraron la velocidad de desplazamiento más que la preparación tradicional.", fuentes: [{ cita: "Hou, 2022", pubmed: 35942143 }] },
  bicicleta: { dice: "En 10 boxeadores profesionales, 3 semanas de series de 30 segundos a tope en bicicleta subieron más de 6% el tiempo que tardan en agotarse.", fuentes: [{ cita: "Usher y otros, 2025", pubmed: 39227429 }] },
  intervalos: { dice: "Al juntar 20 estudios en deportes olímpicos de combate, los intervalos intensos mejoraron el oxígeno máximo y la potencia, corriendo o con la técnica del deporte.", fuentes: [{ cita: "Yue y otros, 2025", pubmed: 40415789 }] },
  explosivo_peso: { dice: "En 8 boxeadores, 4 semanas de ejercicios explosivos con peso subieron la fuerza total de sus series de golpes; la del golpe más fuerte casi no cambió.", fuentes: [{ cita: "Bruzas y otros, 2018", pubmed: 27623756 }] },
  pliometria: { dice: "Al juntar 12 estudios en deportes de combate, entrenar saltos mejoró el salto y el cambio de dirección. Ninguno fue en boxeo.", fuentes: [{ cita: "Ojeda-Aravena y otros, 2023", pubmed: 36828318 }] },
  escalera: { dice: "En 36 jóvenes de bádminton, la escalera junto con atrapar una pelota mejoró la carrera corta y la reacción. No se midió en boxeo.", fuentes: [{ cita: "Bai y otros, 2026", pubmed: 42156882 }] },
  repetidos: { dice: "En 36 jóvenes de taekwondo, 4 semanas de carreras cortas o de técnica a tope, con 10 segundos de descanso, mejoraron la resistencia; la técnica mejoró además la agilidad.", fuentes: [{ cita: "Ouergui y otros, 2020", pubmed: 32585907 }] },
  brazos_resistencia: { dice: "En judocas, 4 semanas de series de 20 segundos a tope en bicicleta de brazos subieron 12% la potencia aeróbica de brazos.", fuentes: [{ cita: "Franchini y otros, 2016", pubmed: 27445856 }] },
  cuerdas: { dice: "Seis semanas de intervalos con cuerdas de batalla mejoraron el oxígeno máximo de brazos y la fuerza y potencia de hombros. No fue en boxeadores.", fuentes: [{ cita: "Bornath y otros, 2022", pubmed: 32091465 }] },
  subida: { dice: "En 32 corredores, 6 semanas de series en subida alargaron el tiempo que sostienen su velocidad máxima aeróbica; en plano mejoraron más.", fuentes: [{ cita: "Ferley y otros, 2013", pubmed: 22996027 }] },
  respiracion: { dice: "En 22 luchadores jóvenes, entrenar la respiración con resistencia subió 8% la distancia que aguantan corriendo; sin ella mejoraron menos.", fuentes: [{ cita: "Tosun y otros, 2025", pubmed: 40213149 }] },
} as const satisfies Record<string, Sustento>;

export type CodigoSustento = keyof typeof SUSTENTOS;
export const sustentoDe = (codigo: string | null | undefined): Sustento | null => (codigo && Object.hasOwn(SUSTENTOS, codigo) ? SUSTENTOS[codigo as CodigoSustento] : null);

export const RAZONES = {
  potencia: "Junta piernas, cadera y mano en un solo impulso: así la fuerza se vuelve golpe.",
  manos: "Las manos rápidas llegan antes de la respuesta y permiten soltar varios golpes en un intercambio corto.",
  ritmo_manos: "Da ritmo y coordinación, y enseña a los hombros a no cansarse.",
  reaccion: "Ver el golpe y contestar a tiempo decide los intercambios.",
  entrar_salir: "Entrar, pegar en un momento corto y salir de la línea antes de la respuesta: así se conecta sin recibir.",
  angulos: "Te saca de la línea de ataque y te deja donde tú pegas y el rival tiene que acomodarse.",
  pies: "Pies ligeros para entrar, salir y cambiar de dirección sin perder la base.",
  defensa: "No recibir vale tanto como pegar: el golpe que falla deja abierto al rival.",
  amarre: "Corta el ataque del rival y da un respiro cuando hace falta.",
  contragolpe: "Aprovecha el momento en que el rival acaba de tirar y está abierto.",
  ring: "Quien decide dónde se pelea escoge cuándo atacar y evita quedar encerrado.",
  combate: "Junta golpes, pies, defensa y distancia, como en la pelea.",
  resistencia: "Sin aire se caen las manos y los pies; aguantar permite repetir la entrada y la salida hasta el último round.",
  guardia: "La guardia arriba protege aunque los hombros ya pesen.",
  calor: "Prepara articulaciones y músculos para moverse rápido.",
  pulso: "Bajar el pulso en el descanso ayuda a salir fresco al siguiente round.",
  recupera: "Suelta el cuerpo después de entrenar.",
  fuerza: "La fuerza sostiene el golpe, la guardia y los empujes del combate.",
} as const;
export type CodigoRazon = keyof typeof RAZONES;

/** Para lo que proponen los coaches, mientras nadie le ponga la suya. */
const POR_GRUPO: Record<string, [NivelImportancia, CodigoRazon]> = {
  "velocidad/Manos rápidas": [3, "manos"],
  velocidad: [2, "pies"],
  resistencia: [2, "resistencia"],
  "estrategia/Técnica · Pasos": [3, "entrar_salir"],
  "estrategia/Técnica · Pivoteos": [3, "angulos"],
  "estrategia/Técnica · Ángulos y salidas": [3, "angulos"],
  "estrategia/Técnica · Cabeceos y esquivas": [3, "defensa"],
  "estrategia/Técnica · Bloqueos y desvíos": [3, "defensa"],
  "estrategia/Técnica · Contragolpe": [3, "contragolpe"],
  "estrategia/Control del ring": [3, "ring"],
  estrategia: [3, "combate"],
  calentamiento: [2, "calor"],
  enfriamiento: [1, "recupera"],
};

export interface ParaValorar {
  categoria: string;
  grupo: string | null;
  importancia: number | null;
  razon: string | null;
  musculos: readonly string[];
}

/** Nivel de importancia y por qué. */
export function valorar(e: ParaValorar): { nivel: NivelImportancia; porque: string } {
  const principales = e.musculos.slice(0, 2).filter(esMusculo).map((m) => MUSCULOS[m]);
  const musculo = principales.toSorted((a, b) => (a.nivel ?? 4) - (b.nivel ?? 4))[0];
  const porMusculo: NivelImportancia = musculo?.nivel === 1 ? 3 : musculo?.nivel === 2 ? 2 : 1;
  const [nivelGrupo, razonGrupo] = POR_GRUPO[`${e.categoria}/${e.grupo}`] ?? POR_GRUPO[e.categoria] ?? [musculo ? porMusculo : 2, "fuerza"];
  const conRazon = e.razon && Object.hasOwn(RAZONES, e.razon) ? RAZONES[e.razon as CodigoRazon] : null;
  const delMusculo = e.categoria === "fuerza" && musculo ? `${musculo.nombre}: ${musculo.para.charAt(0).toLowerCase()}${musculo.para.slice(1)}` : null;
  return { nivel: (e.importancia as NivelImportancia | null) ?? nivelGrupo, porque: conRazon ?? delMusculo ?? RAZONES[razonGrupo] };
}
