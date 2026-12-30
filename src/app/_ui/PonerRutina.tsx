"use client";

import Link from "next/link";
import { useState } from "react";
import { claveTurno } from "@/modules/biblioteca/domain/Planes";
import { NOMBRE_DIA } from "@/modules/operacion/domain/Horario";
import { ponerRutinas } from "../(privado)/biblioteca/acciones";
import { Formulario } from "./Formulario";

export interface RutinaParaElegir {
  id: string;
  nombre: string;
  coachId: string;
}
interface TurnoParaPoner {
  dia: number;
  inicio: string;
  franjaId: string;
  coachId: string;
  rutinaId: string | null;
}

const selector = "min-h-11 w-full min-w-0 rounded-xl border border-[#2a2d36] bg-[#23262e] px-3 text-sm text-texto";

/** Elige o cambia la rutina de un turno, desde el mismo turno. */
export function PonerRutina({ turno, mes, opciones, crear }: { turno: TurnoParaPoner; mes: string; opciones: RutinaParaElegir[]; crear: boolean }) {
  const [elegida, setElegida] = useState(turno.rutinaId ?? "");
  const clave = claveTurno(turno.dia, turno.franjaId);
  const base = turno.rutinaId ?? elegida;
  return (
    <div className="flex flex-col gap-3">
      {opciones.length > 0 && (
        <Formulario accion={ponerRutinas} boton="Guardar" variante="secundario" className="gap-2!">
          <input type="hidden" name="mes" value={mes} />
          <input type="hidden" name="coachId" value={turno.coachId} />
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-texto-suave">
              Rutina de cada {NOMBRE_DIA[turno.dia].toLowerCase()} a las {turno.inicio}
            </span>
            <select name={`t_${clave}`} value={elegida} onChange={(e) => setElegida(e.target.value)} required className={selector}>
              <option value="">Elige una rutina</option>
              {opciones.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombre}
                </option>
              ))}
            </select>
          </label>
        </Formulario>
      )}
      {crear && (
        <Link href={`/coach/rutinas?${new URLSearchParams({ nueva: base || "vacia", turno: clave, mes })}`} className="text-sm">
          + Crear otra para este turno
        </Link>
      )}
    </div>
  );
}

/** Los turnos que aún no tienen rutina, con la de ese mismo día ya elegida: se guardan todos juntos. */
export function TurnosSinRutina({ turnos, mes, opciones }: { turnos: TurnoParaPoner[]; mes: string; opciones: RutinaParaElegir[] }) {
  const faltan = turnos.filter((t) => !t.rutinaId);
  return (
    <Formulario accion={ponerRutinas} boton="Guardar">
      <input type="hidden" name="mes" value={mes} />
      <input type="hidden" name="coachId" value={faltan[0]?.coachId ?? ""} />
      <ul className="flex flex-col gap-2">
        {faltan.map((t) => (
          <li key={claveTurno(t.dia, t.franjaId)}>
            <label className="grid grid-cols-[7.5rem_1fr] items-center gap-2 text-sm">
              <span className="font-semibold">
                {NOMBRE_DIA[t.dia]} <span className="cifras font-normal text-texto-suave">{t.inicio}</span>
              </span>
              <select name={`t_${claveTurno(t.dia, t.franjaId)}`} defaultValue={turnos.find((o) => o.dia === t.dia && o.rutinaId)?.rutinaId ?? ""} className={selector}>
                <option value="">Sin rutina</option>
                {opciones.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}
                  </option>
                ))}
              </select>
            </label>
          </li>
        ))}
      </ul>
    </Formulario>
  );
}
