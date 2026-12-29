import { ErrorDeDominio, SinPermiso } from "@/shared/domain/ErrorDeDominio";
import type { Actor, Auditoria, Autorizacion, Reloj } from "@/shared/application/puertos";
import { AVISO_VIGENTE } from "../domain/AvisoDePrivacidad";
import { cambiarVigencia } from "../domain/SolicitudCliente";
import type { RepositorioPrivacidad, RepositorioVigencia } from "./puertos";
import { PERMISO_APROBAR_CLIENTE } from "./RegistroDeClientes";

interface Dependencias {
  clientes: RepositorioVigencia;
  autorizacion: Autorizacion;
  auditoria: Auditoria;
  reloj: Reloj;
}

async function clienteDe(d: Dependencias, actor: Actor, clienteId: string) {
  if (!(await d.autorizacion.tienePermiso(actor, PERMISO_APROBAR_CLIENTE))) throw new SinPermiso(PERMISO_APROBAR_CLIENTE);
  const cliente = await d.clientes.porId(actor.gimnasioId, clienteId);
  if (!cliente) throw new ErrorDeDominio("cliente_no_encontrado", "No existe ese cliente.");
  return cliente;
}

/** El cliente deja el gimnasio: ya no puede entrar, pero su historial se conserva. */
export class DarDeBajaCliente {
  constructor(private readonly d: Dependencias) {}

  async ejecutar(actor: Actor, clienteId: string, motivoEscrito: string) {
    const cliente = await clienteDe(this.d, actor, clienteId);
    const estado = cambiarVigencia(cliente.estado, "baja");
    const motivo = motivoEscrito.trim();
    if (!motivo || motivo.length > 200) throw new ErrorDeDominio("motivo_requerido", "Indica el motivo de la baja (máximo 200 letras).");
    await this.d.clientes.darDeBaja(actor.gimnasioId, clienteId, actor.usuarioId, this.d.reloj.ahora());
    await this.d.auditoria.registrar({
      gimnasioId: actor.gimnasioId,
      usuarioId: actor.usuarioId,
      accion: "cliente.baja",
      entidad: "cliente",
      entidadId: clienteId,
      antes: { estado: cliente.estado },
      despues: { estado },
      motivo,
    });
  }
}

/** El cliente vuelve, con su cuenta e historial de siempre y el coach que se elija. */
export class ReactivarCliente {
  constructor(private readonly d: Dependencias) {}

  async ejecutar(actor: Actor, clienteId: string, coachId: string) {
    const cliente = await clienteDe(this.d, actor, clienteId);
    const estado = cambiarVigencia(cliente.estado, "activo");
    if (!(await this.d.clientes.coachAprobado(actor.gimnasioId, coachId))) throw new ErrorDeDominio("coach", "Elige un coach activo del gimnasio.");
    await this.d.clientes.reactivar(actor.gimnasioId, clienteId, coachId, actor.usuarioId, this.d.reloj.ahora());
    await this.d.auditoria.registrar({
      gimnasioId: actor.gimnasioId,
      usuarioId: actor.usuarioId,
      accion: "cliente.reactivado",
      entidad: "cliente",
      entidadId: clienteId,
      antes: { estado: cliente.estado },
      despues: { estado, coachId },
    });
  }
}

/** Quien ya era cliente antes del aviso (o cuando el aviso cambia) lo acepta desde su pantalla. */
export class AceptarPrivacidad {
  constructor(private readonly d: { clientes: RepositorioPrivacidad; auditoria: Auditoria; reloj: Reloj }) {}

  async ejecutar(actor: Actor) {
    const clienteId = await this.d.clientes.aceptarPrivacidad(actor.gimnasioId, actor.usuarioId, AVISO_VIGENTE, this.d.reloj.ahora());
    if (!clienteId) throw new ErrorDeDominio("no_es_cliente", "Solo los clientes aceptan este aviso.");
    await this.d.auditoria.registrar({
      gimnasioId: actor.gimnasioId,
      usuarioId: actor.usuarioId,
      accion: "cliente.privacidad_aceptada",
      entidad: "cliente",
      entidadId: clienteId,
      antes: null,
      despues: { version: AVISO_VIGENTE },
    });
  }
}
