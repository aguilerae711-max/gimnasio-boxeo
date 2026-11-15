import { Fecha } from "@/shared/domain/Fecha";
import { fechaCorta, nombreMes } from "./formato";

/* Piezas visuales del cliente: sus días pagados y su progreso. Todo en SVG o CSS, sin librerías. */

const INICIALES = ["D", "L", "M", "M", "J", "V", "S"];
const ORDEN_SEMANA = [1, 2, 3, 4, 5, 6, 0]; // lunes a domingo

/** Anillo con los días pagados que quedan del periodo vigente. */
export function AnilloDias({ restantes, total, color }: { restantes: number; total: number; color: string }) {
  const r = 52;
  const circulo = 2 * Math.PI * r;
  const avance = total > 0 ? Math.max(0, Math.min(1, restantes / total)) : 0;
  return (
    <svg viewBox="0 0 128 128" className="h-32 w-32 shrink-0" role="img" aria-label={`${restantes} días pagados de ${total}`}>
      <circle cx="64" cy="64" r={r} fill="none" stroke="#2a2d36" strokeWidth="10" />
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={`${circulo * avance} ${circulo}`}
        transform="rotate(-90 64 64)"
      />
      <text x="64" y="66" textAnchor="middle" className="fill-texto font-titulos" fontSize="40" fontWeight="800">
        {restantes}
      </text>
      <text x="64" y="86" textAnchor="middle" className="fill-[#a3a8b3]" fontSize="11" letterSpacing="1.5">
        {restantes === 1 ? "DÍA" : "DÍAS"}
      </text>
    </svg>
  );
}

