import { ErrorDeDominio } from "@/shared/domain/ErrorDeDominio";
import { validarNacimiento, validarTutor } from "@/shared/domain/Edad";
import type { Fecha } from "@/shared/domain/Fecha";

const texto = (valor: string, max: number, campo: string): string | null => {
  const limpio = valor.trim();
  if (limpio.length === 0) return null;
  if (limpio.length > max) throw new ErrorDeDominio("texto_largo", `${campo}: máximo ${max} caracteres.`);
  return limpio;
};

export interface DatosPerfilCliente {
  fechaNacimiento: Fecha | null;
  contactoEmergencia: string | null;
  notasMedicas: string | null;
  /** Madre, padre o tutor; solo para menores de edad. */
  tutor: string | null;
}

/** Valida lo que escribe el cliente (o la administración) sobre su perfil. */
export function perfilCliente(
  entrada: { fechaNacimiento: string; contactoEmergencia: string; notasMedicas: string; tutor?: string },
  hoy: Fecha,
): DatosPerfilCliente {
  const fechaNacimiento = entrada.fechaNacimiento.trim() ? validarNacimiento(entrada.fechaNacimiento, hoy) : null;
  return {
    fechaNacimiento,
    contactoEmergencia: texto(entrada.contactoEmergencia, 120, "Contacto de emergencia"),
    notasMedicas: texto(entrada.notasMedicas, 500, "Notas médicas"),
    tutor: validarTutor(fechaNacimiento, entrada.tutor ?? "", hoy),
  };
}

export function perfilCoach(entrada: { bio: string; especialidad: string }): { bio: string | null; especialidad: string | null } {
  return { bio: texto(entrada.bio, 400, "Presentación"), especialidad: texto(entrada.especialidad, 80, "Especialidad") };
}
