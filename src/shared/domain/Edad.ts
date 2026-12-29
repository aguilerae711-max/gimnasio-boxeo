import { ErrorDeDominio } from "./ErrorDeDominio";
import { Fecha } from "./Fecha";

/** Fecha de nacimiento de alguien que puede entrenar (de 5 a 100 años). */
export function validarNacimiento(texto: string, hoy: Fecha): Fecha {
  const nacimiento = Fecha.de(texto.trim());
  const anos = nacimiento.diasHasta(hoy) / 365.25;
  if (anos < 5 || anos > 100) throw new ErrorDeDominio("fecha_nacimiento", "Revisa la fecha de nacimiento.");
  return nacimiento;
}

export const esMenorDeEdad = (nacimiento: Fecha, hoy: Fecha): boolean => hoy.esAntesDe(nacimiento.sumarMeses(18 * 12));

/** Los menores necesitan el nombre y teléfono de su madre, padre o tutor. Para adultos no se guarda nada. */
export function validarTutor(nacimiento: Fecha | null, tutor: string, hoy: Fecha): string | null {
  if (!nacimiento || !esMenorDeEdad(nacimiento, hoy)) return null;
  const limpio = tutor.trim().replace(/\s+/g, " ");
  if (limpio.length < 5 || limpio.length > 120 || limpio.replace(/\D/g, "").length < 10) {
    throw new ErrorDeDominio("tutor", "Por ser menor de edad, escribe el nombre y el teléfono (10 dígitos) de su madre, padre o tutor.");
  }
  return limpio;
}
