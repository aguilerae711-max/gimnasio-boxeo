/**
 * Qué tanto importa un ejercicio para boxear, según estudios publicados en boxeadores.
 * 3: se midió ese trabajo o esa cualidad y se asoció con pegar mejor, con ganar o con más velocidad o resistencia en boxeadores o deportes de combate reunidos.
 * 2: trabaja la misma zona o cualidad, o el respaldo es indirecto.
 * 1: no encontramos un estudio que lo mida en boxeo, o el estudio no halló relación.
 * Los estudios miden cualidades, no cada ejercicio de la biblioteca: el nivel sale de aplicar esta regla.
 */
export type NivelImportancia = 1 | 2 | 3;
export const IMPORTANCIA: Record<NivelImportancia, string> = { 3: "Alta", 2: "Media", 1: "Complemento" };

export interface Sustento {
  /** Lo que encontró el estudio, sin agregarle. */
  dice: string;
  fuentes?: readonly { cita: string; pubmed: number }[];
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
  sin_estudio: { dice: "Sin estudios de respaldo." },
} as const satisfies Record<string, Sustento>;

export type CodigoSustento = keyof typeof SUSTENTOS;
export const sustentoDe = (codigo: string | null | undefined): Sustento | null => (codigo && Object.hasOwn(SUSTENTOS, codigo) ? SUSTENTOS[codigo as CodigoSustento] : null);

/** Lo que se pinta en las barras: sin estudio no hay nivel que presumir. */
export const nivelVisible = (e: { importancia: number | null; sustento: string | null }): number | null => (e.importancia === null ? null : e.sustento === "sin_estudio" ? 0 : e.importancia);
