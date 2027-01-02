"use client";

import { useState } from "react";
import { CODIGOS_MUSCULO, MUSCULOS, type CodigoMusculo, type NivelDeUso } from "@/modules/biblioteca/domain/Musculos";
import { valorar } from "@/modules/biblioteca/domain/Importancia";
import { Ficha, type DatosDeFicha } from "./Ficha";
import { ETIQUETAS, SILUETA, TRAZOS, type Vista } from "./trazos";

export const COLOR_USO: Record<NivelDeUso | 0, string> = { 1: "#e5384f", 2: "#f08a3c", 3: "#4a9bff", 0: "#555a67" };
const USO: [NivelDeUso | 0, string][] = [
  [1, "Fuerza del golpe"],
  [2, "Velocidad, guardia y movimiento"],
  [3, "Estabilidad y prevención"],
  [0, "Apoyo"],
];
const colorDe = (m: CodigoMusculo) => COLOR_USO[MUSCULOS[m].nivel ?? 0];
/** Ejercicios que se ven de entrada en cada músculo. */
const AL_INICIO = 5;
const BOTON_VISTA = "min-h-10 rounded-md px-4";

/** El cuerpo con todos sus músculos: al tocar uno dice para qué sirve al boxear y con qué ejercicios se trabaja. */
export function Mono({ ejercicios, inicial = "gluteo" }: { ejercicios: DatosDeFicha[]; inicial?: CodigoMusculo }) {
  const [musculo, setMusculo] = useState<CodigoMusculo>(inicial);
  const [vista, setVista] = useState<Vista>(TRAZOS.frente[inicial] ? "frente" : "espalda");
  const [todos, setTodos] = useState(false);
  const elegir = (m: CodigoMusculo) => {
    setMusculo(m);
    setTodos(false);
    if (!TRAZOS[vista][m]) setVista(vista === "frente" ? "espalda" : "frente");
  };
  const elegido = MUSCULOS[musculo];
  // Primero los que más importan para boxear y, entre iguales, donde es el músculo principal.
  const suyos = ejercicios
    .filter((e) => e.musculos.includes(musculo))
    .sort((a, b) => valorar(b).nivel - valorar(a).nivel || a.musculos.indexOf(musculo) - b.musculos.indexOf(musculo));
  const visibles = todos ? suyos : suyos.slice(0, AL_INICIO);

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div>
        <div role="group" aria-label="Lado del cuerpo" className="mx-auto flex w-fit rounded-lg border border-borde p-0.5 text-sm font-semibold">
          {(["frente", "espalda"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={vista === v} onClick={() => setVista(v)} className={`${BOTON_VISTA} capitalize ${vista === v ? "bg-[#2a2d36] text-texto" : "text-texto-suave"}`}>
              {v}
            </button>
          ))}
        </div>

        <svg viewBox="-92 4 384 408" className="mx-auto mt-2 w-full max-w-md select-none" role="group" aria-label={`Músculos, vista de ${vista}`}>
          <ellipse cx="100" cy="32" rx="16.5" ry="21" fill="#2b2f39" stroke="#3f4450" />
          <path d={SILUETA} fill="#2b2f39" stroke="#3f4450" />
          {(Object.entries(TRAZOS[vista]) as [CodigoMusculo, string[]][]).map(([m, trazos]) => (
            <g key={m} onClick={() => elegir(m)} className="cursor-pointer" aria-hidden>
              {trazos.map((d) => (
                <path key={d} d={d} fill={colorDe(m)} fillOpacity={m === musculo ? 1 : 0.8} stroke={m === musculo ? "#ffffff" : "#1a1c22"} strokeWidth={m === musculo ? 1.8 : 1} strokeLinejoin="round" />
              ))}
            </g>
          ))}
          {ETIQUETAS[vista].map(({ m, lado, y, a }) => {
            const activo = m === musculo;
            const x = lado === "izq" ? -88 : 288;
            const ancho = MUSCULOS[m].nombre.length * 6.8 + 4;
            const borde = lado === "izq" ? x + ancho : x - ancho;
            return (
              <g
                key={m}
                role="button"
                tabIndex={0}
                aria-pressed={activo}
                aria-label={MUSCULOS[m].nombre}
                onClick={() => elegir(m)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    elegir(m);
                  }
                }}
                className="cursor-pointer outline-none focus-visible:[&>text]:underline"
              >
                <rect x={lado === "izq" ? x - 4 : borde} y={y - 14} width={ancho + 4} height="28" fill="transparent" />
                <path d={`M${borde} ${y} L${a[0]} ${a[1]}`} stroke={activo ? "#ffffff" : "#9aa0ad"} strokeOpacity={activo ? 1 : 0.5} strokeWidth={activo ? 1.3 : 0.8} />
                <circle cx={a[0]} cy={a[1]} r={activo ? 2.6 : 1.7} fill="#ffffff" fillOpacity={activo ? 1 : 0.7} />
                <text x={x} y={y + 4} textAnchor={lado === "izq" ? "start" : "end"} fontSize="12" fontWeight={activo ? 700 : 500} fill={activo ? "#ffffff" : "#c9ccd3"}>
                  {MUSCULOS[m].nombre}
                </text>
              </g>
            );
          })}
        </svg>

        <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-texto-suave">
          {USO.map(([n, texto]) => (
            <li key={n} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLOR_USO[n] }} /> {texto}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-[#c9ccd3]">Músculo</span>
          <select value={musculo} onChange={(e) => elegir(e.target.value as CodigoMusculo)} className="min-h-12 rounded-xl border border-[#2a2d36] bg-[#23262e] px-3 text-base text-texto">
            {USO.map(([n, texto]) => (
              <optgroup key={n} label={texto}>
                {CODIGOS_MUSCULO.filter((m) => (MUSCULOS[m].nivel ?? 0) === n).map((m) => (
                  <option key={m} value={m}>
                    {MUSCULOS[m].nombre}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <div aria-live="polite" className="mt-4">
          <h3 className="flex items-center gap-2 font-titulos text-2xl font-bold uppercase">
            <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: colorDe(musculo) }} /> {elegido.nombre}
          </h3>
          <p className="mt-1 text-sm text-[#c9ccd3]">{elegido.para}</p>
        </div>
        <h4 className="mb-2 mt-4 text-xs font-semibold text-texto-suave">Ejercicios que lo trabajan · {suyos.length}</h4>
        <ul key={musculo} className="flex flex-col gap-2">
          {visibles.map((e) => (
            <li key={e.id}>
              <Ficha e={e} />
            </li>
          ))}
        </ul>
        {suyos.length > visibles.length && (
          <button type="button" onClick={() => setTodos(true)} className="mt-2 min-h-11 text-sm font-semibold text-[#ff6b76]">
            Ver los otros {suyos.length - visibles.length}
          </button>
        )}
      </div>
    </div>
  );
}
