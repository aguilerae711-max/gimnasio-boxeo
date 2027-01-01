import type { Cuadro, Extra } from "./dibujos";

/** Un trazo del cuerpo en el inicio y en el final, con el mismo número de puntos: así puede moverse de uno al otro. */
export interface TrazoEnMovimiento {
  parte: "torso" | "cerca" | "lejos";
  de: string;
  a: string;
}
type Punto = [number, number];

const leer = (t: string) => t.split(" ").map((p) => p.split(",").map(Number) as Punto);
const escribir = (p: Punto[]) => p.map(([x, y]) => `${x},${y}`).join(" ");
const lejos = (a: Punto, b: Punto) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Iguala el número de puntos repitiendo el último. */
function parejos(a: string, b: string): [string, string] {
  const [p, q] = [leer(a), leer(b)];
  const n = Math.max(p.length, q.length);
  const llenar = (x: Punto[]) => escribir([...x, ...Array.from({ length: n - x.length }, () => x.at(-1)!)]);
  return [llenar(p), llenar(q)];
}

/** Las piernas salen de la cadera (final del torso) y los brazos de los hombros (inicio). */
function separar(c: Cuadro) {
  const torso = leer(c.torso);
  const deFrente = torso.length > 2;
  const hombros = deFrente ? torso.slice(0, 2) : [torso[0]];
  const cadera = deFrente ? torso.slice(3) : [torso[1]];
  const esPierna = (t: string) => {
    const inicio = leer(t)[0];
    return Math.min(...cadera.map((h) => lejos(inicio, h))) < Math.min(...hombros.map((h) => lejos(inicio, h)));
  };
  const repartir = (ts: string[]) => ({ piernas: ts.filter(esPierna), brazos: ts.filter((t) => !esPierna(t)) });
  return { cerca: repartir(c.cerca), lejos: repartir(c.lejos) };
}

/**
 * Empareja los dos momentos de un ejercicio. Una pierna o un brazo que en un momento queda tapado
 * sale de atrás del que sí se ve. Si no se pueden emparejar, null: el dibujo se queda quieto.
 */
export function emparejar(a: Cuadro, b: Cuadro): TrazoEnMovimiento[] | null {
  const [ta, tb] = [leer(a.torso), leer(b.torso)];
  if (ta.length !== tb.length) return null;
  const [sa, sb] = [separar(a), separar(b)];
  const trazos: TrazoEnMovimiento[] = [{ parte: "torso", de: a.torso, a: b.torso }];
  for (const miembro of ["piernas", "brazos"] as const) {
    if (sa.cerca[miembro].length !== sb.cerca[miembro].length) return null;
    for (const parte of ["lejos", "cerca"] as const) {
      const [xa, xb] = [sa[parte][miembro], sb[parte][miembro]];
      for (let i = 0; i < Math.max(xa.length, xb.length); i++) {
        const de = xa[i] ?? sa.cerca[miembro][0];
        const hasta = xb[i] ?? sb.cerca[miembro][0];
        if (!de || !hasta) return null;
        const [p, q] = parejos(de, hasta);
        trazos.push({ parte, de: p, a: q });
      }
    }
  }
  return trazos;
}

/** El equipo (discos, barras, ligas) que se mueve con la persona. null: no es el mismo en los dos momentos y solo aparece en el suyo. */
export function emparejarEquipo(a: readonly Extra[], b: readonly Extra[]): [Extra, Extra][] | null {
  const [p, q] = [a, b].map((x) => x.filter((e) => e.tipo !== "flecha"));
  if (p.length !== q.length) return null;
  const pares = p.map((e, i) => [e, q[i]] as [Extra, Extra]);
  const letras = (d: string) => d.replace(/[^A-Za-z]/g, "");
  const igual = ([x, y]: [Extra, Extra]) => x.tipo === y.tipo && (x.tipo !== "linea" || (y.tipo === "linea" && letras(x.d) === letras(y.d)));
  return pares.every(igual) ? pares : null;
}

/** Camino de ida y vuelta de la cabeza vista desde arriba, siguiendo cada flecha propia. */
export function caminoArriba(cuerpo: readonly [number, number][], flechas: readonly string[]): string {
  const [inicio, fin] = [cuerpo[0], cuerpo.at(-1)!];
  const tramos = flechas.map((d) => {
    const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
    const p = Array.from({ length: n.length / 2 }, (_, i) => [n[2 * i], n[2 * i + 1]] as Punto);
    const curva = d.includes("C");
    const seguir = (q: Punto[]) => `L${q[0].join(" ")} ${curva ? "C" : "L"}${q.slice(1).map((x) => x.join(" ")).join(" ")}`;
    const meta = cuerpo.length > 1 ? `L${fin.join(" ")} ` : "";
    return `${seguir(p)} ${meta}${seguir([...p].reverse())} L${inicio.join(" ")}`;
  });
  return `M${inicio.join(" ")} ${tramos.join(" ")}`;
}
