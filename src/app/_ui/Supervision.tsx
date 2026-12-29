"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { nombreEnDia, partesConHora } from "@/modules/biblioteca/domain/Planes";
import { horaEn, momentoDelTurno, porHorario } from "@/modules/operacion/domain/Horario";
import { Fecha } from "@/shared/domain/Fecha";
import type { DatosCalendario } from "../_servidor/calendario";
import { Asignados, cuantos, DetalleRutina, FilaRutina } from "./DetalleRutina";
import { TIPO_BLOQUE } from "./formato";

interface Props {
  hoy: string;
  /** Hora del gimnasio al abrir la pantalla; después se actualiza sola. */
  hora: string;
  zonaHoraria: string;
  turnos: DatosCalendario["meses"][number]["turnos"];
  rutinas: DatosCalendario["rutinas"];
}

/** Para llegar a cualquier horario de hoy y saber qué coach está, con quiénes y en qué parte de la rutina deberían ir. */
export function Supervision({ hoy, hora, zonaHoraria, turnos, rutinas }: Props) {
  const router = useRouter();
  const [ahora, setAhora] = useState(hora);
  const [elegido, setElegido] = useState<string | null>(null);
  useEffect(() => {
    const revisar = () => {
      const momento = new Date();
      if (Fecha.hoyEn(zonaHoraria, momento).valor !== hoy) router.refresh();
      setAhora(horaEn(zonaHoraria, momento));
    };
    const cada = setInterval(revisar, 30_000);
    document.addEventListener("visibilitychange", revisar);
    return () => {
      clearInterval(cada);
      document.removeEventListener("visibilitychange", revisar);
    };
  }, [hoy, zonaHoraria, router]);

  const horarios = porHorario(turnos);
  const clave = (h: { inicio: string; fin: string }) => `${h.inicio}-${h.fin}`;
  // Sin elegir: el que está en curso, si no el siguiente y, al final del día, el último.
  const actual =
    horarios.find((h) => clave(h) === elegido) ??
    horarios.find((h) => momentoDelTurno(h, ahora) === "ahora") ??
    horarios.find((h) => momentoDelTurno(h, ahora) === "sigue") ??
    horarios.at(-1);
  if (!actual) return null;
  const momento = momentoDelTurno(actual, ahora);
  const dia = new Date(`${hoy}T12:00:00Z`).getUTCDay();

  return (
    <section>
      <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${momento === "ahora" ? "text-[#ff8f97]" : "text-texto-suave"}`}>
        {{ ahora: "En clase ahora", sigue: "Más tarde", termino: "Ya terminó" }[momento]}
      </p>
      <h2 className="cifras font-titulos text-4xl font-extrabold leading-none">
        {actual.inicio}
        <span className="text-xl text-texto-suave">–{actual.fin}</span>
      </h2>

      {horarios.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {horarios.map((h) => (
            <button
              key={clave(h)}
              type="button"
              aria-pressed={h === actual}
              onClick={() => setElegido(clave(h))}
              className={`cifras min-h-10 rounded-full px-3 text-sm font-semibold ${h === actual ? "bg-[#2a2d36] text-texto" : "text-texto-suave"}`}
            >
              {h.inicio}
            </button>
          ))}
        </div>
      )}

      <ul className="mt-2 divide-y divide-borde">
        {actual.turnos.map((t) => {
          const rutina = rutinas.find((r) => r.id === t.rutinaId);
          const nombres = t.clientes ?? [];
          const parte = rutina && momento === "ahora" ? partesConHora(rutina.bloques, actual).find((p) => p.desde <= ahora && ahora < p.hasta) : undefined;
          return (
            <li key={`${clave(actual)}-${t.coachId}`} className="py-1">
              {rutina ? (
                <FilaRutina
                  nombre={`Coach ${t.coach}`}
                  enfoque={rutina.enfoque}
                  minutos={rutina.bloques.reduce((s, b) => s + b.minutos, 0)}
                  nota={`${nombreEnDia(rutina.nombre, dia)} · ${cuantos(nombres)}`}
                  destacado={
                    parte && (
                      <>
                        <b className="inline-block first-letter:uppercase">{TIPO_BLOQUE[parte.tipo] ?? parte.tipo}</b> hasta las {parte.hasta}
                        {parte.elementos.length > 0 && <span className="text-texto-suave"> · {parte.elementos.map((e) => e.ejercicio ?? e.combinacion).join(", ")}</span>}
                      </>
                    )
                  }
                >
                  <DetalleRutina bloques={rutina.bloques} turno={actual} ahora={momento === "ahora" ? ahora : undefined} />
                </FilaRutina>
              ) : (
                <div className="py-2">
                  <p className="font-semibold">Coach {t.coach}</p>
                  <p className="text-xs text-texto-suave">Sin rutina todavía · {cuantos(nombres)}</p>
                </div>
              )}
              <Asignados nombres={nombres} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
