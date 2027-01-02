"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { armarCircuito, equipoEn, equipoParaElQueLlega, pasosDe, tamanos, tocaEn } from "@/modules/biblioteca/domain/Circuito";
import { parteEnPrograma, pasoEn, segundoDelDia } from "@/modules/biblioteca/domain/Cronometro";
import type { RutinaCompleta } from "@/modules/biblioteca/infrastructure/BibliotecaPostgres";
import { aHora, aMinutos } from "@/modules/operacion/domain/Horario";
import { Fecha } from "@/shared/domain/Fecha";
import { Asignados, cuantos, DetalleRutina } from "../../_ui/DetalleRutina";
import { TIPO_BLOQUE } from "../../_ui/formato";
import { Campana, type EnPrograma } from "./Campana";

const RITMO = { trabajo: 180, descanso: 60 };
const nombreDe = (tipo: string) => TIPO_BLOQUE[tipo] ?? tipo;

interface Turno {
  inicio: string;
  fin: string;
  rutina: { nombre: string; bloques: RutinaCompleta["bloques"] } | null;
  clientes: string[];
}

/** Hoy del coach: solo el turno que corre, con lo que toca a esta hora y quiénes deberían estar. */
export function EnClase({ hoy, zonaHoraria, inicial, turnos, despues }: { hoy: string; zonaHoraria: string; /** Hora al abrir, en milisegundos. */ inicial: number; turnos: Turno[]; /** El siguiente turno de otro día. */ despues: string | null }) {
  const router = useRouter();
  const [ahora, setAhora] = useState(inicial);
  useEffect(() => {
    const latido = () => {
      setAhora(Date.now());
      if (Fecha.hoyEn(zonaHoraria, new Date()).valor !== hoy) router.refresh();
    };
    latido();
    const t = setInterval(latido, 250);
    return () => clearInterval(t);
  }, [hoy, zonaHoraria, router]);

  const segundo = segundoDelDia(zonaHoraria, ahora);
  const turno = turnos.find((t) => segundo >= aMinutos(t.inicio) * 60 && segundo < aMinutos(t.fin) * 60) ?? null;
  const siguiente = turnos.find((t) => segundo < aMinutos(t.inicio) * 60) ?? null;

  if (!turno) {
    return (
      <>
        <section className="rounded-3xl border border-borde bg-tarjeta p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-texto-suave">{turnos.length === 0 ? "Hoy no tienes turno" : siguiente ? "Tu siguiente turno" : "Terminaste por hoy"}</p>
          {siguiente ? (
            <>
              <p className="cifras mt-1 font-titulos text-5xl font-extrabold leading-none">
                {siguiente.inicio}
                <span className="text-2xl text-texto-suave">–{siguiente.fin}</span>
              </p>
              <p className="mt-2 text-sm text-texto-suave">
                {siguiente.rutina?.nombre ?? "Sin rutina"} · {cuantos(siguiente.clientes)}
              </p>
            </>
          ) : (
            <p className="mt-1 font-titulos text-2xl font-bold uppercase">{despues ?? "Aún no tienes turnos"}</p>
          )}
        </section>
        <Campana programa={null} hayPrograma={false} />
      </>
    );
  }
  return <Clase key={turno.inicio} turno={turno} segundo={segundo} />;
}

