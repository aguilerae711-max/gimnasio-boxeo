"use client";

import Link from "next/link";
import { useState } from "react";
import { nombreEnDia } from "@/modules/biblioteca/domain/Planes";
import { NOMBRE_DIA } from "@/modules/operacion/domain/Horario";
import { Fecha } from "@/shared/domain/Fecha";
import { DetalleRutina, FilaRutina, type BloqueVisible } from "./DetalleRutina";
import { COLOR_ENFOQUE } from "./formato";

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const diaSemana = (f: string) => new Date(`${f}T12:00:00Z`).getUTCDay();
const nombreDelMes = (mes: string) => MESES[Number(mes.slice(5, 7)) - 1];

interface Turno {
  dia: number;
  inicio: string;
  fin: string;
  coachId: string;
  coach: string;
  rutinaId: string | null;
}

interface Props {
  hoy: string;
  /** Días que abre el gimnasio, de lunes a domingo. */
  dias: number[];
  meses: { mes: string; turnos: Turno[] }[];
  rutinas: { id: string; nombre: string; enfoque: string; bloques: BloqueVisible[] }[];
  /** Cliente: sus días pagados y cuándo vence. */
  pagados?: { desde: string; hasta: string }[];
  vence?: string;
  /** Administración: dice de qué coach es cada rutina y permite ver solo uno. */
  porCoach?: boolean;
  /** Coach: enlace para editar la rutina que está viendo. */
  editar?: boolean;
}

