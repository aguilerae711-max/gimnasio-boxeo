/** Zona del gimnasio piloto; se usa donde todavía no hay sesión que diga la del gimnasio. */
export const ZONA_PREDETERMINADA = "America/Ciudad_Juarez";

/** Minutos que la zona va adelante (+) o atrás (−) de UTC en ese instante. */
function desfase(zona: string, instante: number): number {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: zona,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(instante);
  const n = (tipo: string) => Number(partes.find((p) => p.type === tipo)!.value);
  return Math.round((Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute")) - instante) / 60_000);
}

/** "2026-11-28T18:00" escrito en el gimnasio → el instante real, con o sin horario de verano. */
export function instanteEn(zona: string, local: string): Date {
  const comoUtc = new Date(`${local}:00Z`).getTime();
  if (Number.isNaN(comoUtc)) return new Date(NaN);
  const aproximado = comoUtc - desfase(zona, comoUtc) * 60_000;
  return new Date(comoUtc - desfase(zona, aproximado) * 60_000);
}
