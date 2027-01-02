type Punto = [number, number];
const redondo = (n: number) => Math.round(n * 10) / 10;
const PASOS = [0, 0.25, 0.5, 0.75, 1];
/** Avance de un golpe (0 guardia, 1 contacto) en cada momento: guardia, sale rápido, toca, regresa y descansa. */
const AVANCE = [0, ...PASOS, ...[...PASOS].reverse(), 0];
const MOMENTOS = [0, ...PASOS.map((p) => 0.25 + p * 0.16), ...PASOS.map((p) => 0.47 + p * 0.24), 1];

/** Los `keyTimes` cuando varios golpes se turnan. */
export const aTiempo = (golpes: number) =>
  Array.from({ length: golpes }, (_, g) => MOMENTOS.map((m) => Math.round(((g + m) / golpes) * 1000) / 1000))
    .flat()
    .join(";");

/** Punto de una línea "M… L…" o de una curva "M… C…". */
function enTrayecto(d: string, t: number): Punto {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const p = Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]] as Punto);
  const u = 1 - t;
  const pesos = p.length === 2 ? [u, t] : [u ** 3, 3 * u * u * t, 3 * u * t * t, t ** 3];
  return [0, 1].map((k) => p.reduce((s, q, i) => s + q[k] * pesos[i], 0)) as Punto;
}

/** El codo queda a un lado de la línea entre hombro y guante. */
function codo(h: Punto, g: Punto, lado: number): Punto {
  const largo = Math.hypot(g[0] - h[0], g[1] - h[1]) || 1;
  return [(h[0] + g[0]) / 2 + ((g[1] - h[1]) / largo) * lado, (h[1] + g[1]) / 2 - ((g[0] - h[0]) / largo) * lado];
}

const texto = (ps: Punto[]) => ps.map((p) => p.map(redondo).join(",")).join(" ");

/** Posiciones de hombros, cabeza, codos y guantes en cada momento del golpe. */
export function moverGolpe(codigo: string, vista: "arriba" | "lado", golpes: { d: string; atras: boolean }[]) {
  const arriba = vista === "arriba";
  const curvo = golpes[0].d.includes("C");
  const cuadros = golpes.flatMap((g) =>
    AVANCE.map((t) => {
      // Desde arriba giran los hombros; de lado, el cuerpo entra hacia el rival.
      const giro = ((g.atras ? -50 : curvo ? 42 : 25) * t * Math.PI) / 180;
      const hombro = (x: number, y: number): Punto => [41 + x * Math.cos(giro) - y * Math.sin(giro), 62 + x * Math.sin(giro) + y * Math.cos(giro)];
      const entra = 8 * t;
      const hombros: Record<"adelante" | "atras", Punto> = arriba ? { adelante: hombro(-14, -4), atras: hombro(14, 4) } : { adelante: [21 + entra, 38], atras: [19 + entra, 39] };
      const guardia: Record<"adelante" | "atras", Punto> = arriba ? { adelante: [30, 47], atras: [49, 52] } : { adelante: [33 + entra, 32], atras: [28 + entra, 34] };
      const brazo = (atras: boolean) => {
        const k = atras ? "atras" : "adelante";
        const pega = atras === g.atras;
        // Del primer cuarto en adelante sigue la trayectoria; antes, sale de la guardia.
        const sobre = enTrayecto(g.d, t);
        const mezcla = Math.min(1, t * 4);
        const mano: Punto = !pega ? guardia[k] : arriba ? sobre : [guardia[k][0] + (sobre[0] - guardia[k][0]) * mezcla, guardia[k][1] + (sobre[1] - guardia[k][1]) * mezcla];
        const abre = !pega ? 3 : curvo ? 3 + 8 * Math.sin(Math.PI * Math.min(1, t * 0.8)) : 3 * (1 - t);
        // Desde arriba el codo abre hacia afuera; de lado, baja en el uppercut y sube en el volado.
        const lado = arriba ? (atras ? -abre : abre) : codigo === "V" && pega && t > 0 ? abre : -abre;
        return { hombro: hombros[k], codo: codo(hombros[k], mano, lado), mano };
      };
      return { cuerpo: arriba ? [hombros.adelante, hombros.atras] : ([[20 + entra, 35], [20, 64]] as Punto[]), cabeza: (arriba ? [41, 61] : [20 + entra, 28]) as Punto, adelante: brazo(false), atras: brazo(true) };
    }),
  );
  return {
    cuerpo: cuadros.map((c) => texto(c.cuerpo)),
    cabeza: cuadros.map((c) => c.cabeza.map(redondo) as Punto),
    brazos: (["atras", "adelante"] as const).map((k) => ({
      atras: k === "atras",
      puntos: cuadros.map((c) => texto([c[k].hombro, c[k].codo, c[k].mano])),
      guante: cuadros.map((c) => c[k].mano.map(redondo) as Punto),
    })),
  };
}
