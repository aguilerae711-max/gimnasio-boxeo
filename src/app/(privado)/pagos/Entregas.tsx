import type { SentidoEntrega } from "@/modules/membresias/domain/Entregas";
import type { EntregaEnLista } from "@/modules/membresias/infrastructure/PagosPostgres";
import { Formulario } from "../../_ui/Formulario";
import { Campo, Estado, Filas } from "../../_ui/piezas";
import { fechaCorta, pesos } from "../../_ui/formato";
import { registrarEntrega, revisarEntrega } from "./acciones";

/** Anotar dinero que cambia de mano; el monto ya viene con lo pendiente. */
export function FormularioEntrega({ centavos, sentido, boton, coachId }: { centavos: number; sentido: SentidoEntrega; boton: string; coachId?: string }) {
  return (
    <Formulario key={centavos} accion={registrarEntrega} boton={boton} variante="secundario" className="gap-3!">
      {coachId && <input type="hidden" name="coachId" value={coachId} />}
      <input type="hidden" name="sentido" value={sentido} />
      <div className="grid grid-cols-2 gap-2">
        <Campo etiqueta="Monto ($)" name="monto" type="number" min={1} max={centavos / 100} step={0.01} inputMode="decimal" defaultValue={centavos / 100} required />
        <Campo etiqueta="Nota (opcional)" name="nota" maxLength={120} />
      </div>
    </Formulario>
  );
}

/** Lo que reportó el coach y falta que la administración diga que lo recibió. */
export function EntregasPorConfirmar({ entregas }: { entregas: readonly EntregaEnLista[] }) {
  return (
    <Filas>
      {entregas.map((e) => (
        <li key={e.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
          <div>
            <p className="font-semibold">
              Coach {e.coach} · {pesos(e.montoCentavos)}
            </p>
            <p className="text-sm text-texto-suave">
              dice que entregó el {fechaCorta(e.fecha)}
              {e.nota ? ` · ${e.nota}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-start gap-2">
            <Formulario accion={revisarEntrega} boton="Lo recibí" className="gap-2!">
              <input type="hidden" name="entregaId" value={e.id} />
              <input type="hidden" name="decision" value="confirmar" />
            </Formulario>
            <details className="text-sm">
              <summary className="flex min-h-12 cursor-pointer items-center px-2 text-texto-suave">No coincide</summary>
              <Formulario accion={revisarEntrega} boton="Rechazar" variante="secundario" className="gap-2!">
                <input type="hidden" name="entregaId" value={e.id} />
                <input type="hidden" name="decision" value="rechazar" />
                <Campo etiqueta="Motivo" name="motivo" required maxLength={120} />
              </Formulario>
            </details>
          </div>
        </li>
      ))}
    </Filas>
  );
}

const ESTADO = { reportada: ["pendiente", "por confirmar"], confirmada: ["activo", "recibido"], rechazada: ["rechazado", "no coincide"] } as const;

export function ListaEntregas({ entregas, conCoach = false }: { entregas: readonly EntregaEnLista[]; conCoach?: boolean }) {
  return (
    <Filas>
      {entregas.map((e) => (
        <li key={e.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
          <span className="min-w-0">
            <span className="cifras block font-semibold">
              {pesos(e.montoCentavos)}
              {conCoach && ` · Coach ${e.coach}`}
            </span>
            <span className="text-xs text-texto-suave">
              {[fechaCorta(e.fecha), e.sentido === "a_administracion" ? "a la administración" : "comisión pagada al coach", e.nota, e.motivoRechazo].filter(Boolean).join(" · ")}
            </span>
          </span>
          <Estado valor={ESTADO[e.estado][0]} texto={ESTADO[e.estado][1]} />
        </li>
      ))}
    </Filas>
  );
}
