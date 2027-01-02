/**
 * Los dibujos de los ejercicios, como puntos. Tres maneras de verlos:
 * - figura: de lado o de frente, en uno o dos momentos (inicio y final).
 * - pies: huellas desde arriba, con el rival arriba. Rojo: pie de adelante; ámbar: pie de atrás. El número dice cuál se mueve primero.
 * - cabeza: desde arriba, como los golpes del glosario.
 * El nombre de cada dibujo se guarda en `ejercicio.dibujo`.
 */
export type Extra =
  | { tipo: "disco"; x: number; y: number; r: number }
  | { tipo: "linea"; d: string; ancho?: number; punteada?: boolean }
  | { tipo: "caja"; x: number; y: number; w: number; h: number }
  | { tipo: "aro"; x: number; y: number; r: number; punteado?: boolean }
  | { tipo: "flecha"; d: string; rival?: boolean; doble?: boolean };

/** Puntos "x,y x,y…". `lejos` son la pierna y el brazo del otro lado: se dibujan más tenues. */
export interface Cuadro {
  cabeza: [number, number];
  torso: string;
  cerca: string[];
  lejos: string[];
  extras: Extra[];
}
export type Huella = [x: number, y: number, giro: number];
export type Dibujo =
  | { vista: "figura"; cuadros: Cuadro[]; alterna?: boolean; pie?: string }
  | { vista: "pies"; adelante: Huella[]; atras: Huella[]; orden?: [adelante: string, atras: string]; extras: Extra[]; pie?: string }
  | { vista: "arriba"; extras: Extra[]; cuerpo?: [number, number][]; rival?: [number, number]; pie?: string };

const f = (cabeza: [number, number], torso: string, cerca: string[], lejos: string[] = [], ...extras: Extra[]): Cuadro => ({ cabeza, torso, cerca, lejos, extras });
const disco = (x: number, y: number, r = 7): Extra => ({ tipo: "disco", x, y, r });
const linea = (d: string, ancho = 2, punteada = false): Extra => ({ tipo: "linea", d, ancho, punteada });
const caja = (x: number, y: number, w: number, h: number): Extra => ({ tipo: "caja", x, y, w, h });
const aro = (x: number, y: number, r: number, punteado = false): Extra => ({ tipo: "aro", x, y, r, punteado });
const flecha = (d: string, doble = false): Extra => ({ tipo: "flecha", d, doble });
const golpeRival = (d: string): Extra => ({ tipo: "flecha", d, rival: true });
const figura = (cuadros: Cuadro[], pie?: string, alterna = false): Dibujo => ({ vista: "figura", cuadros, pie, alterna });

// ── Posturas que se repiten ──
const PIERNAS = ["29,43 31,58 29,73 35,73"];
const dePie = (brazo: string, ...extras: Extra[]) => f([31, 12], "30,20 29,43", [...PIERNAS, brazo], [], ...extras);
const enCuclillas = (brazo: string, ...extras: Extra[]) => f([35, 27], "32,35 20,54", ["20,54 37,56 30,73 36,73", brazo], [], ...extras);
const PIERNAS_GUARDIA = ["27,43 35,57 37,73 43,73"];
const PIERNA_ATRAS = "27,43 23,58 15,72 20,73";
const enGuardia = (cerca = "30,23 34,33 39,23", lejos = "29,23 31,33 35,25", ...extras: Extra[]) =>
  f([32, 13], "30,21 27,43", [...PIERNAS_GUARDIA, cerca], [PIERNA_ATRAS, lejos], ...extras);
const guardiaBaja = (...extras: Extra[]) => f([35, 25], "32,33 24,52", ["24,52 39,57 38,73 44,73", "32,35 37,44 42,34"], ["24,52 17,62 9,72 14,73", "31,35 34,44 38,36"], ...extras);
const recto = (...extras: Extra[]) => f([35, 14], "32,22 27,43", ["27,43 36,57 38,73 44,73", "33,24 38,33 41,24"], ["27,43 22,58 13,71 18,73", "31,24 42,23 55,22"], ...extras);

const manosArriba = (y: number, m: number) => [`23,${y} ${23 - (m > 12 ? 5 : m < 8 ? -2 : 2)},${(y + 14) / 2} ${30 - m},14`, `37,${y} ${37 + (m > 12 ? 5 : m < 8 ? -2 : 2)},${(y + 14) / 2} ${30 + m},14`];
const BARRA = linea("M4 14 L56 14", 3);
const colgado = (m: number, ...extras: Extra[]) => f([30, 28], "23,37 37,37 30,37 30,56", [...manosArriba(37, m), "30,56 27,66 27,77", "30,56 33,66 33,77"], [], BARRA, ...extras);
const arribaDeLaBarra = (m: number, ...extras: Extra[]) =>
  f([30, 9], "23,20 37,20 30,20 30,40", [`23,20 ${19 - (m > 12 ? 3 : 0)},31 ${30 - m},14`, `37,20 ${41 + (m > 12 ? 3 : 0)},31 ${30 + m},14`, "30,40 27,51 27,62", "30,40 33,51 33,62"], [], BARRA, ...extras);
const dominada = (m: number, pie: string) => figura([colgado(m), arribaDeLaBarra(m)], pie);

const PLANCHA_ARRIBA = (...extras: Extra[]) => f([52, 45], "45,49 24,59", ["24,59 7,71 9,74", "45,49 46,61 46,73"], [], ...extras);
const PLANCHA_ABAJO = (...extras: Extra[]) => f([53, 60], "46,64 25,67", ["25,67 7,72 9,74", "46,64 37,60 44,73"], [], ...extras);
const ZANCADA = (...extras: Extra[]) => f([29, 23], "28,31 27,52", ["27,52 43,54 43,73 49,73", "28,34 29,45 30,55"], ["27,52 23,70 9,71 8,74"], ...extras);
const CORRE_A = f([35, 12], "33,20 28,42", ["28,42 41,48 37,61 42,63", "32,23 24,31 31,37"], ["28,42 23,57 10,62 8,67", "32,23 40,31 46,24"]);
const CORRE_B = f([35, 14], "33,22 28,44", ["28,44 25,59 13,66 11,71", "32,25 40,32 46,26"], ["28,44 40,52 38,67 44,68", "32,25 23,33 29,39"]);
const deFrente = (brazos: string[], piernas = ["27,43 26,58 25,73", "33,43 34,58 35,73"], ...extras: Extra[]) => f([30, 11], "23,21 37,21 30,21 30,42 27,43 33,43", [...piernas, ...brazos], [], ...extras);
/** Hombros y brazos vistos desde arriba, con la liga fija a la izquierda. */
const arribaDelTorso = (manos: [number, number]): Cuadro =>
  f([40, 54], "26,56 54,56", [`27,55 ${manos[0] - 8},${manos[1] + 3} ${manos[0]},${manos[1]}`, `53,55 ${manos[0] + 8},${manos[1] + 3} ${manos[0]},${manos[1]}`], [], linea(`M2 ${manos[1]} L${manos[0]} ${manos[1]}`, 1.5), linea("M2 8 L2 66", 2.5));
