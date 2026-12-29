import { ErrorDeDominio, SinPermiso } from "@/shared/domain/ErrorDeDominio";
import type { Actor, Auditoria, Autorizacion, Reloj } from "@/shared/application/puertos";
import { PERMISO_AGREGAR_EQUIPO } from "./Equipo";

export type RolDeEquipo = "admin" | "coach";

export interface SituacionEnEquipo {
  nombre: string;
  esCuentaDelSistema: boolean;
  /** Roles de equipo vigentes en este gimnasio y los que tuvo antes. */
  vigentes: RolDeEquipo[];
  anteriores: RolDeEquipo[];
  coachId: string | null;
  /** Clientes pendientes o activos que tiene como coach. */
  clientes: number;
}

export interface RepositorioBajas {
  situacion(gimnasioId: string, usuarioId: string): Promise<SituacionEnEquipo | null>;
  /** Cuántas personas de administración quedarían sin contar a esta ni a la cuenta del sistema. */
  otrasAdministraciones(gimnasioId: string, usuarioId: string): Promise<number>;
  coachAprobado(gimnasioId: string, coachId: string): Promise<boolean>;
  /**
   * En una transacción: cierra el rol; si es coach, pasa sus clientes al coach indicado y termina sus turnos;
   * anula sus enlaces, cierra sus sesiones y, si no le queda ningún rol, suspende la cuenta.
   */
  quitarRol(
    gimnasioId: string,
    b: { usuarioId: string; rol: RolDeEquipo; coachId: string | null; clientesPasanA: string | null; motivo: string; por: string; en: Date },
  ): Promise<void>;
  /** Devuelve el rol y reabre la cuenta. */
  devolverRol(gimnasioId: string, b: { usuarioId: string; rol: RolDeEquipo }): Promise<void>;
}

interface Dependencias {
  bajas: RepositorioBajas;
  autorizacion: Autorizacion;
  auditoria: Auditoria;
  reloj: Reloj;
}

async function situacionDe(d: Dependencias, actor: Actor, usuarioId: string): Promise<SituacionEnEquipo> {
  if (!(await d.autorizacion.tienePermiso(actor, PERMISO_AGREGAR_EQUIPO))) throw new SinPermiso(PERMISO_AGREGAR_EQUIPO);
  const s = await d.bajas.situacion(actor.gimnasioId, usuarioId);
  if (!s || s.esCuentaDelSistema) throw new ErrorDeDominio("usuario_no_encontrado", "No existe esa persona en el equipo.");
  return s;
}

/** Da de baja a alguien del equipo en un rol. Su historial se conserva y se puede reactivar. */
export class DarDeBajaDelEquipo {
  constructor(private readonly d: Dependencias) {}

  async ejecutar(actor: Actor, s: { usuarioId: string; rol: RolDeEquipo; clientesPasanA: string | null; motivo: string }) {
    const persona = await situacionDe(this.d, actor, s.usuarioId);
    if (s.usuarioId === actor.usuarioId) throw new ErrorDeDominio("a_ti_mismo", "No puedes darte de baja a ti mismo. Pídelo a otra persona de administración.");
    if (!persona.vigentes.includes(s.rol)) throw new ErrorDeDominio("sin_rol", "Esa persona ya no tiene ese rol.");
    const motivo = s.motivo.trim();
    if (!motivo || motivo.length > 200) throw new ErrorDeDominio("motivo_requerido", "Indica el motivo de la baja (máximo 200 letras).");
    if (s.rol === "admin" && (await this.d.bajas.otrasAdministraciones(actor.gimnasioId, s.usuarioId)) === 0) {
      throw new ErrorDeDominio("ultima_administracion", "Es la única persona de administración. Agrega a otra antes de darla de baja.");
    }
    const pasaClientes = s.rol === "coach" && persona.clientes > 0;
    if (pasaClientes) {
      if (!s.clientesPasanA) throw new ErrorDeDominio("clientes_sin_coach", `Elige qué coach recibe a sus ${persona.clientes} clientes.`);
      if (s.clientesPasanA === persona.coachId || !(await this.d.bajas.coachAprobado(actor.gimnasioId, s.clientesPasanA))) {
        throw new ErrorDeDominio("coach_no_encontrado", "Elige a otro coach activo del gimnasio.");
      }
    }
    const clientesPasanA = pasaClientes ? s.clientesPasanA : null;
    await this.d.bajas.quitarRol(actor.gimnasioId, {
      usuarioId: s.usuarioId,
      rol: s.rol,
      coachId: persona.coachId,
      clientesPasanA,
      motivo,
      por: actor.usuarioId,
      en: this.d.reloj.ahora(),
    });
    await this.d.auditoria.registrar({
      gimnasioId: actor.gimnasioId,
      usuarioId: actor.usuarioId,
      accion: "equipo.baja",
      entidad: "usuario",
      entidadId: s.usuarioId,
      antes: { rol: s.rol, coachId: s.rol === "coach" ? persona.coachId : null },
      despues: { clientes: pasaClientes ? persona.clientes : 0, clientesPasanA },
      motivo,
    });
  }
}

/** Regresa a alguien al equipo con el rol que tenía. Sus clientes anteriores no se mueven solos. */
export class ReactivarEnEquipo {
  constructor(private readonly d: Dependencias) {}

  async ejecutar(actor: Actor, s: { usuarioId: string; rol: RolDeEquipo }) {
    const persona = await situacionDe(this.d, actor, s.usuarioId);
    if (persona.vigentes.includes(s.rol)) throw new ErrorDeDominio("ya_activo", "Esa persona ya está activa.");
    if (!persona.anteriores.includes(s.rol)) throw new ErrorDeDominio("sin_rol", "Esa persona no tuvo ese rol. Agrégala al equipo.");
    await this.d.bajas.devolverRol(actor.gimnasioId, s);
    await this.d.auditoria.registrar({
      gimnasioId: actor.gimnasioId,
      usuarioId: actor.usuarioId,
      accion: "equipo.reactivado",
      entidad: "usuario",
      entidadId: s.usuarioId,
      antes: null,
      despues: { rol: s.rol },
    });
  }
}
