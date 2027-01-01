"use client";

import { useState } from "react";
import { DOMINADAS, INDICES_DE_FUERZA, medirDominadas, medirFuerza, NIVELES_DE_FUERZA, type NivelDeFuerza } from "@/modules/biblioteca/domain/PlanDeFuerza";
import { ErrorDeDominio } from "@/shared/domain/ErrorDeDominio";

const COLOR_NIVEL: Record<NivelDeFuerza, string> = { Principiante: "#a3a8b3", Intermedio: "#4FA3FF", Alto: "#E8B04B", Élite: "#6FE0A2" };
const campo = "min-h-12 w-full rounded-xl border border-[#2a2d36] bg-[#23262e] px-3 text-base text-texto";
const numero = (n: number) => String(n);

/** Los cuatro niveles de cada ejercicio, como se leen en la tabla. */
const FILAS = [
  ...INDICES_DE_FUERZA.map((i) => ({ codigo: i.codigo, nombre: i.nombre, mide: i.mide, niveles: [...i.rangos.map(([a, b]) => `${numero(a)} – ${numero(b)}`), `más de ${numero(i.elite)}`] })),
  {
    codigo: "dominadas",
    nombre: DOMINADAS.nombre,
    mide: DOMINADAS.mide,
    niveles: [...DOMINADAS.rangos.map(([a, b], i) => `${a} – ${b} reps${i === 2 ? " o +25% de su peso" : ""}`), `más de ${DOMINADAS.elite} reps o +50% de su peso`],
  },
];

function Dato({ etiqueta, valor, cambiar }: { etiqueta: string; valor: string; cambiar: (v: string) => void }) {
  return (
    <label className="flex flex-col justify-end gap-1.5">
      <span className="text-xs font-semibold text-[#c9ccd3]">{etiqueta}</span>
      <input inputMode="decimal" value={valor} onChange={(e) => cambiar(e.target.value)} className={campo} />
    </label>
  );
}

/** Tabla de niveles y cálculo rápido. No guarda nada. */
export function IndicesDeFuerza() {
  const [codigo, setCodigo] = useState("sentadilla");
  const [peso, setPeso] = useState("");
  const [carga, setCarga] = useState("");
  const [reps, setReps] = useState("");
  const indice = INDICES_DE_FUERZA.find((i) => i.codigo === codigo);
  const n = (v: string) => (v.trim() ? Number(v.replace(",", ".")) : NaN);
  const completo = Boolean(peso.trim() && reps.trim() && (indice ? carga.trim() : true));

  let nivel: NivelDeFuerza | null = null;
  let detalle = "";
  let error = "";
  if (completo) {
    try {
      if (indice) {
        const r = medirFuerza(indice, { pesoKg: n(peso), cargaLb: n(carga), reps: n(reps) });
        nivel = r.nivel;
        detalle = `Máxima estimada: ${r.maximoLb} lb, ${r.veces.toFixed(2)} veces su peso.`;
      } else nivel = medirDominadas({ pesoKg: n(peso), reps: n(reps), extraLb: carga.trim() ? n(carga) : 0 });
    } catch (e) {
      if (!(e instanceof ErrorDeDominio)) throw e;
      error = e.message;
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h3 className="font-semibold">Calcular el nivel de un cliente</h3>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <label className="col-span-3 flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[#c9ccd3]">Ejercicio</span>
            <select value={codigo} onChange={(e) => setCodigo(e.target.value)} className={campo}>
              {FILAS.map((f) => (
                <option key={f.codigo} value={f.codigo}>
                  {f.nombre}
                </option>
              ))}
            </select>
          </label>
          <Dato etiqueta="Su peso (kg)" valor={peso} cambiar={setPeso} />
          <Dato etiqueta={indice ? "Levantó (lb)" : "Peso extra (lb)"} valor={carga} cambiar={setCarga} />
          <Dato etiqueta="Repeticiones" valor={reps} cambiar={setReps} />
        </div>
        <p className="mt-1.5 text-xs text-texto-suave">{indice ? "Incluye la barra (45 lb). De 1 a 10 repeticiones bien hechas; no hace falta llegar a la máxima." : "Deja vacío el peso extra si fue solo con su cuerpo."}</p>
        <div aria-live="polite">
          {error && <p className="mt-3 rounded-xl bg-[#2a1418] px-4 py-3 text-sm text-[#ff8f97]">{error}</p>}
          {completo && !error && (
            <div className="mt-3 rounded-xl bg-[#23262e] px-4 py-3">
              <p className="font-titulos text-2xl font-bold uppercase" style={{ color: nivel ? COLOR_NIVEL[nivel] : undefined }}>
                {nivel ?? "Por debajo de principiante"}
              </p>
              {detalle && <p className="cifras text-sm text-[#c9ccd3]">{detalle}</p>}
            </div>
          )}
        </div>
      </section>

      <section>
        <h3 className="font-semibold">Niveles</h3>
        <p className="text-xs text-texto-suave">Veces su peso corporal en una repetición máxima. Son promedios generales; si queda entre dos niveles, cuenta el de abajo.</p>
        <ul className="mt-2 divide-y divide-borde">
          {FILAS.map((f) => (
            <li key={f.codigo} className="py-3">
              <p className="font-semibold">
                {f.nombre} <span className="text-xs font-normal text-texto-suave">· {f.mide}</span>
              </p>
              <dl className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5 sm:grid-cols-4">
                {NIVELES_DE_FUERZA.map((nombre, i) => (
                  <div key={nombre} className="border-l-2 pl-2" style={{ borderColor: COLOR_NIVEL[nombre] }}>
                    <dt className="text-xs text-texto-suave">{nombre}</dt>
                    <dd className="cifras text-sm font-semibold">{f.niveles[i]}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