const COSTAL: Extra[] = [linea("M54 0 L54 12"), caja(47, 12, 14, 42)];
const MANCUERNA = 3.5;
const SUBIDA = linea("M0 76 L62 56", 2);
/** Piernas y brazos alternan: lo que hace un lado en un momento lo hace el otro en el siguiente. */
const PEDALEA = (otra: boolean): Cuadro => {
  const [abajo, arriba] = ["24,40 40,48 34,67 39,67", "24,40 39,45 28,57 33,57"];
  const brazos = "36,24 40,32 47,32";
  return f([40, 14], "37,22 24,40", [otra ? arriba : abajo, brazos], [otra ? abajo : arriba, brazos], aro(30, 62, 5), aro(52, 65, 9), linea("M22 43 L30 62 L52 65 L47 32", 2.5));
};
const BRAZOS_EN_BICI = (otra: boolean): Cuadro => {
  const [alto, bajo] = ["20,31 32,38 46,28", "20,31 32,43 46,40"];
  return f([22, 20], "20,28 16,50", ["16,50 33,52 33,70 39,70", otra ? bajo : alto], [otra ? alto : bajo], caja(7, 53, 16, 21), aro(46, 34, 7), linea("M46 41 L46 74", 2.5));
};
const ONDAS = (otra: boolean): Cuadro => {
  const [alto, bajo] = ["28,29 34,36 42,28", "28,29 33,41 41,44"];
  const [sube, baja] = ["M42 28 C 48 12, 52 62, 62 72", "M41 44 C 47 74, 51 34, 62 74"];
  return f([31, 18], "28,26 22,46", ["22,46 36,56 32,73 38,73", otra ? bajo : alto], ["22,46 31,58 24,73 30,73", otra ? alto : bajo], linea(otra ? baja : sube, 2.5), linea(otra ? sube : baja, 2.5));
};

// ── Huellas: guardia derecha, el rival está arriba ──
const F0: Huella = [32, 42, 15];
const R0: Huella = [50, 62, 45];
const mover = ([x, y, g]: Huella, dx: number, dy: number, giro = 0): Huella => [x + dx, y + dy, g + giro];
/** Gira una huella alrededor de otra. */
const girar = ([x, y, g]: Huella, [cx, cy]: Huella, grados: number): Huella => {
  const r = (grados * Math.PI) / 180;
  return [cx + (x - cx) * Math.cos(r) - (y - cy) * Math.sin(r), cy + (x - cx) * Math.sin(r) + (y - cy) * Math.cos(r), g + grados];
};
const pies = (adelante: Huella[], atras: Huella[], orden: [string, string] | undefined, pie?: string, ...extras: Extra[]): Dibujo => ({ vista: "pies", adelante, atras, orden, pie, extras });
const paralelos: [Huella, Huella] = [[31, 44, 0], [49, 44, 0]];

const arriba = (extras: Extra[], pie?: string, cuerpo?: [number, number][], rival?: [number, number]): Dibujo => ({ vista: "arriba", extras, pie, cuerpo, rival });
const RIVAL: [number, number] = [40, 13];
const JAB = golpeRival("M46 19 L41 44");
const RING: Extra[] = [caja(8, 8, 64, 64)];

