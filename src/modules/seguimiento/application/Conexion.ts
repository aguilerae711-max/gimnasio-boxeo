import type { Actor, Auditoria, Autorizacion, GeneradorDeIds, Reloj } from "@/shared/application/puertos";
import { ErrorDeDominio, SinPermiso } from "@/shared/domain/ErrorDeDominio";
import { Fecha } from "@/shared/domain/Fecha";
import { armarHorario, type DatosDelHorario, type HorarioDelDia } from "../domain/HorarioDelDia";
import { armarResumen, type DatosDelResumen, type Resumen } from "../domain/Resumen";

export const CONTRATO = "v1";
export const RUTA_RESUMEN = "/api/v1/seguimiento/resumen";
export const RUTA_HORARIO = "/api/v1/seguimiento/horario";
export const DIAS_DE_LLAVE = 90;
export const CONSULTAS_POR_HORA = 60;
/** Dos, para poder cambiarla sin cortar la conexión. */
export const LLAVES_A_LA_VEZ = 2;
const PREFIJO = "dbc_";
const PERMISO = "sistema.administrar";
const DIAS_HACIA_ATRAS = 400;
const DIAS_HACIA_ADELANTE = 31;

export interface LlaveDeConexion {
  id: string;
  gimnasioId: string;
  zonaHoraria: string;
  expiraEn: Date;
  canceladaEn: Date | null;
}

export interface RepositorioConexion {
  porHuella(huella: string): Promise<LlaveDeConexion | null>;
  /** Anota la consulta en la auditoría, salvo que ya se haya llegado al límite de la última hora. */
  anotarConsulta(llave: LlaveDeConexion, consulta: { ruta: string; fecha: string | null }, limite: number): Promise<boolean>;
  datosAl(gimnasioId: string, zonaHoraria: string, fecha: string): Promise<DatosDelResumen>;
  horarioDel(gimnasioId: string, fecha: string): Promise<DatosDelHorario>;
  /** Falso si ya hay `maximo` llaves vigentes. */
  crear(llave: { id: string; gimnasioId: string; huella: string; por: string; en: Date; expiraEn: Date }, maximo: number): Promise<boolean>;
  /** Falso si no existe o ya estaba cancelada. */
  cancelar(gimnasioId: string, llaveId: string, por: string, en: Date): Promise<boolean>;
}

interface Secretos {
  nuevo(): string;
  huella(token: string): string;
}

type CodigoDeFalla = "llave_requerida" | "llave_invalida" | "llave_vencida" | "llave_cancelada" | "demasiadas_consultas" | "fecha_invalida";

