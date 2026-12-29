import { COLOR_ENFOQUE, TIPO_BLOQUE } from "./formato";

export interface BloqueVisible {
  tipo: string;
  minutos: number;
  rounds: number | null;
  descripcion: string;
  elementos: { ejercicio: string | null; combinacion: string | null; modalidad: string; detalle: string }[];
}

const MODALIDAD: Record<string, string> = { individual: "", parejas: "en parejas", grupal: "en grupo" };

/** La rutina de arriba a abajo: cuánto dura cada parte, qué se trabaja y sus ejercicios. */
export function DetalleRutina({ bloques }: { bloques: readonly BloqueVisible[] }) {
  return (
    <ol className="flex flex-col gap-3">
      {bloques.map((b, i) => (
        <li key={i} className="grid grid-cols-[3.75rem_1fr] gap-x-3 text-sm">
          <span className="cifras border-r-2 pr-2 text-right leading-tight" style={{ borderColor: COLOR_ENFOQUE[b.tipo] }}>
            <b className="block font-titulos text-xl leading-none">{b.rounds ?? b.minutos}</b>
            <span className="text-xs text-texto-suave">{b.rounds ? (b.rounds === 1 ? "round" : "rounds") : "min"}</span>
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold first-letter:uppercase" style={{ color: b.tipo === "enfriamiento" ? COLOR_ENFOQUE.calentamiento : COLOR_ENFOQUE[b.tipo] }}>
              {TIPO_BLOQUE[b.tipo] ?? b.tipo}
            </p>
            <ul>
              {b.elementos.map((e, k) => (
                <li key={k} className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="font-semibold">{e.ejercicio ?? e.combinacion}</span>
                  <span className="text-texto-suave">{[e.detalle, MODALIDAD[e.modalidad]].filter(Boolean).join(" · ")}</span>
                </li>
              ))}
            </ul>
            {b.descripcion && <p className="text-[13px] text-texto-suave">{b.descripcion}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Una rutina cerrada en un renglón; se abre al tocarla. */
export function FilaRutina({
  nombre,
  enfoque,
  minutos,
  nota,
  abierta = false,
  children,
}: {
  nombre: string;
  enfoque: string;
  minutos: number;
  nota?: string;
  abierta?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={abierta}>
      <summary className="flex min-h-12 cursor-pointer select-none items-center gap-3 py-2">
        <span aria-hidden className="h-8 w-1 shrink-0 rounded-full" style={{ background: COLOR_ENFOQUE[enfoque] }} />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{nombre}</span>
          {nota && <span className="cifras block text-xs text-texto-suave">{nota}</span>}
        </span>
        <span className="cifras whitespace-nowrap text-xs text-texto-suave">{minutos} min</span>
        <span aria-hidden className="flecha text-[10px] text-texto-suave transition-transform">
          ▶
        </span>
      </summary>
      <div className="pb-4 pt-2">{children}</div>
    </details>
  );
}
