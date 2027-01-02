import { ErrorDeDominio, SinPermiso } from "@/shared/domain/ErrorDeDominio";
import { validarNacimiento, validarTutor } from "@/shared/domain/Edad";
import { Fecha } from "@/shared/domain/Fecha";
import type { Actor, Auditoria, Autorizacion, Cifrador, GeneradorDeIds, Reloj } from "@/shared/application/puertos";
import { normalizarCorreo, validarClaveNueva } from "@/modules/acceso/domain/Credenciales";
import type { HashDeClaves } from "@/modules/acceso/application/puertos";
import { validarEstatura, validarPeso, type Sexo } from "@/modules/evaluacion/domain/Composicion";
import { ZONA_PREDETERMINADA } from "@/shared/domain/Zona";
import { AVISO_VIGENTE } from "../domain/AvisoDePrivacidad";
import { REGLAMENTO_VIGENTE, revisarSolicitud, validarNombre, validarTelefono, type Decision } from "../domain/SolicitudCliente";
import type { RepositorioClientes, RepositorioInscripciones } from "./puertos";

export const PERMISO_APROBAR_CLIENTE = "cliente.aprobar";

function exigirPrivacidad(acepta: boolean) {
  if (!acepta) throw new ErrorDeDominio("privacidad", "Para continuar debes aceptar el aviso de privacidad.");
}

export interface DatosRegistro {
  codigoCoach: string;
  nombre: string;
  correo: string;
  telefono: string;
  clave: string;
  aceptaReglamento: boolean;
  aceptaPrivacidad: boolean;
  /** AAAA-MM-DD. A los menores de edad se les pide su madre, padre o tutor. */
  fechaNacimiento: string;
  tutor?: string;
  autorizaTutor?: boolean;
  /** Quiere hacer sparring y acepta sus reglas; el permiso se firma después con su coach. */
  quiereSparring?: boolean;
  /** Horario en que va a entrenar; obligatorio si su coach ya tiene turnos. */
  franjaId?: string | null;
  /** Para su división de peso. Peso y estatura son opcionales y pueden ser aproximados. */
  sexo: Sexo | "";
  pesoKg?: number | null;
  estaturaCm?: number | null;
}

/**
 * El cliente se registra con el enlace de invitación de su coach.
 * Puede entrar de inmediato, pero queda pendiente hasta que la administración lo apruebe.
 */
export class RegistrarCliente {
  constructor(
    private readonly clientes: RepositorioClientes,
    private readonly claves: HashDeClaves,
    private readonly ids: GeneradorDeIds,
    private readonly reloj: Reloj,
    private readonly cifrador: () => Cifrador,
  ) {}

  async ejecutar(datos: DatosRegistro): Promise<{ clienteId: string; usuarioId: string; correo: string }> {
    const nombre = validarNombre(datos.nombre);
    const correo = normalizarCorreo(datos.correo);
    const telefono = validarTelefono(datos.telefono);
    validarClaveNueva(datos.clave);
    if (datos.sexo !== "F" && datos.sexo !== "M") {
      throw new ErrorDeDominio("sexo", "Indica si compites en la rama femenil o varonil.");
    }
    const pesoKg = datos.pesoKg ? validarPeso(datos.pesoKg) : null;
    const estaturaCm = datos.estaturaCm ? validarEstatura(datos.estaturaCm) : null;
    if (!datos.aceptaReglamento) {
      throw new ErrorDeDominio("reglamento", "Para registrarte debes aceptar el reglamento y la responsiva.");
    }
    exigirPrivacidad(datos.aceptaPrivacidad);
    if (!datos.fechaNacimiento.trim()) throw new ErrorDeDominio("fecha_nacimiento", "Escribe tu fecha de nacimiento.");
    const hoy = Fecha.hoyEn(ZONA_PREDETERMINADA, this.reloj.ahora());
    const nacimiento = validarNacimiento(datos.fechaNacimiento, hoy);
    const tutor = validarTutor(nacimiento, datos.tutor ?? "", hoy);
    if (tutor && !datos.autorizaTutor) {
      throw new ErrorDeDominio("tutor_autoriza", "Por ser menor de edad, tu madre, padre o tutor debe autorizar tu registro.");
    }
    const coach = await this.clientes.coachPorCodigo(datos.codigoCoach.trim().toLowerCase());
    if (!coach) {
      throw new ErrorDeDominio("invitacion_invalida", "La invitación no es válida. Pide el enlace a tu coach.");
    }
    const horarios = await this.clientes.horariosDeCoach(coach.gimnasioId, coach.coachId);
    const franjaId = horarios.find((h) => h.franjaId === datos.franjaId)?.franjaId ?? null;
    if (horarios.length > 0 && !franjaId) throw new ErrorDeDominio("horario", "Elige a qué hora vas a entrenar.");
    if (await this.clientes.correoEnUso(correo)) {
      throw new ErrorDeDominio("correo_en_uso", "Ya hay una cuenta con ese correo. Entra con tu contraseña.");
    }
    const nuevo = {
      usuarioId: this.ids.nuevo(),
      clienteId: this.ids.nuevo(),
      gimnasioId: coach.gimnasioId,
      coachId: coach.coachId,
      franjaId,
      nombre,
      correo,
      telefono,
      hashClave: await this.claves.hash(datos.clave),
      reglamentoVersion: REGLAMENTO_VIGENTE,
      reglamentoAceptadoEn: this.reloj.ahora(),
      sexo: datos.sexo,
      pesoKg,
      estaturaCm,
      medicionId: pesoKg ? this.ids.nuevo() : null,
      privacidadVersion: AVISO_VIGENTE,
      fechaNacimiento: nacimiento.valor,
      tutorCifrado: tutor && this.cifrador().cifrar(tutor),
      quiereSparring: Boolean(datos.quiereSparring),
    };
    await this.clientes.registrar(nuevo);
    return { clienteId: nuevo.clienteId, usuarioId: nuevo.usuarioId, correo };
  }
}

