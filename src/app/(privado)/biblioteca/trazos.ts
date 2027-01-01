import type { CodigoMusculo } from "@/modules/biblioteca/domain/Musculos";

/** La mitad derecha del cuerpo, como puntos; la otra mitad es su espejo en x = 100. */
type Puntos = [number, number][];

const leer = (t: string): Puntos => t.trim().split(/\s+/).map((p) => p.split(",").map(Number) as [number, number]);
const r = (n: number) => Math.round(n * 10) / 10;

/** Une los puntos con una curva suave y cerrada. */
function curva(p: Puntos): string {
  const n = p.length;
  const en = (i: number) => p[(i + n) % n];
  const tramos = p.map((_, i) => {
    const [a, b, c, d] = [en(i - 1), en(i), en(i + 1), en(i + 2)];
    return `C${r(b[0] + (c[0] - a[0]) / 6)} ${r(b[1] + (c[1] - a[1]) / 6)} ${r(c[0] - (d[0] - b[0]) / 6)} ${r(c[1] - (d[1] - b[1]) / 6)} ${r(c[0])} ${r(c[1])}`;
  });
  return `M${p[0][0]} ${p[0][1]}${tramos.join("")}z`;
}
const espejo = (p: Puntos): Puntos => p.map(([x, y]) => [200 - x, y]);

const LADO = leer(`109,50 110,66 122,75 140,79 154,87 161,103 163,124 167,146 173,164 177,186 180,207 186,221 186,236 179,245 173,238 171,224 168,207 160,184
  153,164 149,146 145,126 141,120 140,136 135,154 133,172 138,190 144,210 146,236 143,264 137,290 136,304 140,322 139,344 132,370 129,388 138,400 132,407 116,406
  113,396 115,374 111,350 109,326 112,306 111,290 106,262 102,232`);
export const SILUETA = curva([...LADO, ...espejo(LADO).reverse()]);

const mitad = (t: string) => {
  const p = leer(t);
  return [curva(p), curva(espejo(p))];
};
const formas = (...t: string[]) => t.flatMap(mitad);

const ANTEBRAZO = "154,159 165,153 172,168 176,190 178,207 171,208 162,186";

export type Vista = "frente" | "espalda";
export const TRAZOS: Record<Vista, Partial<Record<CodigoMusculo, string[]>>> = {
  frente: {
    cuello: formas("102,57 108,57 109,68 112,75 104,82 101,78"),
    trapecio: formas("111,68 121,76 134,80 122,84 113,79"),
    hombro: formas("136,82 148,84 158,93 161,108 159,122 152,115 146,103 138,92"),
    pecho: formas("102,86 117,85 133,89 144,105 141,118 128,126 112,126 102,121"),
    serrato: formas("139,121 139,132 134,146 130,152 129,140 132,128"),
    biceps: formas("147,113 156,122 162,136 164,150 157,156 151,142"),
    antebrazo: formas(ANTEBRAZO),
    abdomen: formas("102,130 109,129 117,130 117,140 109,142 102,141", "102,144 109,144 117,143 117,154 109,156 102,155", "102,158 109,158 117,157 116,168 109,170 102,169", "102,173 109,173 116,172 114,186 108,199 102,206"),
    oblicuos: formas("120,130 127,132 128,146 131,158 131,172 135,186 126,194 116,200 119,178 120,152"),
    flexor: formas("136,189 141,200 133,208 121,214 107,208 121,201"),
    aductores: formas("103,212 113,217 119,229 117,250 113,270 107,252 103,230"),
    cuadriceps: formas("122,217 132,212 134,235 132,262 127,281 122,262 120,238", "137,208 142,216 144,240 141,264 134,288 133,264 136,236", "119,257 122,269 125,285 121,295 114,291 114,274"),
    tibial: formas("124,310 131,313 134,334 130,360 124,378 122,350 121,326"),
    pantorrilla: formas("114,311 119,316 119,340 116,360 112,344 111,326", "135,312 138,324 137,344 134,354 136,330"),
  },
  espalda: {
    trapecio: formas("101,50 107,53 110,68 122,77 137,81 124,90 113,106 106,128 101,142"),
    hombro: formas("139,82 149,85 158,95 161,110 158,121 149,109 140,95"),
    manguito: formas("124,92 137,91 146,106 141,115 127,108"),
    romboides: formas("114,108 121,95 126,110 138,117 123,119 110,125"),
    dorsal: formas("110,128 124,121 140,121 139,134 134,150 126,166 115,177 107,154 105,140"),
    triceps: formas("149,114 158,123 163,138 163,152 156,154 150,136"),
    antebrazo: formas(ANTEBRAZO),
    lumbar: formas("102,146 107,160 114,181 110,194 102,197"),
    oblicuos: formas("127,169 133,162 132,176 136,188 122,192 117,184"),
    gluteo: formas("102,201 114,195 130,192 142,206 144,222 135,234 116,236 104,229"),
    isquios: formas("121,240 131,238 135,256 132,280 128,294 123,270", "108,238 118,240 120,262 118,290 113,284 109,262"),
    aductores: formas("102,233 106,240 107,258 104,250"),
    cuadriceps: formas("138,237 144,229 143,256 137,284 137,260"),
    pantorrilla: formas("113,304 123,303 124,326 121,347 114,341 110,324", "126,303 135,307 139,324 136,344 127,347 126,326", "115,350 124,353 134,350 130,370 123,386 117,372"),
  },
};

