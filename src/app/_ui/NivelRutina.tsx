import { NIVEL_MAXIMO, type NivelDeRutina } from "@/modules/biblioteca/domain/NivelDeRutina";
import { COLOR_ENFOQUE, TIPO_BLOQUE } from "./formato";

/** Las barras de cada pilar y el nivel que suman. */
export function NivelRutina({ nivel }: { nivel: NivelDeRutina }) {
  return (
    <span className="flex flex-col gap-2" role="img" aria-label={`Nivel ${nivel.total} de ${NIVEL_MAXIMO}, ${nivel.nombre.toLowerCase()}. ${nivel.pilares.map((p) => `${TIPO_BLOQUE[p.pilar]} ${p.barras} de 3`).join(", ")}`}>
      <span className="flex gap-3">
        {nivel.pilares.map((p) => (
          <span key={p.pilar} className="flex flex-col items-center gap-1">
            <span className="flex items-end gap-[3px]">
              {[1, 2, 3].map((n) => (
                <span key={n} className="w-[6px] rounded-sm" style={{ height: 4 + n * 5, background: n <= p.barras ? COLOR_ENFOQUE[p.pilar] : "rgb(255 255 255 / 0.12)" }} />
              ))}
            </span>
            <span className="text-[10px] text-texto-suave first-letter:uppercase">{TIPO_BLOQUE[p.pilar]}</span>
          </span>
        ))}
      </span>
      <span className="text-sm text-texto-suave">
        <b className="cifras text-texto">
          Nivel {nivel.total} de {NIVEL_MAXIMO}
        </b>{" "}
        · {nivel.nombre}
      </span>
    </span>
  );
}
