"use client";

import { useActionState, useState } from "react";
import { BOTON } from "../../../../_ui/piezas";
import { crearLlaveDeConexion } from "../../acciones";

/** Crea una llave y la muestra una sola vez para copiarla. */
export function NuevaLlave({ gimnasioId, vigentes }: { gimnasioId: string; vigentes: string[] }) {
  const [estado, enviar, enviando] = useActionState(crearLlaveDeConexion, {});
  const [copiada, setCopiada] = useState("");
  // Si se cancela, deja de mostrarse.
  const nueva = estado.llave && vigentes.includes(estado.llave.id) ? estado.llave.llave : null;
  return (
    <form action={enviar} className="flex flex-col gap-3">
      <input type="hidden" name="gimnasioId" value={gimnasioId} />
      {estado.error && (
        <p role="alert" className="rounded-xl bg-[#2a1418] px-4 py-3 text-sm text-[#ff8f97]">
          {estado.error}
        </p>
      )}
      {nueva && (
        <div role="status" className="flex flex-col gap-2">
          <p className="text-sm">Cópiala ahora: no se vuelve a mostrar. Entrégala a Coco por su página segura, nunca por chat.</p>
          <code className="break-all rounded-xl bg-[#23262e] px-3 py-2.5 text-sm">{nueva}</code>
          <button
            type="button"
            className={BOTON.principal}
            onClick={async () => {
              await navigator.clipboard.writeText(nueva);
              setCopiada(nueva);
            }}
          >
            {copiada === nueva ? "Copiada ✓" : "Copiar llave"}
          </button>
        </div>
      )}
      <button type="submit" disabled={enviando} className={`${BOTON.secundario} self-start`}>
        {enviando ? "Un momento…" : "Crear llave de 90 días"}
      </button>
    </form>
  );
}
