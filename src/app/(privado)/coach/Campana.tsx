"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { pasoEn, pasosDeRounds, reloj, type Paso } from "@/modules/biblioteca/domain/Cronometro";

/** Lo que marca el programa en este momento. */
export interface EnPrograma {
  /** Cambia cada vez que toca campana. */
  clave: string;
  tipo: "trabajo" | "descanso";
  quedan: number;
  /** Cuánto dura el paso completo, para no avisar en los muy cortos. */
  dura: number;
  titulo: string;
  round: string;
}

const AVISO = 10;
const TRABAJO = [60, 120, 180];
const DESCANSO = [30, 60];

/** Un toque real de campana de box (Freesound 571096, de TRP, dominio público CC0). */
const GRABACION = "/marca/campana.mp3";

/** Cada golpe sale un poco distinto, como con la mano: [segundo, velocidad, volumen]. */
const EMPIEZA = [[0, 1, 1]] as const;
const TERMINA = [[0, 1, 0.95], [0.5, 1.002, 0.88], [1, 0.998, 1]] as const;

interface Sonido {
  audio: AudioContext;
  campana: Promise<AudioBuffer | null>;
}

const cargar = (audio: AudioContext) =>
  fetch(GRABACION)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
    .then((b) => audio.decodeAudioData(b))
    .catch(() => null);

function golpe(audio: AudioContext, salida: AudioNode, campana: AudioBuffer, t: number, velocidad: number, volumen: number) {
  const toque = audio.createBufferSource();
  const nivel = audio.createGain();
  toque.buffer = campana;
  toque.playbackRate.value = velocidad;
  nivel.gain.value = volumen;
  toque.connect(nivel).connect(salida);
  toque.start(t);
}

/** Las tablillas que avisan los últimos 10 segundos. */
function tablilla(audio: AudioContext, salida: AudioNode, t: number) {
  const ruido = audio.createBufferSource();
  const muestras = audio.createBuffer(1, Math.floor(audio.sampleRate * 0.05), audio.sampleRate);
  const datos = muestras.getChannelData(0);
  for (let i = 0; i < datos.length; i++) datos[i] = (Math.random() * 2 - 1) * Math.exp(-i / (datos.length / 6));
  ruido.buffer = muestras;
  const filtro = audio.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.frequency.value = 1900;
  filtro.Q.value = 2.5;
  const nivel = audio.createGain();
  nivel.gain.value = 3;
  ruido.connect(filtro).connect(nivel).connect(salida);
  ruido.start(t);
}

/** Como en el ring: una campanada para empezar, tres para terminar y tablillas a los 10 segundos. */
function sonar(sonido: Sonido | null, tipo: "empieza" | "termina" | "aviso") {
  navigator.vibrate?.(tipo === "aviso" ? [60, 60, 60, 60, 60] : tipo === "empieza" ? 500 : [250, 120, 250, 120, 250]);
  if (!sonido) return;
  const { audio } = sonido;
  const salida = audio.createDynamicsCompressor();
  salida.connect(audio.destination);
  if (tipo === "aviso") {
    [0.02, 0.18, 0.34].forEach((s) => tablilla(audio, salida, audio.currentTime + s));
    return;
  }
  void sonido.campana.then((campana) => {
    if (!campana) return;
    const t = audio.currentTime + 0.02;
    (tipo === "empieza" ? EMPIEZA : TERMINA).forEach(([s, velocidad, volumen]) => golpe(audio, salida, campana, t + s, velocidad, volumen));
  });
}

/** La pantalla no se apaga mientras corre. */
function usePantallaEncendida(activa: boolean) {
  useEffect(() => {
    if (!activa || !("wakeLock" in navigator)) return;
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
  }, [activa]);
}

function DibujoCampana({ golpes }: { golpes: number }) {
  return (
    <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden>
      <rect x="14" y="8" width="92" height="104" rx="10" fill="#3b2415" stroke="#5a3a22" strokeWidth="2" />
      <g key={golpes} className={golpes ? "campana-suena" : undefined} style={{ transformOrigin: "60px 54px" }}>
        <circle cx="60" cy="54" r="38" fill="#b9851f" />
        <circle cx="60" cy="54" r="38" fill="none" stroke="#f0cd73" strokeWidth="2.5" />
        <circle cx="60" cy="54" r="27" fill="#d9a63a" />
        <path d="M37 44a27 27 0 0 1 24-17" fill="none" stroke="#fff1c2" strokeWidth="4" strokeLinecap="round" />
        <circle cx="60" cy="54" r="6" fill="#5c3f0c" />
      </g>
      <path d="M60 110V98" stroke="#c9ccd3" strokeWidth="5" strokeLinecap="round" />
      <circle cx="60" cy="95" r="6" fill="#e6e8ec" />
    </svg>
  );
}

