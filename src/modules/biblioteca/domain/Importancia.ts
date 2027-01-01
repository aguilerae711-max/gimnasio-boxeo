/**
 * Qué tanto importa un ejercicio para boxear, según estudios publicados en boxeadores.
 * 3: se midió ese movimiento o esa cualidad y se asoció con pegar mejor o con ganar.
 * 2: trabaja la misma zona o cualidad, o el respaldo es indirecto.
 * 1: no encontramos un estudio que lo mida en boxeo, o el estudio no halló relación.
 * Los estudios miden cualidades, no cada ejercicio de la biblioteca: el nivel sale de aplicar esta regla.
 */
export type NivelImportancia = 1 | 2 | 3;
export const IMPORTANCIA: Record<NivelImportancia, string> = { 3: "Alta", 2: "Media", 1: "Complemento" };

export interface Sustento {
  /** Lo que encontró el estudio, sin agregarle. */
  dice: string;
  fuente?: { cita: string; pubmed: number };
}

export const SUSTENTOS = {
  piernas_max: { dice: "En 28 boxeadores muy entrenados, los de más fuerza de piernas pegaban más fuerte.", fuente: { cita: "Dunn y otros, 2022", pubmed: 32218063 } },
  piernas_exp: { dice: "Ocho boxeadores de selección pegaron cerca de 8% más fuerte tras tres sesiones de potencia; lo ganado en piernas pasó al golpe.", fuente: { cita: "Loturco y otros, 2021", pubmed: 31009434 } },
  brazos_exp: { dice: "En brazos, la fuerza explosiva se asocia con pegar más fuerte; la máxima no.", fuente: { cita: "Beattie y Ruddock, 2022", pubmed: 35836314 } },
  brazos_max: { dice: "En 28 boxeadores muy entrenados, tener más fuerza de brazos no se relacionó con pegar más fuerte.", fuente: { cita: "Dunn y otros, 2022", pubmed: 32218063 } },
  tronco: { dice: "Con piernas y tronco cansados el golpe perdió fuerza, sobre todo en rectos de atrás y ganchos.", fuente: { cita: "Dunn y otros, 2021", pubmed: 33858296 } },
  saltos: { dice: "Ocho semanas de cuerda o de saltos mejoraron la velocidad del jab y la reacción en boxeadores juveniles.", fuente: { cita: "Chottidao y otros, 2022", pubmed: 35685089 } },
  sprints: { dice: "Ocho boxeadores de élite hicieron 4 semanas de series de 3 segundos a tope en el costal: subieron 7% su velocidad de golpe y 17% sus golpes en 30 segundos.", fuente: { cita: "Tian y otros, 2026", pubmed: 42416338 } },
  mancuerna: { dice: "Después de lanzar al frente una mancuerna ligera, el recto de atrás salió más rápido unos minutos. No se midió a largo plazo.", fuente: { cita: "Jin y otros, 2025", pubmed: 40756588 } },
  rectos: { dice: "En boxeo varonil de élite, los ganadores tiraron más rectos en el primer round y conectaron más en el tercero.", fuente: { cita: "Davis y otros, 2018", pubmed: 30480653 } },
  contra: { dice: "Los ganadores hicieron más bloqueos con contragolpe y más combinaciones: defenderse sirve cuando inicia un ataque.", fuente: { cita: "Davis y otros, 2013", pubmed: 22869640 } },
  pivote: { dice: "En las finales del Mundial femenil 2023, pivotear y salir hacia atrás, sobre todo con contragolpe, se asoció con ganar.", fuente: { cita: "Martusciello y otros, 2025", pubmed: 40981049 } },
  desvio: { dice: "En las finales del Mundial femenil 2023, los desvíos y el contragolpe de un solo golpe se asociaron con perder.", fuente: { cita: "Martusciello y otros, 2025", pubmed: 40981049 } },
  ritmo: { dice: "Un combate varonil de élite pide cerca de 1.5 acciones por segundo: unos 21 golpes y 56 movimientos de cadera por minuto.", fuente: { cita: "Davis y otros, 2018", pubmed: 30480653 } },
  cuello: { dice: "En deportistas de preparatoria, cada libra más de fuerza de cuello se asoció con 5% menos probabilidad de conmoción. No se midió en boxeo.", fuente: { cita: "Collins y otros, 2014", pubmed: 24930131 } },
  sin_estudio: { dice: "No encontramos un estudio que lo mida en boxeo. Sirve para completar el trabajo." },
} as const satisfies Record<string, Sustento>;

export type CodigoSustento = keyof typeof SUSTENTOS;
export const sustentoDe = (codigo: string | null | undefined): Sustento | null => (codigo && Object.hasOwn(SUSTENTOS, codigo) ? SUSTENTOS[codigo as CodigoSustento] : null);