export const DIBUJOS: Record<string, Dibujo> = {
  // Calentamiento y enfriamiento
  correr: figura([CORRE_A, CORRE_B], undefined, true),
  movilidad: figura([deFrente(["23,21 14,25 5,21", "37,21 46,25 55,21"], undefined, flecha("M10 14 C 2 14, 2 29, 10 29"), flecha("M50 14 C 58 14, 58 29, 50 29"), flecha("M20 42 C 22 51, 38 51, 40 43"))]),
  cuerda: figura([f([30, 13], "30,21 30,43", ["30,43 33,55 29,67 34,69", "30,24 34,34 41,38"], ["30,24 26,34 19,38"], linea("M19 38 C -8 90, 68 90, 41 38", 1.5), linea("M19 38 C 0 -14, 60 -14, 41 38", 1.5, true))]),
  tijera: figura([deFrente(["23,21 21,32 21,43", "37,21 39,32 39,43"]), deFrente(["23,21 14,12 20,1", "37,21 46,12 40,1"], ["27,43 20,57 13,72", "33,43 40,57 47,72"])], undefined, true),
  rodillas: figura([f([31, 12], "30,20 29,43", ["29,43 44,42 42,57 47,58", "30,23 23,32 31,37"], ["29,43 29,58 28,72 33,73", "30,23 37,32 42,24"], flecha("M52 56 L52 42"))]),
  "talones-gluteo": figura([f([32, 12], "31,20 29,43", ["29,43 31,58 19,51 17,46", "31,23 24,32 32,37"], ["29,43 30,58 28,72 33,73", "31,23 38,32 43,24"], flecha("M11 66 C 6 60, 8 52, 13 48"))]),
  "caminata-manos": figura([f([42, 60], "38,52 24,36", ["24,36 23,54 21,73 27,73", "38,52 41,63 42,73"], [], flecha("M46 78 L58 78")), PLANCHA_ARRIBA()]),
  "estira-atras": figura([f([46, 46], "42,38 24,38", ["24,38 24,55 24,73 30,73", "42,38 38,53 33,67"], [], flecha("M50 54 L44 64"))]),
  "estira-munecas": figura([f([24, 12], "23,20 22,43", ["22,43 24,58 22,73 28,73", "23,23 36,24 48,22 50,14"], ["23,23 33,30 49,16"], flecha("M56 12 C 54 5, 48 3, 43 6"))]),
  "estira-cadera": figura([f([27, 24], "27,32 27,53", ["27,53 43,55 43,73 49,73", "27,35 35,43 42,52"], ["27,53 16,71 2,72"], flecha("M30 62 L39 66"))]),
  "estira-hombro": figura([deFrente(["37,21 27,27 12,26", "23,21 22,34 21,24"], undefined, flecha("M12 34 L24 33"))]),
  respiracion: figura([deFrente(["23,21 17,31 14,41", "37,21 43,31 46,41"]), deFrente(["23,21 12,14 7,3", "37,21 48,14 53,3"])], "Toma aire al subir, suéltalo al bajar", true),

  // Potencia
  landmine: figura([
    f([28, 15], "27,23 24,44", ["24,44 32,58 32,73 38,73", "27,26 29,36 36,28"], ["24,44 18,59 11,72 16,73"], linea("M36 28 L60 73", 3), disco(38, 32, 6)),
    f([31, 13], "29,21 24,44", ["24,44 33,58 33,73 39,73", "29,24 39,21 48,14"], ["24,44 17,59 10,72 15,73"], linea("M48 14 L60 73", 3), disco(49, 19, 6), flecha("M42 6 L52 -2")),
  ]),
  "landmine-giro": figura([
    f([24, 17], "24,25 22,45", ["22,45 32,58 34,73 40,73", "24,28 27,38 34,31"], ["22,45 14,59 10,73 16,73"], linea("M34 31 L60 73", 3), disco(36, 34, 6)),
    f([34, 14], "31,22 26,44", ["26,44 35,58 36,73 42,73", "31,25 41,20 50,14"], ["26,44 19,58 12,70 17,73"], linea("M50 14 L60 73", 3), disco(51, 19, 6), flecha("M12 41 C 18 34, 30 34, 38 42")),
  ], "La cadera gira antes que el brazo"),
  "landmine-rotacion": figura([deFrente(["23,21 13,30 8,40", "37,21 22,33 8,40"], undefined, linea("M8 40 L30 75", 3), disco(9, 42, 5)), deFrente(["37,21 47,30 52,40", "23,21 38,33 52,40"], undefined, linea("M52 40 L30 75", 3), disco(51, 42, 5))], undefined, true),
  "sentadilla-giro": figura([enCuclillas("32,37 38,44 40,38", disco(42, 38, 5)), f([33, 12], "31,20 28,43", ["28,43 35,58 35,73 41,73", "31,23 40,27 46,20"], ["28,43 22,58 15,70 20,73"], disco(49, 19, 5), flecha("M14 40 C 20 33, 32 33, 40 41"))]),
  "sentadilla-salto": figura([enCuclillas("32,37 26,46 18,50"), f([31, 4], "30,12 29,34", ["29,34 31,48 28,61 33,65", "30,14 33,4 37,-6"], [], flecha("M46 58 L46 38"))]),
  "lagartija-despegue": figura([PLANCHA_ABAJO(), f([52, 38], "45,42 24,56", ["24,56 7,71 9,74", "45,42 48,52 47,62"], [], flecha("M55 73 L55 60"))]),

  // Barra de dominadas
  "dominada-prono": dominada(10, "Palmas al frente"),
  "dominada-supino": dominada(7, "Palmas hacia ti"),
  "dominada-neutro": figura([colgado(7, linea("M23 9 L23 19", 3), linea("M37 9 L37 19", 3)), arribaDeLaBarra(7, linea("M23 9 L23 19", 3), linea("M37 9 L37 19", 3))], "Palmas frente a frente"),
  "dominada-abierto": dominada(20, "Manos bien separadas"),
  "dominada-cerrado": dominada(3, "Manos casi juntas"),
  "dominada-mixto": dominada(9, "Una palma al frente y otra hacia ti"),
  "dominada-peso": figura([colgado(10, linea("M30 56 L30 68", 1.5), disco(30, 72, 6)), arribaDeLaBarra(10, linea("M30 40 L30 52", 1.5), disco(30, 56, 6))]),
  "dominada-ayuda": figura([colgado(10, linea("M40 14 C 46 40, 44 70, 34 78", 1.5)), arribaDeLaBarra(10, linea("M40 14 C 43 30, 42 52, 34 63", 1.5), flecha("M50 58 L50 40"))], "La liga ayuda en la subida"),
  "dominada-negativa": figura([arribaDeLaBarra(10, flecha("M50 36 L50 60")), colgado(10)], "Solo la bajada, lenta"),
  "dominada-sostenida": figura([arribaDeLaBarra(10)], "Aguanta arriba"),
  colgado: figura([colgado(10)], "Aguanta con los hombros activos"),
  "piernas-barra": figura([
    f([28, 27], "27,35 27,55", ["27,55 28,66 27,78 32,79", "27,37 29,25 28,14"], [], aro(28, 12, 2.5)),
    f([26, 27], "26,35 25,55", ["25,55 40,54 55,52 56,47", "26,37 28,25 28,14"], [], aro(28, 12, 2.5), flecha("M42 74 C 52 72, 56 66, 56 60")),
  ]),

  // Piernas y cadera
  sentadilla: figura([dePie("30,23 32,33 32,43"), enCuclillas("32,38 43,38 53,37")]),
  "sentadilla-peso": figura([dePie("30,23 36,29 29,21", disco(27, 20)), enCuclillas("32,37 39,43 31,35", disco(29, 34))]),
  "peso-muerto": figura([f([46, 31], "41,37 20,49", ["20,49 34,57 28,73 34,73", "41,38 38,52 36,64"], [], disco(36, 66)), dePie("30,23 33,34 35,45", disco(36, 47))]),
  "peso-muerto-rumano": figura([dePie("30,23 33,34 35,45", disco(36, 47)), f([48, 32], "43,37 19,43", ["19,43 27,58 27,73 33,73", "43,38 39,48 35,58"], [], disco(35, 60), flecha("M12 50 L4 50"))]),
  "empuje-cadera": figura([
    f([8, 45], "15,51 31,65", ["31,65 45,53 46,73 52,73", "16,52 22,60 29,59"], [], caja(4, 54, 15, 19), disco(33, 60, 6)),
    f([7, 47], "14,51 34,50", ["34,50 47,52 47,73 53,73", "15,52 23,52 31,45"], [], caja(4, 54, 15, 19), disco(35, 44, 6), flecha("M40 68 L40 58")),
  ]),
  zancada: figura([dePie("30,23 31,34 31,45", disco(31, 47, MANCUERNA)), ZANCADA(disco(30, 57, MANCUERNA))]),
  "zancada-sostenida": figura([ZANCADA()], "Aguanta abajo"),
  bulgara: figura([
    f([31, 13], "30,21 29,44", ["29,44 37,58 37,73 43,73", "30,24 32,34 32,44"], ["29,44 24,60 11,56"], caja(2, 58, 14, 15)),
    f([33, 25], "31,33 28,54", ["28,54 43,57 38,73 44,73", "31,36 33,46 33,56"], ["28,54 22,69 11,56"], caja(2, 58, 14, 15)),
  ]),
  "sentadilla-lateral": figura([deFrente(["23,21 25,30 30,28", "37,21 35,30 30,28"], ["27,43 18,58 10,73", "33,43 42,58 50,73"]), f([18, 27], "11,37 25,37 18,37 17,57 14,58 21,58", ["14,58 6,64 9,73", "21,58 36,66 51,73", "11,37 14,46 19,43", "25,37 23,46 19,43"], [])]),
  "subida-banco": figura([
    f([25, 14], "25,22 23,45", ["23,45 38,44 40,56 46,56", "25,25 19,34 25,41"], ["23,45 22,59 19,73 25,73"], caja(34, 58, 22, 15)),
    f([42, 2], "41,10 41,32", ["41,32 42,44 41,56 47,56", "41,13 36,22 41,30"], ["41,32 38,44 36,55"], caja(34, 58, 22, 15), flecha("M20 52 L20 32")),
  ]),
  patitos: figura([
    f([29, 30], "27,38 19,58", ["19,58 36,58 34,73 40,73", "27,40 32,48 37,39"], ["19,58 25,69 12,71 11,74"]),
    f([33, 30], "31,38 23,58", ["23,58 28,69 15,71 14,74", "31,40 36,48 41,39"], ["23,58 40,58 39,73 45,73"], flecha("M46 48 L57 48")),
  ]),
  "patitos-peso": figura([
    f([29, 30], "27,38 19,58", ["19,58 36,58 34,73 40,73", "27,40 32,48 36,42"], ["19,58 25,69 12,71 11,74"], disco(38, 42, 5)),
    f([33, 30], "31,38 23,58", ["23,58 28,69 15,71 14,74", "31,40 36,48 40,42"], ["23,58 40,58 39,73 45,73"], disco(42, 42, 5), flecha("M48 54 L58 54")),
  ]),
  talones: figura([dePie("30,23 31,34 31,44"), f([31, 7], "30,15 29,38", ["29,38 31,53 29,67 35,73", "30,18 31,29 31,39"], [], flecha("M18 72 L18 60"))]),

  // Barra y mancuernas
  "press-militar": figura([dePie("30,23 37,31 38,21", disco(39, 19, MANCUERNA)), dePie("30,22 38,13 37,1", disco(37, -1, MANCUERNA))]),
  "remo-mancuerna": figura([f([47, 30], "42,35 20,44", ["20,44 29,58 26,73 32,73", "42,36 42,48 42,59"], [], disco(42, 61, MANCUERNA)), f([47, 30], "42,35 20,44", ["20,44 29,58 26,73 32,73", "42,36 30,31 33,44"], [], disco(33, 46, MANCUERNA), flecha("M52 60 L52 48"))]),
  "remo-barra": figura([f([47, 30], "42,35 20,44", ["20,44 29,58 26,73 32,73", "42,36 42,48 42,59"], [], disco(42, 61)), f([47, 30], "42,35 20,44", ["20,44 29,58 26,73 32,73", "42,36 30,33 34,46"], [], disco(35, 48))]),
  "press-banca": figura([
    f([9, 51], "15,54 34,54", ["34,54 46,57 46,73 52,73", "18,53 24,60 21,47"], [], linea("M4 60 L36 60", 4), linea("M10 60 L10 73"), linea("M30 60 L30 73"), disco(21, 45)),
    f([9, 51], "15,54 34,54", ["34,54 46,57 46,73 52,73", "18,53 20,41 21,29"], [], linea("M4 60 L36 60", 4), linea("M10 60 L10 73"), linea("M30 60 L30 73"), disco(21, 27)),
  ]),
  curl: figura([dePie("30,23 31,34 35,44", disco(36, 46, MANCUERNA)), dePie("30,23 31,34 40,26", disco(41, 24, MANCUERNA))]),

  "press-cerrado": figura([
    f([9, 51], "15,54 34,54", ["34,54 46,57 46,73 52,73", "18,53 27,57 21,47"], [], linea("M4 60 L36 60", 4), linea("M10 60 L10 73"), linea("M30 60 L30 73"), disco(21, 45)),
    f([9, 51], "15,54 34,54", ["34,54 46,57 46,73 52,73", "18,53 20,41 21,29"], [], linea("M4 60 L36 60", 4), linea("M10 60 L10 73"), linea("M30 60 L30 73"), disco(21, 27)),
  ], "Manos al ancho de los hombros, codos cerca"),
  "press-barra": figura([
    deFrente(["23,21 16,31 18,20", "37,21 44,31 42,20"], undefined, linea("M6 20 L54 20", 2.5), linea("M6 13 L6 27", 4), linea("M54 13 L54 27", 4)),
    deFrente(["23,21 18,10 18,-3", "37,21 42,10 42,-3"], undefined, linea("M6 -3 L54 -3", 2.5), linea("M6 -9 L6 4", 4), linea("M54 -9 L54 4", 4)),
  ]),
  "vuelo-lateral": figura([
    deFrente(["23,21 20,32 19,43", "37,21 40,32 41,43"], undefined, disco(19, 45, MANCUERNA), disco(41, 45, MANCUERNA)),
    deFrente(["23,21 13,21 4,22", "37,21 47,21 56,22"], undefined, disco(3, 23, MANCUERNA), disco(57, 23, MANCUERNA)),
  ]),
  "vuelo-frontal": figura([dePie("30,23 32,34 34,44", disco(34, 46, MANCUERNA)), dePie("30,23 41,23 52,23", disco(54, 23, MANCUERNA), flecha("M50 44 C 56 42, 58 37, 57 31"))]),
  "remo-piso": figura([
    f([50, 33], "44,37 19,43", ["19,43 31,57 26,73 32,73", "44,38 43,52 42,64"], [], disco(42, 66)),
    f([50, 33], "44,37 19,43", ["19,43 31,57 26,73 32,73", "44,38 32,33 37,47"], [], disco(38, 50), flecha("M56 64 L56 50")),
  ], "La barra regresa al piso cada vez"),
  "jalon-cara": figura([
    dePie("30,23 41,19 51,13", linea("M60 2 L60 74", 2.5), linea("M51 13 L60 12", 1.5)),
    dePie("30,23 20,17 27,9", linea("M60 2 L60 74", 2.5), linea("M27 9 L60 12", 1.5), flecha("M52 24 L42 24")),
  ], "Codos altos"),

  // Piernas, torso y cuello con disco o liga
  "zancada-atras": figura([dePie("30,23 31,34 31,45", disco(31, 47, MANCUERNA)), ZANCADA(disco(30, 57, MANCUERNA), flecha("M24 79 L10 79"))], "El paso es hacia atrás"),
  "peso-muerto-una": figura([dePie("30,23 33,34 35,45", disco(36, 47, 5)), f([53, 35], "47,38 25,40", ["25,40 30,57 28,73 34,73", "47,39 45,50 43,60"], ["25,40 12,40 -1,39"], disco(43, 63, 5))]),
  "puntas-pared": figura([
    f([17, 14], "15,22 14,44", ["14,44 22,58 30,73 36,73", "15,25 20,35 18,45"], [], linea("M10 2 L10 74", 3)),
    f([17, 14], "15,22 14,44", ["14,44 22,58 30,73 35,68", "15,25 20,35 18,45"], [], linea("M10 2 L10 74", 3), flecha("M44 74 L44 62")),
  ]),
  "golpe-liga": figura([
    enGuardia("30,23 34,33 39,23", "29,23 31,33 35,25", linea("M2 2 L2 74", 2.5), linea("M35 25 L2 24", 1.5)),
    recto(linea("M2 2 L2 74", 2.5), linea("M55 22 L2 24", 1.5)),
  ]),
  pallof: figura([
    arribaDelTorso([40, 42]),
    arribaDelTorso([40, 18]),
  ], "Visto desde arriba: la liga jala de lado y el torso no gira"),
  "plancha-disco": figura([PLANCHA_ARRIBA(disco(54, 70, 4)), f([52, 45], "45,49 24,59", ["24,59 7,71 9,74", "45,49 40,60 33,69"], ["45,49 46,61 46,73"], disco(30, 70, 4), flecha("M52 79 L36 79"))], undefined, true),
  "cuello-liga": figura([dePie("30,23 32,33 32,43", linea("M36 11 L58 11", 1.5), linea("M58 2 L58 74", 2.5), flecha("M24 4 L14 4"))], "La liga jala y la cabeza no se mueve. Repite en las cuatro direcciones"),

  // Peso corporal y abdomen
  lagartija: figura([PLANCHA_ARRIBA(), PLANCHA_ABAJO()]),
  "lagartija-sostenida": figura([PLANCHA_ABAJO()], "Aguanta a media bajada"),
  fondos: figura([
    f([23, 23], "23,31 24,50", ["24,50 38,60 52,72 54,67", "23,33 14,41 14,50"], [], caja(2, 52, 15, 21)),
    f([22, 36], "22,44 24,63", ["24,63 38,62 52,72 54,67", "22,46 9,44 14,51"], [], caja(2, 52, 15, 21)),
  ]),
  plancha: figura([f([52, 52], "45,55 24,61", ["24,61 7,71 9,74", "45,55 45,72 55,72"], [])], "Cuerpo recto"),
  "plancha-lateral": figura([f([51, 42], "44,48 26,59", ["26,59 7,72", "44,48 45,72 55,72", "44,48 43,36 43,24"], [])], "Cadera arriba"),
  "giro-ruso": figura([f([19, 34], "22,42 30,65", ["30,65 43,53 54,65 58,62", "22,44 31,52 40,46"], [], flecha("M46 38 C 40 30, 30 31, 26 34"), flecha("M27 56 C 34 60, 42 58, 46 54"))]),
  bicicleta: figura([
    f([15, 58], "19,64 34,70", ["34,70 27,56 41,56", "19,64 25,55 16,56"], ["34,70 46,67 58,64"]),
    f([15, 58], "19,64 34,70", ["34,70 46,67 58,64", "19,64 12,65 11,57"], ["34,70 27,56 41,56", "19,64 25,55 16,56"]),
  ], undefined, true),
  "piernas-piso": figura([f([8, 69], "14,72 32,72", ["32,72 45,70 57,68 58,63", "15,72 22,73 30,74"], []), f([8, 69], "14,72 32,72", ["32,72 34,57 35,42 40,41", "15,72 22,73 30,74"], [], flecha("M56 62 C 56 52, 52 46, 46 43"))]),

  // Isométricos
  pared: figura([f([18, 28], "15,36 15,56", ["15,56 34,56 34,73 40,73", "16,39 19,48 15,54"], [], linea("M10 14 L10 74", 3))], "Rodillas en ángulo recto"),
  puente: figura([f([8, 69], "14,71 34,57", ["34,57 46,54 47,73 53,73", "15,72 22,74 30,74"], [], flecha("M34 70 L34 62"))], "Aguanta arriba"),
  "golpe-pared": figura([f([33, 15], "30,23 24,44", ["24,44 36,57 37,73 43,73", "31,25 36,34 40,25"], ["24,44 17,59 7,71 12,73", "30,25 42,24 55,23"], linea("M58 4 L58 74", 3), flecha("M10 52 L20 38"))], "Empuja desde el pie"),
  cuello: figura([{ ...dePie("30,24 45,25 40,14"), extras: [flecha("M52 13 L44 13")] }], "La cabeza empuja y no se mueve"),
  guardia: figura([enGuardia()], "Aguanta sin bajar las manos"),
  "guardia-baja": figura([guardiaBaja()], "Aguanta abajo"),

  // Golpeo e implementos
  colchoneta: figura([recto(caja(55, 6, 6, 48))]),
  costal: figura([f([29, 14], "27,22 22,43", ["22,43 31,57 33,73 39,73", "28,24 33,33 36,24"], ["22,43 17,58 8,71 13,73", "26,24 36,23 46,24"], ...COSTAL)]),
  perilla: figura([enGuardia("30,23 38,28 45,17", "29,23 36,27 42,13", linea("M38 -4 L62 -4", 3), linea("M50 -4 L50 4", 1.5), aro(50, 10, 6), flecha("M58 3 C 63 9, 62 16, 57 19"))]),
  sombra: figura([enGuardia(), recto()], undefined, true),
  "sombra-mancuernas": figura([enGuardia(undefined, undefined, disco(39, 21, 3), disco(35, 23, 3)), recto(disco(56, 22, 3), disco(41, 23, 3))], undefined, true),
  rafaga: figura([recto(flecha("M42 14 L56 14"), flecha("M42 31 L56 31"))], "Seguidos y cortos"),
  reaccion: figura([enGuardia(undefined, undefined, linea("M54 2 L54 14", 3), disco(54, 20, 1.5)), recto()], "A la señal, responde"),
  saltos: figura([f([32, 18], "30,26 25,46", ["25,46 36,57 30,73 36,73", "30,29 24,38 18,44"], []), f([31, 4], "30,12 29,34", ["29,34 31,48 28,61 33,65", "30,15 36,24 42,18"], [], flecha("M46 58 L46 38"))]),
  burpee: figura([PLANCHA_ARRIBA(), f([31, 6], "30,14 29,36", ["29,36 31,49 28,62 33,66", "30,16 33,6 37,-4"], [], flecha("M46 58 L46 38"))]),
  escaladores: figura([f([52, 45], "45,49 24,55", ["24,55 38,60 28,70 32,73", "45,49 46,61 46,73"], ["24,55 7,71 9,74"]), f([52, 45], "45,49 24,55", ["24,55 7,71 9,74", "45,49 46,61 46,73"], ["24,55 38,60 28,70 32,73"])], undefined, true),
  arranque: figura([guardiaBaja(), f([44, 20], "40,27 28,44", ["28,44 43,49 40,63 45,64", "39,30 29,31 24,39"], ["28,44 18,57 6,67 5,72", "39,30 47,38 54,32"], linea("M2 34 L14 34", 1.5), linea("M0 44 L12 44", 1.5))]),
  manopleo: figura([f([24, 14], "22,22 18,43", ["18,43 27,57 28,73 34,73", "23,24 28,33 32,24"], ["18,43 13,58 5,71 10,73", "21,24 32,22 42,20"], aro(48, 19, 5), linea("M53 20 L60 24", 3))]),
  sparring: figura([f([17, 13], "15,21 12,43", ["12,43 20,57 22,73 28,73", "15,23 19,33 24,23"], ["12,43 8,58 2,71 7,73", "14,23 16,33 20,25"], aro(46, 13, 5), linea("M48 21 L51 43 L43 57 L41 73 L35 73", 3.6), linea("M51 43 L55 58 L61 71", 3.6), linea("M48 23 L44 33 L39 23", 3.6))]),

  // Defensa de lado
  agacharse: figura([enGuardia(undefined, undefined, golpeRival("M60 13 L42 13")), guardiaBaja(golpeRival("M60 13 L20 13"), flecha("M50 20 L50 34"))]),
  "esquiva-atras": figura([enGuardia(undefined, undefined, golpeRival("M60 13 L42 13")), f([18, 17], "20,25 23,45", ["23,45 35,57 38,73 44,73", "21,27 27,36 31,26"], ["23,45 18,60 14,73 20,73", "20,27 23,37 27,29"], golpeRival("M60 13 L36 13"), flecha("M30 5 L18 5"))]),
  "bloqueo-alto": figura([enGuardia("30,23 40,24 36,12", "29,23 31,33 35,25", golpeRival("M58 2 C 60 12, 54 15, 44 14"))]),
  "bloqueo-cuerpo": figura([f([33, 16], "31,24 26,45", ["26,45 36,57 37,73 43,73", "31,26 35,40 40,26"], ["26,45 21,59 13,71 18,73", "30,26 32,36 36,27"], golpeRival("M60 38 L42 38"))]),
  desvio: figura([enGuardia("30,23 38,29 46,20", "29,23 31,33 35,25", golpeRival("M62 14 C 54 14, 50 10, 44 2"))], "Un toque corto lo saca de su línea"),
  "defensa-hombro": figura([f([26, 18], "26,26 25,45", ["25,45 35,57 37,73 43,73", "31,22 34,33 26,38"], ["25,45 19,59 12,71 17,73", "24,26 22,34 28,26"], golpeRival("M60 15 C 48 15, 42 13, 34 4"))], "El golpe resbala en el hombro"),
  amarre: { vista: "figura", cuadros: [f([25, 15], "24,23 21,44", ["21,44 28,58 28,73 34,73", "24,26 33,31 42,27"], ["21,44 15,59 9,72 14,73"], aro(38, 15, 6), linea("M39 23 L42 44 L36 58 L37 73", 4), linea("M42 44 L48 59 L54 73", 4))], pie: "Manos por dentro, controla sus brazos" },
  "cabeceo-contra": figura([f([25, 19], "26,27 25,45", ["25,45 36,57 37,73 43,73", "27,29 33,37 36,28"], ["25,45 20,59 12,71 17,73", "26,29 29,38 32,30"], golpeRival("M60 11 L20 9")), recto()]),
  "desvio-contra": figura([enGuardia("30,23 38,29 46,20", "29,23 31,33 35,25", golpeRival("M62 14 C 54 14, 50 10, 44 2")), recto()]),
  "paso-atras-recto": figura([f([24, 14], "22,22 19,43", ["19,43 28,57 30,73 36,73", "22,24 27,34 31,24"], ["19,43 14,58 6,71 11,73", "21,24 24,34 28,26"], golpeRival("M60 14 L40 14"), flecha("M34 80 L18 80")), recto()]),

  // Cabeceos desde arriba
  "cabeceo-fuera": arriba([JAB, flecha("M44 57 L50 56")], "Por fuera de su brazo", [[38, 58], [60, 54]], RIVAL),
  "cabeceo-dentro": arriba([JAB, flecha("M34 57 L27 55")], "Por dentro de su brazo", [[40, 58], [18, 53]], RIVAL),
  "cabeceo-doble": arriba([golpeRival("M46 19 L44 42"), golpeRival("M34 19 L36 42"), flecha("M25 60 C 32 68, 48 68, 55 60", true)], "Un lado y luego el otro", [[18, 52], [62, 52]], RIVAL),
  "cabeceo-u": arriba([golpeRival("M66 26 C 52 22, 30 22, 14 28"), flecha("M22 36 C 22 68, 58 68, 58 39")], "Visto de frente: pasa por debajo", [[22, 28], [58, 28]]),
  "cabeceo-cuerda": arriba([linea("M40 6 L40 76", 2), flecha("M26 70 C 26 60, 54 62, 54 52 C 54 42, 26 44, 26 34 C 26 24, 54 26, 54 14")], "Desde arriba: de un lado al otro de la cuerda", [[26, 74]]),

  // Velocidad y resistencia de otras disciplinas
  bici: figura([PEDALEA(false), PEDALEA(true)], undefined, true),
  "bici-brazos": figura([BRAZOS_EN_BICI(false), BRAZOS_EN_BICI(true)], undefined, true),
  "cuerdas-batalla": figura([ONDAS(false), ONDAS(true)], undefined, true),
  subida: figura([
    f([35, 10], "33,18 28,40", ["28,40 41,46 37,58 42,57", "32,21 24,29 31,35"], ["28,40 23,55 10,61 8,67", "32,21 40,29 46,22"], SUBIDA),
    f([35, 11], "33,19 28,41", ["28,41 25,56 13,63 11,68", "32,22 40,29 46,23"], ["28,41 40,49 38,63 44,61", "32,22 23,30 29,36"], SUBIDA),
  ], undefined, true),
  "respira-resistencia": figura([dePie("30,23 39,26 38,16", linea("M36 14 L45 14", 4), flecha("M60 14 L50 14"))], "Jala el aire contra la resistencia"),
  "balon-frente": figura([
    f([28, 14], "27,22 24,44", ["24,44 33,58 33,73 39,73", "28,25 33,33 37,26"], ["24,44 17,59 10,72 15,73", "28,25 32,35 37,28"], disco(41, 26, 5)),
    f([32, 14], "30,22 25,44", ["25,44 34,58 33,73 39,73", "30,25 39,26 47,24"], ["25,44 17,59 10,72 15,73", "30,25 38,28 47,26"], disco(56, 24, 5)),
  ]),
  "balon-giro": figura([
    f([26, 16], "25,24 23,46", ["23,46 33,59 33,73 39,73", "26,27 25,36 19,42"], ["23,46 16,60 10,72 15,73", "25,27 22,36 18,42"], disco(13, 44, 5)),
    f([32, 14], "30,22 25,44", ["25,44 34,58 33,73 39,73", "30,25 39,27 47,26"], ["25,44 17,59 10,72 15,73", "30,25 38,29 47,28"], disco(56, 27, 5)),
  ]),

  // Pies rápidos
  desplazamiento: pies([F0], [R0], undefined, "Al frente, atrás y a los lados, sin cruzar los pies", flecha("M12 64 L12 22", true), flecha("M24 78 L64 78", true)),
  hexagono: pies([[35, 42, 0]], [[45, 42, 0]], undefined, "Fuera y dentro por cada lado", linea("M40 22 L58 32 L58 52 L40 62 L22 52 L22 32 Z", 1.5)),
  "escalera-reaccion": pies([[28, 66, 0], [28, 46, 0], [28, 26, 0]], [[44, 66, 0], [44, 46, 0], [44, 26, 0]], undefined, "Atrapa la pelota sin perder el paso", linea("M18 6 L18 76"), linea("M54 6 L54 76"), linea("M18 16 L54 16"), linea("M18 36 L54 36"), linea("M18 56 L54 56"), linea("M18 76 L54 76"), aro(70, 12, 4), flecha("M69 20 L60 32")),
  "pies-libre": pies([[32, 38, 15]], [[48, 54, 45]], undefined, "A los cuatro lados", flecha("M40 26 L40 10"), flecha("M40 66 L40 78"), flecha("M22 46 L8 46"), flecha("M60 46 L74 46")),
  escalera: pies([[32, 66, 0], [32, 46, 0], [32, 26, 0]], [[48, 66, 0], [48, 46, 0], [48, 26, 0]], undefined, "Los dos pies en cada cuadro", linea("M22 6 L22 76"), linea("M58 6 L58 76"), linea("M22 16 L58 16"), linea("M22 36 L58 36"), linea("M22 56 L58 56"), linea("M22 76 L58 76")),
  shuffle: pies([[16, 40, 0], [44, 40, 0]], [[34, 40, 0], [62, 40, 0]], undefined, "Desliza de lado, sin juntar los pies", flecha("M16 60 L64 60", true)),
  toques: pies([paralelos[0]], [paralelos[1]], ["1", "2"], "Uno y otro, apenas despegan", linea("M22 26 C 26 20, 36 20, 40 26", 1.5, true), linea("M40 26 C 44 20, 54 20, 58 26", 1.5, true)),
  "rapido-frente": pies([[31, 60, 0], [31, 26, 0]], [[49, 60, 0], [49, 26, 0]], undefined, "Cruza la línea y regresa", linea("M14 43 L66 43"), flecha("M68 60 L68 26", true)),
  "saltos-lado": pies([[16, 42, 0], [52, 42, 0]], [[27, 42, 0], [63, 42, 0]], undefined, "De un lado a otro de la línea", linea("M40 16 L40 68"), flecha("M22 26 C 30 14, 50 14, 58 26", true)),
  "dentro-fuera": pies([[35, 42, 0], [18, 42, 0]], [[45, 42, 0], [62, 42, 0]], undefined, "Abre y cierra", flecha("M34 62 L18 62", true), flecha("M46 62 L62 62", true)),

  // Técnica de pies
  "paso-frente": pies([F0, mover(F0, 0, -20)], [R0, mover(R0, 0, -20)], ["1", "2"], "Al frente. Hacia atrás es al revés"),
  "paso-lateral": pies([mover(F0, -14, 0), mover(F0, 8, 0)], [mover(R0, -8, 0), mover(R0, 14, 0)], ["2", "1"], "Primero el pie del lado al que vas"),
  "paso-jab": pies([F0, mover(F0, 0, -16)], [R0, mover(R0, 0, -16)], ["1", "2"], "El jab llega con el primer paso", flecha("M46 26 L42 8")),
  "entrada-salida": pies([F0, mover(F0, 0, -16)], [R0, mover(R0, 0, -16)], undefined, "Entra, marca y sal", flecha("M68 62 L68 30", true)),
  pendulo: pies([F0], [R0], undefined, "El peso va y viene", flecha("M24 66 C 14 56, 14 40, 22 28", true)),
  "shuffle-cambio": pies([[32, 34, 0], [32, 58, 0]], [[48, 58, 0], [48, 34, 0]], undefined, "Intercambia los pies y regresa", flecha("M18 34 L18 58", true), flecha("M62 58 L62 34", true)),
  "pivote-adelante": pies([F0, girar(F0, F0, 65)], [R0, girar(R0, F0, 65)], undefined, "El pie rojo gira en su lugar", flecha("M52 72 C 46 82, 26 80, 18 72")),
  "pivote-atras": pies([F0, girar(F0, R0, 60)], [R0, girar(R0, R0, 60)], undefined, "El pie ámbar gira en su lugar", flecha("M36 30 C 44 20, 60 22, 66 32")),
  "pivote-gancho": pies([F0, girar(F0, F0, 65)], [R0, girar(R0, F0, 65)], undefined, "Gancho y giro en un solo movimiento", flecha("M52 72 C 46 82, 26 80, 18 72"), flecha("M18 34 C 14 16, 28 8, 42 10")),
  "salida-angulo": pies([mover(F0, -18, 8), mover(F0, 6, -8, -35)], [mover(R0, -18, 8), mover(R0, 10, -8, -35)], ["2", "1"], "En diagonal, de frente al rival"),
  "paso-l": pies([mover(F0, -14, -14), mover(F0, 18, 8)], [mover(R0, -14, -14), mover(R0, 18, 8)], undefined, "Atrás y a un lado", flecha("M10 36 L10 74 L44 78")),
  "paso-v": pies([[34, 60, 0]], [[46, 66, 20]], undefined, "Entra por un lado, regresa y entra por el otro", flecha("M34 48 L14 18", true), flecha("M46 48 L66 18", true)),
  "cambio-guardia": pies([[32, 34, 15], [32, 60, -45]], [[50, 60, 45], [50, 34, -15]], undefined, "El de atrás pasa al frente", flecha("M64 60 L64 34"), flecha("M18 34 L18 60")),

  // Control del ring: tú en rojo, el rival en gris
  "cortar-ring": arriba([...RING, golpeRival("M34 22 L62 22"), flecha("M32 56 L56 36"), flecha("M32 56 L58 56")], "Tú en diagonal; él se queda sin salida", [[30, 58]], [28, 22]),
  "salir-cuerdas": arriba([...RING, golpeRival("M40 40 L40 56"), flecha("M46 64 C 62 62, 64 46, 56 34")], "Por un lado, de regreso al centro", [[40, 66]], [40, 34]),
  circulo: arriba([flecha("M46 62 C 64 58, 68 34, 56 22"), flecha("M34 62 C 16 58, 12 34, 24 22")], "A los dos lados, a la misma distancia", [[40, 64]], [40, 36]),
};

