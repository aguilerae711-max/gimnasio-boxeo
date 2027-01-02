"use client";

import { useEffect, useRef, useState } from "react";
import { pesos } from "../../_ui/formato";
import { Campo } from "../../_ui/piezas";

const selector = "min-h-12 rounded-xl border border-[#2a2d36] bg-[#23262e] px-3 text-base text-texto";

export interface PlanParaCobro {
  id: string;
  nombre: string;
  duracion: string;
  precioCentavos: number;
}

/** Plan, cuántas veces y monto. El monto se llena solo; si se cobra otro, pide la promoción. */
export function CamposMonto({ planes, hoy }: { planes: PlanParaCobro[]; hoy: string }) {
  const [planId, setPlanId] = useState(planes[0].id);
  const [cantidad, setCantidad] = useState("1");
  const [otroMonto, setOtroMonto] = useState<string | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const plan = planes.find((p) => p.id === planId) ?? planes[0];
  const normal = plan.precioCentavos * Math.max(1, Math.min(36, Math.trunc(Number(cantidad)) || 1));
  const monto = otroMonto ?? String(normal / 100);
  const diferencia = Math.round(Number(monto) * 100) - normal;

  // React vacía el formulario al enviarlo: aquí solo se vacía si el pago quedó guardado.
  useEffect(() => {
    const formulario = raiz.current?.closest("form");
    if (!formulario) return;
    let permitido = false;
    const alVaciar = (e: Event) => {
      if (!permitido) e.preventDefault();
    };
    const alGuardar = () => {
      permitido = true;
      formulario.reset();
      permitido = false;
      setPlanId(planes[0].id);
      setCantidad("1");
      setOtroMonto(null);
    };
    formulario.addEventListener("reset", alVaciar);
    formulario.addEventListener("guardado", alGuardar);
    return () => {
      formulario.removeEventListener("reset", alVaciar);
      formulario.removeEventListener("guardado", alGuardar);
    };
  }, [planes]);

  return (
    <div ref={raiz} className="flex flex-col gap-4">
      <div className="grid grid-cols-[1fr_5.5rem] gap-2">
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-[13px] font-medium text-[#c9ccd3]">Plan</span>
          <select
            name="planId"
            required
            value={planId}
            onChange={(e) => {
              setPlanId(e.target.value);
              setOtroMonto(null);
            }}
            className={`${selector} min-w-0`}
          >
            {planes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} · {p.duracion} · {pesos(p.precioCentavos)}
              </option>
            ))}
          </select>
        </label>
        <Campo
          etiqueta="Cuántos"
          name="cantidad"
          type="number"
          min={1}
          max={36}
          inputMode="numeric"
          required
          value={cantidad}
          onChange={(e) => {
            setCantidad(e.target.value);
            setOtroMonto(null);
          }}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Campo etiqueta="Monto ($)" name="monto" type="number" min={1} step={0.01} inputMode="decimal" required value={monto} onChange={(e) => setOtroMonto(e.target.value)} />
        <Campo etiqueta="Fecha del pago" name="fechaPago" type="date" max={hoy} defaultValue={hoy} required />
      </div>
      {diferencia !== 0 && Number(monto) > 0 && (
        <Campo
          etiqueta="Promoción o motivo"
          name="promocion"
          minLength={2}
          maxLength={80}
          placeholder="Anualidad con descuento"
          required
          ayuda={`Precio normal ${pesos(normal)} · ${diferencia < 0 ? "descuento" : "de más"} ${pesos(Math.abs(diferencia))}`}
        />
      )}
    </div>
  );
}
