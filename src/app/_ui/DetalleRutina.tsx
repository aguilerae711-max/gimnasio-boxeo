import { partesConHora, pilaresDe } from "@/modules/biblioteca/domain/Planes";
import type { ComoHacerlo } from "@/modules/biblioteca/infrastructure/BibliotecaPostgres";
import { COLOR_ENFOQUE, TIPO_BLOQUE } from "./formato";
import { ComoSeHace } from "./Ilustracion";

export interface BloqueVisible {
  tipo: string;
  minutos: number;
  rounds: number | null;
  descripcion: string;
  elementos: { ejercicio: string | null; combinacion: string | null; modalidad: string; detalle: string; como?: ComoHacerlo | null }[];
}

const MODALIDAD: Record<string, string> = { individual: "", parejas: "en parejas", grupal: "en grupo" };

const Detalle = ({ e }: { e: { detalle: string; modalidad: string } }) => (
  <span className="text-texto-suave">{[e.detalle, MODALIDAD[e.modalidad]].filter(Boolean).join(" · ")}</span>
);

/**
 * La rutina de arriba a abajo: cuánto dura cada parte, qué se trabaja y sus ejercicios; al tocar uno, cómo se hace.
 * Con el turno, dice además a qué hora toca cada parte y marca la que va en este momento.
 */
export function DetalleRutina({ bloques, turno, ahora }: { bloques: readonly BloqueVisible[]; turno?: { inicio: string; fin: string }; ahora?: string }) {
  const horas = turno ? partesConHora(bloques, turno) : [];
  return (
    <ol className="flex flex-col gap-3">
      {bloques.map((b, i) => (
        <li
          key={i}
          className={`grid grid-cols-[3.75rem_1fr] gap-x-3 text-sm ${ahora && horas[i] && horas[i].desde <= ahora && ahora < horas[i].hasta ? "-mx-2 rounded-lg bg-white/[0.07] px-2 py-2" : ""}`}
        >
          <span className="cifras border-r-2 pr-2 text-right leading-tight" style={{ borderColor: COLOR_ENFOQUE[b.tipo] }}>
            <b className="block font-titulos text-xl leading-none">{b.rounds ?? b.minutos}</b>
            <span className="text-xs text-texto-suave">{b.rounds ? (b.rounds === 1 ? "round" : "rounds") : "min"}</span>
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold first-letter:uppercase" style={{ color: b.tipo === "enfriamiento" ? COLOR_ENFOQUE.calentamiento : COLOR_ENFOQUE[b.tipo] }}>
              {TIPO_BLOQUE[b.tipo] ?? b.tipo}
              {horas[i] && <span className="cifras ml-2 font-normal text-texto-suave">{horas[i].desde}</span>}
            </p>
            <ul>
              {b.elementos.map((e, k) => (
                <li key={k}>
                  {e.ejercicio && e.como ? (
                    <details>
                      <summary className="flex min-h-9 cursor-pointer flex-wrap items-baseline justify-between gap-x-3 py-1.5">
                        <span className="font-semibold underline decoration-[#4a4e59] decoration-dotted underline-offset-4">{e.ejercicio}</span>
                        <Detalle e={e} />
                      </summary>
                      <div className="pb-4 pt-1">
                        <ComoSeHace e={{ nombre: e.ejercicio, ...e.como }} />
                      </div>
                    </details>
                  ) : (
                    <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="font-semibold">{e.ejercicio ?? e.combinacion}</span>
                      <Detalle e={e} />
                    </p>
                  )}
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

/** Quiénes tienen ese horario. */
export function Asignados({ nombres }: { nombres: readonly string[] }) {
  if (nombres.length === 0) return null;
  return (
    <ul className="mb-4 flex flex-wrap gap-1.5" aria-label="Clientes de este horario">
      {nombres.map((n, i) => (
        <li key={i} className="rounded-full bg-white/[0.07] px-3 py-1 text-sm">
          {n.split(" ").slice(0, 2).join(" ")}
        </li>
      ))}
    </ul>
  );
}

export const cuantos = (nombres: readonly string[]) => (nombres.length === 0 ? "sin clientes" : `${nombres.length} ${nombres.length === 1 ? "cliente" : "clientes"}`);

/** Franja con el color de cada pilar de la rutina, del largo de sus minutos. */
export function FranjaPilares({ bloques, vertical = false }: { bloques: readonly BloqueVisible[]; vertical?: boolean }) {
  return (
    <span aria-hidden className={`flex overflow-hidden rounded-full ${vertical ? "h-8 w-1 shrink-0 flex-col" : "h-[3px] min-w-0 flex-1"}`}>
      {pilaresDe(bloques).map((p) => (
        <span key={p.tipo} style={{ flex: `${p.minutos} 1 0`, background: COLOR_ENFOQUE[p.tipo] }} />
      ))}
    </span>
  );
}

/** Una rutina cerrada en un renglón; se abre al tocarla. */
export function FilaRutina({
  nombre,
  bloques,
  nota,
  destacado,
  abierta = false,
  children,
}: {
  nombre: string;
  bloques: readonly BloqueVisible[];
  nota?: string;
  /** Lo que se está trabajando en este momento. */
  destacado?: React.ReactNode;
  abierta?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={abierta}>
      <summary className="flex min-h-12 cursor-pointer select-none items-center gap-3 py-2">
        <FranjaPilares bloques={bloques} vertical />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{nombre}</span>
          {nota && <span className="cifras block text-xs text-texto-suave">{nota}</span>}
          {destacado && <span className="mt-1 block text-sm">{destacado}</span>}
        </span>
        <span className="cifras whitespace-nowrap text-xs text-texto-suave">{bloques.reduce((s, b) => s + b.minutos, 0)} min</span>
        <span aria-hidden className="flecha text-[10px] text-texto-suave transition-transform">
          ▶
        </span>
      </summary>
      <div className="pb-4 pt-2">{children}</div>
    </details>
  );
}
