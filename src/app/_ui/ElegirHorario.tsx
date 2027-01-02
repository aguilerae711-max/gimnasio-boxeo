import { listaDeDias } from "@/modules/operacion/domain/Horario";

/** Los horarios del coach, para que el cliente elija a cuál viene. */
export function ElegirHorario({ horarios, elegido }: { horarios: { franjaId: string; inicio: string; fin: string; dias: readonly number[] }[]; elegido?: string }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-[#c9ccd3]">¿A qué hora vas a entrenar?</legend>
      <div className="mt-1.5 flex flex-col gap-2">
        {horarios.map((h) => (
          <label key={h.franjaId} className="flex min-h-12 items-center gap-3 rounded-xl border border-[#2a2d36] bg-[#23262e] px-4 py-2 has-[:checked]:border-acento">
            <input type="radio" name="franja" value={h.franjaId} defaultChecked={elegido === h.franjaId || horarios.length === 1} required className="h-4 w-4 shrink-0 accent-[#d7263d]" />
            <span className="cifras font-semibold">
              {h.inicio}–{h.fin}
            </span>
            <span className="text-sm text-texto-suave">{listaDeDias(h.dias)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
