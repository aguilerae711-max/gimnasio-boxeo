"use client";

import Link from "next/link";
import { useState } from "react";
import { nombreEnDia } from "@/modules/biblioteca/domain/Planes";
import { NOMBRE_DIA, porHorario } from "@/modules/operacion/domain/Horario";
import { Fecha } from "@/shared/domain/Fecha";
import { Asignados, cuantos, DetalleRutina, FilaRutina, FranjaPilares, type BloqueVisible } from "./DetalleRutina";
import { COLOR_ENFOQUE, TIPO_BLOQUE } from "./formato";
import { PonerRutina, type RutinaParaElegir } from "./PonerRutina";

/** Horarios que caben en la casilla de un día; si hay más, el último renglón dice cuántos faltan. */
const MAX_HORARIOS = 3;
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const diaSemana = (f: string) => new Date(`${f}T12:00:00Z`).getUTCDay();
const nombreDelMes = (mes: string) => MESES[Number(mes.slice(5, 7)) - 1];

interface Turno {
  dia: number;
  inicio: string;
  fin: string;
  franjaId: string;
  coachId: string;
  coach: string;
  rutinaId: string | null;
  /** Solo para coach y administración. */
  clientes?: string[];
}

interface Props {
  hoy: string;
  /** Días que abre el gimnasio, de lunes a domingo. */
  dias: number[];
  meses: { mes: string; turnos: Turno[] }[];
  rutinas: { id: string; nombre: string; bloques: BloqueVisible[] }[];
  /** Cliente: sus días pagados y cuándo vence. */
  pagados?: { desde: string; hasta: string }[];
  vence?: string;
  /** Administración: dice de qué coach es cada rutina y permite ver solo uno. */
  porCoach?: boolean;
  /** Coach: enlace para editar la rutina que está viendo. */
  editar?: boolean;
  /** Coach y administración: rutinas que se pueden poner en cada turno. */
  opciones?: RutinaParaElegir[];
}

/** El mes de un vistazo: cada día con sus horarios y el color de lo que se trabaja; al tocarlo se ve cada horario con su rutina. */
export function CalendarioRutinas({ hoy, dias, meses, rutinas, pagados = [], vence, porCoach = false, editar = false, opciones }: Props) {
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

  const porDia = new Map(dias.map((d) => [d, turnos.filter((t) => t.dia === d)]));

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
          const horarios = porHorario(porDia.get(diaSemana(f)) ?? []);
          const pagado = pagados.some((p) => p.desde <= f && f <= p.hasta);
          const unico = horarios.length === 1 && horarios[0].turnos.length === 1 ? horarios[0].turnos[0] : null;
          const nombre = unico?.rutinaId ? nombreEnDia(rutina.get(unico.rutinaId)?.nombre ?? "", diaSemana(f)) : "";
          const visibles = horarios.length > MAX_HORARIOS ? horarios.slice(0, MAX_HORARIOS - 1) : horarios;
          const descripcion = [nombre, ...horarios.map((h) => h.inicio)].filter(Boolean).join(", ");
          const activo = f === elegido;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={activo}
              aria-current={f === hoy ? "date" : undefined}
              aria-label={`${NOMBRE_DIA[diaSemana(f)]} ${Number(f.slice(8))}${descripcion ? `, ${descripcion}` : ""}${pagado ? ", pagado" : ""}${f === vence ? ", vence tu membresía" : ""}`}
              onClick={() => setElegido(f)}
              className={`flex min-h-13 min-w-0 flex-col items-center gap-1 rounded-lg px-0.5 py-1.5 ${pagado ? "bg-[#6fe0a2]/[0.12]" : "bg-white/[0.03]"} ${
                f < hoy && !activo ? "opacity-45" : ""
              } ${activo ? "ring-2 ring-white" : f === vence ? "ring-2 ring-[#f1d9a8]" : ""}`}
            >
              <span className={`cifras text-sm leading-none ${f === hoy ? "rounded-full bg-acento px-1.5 py-0.5 font-bold text-white" : ""}`}>{Number(f.slice(8))}</span>
              {nombre && <span className="line-clamp-2 w-full break-words text-center text-[10px] leading-tight tracking-[-0.03em] text-[#c9ccd3]">{nombre}</span>}
              {visibles.map((h) => (
                <span key={h.inicio + h.fin} className="cifras flex w-full flex-col items-center text-[10px] leading-tight text-[#c9ccd3]">
                  {h.inicio}
                  <span className="mt-0.5 flex h-[3px] w-3/4 gap-0.5">
                    {h.turnos.map((x) => {
                      const r = x.rutinaId ? rutina.get(x.rutinaId) : undefined;
                      return r ? <FranjaPilares key={x.coachId} bloques={r.bloques} /> : <span key={x.coachId} className="h-full flex-1 rounded-full bg-white/[0.12]" />;
                    })}
                  </span>
                </span>
              ))}
              {horarios.length > visibles.length && <span className="cifras text-[10px] leading-tight text-texto-suave">+{horarios.length - visibles.length}</span>}
            </button>
          );
        })}
      </div>

      {hayRutinas && (
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-texto-suave">
          {["fuerza", "velocidad", "resistencia", "estrategia"].map((p) => (
            <span key={p} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: COLOR_ENFOQUE[p] }} />
              <span className="capitalize">{TIPO_BLOQUE[p]}</span>
            </span>
          ))}
        </div>
      )}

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
          {porHorario(delDia).map((h) => (
            <div key={`${elegido}-${coach}-${h.inicio}-${h.fin}`} className="mt-3">
              <h3 className="cifras font-titulos text-2xl font-bold leading-none">
                {h.inicio}
                <span className="text-base text-texto-suave">–{h.fin}</span>
              </h3>
              <ul className="divide-y divide-borde">
                {h.turnos.map((x) => {
                  const r = x.rutinaId ? rutina.get(x.rutinaId) : undefined;
                  const nota = [porCoach ? `Coach ${x.coach}` : "", x.clientes ? cuantos(x.clientes) : ""].filter(Boolean).join(" · ");
                  const poner = opciones && (
                    <PonerRutina key={`${mes}-${x.rutinaId}`} turno={x} mes={mes} opciones={opciones.filter((o) => o.coachId === x.coachId)} crear={editar} />
                  );
                  return (
                    <li key={x.coachId}>
                      {r ? (
                        <FilaRutina
                          nombre={nombreEnDia(r.nombre, dia)}
                          bloques={r.bloques}
                          nota={nota}
                          abierta={delDia.length === 1}
                        >
                          <Asignados nombres={x.clientes ?? []} />
                          {poner && (
                            <details className="mb-4">
                              <summary className="cursor-pointer text-sm font-semibold">Cambiar rutina de este turno</summary>
                              <div className="pt-3">{poner}</div>
                            </details>
                          )}
                          <DetalleRutina bloques={r.bloques} />
                          {editar && (
                            <Link href={`/coach/rutinas?editar=${r.id}`} className="mt-3 inline-block text-sm">
                              Editar rutina
                            </Link>
                          )}
                        </FilaRutina>
                      ) : (
                        <div className="py-3 text-sm">
                          <p className="text-texto-suave">Sin rutina todavía</p>
                          {nota && <p className="cifras mb-2 text-xs text-texto-suave">{nota}</p>}
                          <Asignados nombres={x.clientes ?? []} />
                          {poner}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
