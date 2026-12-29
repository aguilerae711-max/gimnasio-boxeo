"use client";

import { useState } from "react";
import { esMenorDeEdad } from "@/shared/domain/Edad";
import { Fecha } from "@/shared/domain/Fecha";
import { Campo } from "./piezas";

/** Casilla para aceptar el aviso de privacidad; nombra los datos de salud porque necesitan permiso expreso. */
export function CasillaPrivacidad() {
  return (
    <label className="flex items-start gap-3 rounded-xl bg-tarjeta p-4 text-sm leading-relaxed text-[#c9ccd3]">
      <input type="checkbox" name="privacidad" value="si" required className="mt-1 h-5 w-5 shrink-0 accent-[#d7263d]" />
      <span>
        Leí el{" "}
        <a href="/privacidad" target="_blank">
          aviso de privacidad
        </a>{" "}
        y autorizo que el gimnasio use mis datos, incluidos mi peso, mi estatura y los de salud que yo escriba, para mi entrenamiento.
      </span>
    </label>
  );
}

function esMenor(texto: string): boolean {
  try {
    // La fecha del propio celular: algunos equipos viejos no conocen la zona de Juárez. El servidor vuelve a revisar.
    return esMenorDeEdad(Fecha.de(texto), Fecha.hoyEn(Intl.DateTimeFormat().resolvedOptions().timeZone, new Date()));
  } catch {
    return false;
  }
}

/** Fecha de nacimiento; si es menor de edad aparece quién autoriza. */
export function EdadYTutor({
  nacimiento = "",
  tutor = "",
  obligatoria = false,
  pideAutorizacion = false,
}: {
  nacimiento?: string;
  tutor?: string;
  obligatoria?: boolean;
  pideAutorizacion?: boolean;
}) {
  const [menor, setMenor] = useState(() => esMenor(nacimiento));
  return (
    <>
      <Campo
        etiqueta="Fecha de nacimiento"
        name="fechaNacimiento"
        type="date"
        autoComplete="bday"
        defaultValue={nacimiento}
        required={obligatoria}
        onChange={(e) => setMenor(esMenor(e.target.value))}
      />
      {menor && (
        <Campo
          etiqueta="Madre, padre o tutor"
          name="tutor"
          placeholder="Nombre y teléfono"
          maxLength={120}
          defaultValue={tutor}
          ayuda="Se pide por ser menor de edad. Se guarda cifrado."
          required
        />
      )}
      {menor && pideAutorizacion && (
        <label className="flex items-start gap-3 rounded-xl bg-tarjeta p-4 text-sm leading-relaxed text-[#c9ccd3]">
          <input type="checkbox" name="autorizaTutor" value="si" required className="mt-1 h-5 w-5 shrink-0 accent-[#d7263d]" />
          <span>Soy su madre, padre o tutor y autorizo este registro. Entregaré mi autorización firmada en el gimnasio.</span>
        </label>
      )}
    </>
  );
}
