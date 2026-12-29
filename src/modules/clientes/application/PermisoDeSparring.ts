import { ErrorDeDominio, SinPermiso } from "@/shared/domain/ErrorDeDominio";
import type { Actor, Almacenamiento, Auditoria, Autorizacion, GeneradorDeIds, Reloj } from "@/shared/application/puertos";
import { PERMISO_APROBAR_CLIENTE } from "./RegistroDeClientes";

const TIPOS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" };
const TAMANO_MAXIMO = 5 * 1024 * 1024;

export interface PermisoDeCliente {
  clienteId: string;
  estado: string;
  /** Cuenta del coach que lo entrena hoy. */
  coachUsuarioId: string;
  fotoRuta: string | null;
  recibido: boolean;
}

export interface RepositorioSparring {
  permiso(gimnasioId: string, clienteId: string): Promise<PermisoDeCliente | null>;
  guardarFoto(gimnasioId: string, clienteId: string, foto: { ruta: string; por: string; en: Date }): Promise<void>;
  recibir(gimnasioId: string, clienteId: string, por: string, en: Date): Promise<void>;
  quitar(gimnasioId: string, clienteId: string): Promise<void>;
}

interface Dependencias {
  permisos: RepositorioSparring;
  archivos: Almacenamiento;
  autorizacion: Autorizacion;
  auditoria: Auditoria;
  ids: GeneradorDeIds;
  reloj: Reloj;
}

/**
 * El coach hace firmar el permiso en papel, sube la foto y entrega el original; la administración marca que lo recibió.
 * Solo su coach y la administración ven el permiso.
 */
export class PermisoDeSparring {
  constructor(private readonly d: Dependencias) {}

  private esAdministracion(actor: Actor) {
    return this.d.autorizacion.tienePermiso(actor, PERMISO_APROBAR_CLIENTE);
  }

  /** El permiso, solo si quien pregunta es la administración o el coach de ese cliente. */
  private async suyo(actor: Actor, clienteId: string) {
    const p = await this.d.permisos.permiso(actor.gimnasioId, clienteId);
    return p && (p.coachUsuarioId === actor.usuarioId || (await this.esAdministracion(actor))) ? p : null;
  }

  private async anotar(actor: Actor, accion: string, clienteId: string) {
    await this.d.auditoria.registrar({ gimnasioId: actor.gimnasioId, usuarioId: actor.usuarioId, accion, entidad: "cliente", entidadId: clienteId, antes: null, despues: null });
  }

  async subir(actor: Actor, clienteId: string, foto: { contenido: Uint8Array; tipo: string } | null) {
    const permiso = await this.suyo(actor, clienteId);
    if (!permiso) throw new ErrorDeDominio("no_es_tu_cliente", "Solo puedes subir el permiso de tus clientes.");
    if (permiso.estado !== "activo") throw new ErrorDeDominio("cliente_no_activo", "El cliente debe estar aprobado.");
    if (!foto || foto.contenido.byteLength === 0) throw new ErrorDeDominio("permiso_foto", "Toma la foto del permiso firmado.");
    const extension = TIPOS[foto.tipo];
    if (!extension) throw new ErrorDeDominio("permiso_tipo", "El permiso debe ser foto (JPG, PNG, WEBP) o PDF.");
    if (foto.contenido.byteLength > TAMANO_MAXIMO) throw new ErrorDeDominio("permiso_grande", "La foto pesa más de 5 MB.");
    // Nombre nuevo cada vez: la app puede crear archivos, pero no reemplazarlos.
    const ruta = `permisos-sparring/${actor.gimnasioId}/${this.d.ids.nuevo()}.${extension}`;
    await this.d.archivos.guardar(ruta, foto.contenido, foto.tipo);
    await this.d.permisos.guardarFoto(actor.gimnasioId, clienteId, { ruta, por: actor.usuarioId, en: this.d.reloj.ahora() });
    await this.anotar(actor, "sparring.permiso_subido", clienteId);
  }

  async recibir(actor: Actor, clienteId: string) {
    if (!(await this.esAdministracion(actor))) throw new SinPermiso(PERMISO_APROBAR_CLIENTE);
    if (!(await this.d.permisos.permiso(actor.gimnasioId, clienteId))?.fotoRuta) throw new ErrorDeDominio("permiso_foto", "Primero el coach debe subir la foto.");
    await this.d.permisos.recibir(actor.gimnasioId, clienteId, actor.usuarioId, this.d.reloj.ahora());
    await this.anotar(actor, "sparring.permiso_recibido", clienteId);
  }

  async quitar(actor: Actor, clienteId: string) {
    if (!(await this.esAdministracion(actor))) throw new SinPermiso(PERMISO_APROBAR_CLIENTE);
    if (!(await this.d.permisos.permiso(actor.gimnasioId, clienteId))?.fotoRuta) throw new ErrorDeDominio("sin_permiso", "Este cliente no tiene permiso.");
    await this.d.permisos.quitar(actor.gimnasioId, clienteId);
    await this.anotar(actor, "sparring.permiso_quitado", clienteId);
  }

  async foto(actor: Actor, clienteId: string) {
    const permiso = await this.suyo(actor, clienteId);
    return permiso?.fotoRuta ? this.d.archivos.leer(permiso.fotoRuta) : null;
  }
}
