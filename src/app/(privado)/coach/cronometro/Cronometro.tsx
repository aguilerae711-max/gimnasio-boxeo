"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { armarCircuito, equipoEn, equipoParaElQueLlega, pasosDe, tamanos, tocaEn, type EjercicioDeParte } from "@/modules/biblioteca/domain/Circuito";
import { ajustar, duracion, pasoEn, pasosDeRounds, reloj, type ParteDeRutina } from "@/modules/biblioteca/domain/Cronometro";
import { aMinutos, horaEn } from "@/modules/operacion/domain/Horario";
import { COLOR_ENFOQUE } from "../../../_ui/formato";
import { BOTON } from "../../../_ui/piezas";

interface Parte extends ParteDeRutina {
  tipo: string;
  nombre: string;
  ejercicios: EjercicioDeParte[];
}

const AVISO = 10;
const TRABAJO = [60, 120, 180];
const DESCANSO = [0, 30, 60];

/** Campana con el audio del teléfono: larga al empezar, doble al descansar, corta a 10 segundos del final. */
function sonar(audio: AudioContext | null, tipo: "empieza" | "descansa" | "aviso" | "termina") {
  const golpes = { empieza: [0], descansa: [0, 0.35], aviso: [0], termina: [0, 0.35, 0.7] }[tipo];
  navigator.vibrate?.(tipo === "aviso" ? 120 : golpes.flatMap(() => [250, 100]));
  if (!audio) return;
  for (const g of golpes) {
    const onda = audio.createOscillator();
    const volumen = audio.createGain();
    const t = audio.currentTime + g;
    const largo = tipo === "aviso" ? 0.18 : 1.1;
    onda.type = "triangle";
    onda.frequency.value = tipo === "aviso" ? 1320 : 880;
    volumen.gain.setValueAtTime(0.9, t);
    volumen.gain.exponentialRampToValueAtTime(0.001, t + largo);
    onda.connect(volumen).connect(audio.destination);
    onda.start(t);
    onda.stop(t + largo);
  }
}

function Opciones({ etiqueta, valores, valor, elegir }: { etiqueta: string; valores: number[]; valor: number; elegir: (v: number) => void }) {
  return (
    <div role="radiogroup" aria-label={etiqueta} className="flex items-center justify-between gap-3">
      <span className="text-sm text-texto-suave">{etiqueta}</span>
      <div className="flex gap-1 rounded-xl bg-campo p-1">
        {valores.map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={v === valor}
            onClick={() => elegir(v)}
            className={`cifras min-h-10 min-w-14 rounded-lg px-2 text-sm font-semibold ${v === valor ? "bg-[#3a3d46] text-texto" : "text-texto-suave"}`}
          >
            {v === 0 ? "Sin" : reloj(v)}
          </button>
        ))}
      </div>
    </div>
  );
}

function MasMenos({ etiqueta, valor, uno, cambiar, min = 1, max }: { etiqueta: string; valor: number; uno: string; cambiar: (v: number) => void; min?: number; max: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-texto-suave">{etiqueta}</span>
      <div className="flex items-center gap-1 rounded-xl bg-campo p-1">
        <button type="button" aria-label={`${uno} menos`} onClick={() => cambiar(Math.max(min, valor - 1))} className="min-h-10 w-14 rounded-lg text-xl">
          −
        </button>
        <span className="cifras w-14 text-center text-lg font-bold">{valor}</span>
        <button type="button" aria-label={`${uno} más`} onClick={() => cambiar(Math.min(max, valor + 1))} className="min-h-10 w-14 rounded-lg text-xl">
          +
        </button>
      </div>
    </div>
  );
}