/**
 * Movimiento de los dibujos de un solo momento. Los de dos se mueven del inicio al final;
 * los que no están aquí se quedan quietos porque el ejercicio se sostiene.
 */
export const MOVIMIENTO_FIGURA: Record<string, { de: Cuadro; a: Cuadro; rapido?: boolean }> = {
  movilidad: { de: deFrente(["23,21 14,20 5,13", "37,21 46,20 55,13"]), a: deFrente(["23,21 14,26 5,30", "37,21 46,26 55,30"]), rapido: true },
  cuerda: {
    de: f([30, 8], "30,16 30,38", ["30,38 33,50 29,62 34,65", "30,19 34,30 41,38"], ["30,19 26,30 19,38"], linea("M19 38 C -8 90, 68 90, 41 38", 1.5)),
    a: f([30, 13], "30,21 30,43", ["30,43 33,57 30,73 35,73", "30,24 34,34 41,38"], ["30,24 26,34 19,38"], linea("M19 38 C 0 -14, 60 -14, 41 38", 1.5)),
    rapido: true,
  },
  rodillas: {
    de: f([31, 12], "30,20 29,43", ["29,43 44,42 42,57 47,58", "30,23 23,32 31,37"], ["29,43 29,58 28,72 33,73", "30,23 37,32 42,24"]),
    a: f([31, 12], "30,20 29,43", ["29,43 29,58 28,72 33,73", "30,23 37,32 42,24"], ["29,43 44,42 42,57 47,58", "30,23 23,32 31,37"]),
    rapido: true,
  },
  "talones-gluteo": {
    de: f([32, 12], "31,20 29,43", ["29,43 31,58 19,51 17,46", "31,23 24,32 32,37"], ["29,43 30,58 28,72 33,73", "31,23 38,32 43,24"]),
    a: f([32, 12], "31,20 29,43", ["29,43 30,58 28,72 33,73", "31,23 38,32 43,24"], ["29,43 31,58 19,51 17,46", "31,23 24,32 32,37"]),
    rapido: true,
  },
  "giro-ruso": {
    de: f([19, 34], "22,42 30,65", ["30,65 43,53 54,65 58,62", "22,44 31,52 40,46"]),
    a: f([19, 34], "22,42 30,65", ["30,65 43,53 54,65 58,62", "22,44 23,55 32,58"]),
  },
  costal: {
    de: f([27, 14], "25,22 22,43", ["22,43 31,57 33,73 39,73", "26,24 31,33 35,24"], ["22,43 17,58 8,71 13,73", "24,24 28,34 32,26"], ...COSTAL),
    a: f([29, 14], "27,22 22,43", ["22,43 31,57 33,73 39,73", "28,24 33,33 36,24"], ["22,43 17,58 8,71 13,73", "26,24 36,23 46,24"], ...COSTAL),
    rapido: true,
  },
  perilla: {
    de: enGuardia("30,23 38,28 45,17", "29,23 36,27 42,13", linea("M38 -4 L62 -4", 3), linea("M50 -4 L50 4", 1.5), aro(50, 10, 6)),
    a: enGuardia("30,23 38,28 41,14", "29,23 36,27 45,18", linea("M38 -4 L62 -4", 3), linea("M50 -4 L54 3", 1.5), aro(56, 8, 6)),
    rapido: true,
  },
  rafaga: { de: enGuardia(), a: recto(), rapido: true },
  colchoneta: { de: enGuardia(undefined, undefined, caja(55, 6, 6, 48)), a: recto(caja(55, 6, 6, 48)) },
  manopleo: {
    de: f([23, 14], "21,22 18,43", ["18,43 27,57 28,73 34,73", "22,24 27,33 31,24"], ["18,43 13,58 5,71 10,73", "20,24 24,34 28,26"], aro(48, 19, 5), linea("M53 20 L60 24", 3)),
    a: f([24, 14], "22,22 18,43", ["18,43 27,57 28,73 34,73", "23,24 28,33 32,24"], ["18,43 13,58 5,71 10,73", "21,24 32,22 42,20"], aro(48, 19, 5), linea("M53 20 L60 24", 3)),
    rapido: true,
  },
  sparring: {
    de: f([17, 13], "15,21 12,43", ["12,43 20,57 22,73 28,73", "15,23 19,33 24,23"], ["12,43 8,58 2,71 7,73", "14,23 16,33 20,25"], aro(46, 13, 5), linea("M48 21 L51 43 L43 57 L41 73 L35 73", 3.6), linea("M51 43 L55 58 L61 71", 3.6), linea("M48 23 L44 33 L39 23", 3.6)),
    a: f([18, 13], "16,21 12,43", ["12,43 20,57 22,73 28,73", "16,23 20,33 25,23"], ["12,43 8,58 2,71 7,73", "15,23 25,21 35,17"], aro(49, 14, 5), linea("M50 22 L51 43 L43 57 L41 73 L35 73", 3.6), linea("M51 43 L55 58 L61 71", 3.6), linea("M50 24 L45 31 L40 17", 3.6)),
  },
  "bloqueo-alto": { de: enGuardia(), a: enGuardia("30,23 40,24 36,12", "29,23 31,33 35,25", golpeRival("M58 2 C 60 12, 54 15, 44 14")) },
  "bloqueo-cuerpo": { de: enGuardia(), a: f([33, 16], "31,24 26,45", ["26,45 36,57 37,73 43,73", "31,26 35,40 40,26"], ["26,45 21,59 13,71 18,73", "30,26 32,36 36,27"], golpeRival("M60 38 L42 38")) },
  desvio: { de: enGuardia(), a: enGuardia("30,23 38,29 46,20", "29,23 31,33 35,25", golpeRival("M62 14 C 54 14, 50 10, 44 2")) },
  "defensa-hombro": { de: enGuardia(), a: f([26, 18], "26,26 25,45", ["25,45 35,57 37,73 43,73", "31,22 34,33 26,38"], ["25,45 19,59 12,71 17,73", "24,26 22,34 28,26"], golpeRival("M60 15 C 48 15, 42 13, 34 4")) },
};

