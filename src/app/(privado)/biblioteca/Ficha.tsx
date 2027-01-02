import { IMPORTANCIA, sustentoDe, valorar, type NivelImportancia, type ParaValorar } from "@/modules/biblioteca/domain/Importancia";
import { esMusculo, MUSCULOS } from "@/modules/biblioteca/domain/Musculos";
import { FUENTE_NIVELES, NIVELES_DE_FUERZA, tablaDe } from "@/modules/biblioteca/domain/NivelesDeFuerza";
import { ComoSeHace } from "../../_ui/Ilustracion";

export interface DatosDeFicha extends ParaValorar {
  id: string;
  nombre: string;
  descripcion: string;
  ejecucion: string | null;
  erroresComunes: string | null;
  dibujo: string | null;
  musculos: string[];
  nivel: string | null;
  sustento: string | null;
  tablaNiveles: string | null;
  alias: string[];
  autor: string | null;
  estado: string;
}

/** Tres barras, como la señal del teléfono: cuánto importa para boxear. */
export function Barras({ nivel }: { nivel: NivelImportancia }) {
  return (
    <span role="img" aria-label={`Importancia ${IMPORTANCIA[nivel].toLowerCase()}`} className="inline-flex shrink-0 items-end gap-[3px]">
      {[1, 2, 3].map((n) => (
        <span key={n} className="w-[5px] rounded-sm" style={{ height: 4 + n * 4, background: n <= nivel ? "#ff6b76" : "rgb(255 255 255 / 0.14)" }} />
      ))}
    </span>
  );
}

const veces = (n: number, mide: "peso" | "reps") => (mide === "reps" ? (n === 0 ? "menos de 1" : `${n}`) : `${n} ×`);

/** Un ejercicio cerrado en un renglón; al abrirlo: cómo se hace, por qué importa y sus niveles por peso corporal. */
export function Ficha({ e, suelta = true }: { e: DatosDeFicha; suelta?: boolean }) {
  const sustento = sustentoDe(e.sustento);
  const { nivel, porque } = valorar(e);
  const tabla = tablaDe(e.tablaNiveles);
  return (
    <details className={suelta ? "rounded-xl bg-[#23262e] px-4" : "border-t border-white/[0.06]"}>
      <summary className="flex min-h-12 cursor-pointer items-center gap-3 py-2">
        <span className="min-w-0 flex-1">
          <span className="font-semibold">{e.nombre}</span>
          {e.estado === "propuesto" && <span className="ml-2 text-xs text-[#e8b04b]">propuesto por {e.autor ?? "—"}</span>}
        </span>
        <Barras nivel={nivel} />
      </summary>
      <div className="flex flex-col gap-3 pb-4">
        <ComoSeHace e={e} />

        <div className="border-l-2 border-[#ff6b76] pl-3 text-sm">
          <p className="font-semibold">Importancia {IMPORTANCIA[nivel].toLowerCase()}</p>
          <p className="text-[#c9ccd3]">{porque}</p>
          {sustento && (
            <p className="mt-1.5 text-xs text-texto-suave">
              {sustento.dice}{" "}
              {sustento.fuentes.map((f, i) => (
                <span key={f.pubmed}>
                  {i > 0 && " · "}
                  <a href={`https://pubmed.ncbi.nlm.nih.gov/${f.pubmed}/`} target="_blank" rel="noreferrer">
                    {f.cita}
                  </a>
                </span>
              ))}
            </p>
          )}
        </div>

        {tabla && (
          <div className="text-sm">
            <table className="cifras w-full max-w-sm">
              <caption className="mb-1 text-left font-semibold">{tabla.mide === "peso" ? "Nivel por peso corporal" : "Nivel por repeticiones"}</caption>
              <thead>
                <tr className="text-left text-xs text-texto-suave">
                  <th className="font-normal">{tabla.mide === "peso" ? "Una repetición máxima" : "Seguidas"}</th>
                  <th className="font-normal">Varonil</th>
                  <th className="font-normal">Femenil</th>
                </tr>
              </thead>
              <tbody>
                {NIVELES_DE_FUERZA.map((n, i) => (
                  <tr key={n.nombre} className="border-t border-white/[0.06]">
                    <th className="py-1 text-left font-normal text-[#c9ccd3]">{n.nombre}</th>
                    <td className="font-semibold">{veces(tabla.M[i], tabla.mide)}</td>
                    <td className="font-semibold">{veces(tabla.F[i], tabla.mide)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-1 text-xs text-texto-suave">
              {tabla.mide === "peso" && "1 × es su propio peso. "}Gente que entrena en gimnasio, no boxeadores.{" "}
              <a href={`${FUENTE_NIVELES.url}${tabla.pagina}`} target="_blank" rel="noreferrer">
                {FUENTE_NIVELES.nombre}, {FUENTE_NIVELES.fecha}
              </a>
            </p>
          </div>
        )}

        <p className="text-xs text-texto-suave">
          {[
            e.musculos.length > 0 && `Trabaja: ${e.musculos.filter(esMusculo).map((m) => MUSCULOS[m].nombre.toLowerCase()).join(", ")}.`,
            e.nivel && `Dificultad: ${e.nivel}.`,
            e.alias.length > 0 && `También: ${e.alias.join(", ")}.`,
          ]
            .filter(Boolean)
            .join(" ")}
        </p>
      </div>
    </details>
  );
}
