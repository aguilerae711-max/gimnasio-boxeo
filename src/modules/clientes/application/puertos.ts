import type { EstadoCliente } from "../domain/SolicitudCliente";

export interface CoachParaRegistro {
  coachId: string;
  gimnasioId: string;
  apodo: string;
}

export interface HorarioDeCoach {
  franjaId: string;
  inicio: string;
  fin: string;
  /** 0 = domingo. */
  dias: number[];
}

export interface NuevoCliente {
  usuarioId: string;
  clienteId: string;
  gimnasioId: string;
  coachId: string;
  franjaId: string | null;
  nombre: string;
  correo: string;
  telefono: string | null;
  hashClave: string;
  reglamentoVersion: string;
  reglamentoAceptadoEn: Date;
  sexo: "F" | "M";
  /** Peso aproximado del registro; se guarda como primer pesaje (aproximado). */
  pesoKg: number | null;
  estaturaCm: number | null;
  medicionId: string | null;
  privacidadVersion: string;
  fechaNacimiento: string;
  /** Madre, padre o tutor de un menor (nombre y teléfono), ya cifrado; null si es mayor de edad. */
  tutorCifrado: string | null;
  quiereSparring: boolean;
}

/** Alguien del equipo que ya tiene cuenta se inscribe también como cliente. */
export interface InscripcionDeUsuario {
  clienteId: string;
  usuarioId: string;
  gimnasioId: string;
  coachId: string;
  estado: "pendiente" | "activo";
  reglamentoVersion: string;
  en: Date;
  sexo: "F" | "M";
  privacidadVersion: string;
  quiereSparring: boolean;
}

export interface RepositorioVigencia {
  porId(gimnasioId: string, clienteId: string): Promise<{ id: string; estado: EstadoCliente } | null>;
  coachAprobado(gimnasioId: string, coachId: string): Promise<boolean>;
  /** Baja: cierra su rol, sus sesiones y enlaces; si no le queda otro rol, suspende la cuenta. */
  darDeBaja(gimnasioId: string, clienteId: string, por: string, en: Date): Promise<void>;
  /** Vuelve activo con ese coach; si es otro, queda en su historial y sin franja. */
  reactivar(gimnasioId: string, clienteId: string, coachId: string, por: string, en: Date): Promise<void>;
}

export interface RepositorioPrivacidad {
  /** El registro de cliente de esa persona, o null si no es cliente. */
  aceptarPrivacidad(gimnasioId: string, usuarioId: string, version: string, en: Date): Promise<string | null>;
}

export interface RepositorioInscripciones {
  esCliente(gimnasioId: string, usuarioId: string): Promise<boolean>;
  coachAprobado(gimnasioId: string, coachId: string): Promise<boolean>;
  /** En una sola transacción: el rol de cliente, el registro, su coach y su perfil. */
  inscribirUsuario(i: InscripcionDeUsuario): Promise<void>;
}

export interface RepositorioClientes {
  coachPorCodigo(codigo: string): Promise<CoachParaRegistro | null>;
  /** Horarios en los que da clase ese coach, con sus días. */
  horariosDeCoach(gimnasioId: string, coachId: string): Promise<HorarioDeCoach[]>;
  correoEnUso(correo: string): Promise<boolean>;
  /** En una sola transacción: la cuenta (activa), su rol de cliente y el registro pendiente. */
  registrar(nuevo: NuevoCliente): Promise<void>;
  porId(gimnasioId: string, clienteId: string): Promise<{ id: string; estado: EstadoCliente } | null>;
  cambiarEstado(gimnasioId: string, clienteId: string, estado: EstadoCliente, revisadoPor: string, en: Date): Promise<void>;
}