function Elegir({ etiqueta, valores, valor, elegir }: { etiqueta: string; valores: { v: number; texto: string }[]; valor: number; elegir: (v: number) => void }) {
  return (
    <div role="radiogroup" aria-label={etiqueta} className="flex items-center justify-between gap-3">
      <span className="text-sm text-texto-suave">{etiqueta}</span>
      <div className="flex gap-1 rounded-xl bg-campo p-1">
        {valores.map(({ v, texto }) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={v === valor}
            onClick={() => elegir(v)}
            className={`cifras min-h-10 min-w-14 rounded-lg px-2 text-sm font-semibold ${v === valor ? "bg-[#3a3d46] text-texto" : "text-texto-suave"}`}
          >
            {texto}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Campana de ring: sigue el programa del turno según la hora, o corre libre con los rounds que elija el coach. */
export function Campana({ programa, hayPrograma }: { programa: EnPrograma | null; hayPrograma: boolean }) {
  const [libre, setLibre] = useState(false);
  const enPrograma = hayPrograma && !libre;
  const [sonido, setSonido] = useState(false);
  const [golpes, setGolpes] = useState(0);
  const audio = useRef<Sonido | null>(null);

  // Modo libre. Se guarda desde cuándo corre: así no se atrasa aunque el teléfono se duerma.
  const [rounds, setRounds] = useState(12);
  const [trabajo, setTrabajo] = useState(180);
  const [descansa, setDescansa] = useState(60);
  const [corrido, setCorrido] = useState(0);
  const [desde, setDesde] = useState<number | null>(null);
  const [ahora, setAhora] = useState(0);
  const corriendo = desde !== null;
  useEffect(() => {
    if (!corriendo) return;
    const t = setInterval(() => setAhora(Date.now()), 200);
    return () => clearInterval(t);
  }, [corriendo]);
  const pasos = useMemo<Paso[]>(() => pasosDeRounds(rounds, { trabajo, descanso: descansa }), [rounds, trabajo, descansa]);
  const transcurrido = corrido + (desde === null ? 0 : Math.max(0, (ahora - desde) / 1000));
  const va = pasoEn(pasos, transcurrido);
  const paso = va ? pasos[va.indice] : null;
  const termino = !enPrograma && va === null;

  const ver: EnPrograma | null = enPrograma
    ? programa
    : va && paso
      ? { clave: String(va.indice), tipo: paso.tipo, quedan: va.quedan, dura: paso.segundos, titulo: paso.tipo === "trabajo" ? "Round" : "Descanso", round: `${paso.tipo === "trabajo" ? paso.round : paso.round + 1} de ${paso.de}` }
      : null;

  const activa = enPrograma ? sonido && programa !== null : corriendo;
  usePantallaEncendida(activa);

  // Campana al cambiar de paso: una para empezar, tres para terminar.
  const clave = `${enPrograma ? "p" : "l"}-${ver?.clave ?? "fin"}`;
  const anterior = useRef<{ clave: string; activa: boolean }>({ clave, activa: false });
  const tipo = ver?.tipo;
  useEffect(() => {
    const previa = anterior.current;
    anterior.current = { clave, activa };
    if (previa.clave === clave || !previa.activa || previa.clave[0] !== clave[0]) return;
    sonar(audio.current, tipo === "trabajo" ? "empieza" : "termina");
    setGolpes((n) => n + 1);
  }, [clave, tipo, activa]);
  const porAcabar = ver !== null && ver.quedan <= AVISO && ver.dura > AVISO * 2 && (enPrograma || corriendo);
  useEffect(() => {
    if (porAcabar && activa) sonar(audio.current, "aviso");
  }, [porAcabar, activa]);

  const prenderAudio = () => {
    if (!audio.current) {
      const nuevo = new AudioContext();
      audio.current = { audio: nuevo, campana: cargar(nuevo) };
    }
    const actual = audio.current;
    void actual.audio.resume();
    // Si no cargó (sin señal), el siguiente toque lo intenta otra vez.
    void actual.campana.then((c) => c ?? (actual.campana = cargar(actual.audio)));
  };
  const volverAEmpezar = () => {
    setCorrido(0);
    setDesde(null);
  };
  const tocar = () => {
    prenderAudio();
    if (enPrograma) {
      if (!sonido) sonar(audio.current, "empieza");
      setSonido(!sonido);
      setGolpes((n) => n + 1);
      return;
    }
    const t = Date.now();
    setAhora(t);
    if (corriendo) {
      setCorrido(transcurrido);
      setDesde(null);
      return;
    }
    if (termino) setCorrido(0);
    if (termino || transcurrido === 0) sonar(audio.current, "empieza");
    setGolpes((n) => n + 1);
    setDesde(t);
  };
  const cambiar = (poner: (v: number) => void) => (v: number) => {
    poner(v);
    volverAEmpezar();
  };

  const luz = !ver || (!enPrograma && !corriendo && transcurrido === 0) ? null : porAcabar ? "ambar" : ver.tipo === "trabajo" ? "verde" : "rojo";
  const LUCES = [["verde", "#35e07c"], ["ambar", "#ffc21a"], ["rojo", "#ff3b3b"]] as const;
  const color = LUCES.find(([n]) => n === luz)?.[1] ?? "#f4f4f5";

  return (
    <section aria-label="Campana" className="overflow-hidden rounded-3xl border border-[#2a2d36] bg-black">
      {hayPrograma && (
        <div role="radiogroup" aria-label="Cómo corre la campana" className="grid grid-cols-2 gap-1 bg-[#14161a] p-1.5">
          {[false, true].map((v) => (
            <button
              key={String(v)}
              type="button"
              role="radio"
              aria-checked={v === libre}
              onClick={() => setLibre(v)}
              className={`min-h-11 rounded-2xl text-sm font-semibold ${v === libre ? "bg-[#2a2d36] text-texto" : "text-texto-suave"}`}
            >
              {v ? "Libre" : "Con el programa"}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-col items-center px-4 pb-5 pt-5 text-center">
        <div className="flex gap-3" aria-hidden>
          {LUCES.map(([nombre, c]) => (
            <span key={nombre} className="h-4 w-4 rounded-full" style={luz === nombre ? { background: c, boxShadow: `0 0 16px ${c}` } : { background: "#1f2126" }} />
          ))}
        </div>
        <p role="timer" aria-label={ver ? reloj(ver.quedan) : "Terminó"} className="cifras mt-1 font-titulos text-[7.5rem] font-extrabold leading-none tracking-tight" style={{ color, textShadow: luz ? `0 0 28px ${color}55` : undefined }}>
          {reloj(ver?.quedan ?? 0)}
        </p>
        <p className="min-h-7 font-titulos text-xl font-bold uppercase tracking-wide">
          {ver ? (
            <>
              {ver.titulo} <span className="cifras text-texto-suave">{ver.round}</span>
            </>
          ) : enPrograma ? (
            "Rutina terminada"
          ) : (
            "Terminó"
          )}
        </p>

        <button type="button" onClick={tocar} aria-pressed={activa} className="mt-3 flex flex-col items-center gap-1 rounded-2xl px-6 py-2 active:scale-95">
          <DibujoCampana golpes={golpes} />
          <span className="text-sm font-semibold text-[#c9ccd3]">
            {enPrograma ? (sonido ? "Suena con el programa · toca para callarla" : "Toca para que suene") : corriendo ? "Pausa" : termino ? "Otra vez" : transcurrido > 0 ? "Seguir" : "Empezar"}
          </span>
        </button>

        {!enPrograma && !corriendo && (
          <div className="mt-4 flex w-full flex-col gap-2 border-t border-borde pt-4 text-left">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-texto-suave">Rounds</span>
              <div className="flex items-center gap-1 rounded-xl bg-campo p-1">
                <button type="button" aria-label="Un round menos" onClick={() => cambiar(setRounds)(Math.max(1, rounds - 1))} className="min-h-10 w-14 rounded-lg text-xl">
                  −
                </button>
                <span className="cifras w-14 text-center text-lg font-bold">{rounds}</span>
                <button type="button" aria-label="Un round más" onClick={() => cambiar(setRounds)(Math.min(30, rounds + 1))} className="min-h-10 w-14 rounded-lg text-xl">
                  +
                </button>
              </div>
            </div>
            <Elegir etiqueta="Trabajo" valores={TRABAJO.map((v) => ({ v, texto: reloj(v) }))} valor={trabajo} elegir={cambiar(setTrabajo)} />
            <Elegir etiqueta="Descanso" valores={DESCANSO.map((v) => ({ v, texto: reloj(v) }))} valor={descansa} elegir={cambiar(setDescansa)} />
            {transcurrido > 0 && !termino && (
              <button type="button" onClick={volverAEmpezar} className="min-h-10 self-center text-sm font-semibold text-texto-suave">
                Empezar de nuevo
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
