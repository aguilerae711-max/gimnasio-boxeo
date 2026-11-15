/**
 * Destacados: boxeadores con nivel alto y parejo, sostenido. Solo lo ve la administración, para considerarlos
 * para sparrings de exigencia y combates. No se muestra a coaches ni a clientes.
 */
export const CRITERIO_DESTACADO = {
  /** Promedio de los 4 pilares en cada una de las dos últimas evaluaciones. */
  promedioMinimo: 8.5,
  /** Ningún pilar de la última evaluación por debajo de esto. */
  pilarMinimo: 7,
  /** Estrategia de la última evaluación. */
  estrategiaMinima: 8,
} as const;

const PILARES = ["fuerza", "velocidad", "resistencia", "estrategia"] as const;

export interface EvaluacionCerrada {
  periodo: string; // AAAA-MM
  pilares: Record<string, number | null>;
}

export interface Destacado {
  promedio: number;
  promedioAnterior: number;
  periodo: string;
  pilares: Record<string, number>;
}

/** Promedio de los 4 pilares, solo si están los 4. */
export function promedioCompleto(pilares: Record<string, number | null>): number | null {
  const v = PILARES.map((p) => pilares[p]);
  if (v.some((x) => x === null || x === undefined)) return null;
  return Math.round(((v as number[]).reduce((a, b) => a + b, 0) / v.length) * 10) / 10;
}

const mesSiguiente = (m: string) => {
  const [a, mm] = m.split("-").map(Number);
  return mm === 12 ? `${a + 1}-01` : `${a}-${String(mm + 1).padStart(2, "0")}`;
};

/**
 * Es destacado si sus dos últimas evaluaciones son de meses seguidos, ambas con promedio ≥ 8.5,
 * y en la última ningún pilar baja de 7 y estrategia es ≥ 8. Recibe sus evaluaciones cerradas, de la más vieja a la más nueva.
 */
export function destacado(evaluaciones: readonly EvaluacionCerrada[]): Destacado | null {
  if (evaluaciones.length < 2) return null;
  const anterior = evaluaciones.at(-2)!;
  const ultima = evaluaciones.at(-1)!;
  if (mesSiguiente(anterior.periodo) !== ultima.periodo) return null;
  const promedio = promedioCompleto(ultima.pilares);
  const promedioAnterior = promedioCompleto(anterior.pilares);
  if (promedio === null || promedioAnterior === null) return null;
  const c = CRITERIO_DESTACADO;
  if (promedio < c.promedioMinimo || promedioAnterior < c.promedioMinimo) return null;
  if (PILARES.some((p) => (ultima.pilares[p] as number) < c.pilarMinimo)) return null;
  if ((ultima.pilares.estrategia as number) < c.estrategiaMinima) return null;
  return {
    promedio,
    promedioAnterior,
    periodo: ultima.periodo,
    pilares: Object.fromEntries(PILARES.map((p) => [p, ultima.pilares[p] as number])),
  };
}