/** Lo que se le responde a quien consulta cuando no se le puede entregar el resumen. */
export class FallaDeConexion extends Error {
  constructor(
    readonly codigo: CodigoDeFalla,
    readonly estado: 400 | 401 | 429,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

/** Las consultas del contrato v1. Solo leen; lo único que escriben es la auditoría. */
export class ConsultarSeguimiento {
  constructor(private readonly d: { conexion: RepositorioConexion; secretos: Secretos; reloj: Reloj }) {}

  async estado(autorizacion: string | null, versionApp: string) {
    const llave = await this.llave(autorizacion);
    await this.anotar(llave, "/api/v1/conexion", null);
    return {
      conectado: true,
      contrato: CONTRATO,
      versionApp,
      llaveVence: Fecha.hoyEn(llave.zonaHoraria, llave.expiraEn).valor,
      entradas: [
        { ruta: RUTA_RESUMEN, metodo: "GET" },
        { ruta: RUTA_HORARIO, metodo: "GET" },
      ],
    };
  }

  async resumen(autorizacion: string | null, fechaPedida: string | null): Promise<Resumen> {
    const llave = await this.llave(autorizacion);
    const ayer = Fecha.hoyEn(llave.zonaHoraria, this.d.reloj.ahora()).sumarDias(-1);
    const fecha = fechaPedida === null ? ayer : leerFecha(fechaPedida);
    await this.anotar(llave, RUTA_RESUMEN, fecha?.valor ?? null);
    if (!fecha) throw new FallaDeConexion("fecha_invalida", 400, "Escribe la fecha como AAAA-MM-DD.");
    if (ayer.esAntesDe(fecha)) throw new FallaDeConexion("fecha_invalida", 400, "Solo se entregan días ya terminados.");
    if (fecha.diasHasta(ayer) > DIAS_HACIA_ATRAS) throw new FallaDeConexion("fecha_invalida", 400, `Solo se entregan los últimos ${DIAS_HACIA_ATRAS} días.`);
    const datos = await this.d.conexion.datosAl(llave.gimnasioId, llave.zonaHoraria, fecha.valor);
    return armarResumen(datos, fecha.valor, llave.zonaHoraria, this.d.reloj.ahora());
  }

  /** De hoy en adelante: el horario no guarda cómo estaba en días pasados. */
  async horario(autorizacion: string | null, fechaPedida: string | null): Promise<HorarioDelDia> {
    const llave = await this.llave(autorizacion);
    const hoy = Fecha.hoyEn(llave.zonaHoraria, this.d.reloj.ahora());
    const fecha = fechaPedida === null ? hoy : leerFecha(fechaPedida);
    await this.anotar(llave, RUTA_HORARIO, fecha?.valor ?? null);
    if (!fecha) throw new FallaDeConexion("fecha_invalida", 400, "Escribe la fecha como AAAA-MM-DD.");
    if (fecha.esAntesDe(hoy)) throw new FallaDeConexion("fecha_invalida", 400, "El horario solo se entrega de hoy en adelante.");
    if (hoy.diasHasta(fecha) > DIAS_HACIA_ADELANTE) throw new FallaDeConexion("fecha_invalida", 400, `Solo se entregan los próximos ${DIAS_HACIA_ADELANTE} días.`);
    return armarHorario(await this.d.conexion.horarioDel(llave.gimnasioId, fecha.valor), fecha.valor, llave.zonaHoraria, this.d.reloj.ahora());
  }

  private async llave(autorizacion: string | null): Promise<LlaveDeConexion> {
    const secreto = /^Bearer (\S{1,200})$/i.exec(autorizacion ?? "")?.[1];
    if (!secreto) throw new FallaDeConexion("llave_requerida", 401, "Manda la llave en el encabezado Authorization: Bearer.");
    const llave = await this.d.conexion.porHuella(this.d.secretos.huella(secreto));
    if (!llave) throw new FallaDeConexion("llave_invalida", 401, "La llave no es válida.");
    if (llave.canceladaEn) throw new FallaDeConexion("llave_cancelada", 401, "La llave fue cancelada.");
    if (llave.expiraEn <= this.d.reloj.ahora()) throw new FallaDeConexion("llave_vencida", 401, "La llave venció.");
    return llave;
  }

  private async anotar(llave: LlaveDeConexion, ruta: string, fecha: string | null) {
    if (!(await this.d.conexion.anotarConsulta(llave, { ruta, fecha }, CONSULTAS_POR_HORA))) {
      throw new FallaDeConexion("demasiadas_consultas", 429, `Máximo ${CONSULTAS_POR_HORA} consultas por hora.`);
    }
  }
}

function leerFecha(texto: string): Fecha | null {
  try {
    return Fecha.de(texto);
  } catch {
    return null;
  }
}

interface DependenciasDeLlaves {
  conexion: RepositorioConexion;
  secretos: Secretos;
  ids: GeneradorDeIds;
  autorizacion: Autorizacion;
  auditoria: Auditoria;
  reloj: Reloj;
}

async function exigirSistema(d: DependenciasDeLlaves, actor: Actor) {
  if (!(await d.autorizacion.tienePermiso(actor, PERMISO))) throw new SinPermiso(PERMISO);
}

/** Crea una llave de 90 días. Se devuelve una sola vez: la app solo conserva su huella. */
export class CrearLlave {
  constructor(private readonly d: DependenciasDeLlaves) {}

  async ejecutar(actor: Actor): Promise<{ id: string; llave: string }> {
    await exigirSistema(this.d, actor);
    const llave = PREFIJO + this.d.secretos.nuevo();
    const id = this.d.ids.nuevo();
    const en = this.d.reloj.ahora();
    const expiraEn = new Date(en.getTime() + DIAS_DE_LLAVE * 86_400_000);
    const creada = await this.d.conexion.crear(
      { id, gimnasioId: actor.gimnasioId, huella: this.d.secretos.huella(llave), por: actor.usuarioId, en, expiraEn },
      LLAVES_A_LA_VEZ,
    );
    if (!creada) throw new ErrorDeDominio("demasiadas_llaves", "Ya hay dos llaves vigentes. Cancela una antes de crear otra.");
    await this.d.auditoria.registrar({
      ...actor,
      accion: "conexion.llave_creada",
      entidad: "llave_conexion",
      entidadId: id,
      antes: null,
      despues: { expiraEn: expiraEn.toISOString() },
    });
    return { id, llave };
  }
}

export class CancelarLlave {
  constructor(private readonly d: DependenciasDeLlaves) {}

  async ejecutar(actor: Actor, llaveId: string) {
    await exigirSistema(this.d, actor);
    if (!(await this.d.conexion.cancelar(actor.gimnasioId, llaveId, actor.usuarioId, this.d.reloj.ahora()))) {
      throw new ErrorDeDominio("llave_no_encontrada", "Esa llave ya no está vigente.");
    }
    await this.d.auditoria.registrar({ ...actor, accion: "conexion.llave_cancelada", entidad: "llave_conexion", entidadId: llaveId, antes: null, despues: null });
  }
}
