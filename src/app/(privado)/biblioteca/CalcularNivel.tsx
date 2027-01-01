"use client";

import { useState } from "react";
import { FUENTE_NIVELES, medirPeso, medirReps, NIVELES_DE_FUERZA, TABLAS_DE_NIVELES, type CodigoTabla, type Rama, type TablaDeNiveles } from "@/modules/biblioteca/domain/NivelesDeFuerza";
import { ErrorDeDominio } from "@/shared/domain/ErrorDeDominio";

const campo = "min-h-12 w-full rounded-xl border border-[#2a2d36] bg-[#23262e] px-3 text-base text-texto";

function Dato({ etiqueta, valor, cambiar }: { etiqueta: string; valor: string; cambiar: (v: string) => void }) {
  return (
    <label className="flex flex-col justify-end gap-1.5">
      <span className="text-xs font-semibold text-[#c9ccd3]">{etiqueta}</span>
      <input inputMode="decimal" value={valor} onChange={(e) => cambiar(e.target.value)} className={campo} />
    </label>
  );
}

/** Nivel de un cliente en los ejercicios que tienen tabla. No guarda nada. */
export function CalcularNivel() {
  const [codigo, setCodigo] = useState<CodigoTabla>("sentadilla");
  const [rama, setRama] = useState<Rama>("M");
  const [peso, setPeso] = useState("");
  const [carga, setCarga] = useState("");
  const [reps, setReps] = useState("");
  const tabla: TablaDeNiveles = TABLAS_DE_NIVELES[codigo];
  const conPeso = tabla.mide === "peso";
  const n = (v: string) => Number(v.replace(",", "."));
  const completo = Boolean(reps.trim() && (!conPeso || (peso.trim() && carga.trim())));

  let nivel: (typeof NIVELES_DE_FUERZA)[number] | null = null;
  let detalle = "";
  let error = "";
  if (completo) {
    try {
      if (conPeso) {
        const r = medirPeso(tabla, rama, { pesoKg: n(peso), cargaLb: n(carga), reps: n(reps) });
        nivel = r.nivel;
        detalle = `Máxima estimada: ${r.maximoLb} lb, ${r.veces.toFixed(2)} veces su peso.`;
      } else nivel = medirReps(tabla, rama, n(reps));
    } catch (e) {
      if (!(e instanceof ErrorDeDominio)) throw e;
      error = e.message;
    }
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        <label className="col-span-3 flex flex-col gap-1.5 sm:col-span-2">
          <span className="text-xs font-semibold text-[#c9ccd3]">Ejercicio</span>
          <select value={codigo} onChange={(e) => setCodigo(e.target.value as CodigoTabla)} className={campo}>
            {Object.entries(TABLAS_DE_NIVELES).map(([c, t]) => (
              <option key={c} value={c}>
                {t.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="col-span-3 flex flex-col gap-1.5 sm:col-span-1">
          <span className="text-xs font-semibold text-[#c9ccd3]">Rama</span>
          <select value={rama} onChange={(e) => setRama(e.target.value as Rama)} className={campo}>
            <option value="M">Varonil</option>
            <option value="F">Femenil</option>
          </select>
        </label>
        {conPeso && (
          <>
            <Dato etiqueta="Su peso (kg)" valor={peso} cambiar={setPeso} />
            <Dato etiqueta="Levantó (lb)" valor={carga} cambiar={setCarga} />
          </>
        )}
        <Dato etiqueta="Repeticiones" valor={reps} cambiar={setReps} />
      </div>
      <p className="mt-1.5 text-xs text-texto-suave">{conPeso ? "Incluye la barra (45 lb). De 1 a 10 repeticiones bien hechas; no hace falta llegar a la máxima." : "Seguidas y completas, sin peso extra."}</p>

      <div aria-live="polite">
        {error && <p className="mt-3 rounded-xl bg-[#2a1418] px-4 py-3 text-sm text-[#ff8f97]">{error}</p>}
        {completo && !error && (
          <div className="mt-3 rounded-xl bg-[#23262e] px-4 py-3">
            <p className="font-titulos text-2xl font-bold uppercase">{nivel?.nombre ?? "Aún sin nivel"}</p>
            <div aria-hidden className="my-2 flex gap-1">
              {NIVELES_DE_FUERZA.map((x) => (
                <span key={x.nombre} className="h-1.5 flex-1 rounded-full" style={{ background: nivel && x.supera <= nivel.supera ? "#6FE0A2" : "rgb(255 255 255 / 0.12)" }} />
              ))}
            </div>
            <p className="cifras text-sm text-[#c9ccd3]">
              {detalle} {nivel && `Supera al menos al ${nivel.supera}% de quienes registran su marca.`}
            </p>
          </div>
        )}
      </div>
      <p className="mt-3 text-xs text-texto-suave">
        Comparado con gente que entrena en gimnasio, no con boxeadores. Para menores de edad no hay tabla aquí. Fuente:{" "}
        <a href={`${FUENTE_NIVELES.url}${tabla.pagina}`} target="_blank" rel="noreferrer">
          {FUENTE_NIVELES.nombre}, {FUENTE_NIVELES.fecha}
        </a>
      </p>
    </div>
  );
}