function Clase({ turno, segundo }: { turno: Turno; segundo: number }) {
  const bloques = useMemo(() => turno.rutina?.bloques ?? [], [turno]);
  const inicio = aMinutos(turno.inicio) * 60;
  const va = parteEnPrograma(bloques, { inicio, fin: aMinutos(turno.fin) * 60 }, segundo);
  const indice = va?.indice ?? -1;
  const parte = va ? bloques[va.indice] : null;
  const sigue = va ? bloques[va.indice + 1] : undefined;

  // Con cuántos se armaron las estaciones de esta parte: quien llega tarde entra a un equipo sin moverlas.
  const [personas, setPersonas] = useState(Math.max(1, turno.clientes.length));
  const [base, setBase] = useState<{ parte: number; personas: number } | null>(null);
  const conCuantos = base?.parte === indice ? base.personas : personas;
  const ejercicios = useMemo(() => (parte?.elementos ?? []).map((e) => ({ nombre: e.ejercicio ?? e.combinacion ?? "", detalle: e.detalle, equipo: e.equipo })), [parte]);
  const circuito = useMemo(() => armarCircuito(ejercicios, conCuantos), [ejercicios, conCuantos]);
  const pasos = useMemo(() => (parte ? pasosDe(parte, circuito, RITMO) : []), [parte, circuito]);
  const en = va ? pasoEn(pasos, va.van) : null;
  const paso = en ? pasos[en.indice] : null;

  let programa: EnPrograma | null = null;
  if (va && parte) {
    // Lo que sobra al final de la parte es el descanso antes de la siguiente.
    programa =
      en && paso
        ? {
            clave: `${indice}-${en.indice}`,
            tipo: paso.tipo,
            quedan: Math.min(en.quedan, va.quedan),
            dura: paso.segundos,
            titulo: paso.tipo === "descanso" ? (circuito ? "Cambien de estación" : "Descanso") : nombreDe(parte.tipo),
            round: paso.tipo === "trabajo" && paso.de > 1 ? `${paso.round} de ${paso.de}` : "",
          }
        : { clave: `${indice}-cambio`, tipo: "descanso", quedan: va.quedan, dura: va.quedan, titulo: sigue ? `Sigue ${nombreDe(sigue.tipo)}` : "Descanso", round: "" };
  }

  const round = paso ? (paso.tipo === "descanso" ? paso.round + 1 : paso.round) : (pasos.at(-1)?.round ?? 1);
  const cambiarPersonas = (n: number) => {
    // En el primer round todavía se reacomodan; después, solo entran a un equipo.
    if (round > 1 || paso?.tipo === "descanso") setBase({ parte: indice, personas: conCuantos });
    else setBase(null);
    setPersonas(n);
  };

  return (
    <>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8f97]">Ahora</p>
        <p className="cifras font-titulos text-5xl font-extrabold leading-none">
          {turno.inicio}
          <span className="text-2xl text-texto-suave">–{turno.fin}</span>
        </p>
        <p className="mt-1 text-sm text-texto-suave">
          {turno.rutina ? (
            turno.rutina.nombre
          ) : (
            <>
              Sin rutina para este turno. <Link href="/coach/plan">Elegirla</Link>
            </>
          )}
        </p>
      </div>

      <Campana programa={programa} hayPrograma={turno.rutina !== null} />

      {parte && va && (
        <section className="rounded-3xl border border-borde bg-tarjeta p-5">
          <h2 className="mb-3 flex items-baseline justify-between gap-3 font-titulos text-xl font-bold uppercase">
            Deberían estar haciendo
            <span className="cifras whitespace-nowrap font-sans text-xs font-normal normal-case text-texto-suave">hasta {aHora(Math.round((segundo + va.quedan) / 60))}</span>
          </h2>
          {circuito ? (
            <ol className="flex flex-col gap-1.5" aria-label="Estaciones">
                {circuito.map((s, k) => {
                  const equipo = equipoEn(k, round, circuito.length);
                  const cuantas = tamanos(personas, circuito.length)[equipo - 1];
                  return (
                    <li key={k} className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${s.equipo ? "border-[#6b4d12]" : "border-borde"}`}>
                      <span className="min-w-0 flex-1">
                        {tocaEn(s, round, circuito.length, pasos.at(-1)?.de ?? 1).map((e) => (
                          <span key={e.nombre} className="block font-semibold">
                            {e.nombre}
                            {/* El tiempo lo marca la campana; de la rutina solo sirven las series. */}
                            {e.detalle && !/\b(min|rounds?)\b/i.test(e.detalle) && <span className="ml-2 whitespace-nowrap text-sm font-normal text-texto-suave">{e.detalle}</span>}
                          </span>
                        ))}
                        {s.equipo && (
                          <span className="block text-xs text-[#f1d9a8]">
                            {s.equipo.nombre}: {s.equipo.cantidad === 1 ? "hay una" : `hay ${s.equipo.cantidad}`}, se turnan
                          </span>
                        )}
                      </span>
                      <span className="whitespace-nowrap text-right">
                        <b className="block">Equipo {equipo}</b>
                        <span className="cifras text-xs text-texto-suave">{cuantas === 1 ? "1 persona" : `${cuantas} personas`}</span>
                      </span>
                    </li>
                  );
                })}
            </ol>
          ) : (
            <DetalleRutina bloques={[parte]} />
          )}
          {ejercicios.some((e) => e.equipo) && (
            <>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-sm text-texto-suave">¿Cuántos son?</span>
                <div className="flex items-center gap-1 rounded-xl bg-campo p-1">
                  <button type="button" aria-label="Una persona menos" onClick={() => cambiarPersonas(Math.max(1, personas - 1))} className="min-h-10 w-12 rounded-lg text-xl">
                    −
                  </button>
                  <span className="cifras w-10 text-center text-lg font-bold">{personas}</span>
                  <button type="button" aria-label="Una persona más" onClick={() => cambiarPersonas(Math.min(60, personas + 1))} className="min-h-10 w-12 rounded-lg text-xl">
                    +
                  </button>
                </div>
              </div>
              <p className="mt-2 text-xs text-texto-suave">
                {circuito
                  ? `En cada cambio, todos pasan a la estación de abajo. Si llega alguien tarde, toca + y entra al equipo ${equipoParaElQueLlega(personas, circuito.length)}.`
                  : "Si son más de los que alcanza el equipo, aquí salen las estaciones."}
              </p>
            </>
          )}
          {sigue && (
            <p className="mt-4 border-t border-borde pt-3 text-sm text-texto-suave">
              Después: <b className="inline-block text-texto first-letter:uppercase">{nombreDe(sigue.tipo)}</b>
            </p>
          )}
        </section>
      )}

      <section className="rounded-3xl border border-borde bg-tarjeta p-5">
        <h2 className="mb-3 font-titulos text-xl font-bold uppercase">
          Deberían estar <span className="cifras text-texto-suave">{turno.clientes.length}</span>
        </h2>
        {turno.clientes.length === 0 ? <p className="text-sm text-texto-suave">Nadie ha elegido este horario todavía.</p> : <Asignados nombres={turno.clientes} />}
      </section>
    </>
  );
}