export function Cronometro({ rutina, fin, personas: iniciales, zonaHoraria }: { rutina: Parte[] | null; fin: string | null; personas: number; zonaHoraria: string }) {
  const [ritmo, setRitmo] = useState({ trabajo: 180, descanso: 60 });
  const [rounds, setRounds] = useState(6);
  const [partes, setPartes] = useState(rutina);
  const [actual, setActual] = useState(0);
  // Cuántos son ahora y con cuántos empezó la parte: quien llega tarde entra a un equipo sin mover las estaciones.
  const [personas, setPersonas] = useState(iniciales);
  const [alEmpezar, setAlEmpezar] = useState(iniciales);
  const [porEstaciones, setPorEstaciones] = useState(true);
  // Segundos ya corridos y desde cuándo corre: así no se atrasa aunque la pantalla se duerma.
  const [corrido, setCorrido] = useState(0);
  const [desde, setDesde] = useState<number | null>(null);
  const [ahora, setAhora] = useState<number | null>(null);
  const audio = useRef<AudioContext | null>(null);

  const parte = partes?.[actual] ?? null;
  const circuito = useMemo(() => (parte && porEstaciones ? armarCircuito(parte.ejercicios, alEmpezar) : null), [parte, porEstaciones, alEmpezar]);
  const pasos = useMemo(() => (parte ? pasosDe(parte, circuito, ritmo) : pasosDeRounds(rounds, ritmo)), [parte, circuito, rounds, ritmo]);
  // Las demás partes, con la gente que hay ahora.
  const pasosDeOtra = (p: Parte) => pasosDe(p, porEstaciones ? armarCircuito(p.ejercicios, personas) : null, ritmo);
  const corriendo = desde !== null;
  const transcurrido = corrido + (desde !== null && ahora !== null ? Math.max(0, (ahora - desde) / 1000) : 0);
  const va = pasoEn(pasos, transcurrido);
  const paso = va ? pasos[va.indice] : null;
  const empezado = transcurrido > 0;
  const terminado = va === null;

  useEffect(() => {
    const latido = () => setAhora(Date.now());
    latido();
    const t = setInterval(latido, corriendo ? 200 : 15_000);
    return () => clearInterval(t);
  }, [corriendo]);

  // Campana al cambiar de paso.
  const anterior = useRef<number | null>(null);
  const indice = va?.indice ?? -1;
  useEffect(() => {
    if (!corriendo) return;
    if (anterior.current !== null && anterior.current !== indice) {
      sonar(audio.current, indice === -1 ? "termina" : pasos[indice].tipo === "trabajo" ? "empieza" : "descansa");
    }
    anterior.current = indice;
  }, [indice, corriendo, pasos]);
  const porAcabar = corriendo && paso !== null && va !== null && va.quedan <= AVISO && paso.segundos > AVISO * 2;
  useEffect(() => {
    if (porAcabar) sonar(audio.current, "aviso");
  }, [porAcabar]);

  // La pantalla no se apaga mientras corre.
  useEffect(() => {
    if (!corriendo || !("wakeLock" in navigator)) return;
    let seguro: WakeLockSentinel | null = null;
    let cancelado = false;
    const pedir = () =>
      navigator.wakeLock.request("screen").then(
        (s) => (cancelado ? void s.release() : void (seguro = s)),
        () => undefined,
      );
    const alVolver = () => document.visibilityState === "visible" && void pedir();
    void pedir();
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      cancelado = true;
      document.removeEventListener("visibilitychange", alVolver);
      void seguro?.release();
    };
  }, [corriendo]);

  const ir = (segundos: number, correr: boolean) => {
    const t = Date.now();
    anterior.current = null;
    setCorrido(segundos);
    setAhora(t);
    setDesde(correr ? t : null);
  };
  const empezar = () => {
    audio.current ??= new AudioContext();
    void audio.current.resume();
    ir(transcurrido, true);
    if (!empezado) sonar(audio.current, "empieza");
  };
  const abrirParte = (i: number, correr: boolean) => {
    setActual(i);
    setAlEmpezar(personas);
    ir(0, correr);
    if (correr) sonar(audio.current, "empieza");
  };
  const saltarPaso = () => va && ir(pasos.slice(0, va.indice + 1).reduce((s, p) => s + p.segundos, 0), corriendo);
  const cambiarRitmo = (cambio: Partial<typeof ritmo>) => {
    setRitmo({ ...ritmo, ...cambio });
    ir(0, false);
  };

  // Con la hora de salida del turno: si lo que falta ya no cabe, se ofrece recortarlo.
  const faltan = partes?.slice(actual + 1) ?? [];
  const enEstaParte = Math.max(0, duracion(pasos) - transcurrido) / 60;
  const pendientes = enEstaParte + faltan.reduce((s, p) => s + duracion(pasosDeOtra(p)) / 60, 0);
  const quedanDelTurno = fin && ahora !== null ? aMinutos(fin) - aMinutos(horaEn(zonaHoraria, new Date(ahora))) : null;
  const enTurno = quedanDelTurno !== null && quedanDelTurno > 0 && quedanDelTurno <= 180;
  const sobra = enTurno ? Math.round(pendientes - quedanDelTurno) : 0;
  const ajustarLoQueFalta = () => {
    if (!partes || quedanDelTurno === null) return;
    // Si aún no empieza esta parte, también se recorta.
    const inicio = empezado ? actual + 1 : actual;
    setPartes([...partes.slice(0, inicio), ...ajustar(partes.slice(inicio), quedanDelTurno - (empezado ? enEstaParte : 0), pasosDeOtra)]);
  };

  const cambiarPersonas = (n: number) => {
    setPersonas(n);
    if (!empezado) setAlEmpezar(n);
  };
  const hayLimitado = partes?.some((p) => p.ejercicios.some((e) => e.equipo)) ?? false;
  const partidoEnEquipos = partes?.some((p) => armarCircuito(p.ejercicios, personas)) ?? false;
  const limitadoAqui = circuito !== null || (parte !== null && armarCircuito(parte.ejercicios, personas) !== null);

  const descanso = paso?.tipo === "descanso";
  const color = terminado ? "#a3a8b3" : porAcabar ? "#ff6b76" : descanso ? "#f1c40f" : "#6fe0a2";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5">
      <section className="flex flex-col items-center gap-1 rounded-3xl border-2 bg-tarjeta px-4 py-8 text-center" style={{ borderColor: color }}>
        <p className="font-semibold first-letter:uppercase" style={{ color }}>
          {terminado ? "Terminó" : descanso ? (circuito ? "Cambien de estación" : "Descanso") : parte ? parte.nombre : "Trabajo"}
        </p>
        <p role="timer" aria-label={terminado ? "Terminó" : reloj(va.quedan)} className="cifras font-titulos text-[7.5rem] font-extrabold leading-none tracking-tight">
          {reloj(va?.quedan ?? 0)}
        </p>
        <p className="cifras min-h-6 text-texto-suave">{paso && paso.de > 1 && `Round ${descanso ? paso.round + 1 : paso.round} de ${paso.de}`}</p>
      </section>

      <div className="grid grid-cols-[1fr_auto_auto] gap-2">
        {terminado && partes && actual < partes.length - 1 ? (
          <button type="button" onClick={() => abrirParte(actual + 1, true)} className={`${BOTON.principal} min-h-16! text-lg`}>
            Sigue: {partes[actual + 1].nombre}
          </button>
        ) : terminado ? (
          <button type="button" onClick={() => ir(0, false)} className={`${BOTON.principal} min-h-16! text-lg`}>
            Otra vez
          </button>
        ) : (
          <button type="button" onClick={() => (corriendo ? ir(transcurrido, false) : empezar())} className={`${BOTON.principal} min-h-16! text-lg`}>
            {corriendo ? "Pausa" : empezado ? "Seguir" : "Empezar"}
          </button>
        )}
        <button type="button" onClick={saltarPaso} disabled={terminado} className={`${BOTON.secundario} min-h-16!`}>
          Saltar
        </button>
        <button type="button" onClick={() => ir(0, false)} disabled={!empezado} className={`${BOTON.secundario} min-h-16!`}>
          Reiniciar
        </button>
      </div>

      {sobra >= 3 && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#6b4d12] bg-[#2a2111] px-4 py-3 text-sm text-[#f1d9a8]">
          <p>
            Quedan {quedanDelTurno} min de turno y {Math.round(pendientes)} de rutina.
          </p>
          <button type="button" onClick={ajustarLoQueFalta} className={BOTON.secundario}>
            Ajustar
          </button>
        </div>
      )}

      {circuito && !terminado && (
        <section aria-label="Estaciones" className="flex flex-col gap-2">
          <ol className="flex flex-col gap-1.5">
            {circuito.map((s, k) => {
              // En el descanso ya se muestra a dónde va cada equipo.
              const round = descanso ? paso!.round + 1 : paso!.round;
              const equipo = equipoEn(k, round, circuito.length);
              const cuantos = tamanos(personas, circuito.length)[equipo - 1];
              return (
                <li key={k} className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${s.equipo ? "border-[#6b4d12]" : "border-borde"}`}>
                  <span className="min-w-0 flex-1">
                    {tocaEn(s, round, circuito.length, paso!.de).map((e) => (
                      <span key={e.nombre} className="block font-semibold">
                        {e.nombre}
                        {/* El tiempo lo marca la campana; de la rutina solo sirven las series. */}
                        {e.detalle && !/\b(min|rounds?)\b/i.test(e.detalle) && <span className="ml-2 whitespace-nowrap text-sm font-normal text-texto-suave">{e.detalle}</span>}
                      </span>
                    ))}
                    {s.equipo && (
                      <span className="block text-xs text-[#f1d9a8]">
                        {s.equipo.nombre}: {s.equipo.cantidad === 1 ? "hay una, se turnan" : `hay ${s.equipo.cantidad}, se turnan`}
                      </span>
                    )}
                  </span>
                  <span className="whitespace-nowrap text-right">
                    <b className="block" style={{ color }}>Equipo {equipo}</b>
                    <span className="cifras text-xs text-texto-suave">{cuantos === 1 ? "1 persona" : `${cuantos} personas`}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="text-xs text-texto-suave">
            {empezado
              ? `¿Llegó alguien tarde? Calienta con la cuerda, toca + y entra al equipo ${equipoParaElQueLlega(personas, circuito.length)} en el cambio.`
              : "Haz los equipos. En cada cambio, todos pasan a la estación de abajo y el último sube a la primera."}
          </p>
        </section>
      )}

      {hayLimitado && (partidoEnEquipos || !corriendo) && (
        <MasMenos etiqueta="¿Cuántos son?" uno="Una persona" valor={personas} cambiar={cambiarPersonas} max={60} />
      )}

      {!corriendo && (
        <div className="flex flex-col gap-2">
          {limitadoAqui && !empezado && (
            <div role="radiogroup" aria-label="Cómo trabajan" className="flex items-center justify-between gap-3">
              <span className="text-sm text-texto-suave">Cómo trabajan</span>
              <div className="flex gap-1 rounded-xl bg-campo p-1">
                {[true, false].map((v) => (
                  <button
                    key={String(v)}
                    type="button"
                    role="radio"
                    aria-checked={v === porEstaciones}
                    onClick={() => setPorEstaciones(v)}
                    className={`min-h-10 rounded-lg px-3 text-sm font-semibold ${v === porEstaciones ? "bg-[#3a3d46] text-texto" : "text-texto-suave"}`}
                  >
                    {v ? "Estaciones" : "Todos juntos"}
                  </button>
                ))}
              </div>
            </div>
          )}
          {!partes && (
            <MasMenos etiqueta="Rounds" uno="Un round" valor={rounds} cambiar={(n) => (setRounds(n), ir(0, false))} max={30} />
          )}
          {(!partes || partidoEnEquipos || partes.some((p) => p.rounds)) && (
            <>
              <Opciones etiqueta="Round" valores={TRABAJO} valor={ritmo.trabajo} elegir={(trabajo) => cambiarRitmo({ trabajo })} />
              <Opciones etiqueta="Descanso" valores={DESCANSO} valor={ritmo.descanso} elegir={(d) => cambiarRitmo({ descanso: d })} />
            </>
          )}
        </div>
      )}

      {partes && (
        <ol className="flex flex-col gap-1">
          {partes.map((p, i) => (
            <li key={i}>
              <button
                type="button"
                disabled={corriendo && i !== actual}
                onClick={() => i !== actual && abrirParte(i, false)}
                aria-current={i === actual ? "step" : undefined}
                className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left ${i === actual ? "bg-white/[0.07]" : i < actual ? "opacity-50" : ""}`}
              >
                <span aria-hidden className="mt-1 h-5 w-1 shrink-0 rounded-full" style={{ background: COLOR_ENFOQUE[p.tipo] }} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold first-letter:uppercase">{p.nombre}</span>
                  {i === actual &&
                    !circuito &&
                    p.ejercicios.map((e, k) => (
                      <span key={k} className="flex flex-wrap justify-between gap-x-3 text-sm text-[#c9ccd3]">
                        {e.nombre}
                        <span className="text-texto-suave">{e.detalle}</span>
                      </span>
                    ))}
                </span>
                <span className="cifras whitespace-nowrap text-sm text-texto-suave">{p.rounds ? `${p.rounds} ${p.rounds === 1 ? "round" : "rounds"}` : `${p.minutos} min`}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