/** Recorrido de los pies cuando no basta con ir de la primera huella a la última. */
export const MOVIMIENTO_PIES: Record<string, { adelante: Huella[]; atras: Huella[]; segundos?: number }> = (() => {
  const A: Huella = [32, 38, 15];
  const B: Huella = [48, 54, 45];
  const libre = ([[0, 0], [0, -14], [0, 0], [0, 14], [0, 0], [-14, 0], [0, 0], [14, 0], [0, 0]] as const).map((m) => m);
  const V1: Huella = [34, 60, 0];
  const V2: Huella = [46, 66, 20];
  const enV = ([[0, 0], [-18, -28], [0, 0], [18, -28], [0, 0]] as const).map((m) => m);
  const lados = ([[0, 0], [0, -14], [0, 0], [0, 10], [0, 0], [14, 0], [0, 0], [-10, 0], [0, 0]] as const).map((m) => m);
  const hexagono = ([[0, -26], [24, -13], [24, 13], [0, 26], [-24, 13], [-24, -13]] as const).flatMap((m) => [[0, 0] as const, m]).concat([[0, 0]]);
  const [p, q] = paralelos;
  return {
    "pies-libre": { adelante: libre.map(([x, y]) => mover(A, x, y)), atras: libre.map(([x, y]) => mover(B, x, y)) },
    desplazamiento: { adelante: lados.map(([x, y]) => mover(F0, x, y)), atras: lados.map(([x, y]) => mover(R0, x, y)), segundos: 6 },
    hexagono: { adelante: hexagono.map(([x, y]) => mover([35, 42, 0], x, y)), atras: hexagono.map(([x, y]) => mover([45, 42, 0], x, y)), segundos: 7 },
    toques: { adelante: [p, mover(p, 0, -5), p, p, p], atras: [q, q, q, mover(q, 0, -5), q], segundos: 1.2 },
    pendulo: { adelante: [F0, mover(F0, 0, -6), F0], atras: [R0, mover(R0, 0, -6), R0], segundos: 1.2 },
    "paso-v": { adelante: enV.map(([x, y]) => mover(V1, x, y)), atras: enV.map(([x, y]) => mover(V2, x, y)) },
  };
})();

export const DIBUJO_POR_NOMBRE = (clave: string | null | undefined): Dibujo | undefined => (clave && Object.hasOwn(DIBUJOS, clave) ? DIBUJOS[clave] : undefined);
