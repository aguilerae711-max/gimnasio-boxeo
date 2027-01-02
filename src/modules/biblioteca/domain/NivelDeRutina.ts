/** Nivel de una rutina: suma las barras de sus ejercicios en cada pilar. Solo lo ven coaches y administración. */
export const PILARES = ["fuerza", "velocidad", "resistencia", "estrategia"] as const;
export type Pilar = (typeof PILARES)[number];
export const NIVEL_MAXIMO = PILARES.length * 3;

export interface NivelDeRutina {
  /** De 0 a 3 barras por pilar. */
  pilares: { pilar: Pilar; suma: number; barras: 0 | 1 | 2 | 3 }[];
  /** De 0 a 12: las barras de los cuatro pilares. */
  total: number;
  nombre: "Sin ejercicios" | "Enfocada" | "Combinada" | "Completa";
}

/** Un ejercicio ya da una barra; con dos o tres buenos, dos; desde 8 puntos, las tres. */
const barrasDe = (suma: number) => (suma >= 8 ? 3 : suma >= 4 ? 2 : suma > 0 ? 1 : 0);

/** `importancia`: barras (1 a 3) de cada ejercicio. Repetir un ejercicio en el mismo pilar no suma dos veces. */
export function nivelDeRutina(bloques: readonly { tipo: string; elementos: readonly { ejercicioId: string | null }[] }[], importancia: ReadonlyMap<string, number>): NivelDeRutina {
  const pilares = PILARES.map((pilar) => {
    const ids = new Set(bloques.filter((b) => b.tipo === pilar).flatMap((b) => b.elementos.flatMap((e) => (e.ejercicioId ? [e.ejercicioId] : []))));
    const suma = [...ids].reduce((s, id) => s + (importancia.get(id) ?? 0), 0);
    return { pilar, suma, barras: barrasDe(suma) as 0 | 1 | 2 | 3 };
  });
  const total = pilares.reduce((s, p) => s + p.barras, 0);
  return { pilares, total, nombre: total === 0 ? "Sin ejercicios" : total <= 4 ? "Enfocada" : total <= 8 ? "Combinada" : "Completa" };
}