/**
 * Quien ya tiene cuenta (administración o coach) se inscribe también como cliente, con su mismo usuario.
 * Si puede aprobar clientes queda activo de una vez; si no, pendiente como cualquier registro.
 */
export class InscribirmeComoCliente {
  constructor(
    private readonly d: { inscripciones: RepositorioInscripciones; autorizacion: Autorizacion; auditoria: Auditoria; ids: GeneradorDeIds; reloj: Reloj },
  ) {}

  async ejecutar(actor: Actor, datos: { coachId: string; sexo: Sexo | ""; aceptaReglamento: boolean; aceptaPrivacidad: boolean; quiereSparring?: boolean }) {
    if (datos.sexo !== "F" && datos.sexo !== "M") {
      throw new ErrorDeDominio("sexo", "Indica si compites en la rama femenil o varonil.");
    }
    if (!datos.aceptaReglamento) {
      throw new ErrorDeDominio("reglamento", "Para inscribirte debes aceptar el reglamento y la responsiva.");
    }
    exigirPrivacidad(datos.aceptaPrivacidad);
    if (await this.d.inscripciones.esCliente(actor.gimnasioId, actor.usuarioId)) {
      throw new ErrorDeDominio("ya_cliente", "Ya estás inscrito como cliente.");
    }
    if (!(await this.d.inscripciones.coachAprobado(actor.gimnasioId, datos.coachId))) {
      throw new ErrorDeDominio("coach", "Elige un coach del gimnasio.");
    }
    const estado = (await this.d.autorizacion.tienePermiso(actor, PERMISO_APROBAR_CLIENTE)) ? "activo" : "pendiente";
    const clienteId = this.d.ids.nuevo();
    await this.d.inscripciones.inscribirUsuario({
      clienteId,
      usuarioId: actor.usuarioId,
      gimnasioId: actor.gimnasioId,
      coachId: datos.coachId,
      estado,
      reglamentoVersion: REGLAMENTO_VIGENTE,
      en: this.d.reloj.ahora(),
      sexo: datos.sexo,
      privacidadVersion: AVISO_VIGENTE,
      quiereSparring: Boolean(datos.quiereSparring),
    });
    await this.d.auditoria.registrar({
      gimnasioId: actor.gimnasioId,
      usuarioId: actor.usuarioId,
      accion: "cliente.inscrito_con_su_cuenta",
      entidad: "cliente",
      entidadId: clienteId,
      antes: null,
      despues: { estado, coachId: datos.coachId },
    });
    return { clienteId, estado };
  }
}

export class RevisarRegistroCliente {
  constructor(
    private readonly clientes: RepositorioClientes,
    private readonly autorizacion: Autorizacion,
    private readonly auditoria: Auditoria,
    private readonly reloj: Reloj,
  ) {}

  async ejecutar(actor: Actor, clienteId: string, decision: Decision): Promise<void> {
    if (!(await this.autorizacion.tienePermiso(actor, PERMISO_APROBAR_CLIENTE))) {
      throw new SinPermiso(PERMISO_APROBAR_CLIENTE);
    }
    const cliente = await this.clientes.porId(actor.gimnasioId, clienteId);
    if (!cliente) throw new ErrorDeDominio("cliente_no_encontrado", "No existe ese registro.");
    const estado = revisarSolicitud(cliente.estado, decision);
    await this.clientes.cambiarEstado(actor.gimnasioId, clienteId, estado, actor.usuarioId, this.reloj.ahora());
    await this.auditoria.registrar({
      gimnasioId: actor.gimnasioId,
      usuarioId: actor.usuarioId,
      accion: decision === "aprobar" ? "cliente.aprobado" : "cliente.rechazado",
      entidad: "cliente",
      entidadId: clienteId,
      antes: { estado: cliente.estado },
      despues: { estado },
    });
  }
}
