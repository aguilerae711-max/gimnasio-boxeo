import Link from "next/link";
import { bloqueDeFuerza, DIAS_DE_FUERZA } from "@/modules/biblioteca/domain/PlanDeFuerza";
import type { EjercicioEnLista } from "@/modules/biblioteca/infrastructure/BibliotecaPostgres";
import { DetalleRutina, FilaRutina } from "./DetalleRutina";
import { Desplegable } from "./piezas";

/** El plan de fuerza de 3 días como rutinas listas para copiar. Con `usar`, el coach empieza la suya a partir de una. */
export function RutinasSugeridas({ ejercicios, usar = false }: { ejercicios: readonly EjercicioEnLista[]; usar?: boolean }) {
  const porId = new Map(ejercicios.map((e) => [e.id, e]));
  return (
    <Desplegable titulo="Rutinas sugeridas" cuenta={DIAS_DE_FUERZA.length}>
      <p className="mb-1 text-sm text-texto-suave">Plan de fuerza de 3 días por semana. Toca un ejercicio para ver cómo se hace.</p>
      <ul className="divide-y divide-borde">
        {DIAS_DE_FUERZA.map((d) => {
          const bloque = bloqueDeFuerza(d, ejercicios);
          const bloques = [
            {
              ...bloque,
              elementos: bloque.elementos.map((e) => {
                const x = porId.get(e.ejercicioId!)!;
                const equipo = d.ejercicios.find((y) => y.nombre === x.nombre)?.equipo;
                return { ...e, ejercicio: x.nombre, detalle: [e.detalle, equipo].filter(Boolean).join(" · "), como: x };
              }),
            },
          ];
          return (
            <li key={d.letra}>
              <FilaRutina nombre={`${d.letra} · ${d.titulo}`} bloques={bloques}>
                <p className="mb-3 text-sm text-[#c9ccd3]">{d.enfoque}</p>
                <DetalleRutina bloques={bloques} />
                {usar && (
                  <Link href={`/coach/rutinas?sugerida=${d.letra}`} className="mt-3 inline-block text-sm font-semibold">
                    Usar como rutina mía
                  </Link>
                )}
              </FilaRutina>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-texto-suave">De un lado a la vez, el hábil hace lo mismo que el menos hábil. Antes de subir de disco, suma 1 o 2 repeticiones o baja en 3 segundos.</p>
    </Desplegable>
  );
}