/** Etiquetas a los lados del cuerpo: a qué altura va el nombre y a qué punto señala. */
export const ETIQUETAS: Record<Vista, { m: CodigoMusculo; lado: "izq" | "der"; y: number; a: [number, number] }[]> = {
  frente: [
    { m: "cuello", lado: "izq", y: 46, a: [94, 68] },
    { m: "pecho", lado: "izq", y: 82, a: [72, 104] },
    { m: "biceps", lado: "izq", y: 122, a: [43, 134] },
    { m: "abdomen", lado: "izq", y: 160, a: [89, 163] },
    { m: "flexor", lado: "izq", y: 262, a: [72, 207] },
    { m: "cuadriceps", lado: "izq", y: 296, a: [70, 258] },
    { m: "pantorrilla", lado: "izq", y: 344, a: [85, 336] },
    { m: "trapecio", lado: "der", y: 46, a: [122, 79] },
    { m: "hombro", lado: "der", y: 82, a: [153, 99] },
    { m: "serrato", lado: "der", y: 122, a: [135, 136] },
    { m: "oblicuos", lado: "der", y: 152, a: [125, 166] },
    { m: "antebrazo", lado: "der", y: 184, a: [170, 182] },
    { m: "aductores", lado: "der", y: 262, a: [112, 236] },
    { m: "tibial", lado: "der", y: 344, a: [128, 336] },
  ],
  espalda: [
    { m: "trapecio", lado: "izq", y: 46, a: [86, 82] },
    { m: "manguito", lado: "izq", y: 82, a: [66, 102] },
    { m: "triceps", lado: "izq", y: 122, a: [43, 136] },
    { m: "dorsal", lado: "izq", y: 156, a: [74, 146] },
    { m: "gluteo", lado: "izq", y: 262, a: [72, 218] },
    { m: "pantorrilla", lado: "izq", y: 336, a: [68, 326] },
    { m: "hombro", lado: "der", y: 82, a: [153, 101] },
    { m: "romboides", lado: "der", y: 122, a: [120, 113] },
    { m: "oblicuos", lado: "der", y: 152, a: [128, 178] },
    { m: "antebrazo", lado: "der", y: 184, a: [170, 182] },
    { m: "lumbar", lado: "der", y: 256, a: [107, 184] },
    { m: "isquios", lado: "der", y: 296, a: [128, 264] },
  ],
};