/** Calendario del mes: días pagados sombreados, hoy y el día en que vence. */
export function CalendarioMes({
  hoy,
  periodos,
  vence,
}: {
  hoy: Fecha;
  periodos: readonly { periodoDesde: Fecha; periodoHasta: Fecha }[];
  vence: Fecha | null;
}) {
  const primero = Fecha.de(`${hoy.mes}-01`);
  const siguiente = primero.sumarMeses(1);
  const totalDias = primero.diasHasta(siguiente);
  const diaSemana = (f: Fecha) => new Date(`${f.valor}T12:00:00Z`).getUTCDay();
  const huecos = (diaSemana(primero) + 6) % 7; // la semana empieza en lunes
  const cubierto = (f: Fecha) => periodos.some((p) => !f.esAntesDe(p.periodoDesde) && !p.periodoHasta.esAntesDe(f));
  const celdas = Array.from({ length: totalDias }, (_, i) => primero.sumarDias(i));

  return (
    <div>
      <p className="mb-2 font-titulos text-xl font-bold uppercase">{nombreMes(hoy.mes).replace(" de ", " ")}</p>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-texto-suave">
        {ORDEN_SEMANA.map((d) => (
          <span key={d}>{INICIALES[d]}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: huecos }, (_, i) => (
          <span key={`h${i}`} />
        ))}
        {celdas.map((f) => {
          const pagado = cubierto(f);
          const esHoy = f.esIgualA(hoy);
          const esVence = vence?.esIgualA(f);
          const pasado = f.esAntesDe(hoy);
          return (
            <span
              key={f.valor}
              className={`cifras relative flex aspect-square flex-col items-center justify-center rounded-lg text-sm ${
                pagado ? "bg-[#6fe0a2]/[0.12] text-texto" : "text-[#6b7080]"
              } ${pasado ? "opacity-50" : ""} ${esHoy ? "ring-2 ring-white" : ""} ${esVence ? "ring-2 ring-[#f1d9a8]" : ""}`}
            >
              {Number(f.valor.slice(8))}
            </span>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-texto-suave">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#6fe0a2]/30" /> Pagado
        </span>
        {vence && (
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded ring-2 ring-[#f1d9a8]" /> Vence {fechaCorta(vence.valor)}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Historial de calificaciones mes a mes (1 al 10). Siempre se muestra: con una sola evaluación (o ninguna)
 * se ven los meses que siguen vacíos, para que el cliente vea que se irá llenando. La línea blanca es su promedio.
 */
export function GraficaPilares({
  historial,
  pilares,
  nombres,
  colores,
  meses = 6,
}: {
  historial: { periodo: string; pilares: Record<string, number | null> }[];
  pilares: readonly string[];
  nombres: Record<string, string>;
  colores: Record<string, string>;
  /** Mínimo de meses en el eje, aunque aún no tengan evaluación. */
  meses?: number;
}) {
  const sumarMes = (m: string, n: number) => {
    const [a, mm] = m.split("-").map(Number);
    const t = a * 12 + (mm - 1) + n;
    return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}`;
  };
  const hoy = new Date();
  const inicio = historial[0]?.periodo ?? `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}`;
  const ultimo = historial.at(-1)?.periodo ?? inicio;
  const eje: string[] = [];
  for (let m = inicio; m <= ultimo || eje.length < meses; m = sumarMes(m, 1)) eje.push(m);
  const porMes = new Map(historial.map((h) => [h.periodo, h]));
  const promedio = (h: { pilares: Record<string, number | null> }) => {
    const v = pilares.map((p) => h.pilares[p]).filter((x): x is number => x !== null);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  const valores = historial.flatMap((h) => pilares.map((p) => h.pilares[p])).filter((v): v is number => v !== null);
  const min = Math.max(0, Math.floor(Math.min(6, ...valores)) - 1);
  const max = 10;
  const ancho = 320;
  const alto = 170;
  const x = (i: number) => 28 + (i * (ancho - 44)) / Math.max(1, eje.length - 1);
  const y = (v: number) => 12 + ((max - v) / (max - min)) * (alto - 36);
  const mesCorto = (m: string) => new Intl.DateTimeFormat("es-MX", { month: "short", timeZone: "UTC" }).format(new Date(`${m}-01T00:00:00Z`));
  const serie = (valor: (h: { pilares: Record<string, number | null> }) => number | null) =>
    eje.flatMap((m, i) => {
      const h = porMes.get(m);
      const v = h ? valor(h) : null;
      return v === null ? [] : [{ x: x(i), y: y(v) }];
    });
  const linea = (pts: { x: number; y: number }[]) => pts.map((q) => `${q.x},${q.y}`).join(" ");
  const prom = serie(promedio);
  return (
    <figure>
      <svg viewBox={`0 0 ${ancho} ${alto}`} className="w-full" role="img" aria-label="Tu historial mes a mes">
        {eje.map((m, i) => (
          <line key={m} x1={x(i)} x2={x(i)} y1={y(10)} y2={y(min)} stroke="#2a2d36" strokeWidth="1" />
        ))}
        <line x1="28" x2={ancho - 12} y1={y(10)} y2={y(10)} stroke="#e8c25b" strokeOpacity="0.7" strokeDasharray="2 3" strokeWidth="1" />
        <text x="2" y={y(10) + 4} fontSize="10" className="fill-[#e8c25b]">
          10
        </text>
        <line x1="28" x2={ancho - 12} y1={y(6)} y2={y(6)} stroke="#a3a8b3" strokeDasharray="4 4" strokeWidth="1" />
        <text x="8" y={y(6) + 4} fontSize="10" className="fill-[#a3a8b3]">
          6
        </text>
        {pilares.map((p) => {
          const pts = serie((h) => h.pilares[p] ?? null);
          return (
            <g key={p} opacity="0.85">
              <polyline points={linea(pts)} fill="none" stroke={colores[p]} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
              {pts.map((q, i) => (
                <circle key={i} cx={q.x} cy={q.y} r="2.5" fill={colores[p]} />
              ))}
            </g>
          );
        })}
        <polyline points={linea(prom)} fill="none" stroke="#f2f3f5" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {prom.map((q, i) => (
          <circle key={i} cx={q.x} cy={q.y} r="4" fill="#f2f3f5" />
        ))}
        {eje.map((m, i) => (
          <text key={m} x={x(i)} y={alto - 6} textAnchor="middle" fontSize="10" className={porMes.has(m) ? "fill-[#c9ccd3]" : "fill-[#5b6070]"}>
            {mesCorto(m)}
          </text>
        ))}
        {historial.length === 0 && (
          <text x={ancho / 2} y={y(8)} textAnchor="middle" fontSize="11" className="fill-[#a3a8b3]">
            Tu primera evaluación aparecerá aquí
          </text>
        )}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-texto-suave">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#f2f3f5]" /> Promedio
        </span>
        {pilares.map((p) => (
          <span key={p} className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: colores[p] }} /> {nombres[p]}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <span className="w-3 border-t border-dashed border-[#e8c25b]" /> Élite (10)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 border-t border-dashed border-[#a3a8b3]" /> Aprueba (6)
        </span>
      </figcaption>
    </figure>
  );
}

/** Peso en el tiempo, con su primer y último registro. */
export function GraficaPeso({ mediciones }: { mediciones: { fecha: string; pesoKg: number }[] }) {
  if (mediciones.length < 2) return null;
  const pesos = mediciones.map((m) => m.pesoKg);
  const min = Math.min(...pesos) - 1;
  const max = Math.max(...pesos) + 1;
  const ancho = 320;
  const alto = 120;
  const x = (i: number) => 12 + (i * (ancho - 24)) / (mediciones.length - 1);
  const y = (v: number) => 14 + ((max - v) / (max - min)) * (alto - 40);
  const puntos = mediciones.map((m, i) => `${x(i)},${y(m.pesoKg)}`).join(" ");
  const area = `${x(0)},${alto - 22} ${puntos} ${x(mediciones.length - 1)},${alto - 22}`;
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} className="w-full" role="img" aria-label={`Peso de ${pesos[0]} a ${pesos.at(-1)} kg`}>
      <defs>
        <linearGradient id="relleno-peso" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--acento)" stopOpacity="0.35" />
          <stop offset="1" stopColor="var(--acento)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={area} fill="url(#relleno-peso)" />
      <polyline points={puntos} fill="none" stroke="var(--acento)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {mediciones.map((m, i) => (
        <circle key={i} cx={x(i)} cy={y(m.pesoKg)} r="3" fill="#f2f3f5" />
      ))}
      <text x={x(0)} y={alto - 6} fontSize="10" className="fill-[#a3a8b3]">
        {fechaCorta(mediciones[0].fecha)}
      </text>
      <text x={x(mediciones.length - 1)} y={alto - 6} fontSize="10" textAnchor="end" className="fill-[#a3a8b3]">
        {fechaCorta(mediciones.at(-1)!.fecha)}
      </text>
    </svg>
  );
}