/** El mes de un vistazo: cada día con el color de lo que se trabaja; al tocarlo se ve su rutina. */
export function CalendarioRutinas({ hoy, dias, meses, rutinas, pagados = [], vence, porCoach = false, editar = false }: Props) {
  const fechas = meses.map(({ mes }) => {
    const primero = Fecha.de(`${mes}-01`);
    return Array.from({ length: primero.diasHasta(primero.sumarMeses(1)) }, (_, i) => primero.sumarDias(i).valor).filter((f) => dias.includes(diaSemana(f)));
  });
  // Empieza en hoy o, si hoy no abre, en el siguiente día que abre.
  const inicial = fechas.flat().find((f) => f >= hoy) ?? fechas[0][0];
  const [elegido, setElegido] = useState(inicial);
  const [coach, setCoach] = useState<string | null>(null);

  const indice = Math.max(0, meses.findIndex((m) => m.mes === elegido?.slice(0, 7)));
  const { mes, turnos: todos } = meses[indice];
  const coaches = [...new Map(todos.map((t) => [t.coachId, t.coach]))];
  const turnos = coach ? todos.filter((t) => t.coachId === coach) : todos;
  const rutina = new Map(rutinas.map((r) => [r.id, r]));
  const hayRutinas = todos.length > 0;

  /** Turnos del día juntos por coach y rutina: si se repite en varios horarios, aparece una vez. */
  const grupos = (dia: number) => {
    const g = new Map<string, { coach: string; horas: string[]; rutina: Props["rutinas"][number] | null }>();
    for (const t of turnos.filter((x) => x.dia === dia)) {
      const clave = `${t.coachId}:${t.rutinaId}`;
      const actual = g.get(clave) ?? { coach: t.coach, horas: [], rutina: t.rutinaId ? (rutina.get(t.rutinaId) ?? null) : null };
      actual.horas.push(`${t.inicio}–${t.fin}`);
      g.set(clave, actual);
    }
    return [...g.values()];
  };
  const porDia = new Map(dias.map((d) => [d, grupos(d)]));

  const cambiarMes = (i: number) => setElegido(fechas[i].find((f) => f >= hoy) ?? fechas[i][0]);
  const dia = diaSemana(elegido);
  const delDia = porDia.get(dia) ?? [];
  const boton = "grid h-10 w-10 place-items-center rounded-lg text-texto-suave hover:bg-white/[0.06] disabled:opacity-25";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-titulos text-xl font-bold uppercase">
          {nombreDelMes(mes)} {mes.slice(0, 4)}
        </h2>
        {meses.length > 1 && (
          <span className="flex">
            <button type="button" className={boton} disabled={indice === 0} onClick={() => cambiarMes(indice - 1)} aria-label="Mes anterior">
              ‹
            </button>
            <button type="button" className={boton} disabled={indice === meses.length - 1} onClick={() => cambiarMes(indice + 1)} aria-label="Mes siguiente">
              ›
            </button>
          </span>
        )}
      </div>

      {porCoach && coaches.length > 1 && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {[[null, "Todos"] as const, ...coaches].map(([id, nombre]) => (
            <button
              key={id ?? "todos"}
              type="button"
              aria-pressed={coach === id}
              onClick={() => setCoach(id)}
              className={`min-h-9 rounded-full px-3 text-[13px] font-semibold ${coach === id ? "bg-[#2a2d36] text-texto" : "text-texto-suave"}`}
            >
              {nombre}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${dias.length}, minmax(0, 1fr))` }}>
        {dias.map((d) => (
          <span key={d} className="pb-1 text-center text-[11px] font-semibold text-texto-suave">
            {NOMBRE_DIA[d].slice(0, 3)}
          </span>
        ))}
        {Array.from({ length: dias.indexOf(diaSemana(fechas[indice][0])) }, (_, i) => (
          <span key={`h${i}`} />
        ))}
        {fechas[indice].map((f) => {
          const g = porDia.get(diaSemana(f)) ?? [];
          const conRutina = g.flatMap((x) => (x.rutina ? [x.rutina] : []));
          const enfoques = [...new Set(conRutina.map((r) => r.enfoque))];
          const pagado = pagados.some((p) => p.desde <= f && f <= p.hasta);
          const corto = conRutina.length === 1 ? nombreEnDia(conRutina[0].nombre, diaSemana(f)) : conRutina.length > 1 ? `${conRutina.length} rutinas` : "";
          const activo = f === elegido;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={activo}
              aria-current={f === hoy ? "date" : undefined}
              aria-label={`${NOMBRE_DIA[diaSemana(f)]} ${Number(f.slice(8))}${corto ? `, ${corto}` : ""}${pagado ? ", pagado" : ""}${f === vence ? ", vence tu membresía" : ""}`}
              onClick={() => setElegido(f)}
              className={`flex min-h-13 min-w-0 flex-col items-center justify-between rounded-lg py-1.5 ${pagado ? "bg-[#6fe0a2]/[0.12]" : "bg-white/[0.03]"} ${
                f < hoy && !activo ? "opacity-45" : ""
              } ${activo ? "ring-2 ring-white" : f === vence ? "ring-2 ring-[#f1d9a8]" : ""}`}
            >
              <span className={`cifras text-sm leading-none ${f === hoy ? "rounded-full bg-acento px-1.5 py-0.5 font-bold text-white" : ""}`}>{Number(f.slice(8))}</span>
              {corto && <span className="w-full truncate text-center text-[10px] leading-tight tracking-[-0.03em] text-[#c9ccd3]">{corto}</span>}
              <span className="flex h-1 w-3/4 gap-0.5">
                {enfoques.map((e) => (
                  <span key={e} className="h-1 flex-1 rounded-full" style={{ background: COLOR_ENFOQUE[e] }} />
                ))}
              </span>
            </button>
          );
        })}
      </div>

      {pagados.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-x-4 text-xs text-texto-suave">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-[#6fe0a2]/30" /> Pagado
          </span>
          {vence && (
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded ring-2 ring-inset ring-[#f1d9a8]" /> Vence el {Number(vence.slice(8))} de {nombreDelMes(vence)}
            </span>
          )}
        </div>
      )}

      {hayRutinas && (
        <section aria-live="polite" className="mt-4 border-t border-borde pt-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-texto-suave">
            {elegido === hoy ? "Hoy · " : ""}
            {NOMBRE_DIA[dia]} {Number(elegido.slice(8))}
          </p>
          {delDia.length === 0 && <p className="py-2 text-sm text-texto-suave">Sin clase este día.</p>}
          <ul className="divide-y divide-borde">
            {delDia.map((g, i) => {
              const nota = [porCoach ? `Coach ${g.coach}` : "", g.horas.join(", ")].filter(Boolean).join(" · ");
              return (
                <li key={`${elegido}-${coach}-${i}`}>
                  {g.rutina ? (
                    <FilaRutina
                      nombre={nombreEnDia(g.rutina.nombre, dia)}
                      enfoque={g.rutina.enfoque}
                      minutos={g.rutina.bloques.reduce((s, b) => s + b.minutos, 0)}
                      nota={nota}
                      abierta={delDia.length === 1}
                    >
                      <DetalleRutina bloques={g.rutina.bloques} />
                      {editar && (
                        <Link href={`/coach/rutinas?editar=${g.rutina.id}`} className="mt-3 inline-block text-sm">
                          Editar rutina
                        </Link>
                      )}
                    </FilaRutina>
                  ) : (
                    <p className="py-3 text-sm">
                      <span className="text-texto-suave">Sin rutina todavía</span>
                      <span className="cifras block text-xs text-texto-suave">{nota}</span>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
