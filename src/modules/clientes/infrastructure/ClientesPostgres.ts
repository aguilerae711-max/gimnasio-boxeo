import type postgres from "postgres";
import { enGimnasio } from "@/shared/infrastructure/baseDeDatos";
import { cerrarRol, reabrirRol } from "@/modules/acceso/infrastructure/BajasPostgres";
import { AVISO_VIGENTE } from "../domain/AvisoDePrivacidad";
import type { EstadoCliente } from "../domain/SolicitudCliente";
import type { HorarioDeCoach, CoachParaRegistro, InscripcionDeUsuario, NuevoCliente, RepositorioClientes, RepositorioInscripciones, RepositorioPrivacidad, RepositorioVigencia } from "../application/puertos";

export class ClientesPostgres implements RepositorioClientes, RepositorioInscripciones, RepositorioVigencia, RepositorioPrivacidad {
  constructor(private readonly sql: postgres.Sql) {}

  /** Coaches a los que un cliente nuevo se puede registrar (vista pública). */
  async coachesParaRegistro(): Promise<(CoachParaRegistro & { codigo: string })[]> {
    const filas = await this.sql<{ coach_id: string; gimnasio_id: string; apodo: string; codigo: string }[]>`
      SELECT coach_id, gimnasio_id, apodo, codigo FROM coaches_para_registro()`;
    return filas.map((f) => ({ coachId: f.coach_id, gimnasioId: f.gimnasio_id, apodo: f.apodo, codigo: f.codigo }));
  }

  async coachPorCodigo(codigo: string) {
    return (await this.coachesParaRegistro()).find((c) => c.codigo === codigo) ?? null;
  }

  horariosDeCoach(gimnasioId: string, coachId: string) {
    return enGimnasio(this.sql, gimnasioId, (tx) => tx<HorarioDeCoach[]>`
      SELECT f.id AS "franjaId", to_char(f.hora_inicio, 'HH24:MI') AS inicio, to_char(f.hora_fin, 'HH24:MI') AS fin, array_agg(DISTINCT a.dia_semana::int) AS dias
      FROM asignacion_horario a JOIN franja_horaria f ON f.id = a.franja_id AND f.activa
      WHERE a.gimnasio_id = ${gimnasioId} AND a.coach_id = ${coachId} AND a.hasta IS NULL
      GROUP BY f.id ORDER BY f.hora_inicio`);
  }

  async correoEnUso(correo: string) {
    const [f] = await this.sql`SELECT 1 FROM usuario WHERE correo = ${correo} AND eliminado_en IS NULL`;
    return Boolean(f);
  }

  async registrar(n: NuevoCliente) {
    await enGimnasio(this.sql, n.gimnasioId, async (tx) => {
      await tx`
        INSERT INTO usuario (id, correo, nombre, telefono, hash_clave, estado)
        VALUES (${n.usuarioId}, ${n.correo}, ${n.nombre}, ${n.telefono}, ${n.hashClave}, 'activo')`;
      await tx`INSERT INTO usuario_rol (usuario_id, rol_codigo, gimnasio_id) VALUES (${n.usuarioId}, 'cliente', ${n.gimnasioId})`;
      await tx`
        INSERT INTO cliente (id, gimnasio_id, usuario_id, coach_id, reglamento_version, reglamento_aceptado_en, privacidad_version, privacidad_aceptada_en)
        VALUES (${n.clienteId}, ${n.gimnasioId}, ${n.usuarioId}, ${n.coachId}, ${n.reglamentoVersion}, ${n.reglamentoAceptadoEn},
                ${n.privacidadVersion}, ${n.reglamentoAceptadoEn})`;
      // Primera entrada del historial de coach; con el horario que eligió; la administración lo puede cambiar.
      await tx`
        INSERT INTO asignacion_coach_cliente (id, gimnasio_id, cliente_id, coach_id, franja_id, desde, motivo)
        VALUES (gen_random_uuid(), ${n.gimnasioId}, ${n.clienteId}, ${n.coachId}, ${n.franjaId}, ${n.reglamentoAceptadoEn}, 'Registro con invitación del coach')`;
      await tx`
        INSERT INTO perfil_cliente (cliente_id, gimnasio_id, sexo, fecha_nacimiento, tutor_cifrado, tutor_autorizo_en, actualizado_por)
        VALUES (${n.clienteId}, ${n.gimnasioId}, ${n.sexo}, ${n.fechaNacimiento}, ${n.tutorCifrado},
                ${n.tutorCifrado ? n.reglamentoAceptadoEn : null}, ${n.usuarioId})`;
      if (n.quiereSparring) {
        await tx`INSERT INTO permiso_sparring (cliente_id, gimnasio_id, pedido_en) VALUES (${n.clienteId}, ${n.gimnasioId}, ${n.reglamentoAceptadoEn})`;
      }
      if (n.medicionId && n.pesoKg) {
        await tx`
          INSERT INTO medicion_corporal (id, gimnasio_id, cliente_id, fecha, peso_kg, estatura_cm, origen, aproximado, registrado_por)
          SELECT ${n.medicionId}, ${n.gimnasioId}, ${n.clienteId},
                 (${n.reglamentoAceptadoEn}::timestamptz AT TIME ZONE g.zona_horaria)::date, -- el día en el gimnasio, no en UTC
                 ${n.pesoKg}, ${n.estaturaCm}, 'registro', true, ${n.usuarioId}
          FROM gimnasio g WHERE g.id = ${n.gimnasioId}`;
      }
    });
  }

  async esCliente(gimnasioId: string, usuarioId: string) {
    const [f] = await enGimnasio(this.sql, gimnasioId, (tx) => tx`SELECT 1 FROM cliente WHERE gimnasio_id = ${gimnasioId} AND usuario_id = ${usuarioId}`);
    return Boolean(f);
  }

  async coachAprobado(gimnasioId: string, coachId: string) {
    const [f] = await enGimnasio(this.sql, gimnasioId, (tx) => tx`SELECT 1 FROM coach WHERE id = ${coachId} AND gimnasio_id = ${gimnasioId} AND estado = 'aprobado'`);
    return Boolean(f);
  }

  async inscribirUsuario(i: InscripcionDeUsuario) {
    const revisor = i.estado === "activo" ? i.usuarioId : null;
    await enGimnasio(this.sql, i.gimnasioId, async (tx) => {
      await tx`
        INSERT INTO usuario_rol (usuario_id, rol_codigo, gimnasio_id)
        SELECT ${i.usuarioId}, 'cliente', ${i.gimnasioId}
        WHERE NOT EXISTS (SELECT 1 FROM usuario_rol WHERE usuario_id = ${i.usuarioId} AND rol_codigo = 'cliente' AND gimnasio_id = ${i.gimnasioId} AND hasta IS NULL)`;
      await tx`
        INSERT INTO cliente (id, gimnasio_id, usuario_id, coach_id, estado, reglamento_version, reglamento_aceptado_en, revisado_por, revisado_en,
                             privacidad_version, privacidad_aceptada_en)
        VALUES (${i.clienteId}, ${i.gimnasioId}, ${i.usuarioId}, ${i.coachId}, ${i.estado}, ${i.reglamentoVersion}, ${i.en}, ${revisor}, ${revisor ? i.en : null},
                ${i.privacidadVersion}, ${i.en})`;
      await tx`
        INSERT INTO asignacion_coach_cliente (id, gimnasio_id, cliente_id, coach_id, desde, motivo)
        VALUES (gen_random_uuid(), ${i.gimnasioId}, ${i.clienteId}, ${i.coachId}, ${i.en}, 'Inscripción con su propia cuenta')`;
      await tx`
        INSERT INTO perfil_cliente (cliente_id, gimnasio_id, sexo, actualizado_por)
        VALUES (${i.clienteId}, ${i.gimnasioId}, ${i.sexo}, ${i.usuarioId})`;
      if (i.quiereSparring) {
        await tx`INSERT INTO permiso_sparring (cliente_id, gimnasio_id, pedido_en) VALUES (${i.clienteId}, ${i.gimnasioId}, ${i.en})`;
      }
    });
  }

  async porId(gimnasioId: string, clienteId: string) {
    const [f] = await enGimnasio(this.sql, gimnasioId, (tx) => tx<{ id: string; estado: EstadoCliente }[]>`
      SELECT id, estado FROM cliente WHERE id = ${clienteId} AND gimnasio_id = ${gimnasioId}`);
    return f ?? null;
  }

  async cambiarEstado(gimnasioId: string, clienteId: string, estado: EstadoCliente, revisadoPor: string, en: Date) {
    await enGimnasio(this.sql, gimnasioId, (tx) => tx`
      UPDATE cliente SET estado = ${estado}, revisado_por = ${revisadoPor}, revisado_en = ${en}
      WHERE id = ${clienteId} AND gimnasio_id = ${gimnasioId}`);
  }

  async darDeBaja(gimnasioId: string, clienteId: string, por: string, en: Date) {
    await enGimnasio(this.sql, gimnasioId, async (tx) => {
      const [c] = await tx<{ usuario_id: string }[]>`
        UPDATE cliente SET estado = 'baja', revisado_por = ${por}, revisado_en = ${en}
        WHERE id = ${clienteId} AND gimnasio_id = ${gimnasioId} RETURNING usuario_id`;
      await cerrarRol(tx, { gimnasioId, usuarioId: c.usuario_id, rol: "cliente", en });
    });
  }

  async reactivar(gimnasioId: string, clienteId: string, coachId: string, por: string, en: Date) {
    await enGimnasio(this.sql, gimnasioId, async (tx) => {
      const [antes] = await tx<{ usuario_id: string; coach_id: string }[]>`
        SELECT usuario_id, coach_id FROM cliente WHERE id = ${clienteId} AND gimnasio_id = ${gimnasioId}`;
      if (antes.coach_id !== coachId) {
        await tx`UPDATE asignacion_coach_cliente SET hasta = ${en} WHERE cliente_id = ${clienteId} AND hasta IS NULL`;
        await tx`
          INSERT INTO asignacion_coach_cliente (id, gimnasio_id, cliente_id, coach_id, desde, motivo, creado_por)
          VALUES (gen_random_uuid(), ${gimnasioId}, ${clienteId}, ${coachId}, ${en}, 'Regreso al gimnasio', ${por})`;
      }
      await tx`
        UPDATE cliente SET estado = 'activo', coach_id = ${coachId}, revisado_por = ${por}, revisado_en = ${en}
        WHERE id = ${clienteId} AND gimnasio_id = ${gimnasioId}`;
      await reabrirRol(tx, { gimnasioId, usuarioId: antes.usuario_id, rol: "cliente" });
    });
  }

  async aceptarPrivacidad(gimnasioId: string, usuarioId: string, version: string, en: Date) {
    const [f] = await enGimnasio(this.sql, gimnasioId, (tx) => tx<{ id: string }[]>`
      UPDATE cliente SET privacidad_version = ${version}, privacidad_aceptada_en = ${en}
      WHERE gimnasio_id = ${gimnasioId} AND usuario_id = ${usuarioId} RETURNING id`);
    return f?.id ?? null;
  }
}

export interface FilaCliente {
  id: string;
  nombre: string;
  correo: string;
  telefono: string | null;
  coach: string;
  estado: EstadoCliente;
  creadoEn: Date;
  /** AAAA-MM-DD, para saber si es menor de edad. */
  nacimiento: string | null;
  /** Si ya aceptó el aviso de privacidad vigente. */
  aceptoPrivacidad: boolean;
}

/** Listas para las pantallas (solo lectura). */
export class ConsultasClientes {
  constructor(private readonly sql: postgres.Sql) {}

  /**
   * Árbol del gimnasio para el panel del sistema: cada coach con sus clientes (pendientes y activos), por su cuenta.
   * Solo nombres y estados; sin datos de contacto.
   */
  async arbolDelGimnasio(gimnasioId: string): Promise<{
    coaches: { usuarioId: string; nombre: string; estado: string }[];
    clientes: { usuarioId: string; nombre: string; estado: string; coachUsuarioId: string }[];
  }> {
    return enGimnasio(this.sql, gimnasioId, async (tx) => ({
      coaches: await tx<{ usuarioId: string; nombre: string; estado: string }[]>`
        SELECT c.usuario_id AS "usuarioId", coalesce(c.apodo, u.nombre) AS nombre, c.estado
        FROM coach c JOIN usuario u ON u.id = c.usuario_id
        WHERE c.gimnasio_id = ${gimnasioId} AND c.estado <> 'suspendido' AND u.eliminado_en IS NULL
        ORDER BY c.creado_en, u.nombre`,
      clientes: await tx<{ usuarioId: string; nombre: string; estado: string; coachUsuarioId: string }[]>`
        SELECT cl.usuario_id AS "usuarioId", u.nombre, cl.estado, c.usuario_id AS "coachUsuarioId"
        FROM cliente cl JOIN usuario u ON u.id = cl.usuario_id JOIN coach c ON c.id = cl.coach_id
        WHERE cl.gimnasio_id = ${gimnasioId} AND cl.estado IN ('pendiente', 'activo') AND u.eliminado_en IS NULL
        ORDER BY cl.creado_en, u.nombre`,
    }));
  }

  async delGimnasio(gimnasioId: string, estado?: EstadoCliente): Promise<FilaCliente[]> {
    return enGimnasio(this.sql, gimnasioId, (tx) => tx<FilaCliente[]>`
      SELECT cl.id, u.nombre, u.correo, u.telefono, c.apodo AS coach, cl.estado, cl.creado_en AS "creadoEn",
             (SELECT p.fecha_nacimiento::text FROM perfil_cliente p WHERE p.cliente_id = cl.id) AS nacimiento,
             cl.privacidad_version IS NOT DISTINCT FROM ${AVISO_VIGENTE} AS "aceptoPrivacidad"
      FROM cliente cl JOIN usuario u ON u.id = cl.usuario_id JOIN coach c ON c.id = cl.coach_id
      WHERE cl.gimnasio_id = ${gimnasioId} ${estado ? tx`AND cl.estado = ${estado}` : tx``}
      ORDER BY cl.creado_en DESC`);
  }

  async delCoach(gimnasioId: string, usuarioCoachId: string): Promise<FilaCliente[]> {
    return enGimnasio(this.sql, gimnasioId, (tx) => tx<FilaCliente[]>`
      SELECT cl.id, u.nombre, u.correo, u.telefono, c.apodo AS coach, cl.estado, cl.creado_en AS "creadoEn",
             (SELECT p.fecha_nacimiento::text FROM perfil_cliente p WHERE p.cliente_id = cl.id) AS nacimiento,
             cl.privacidad_version IS NOT DISTINCT FROM ${AVISO_VIGENTE} AS "aceptoPrivacidad"
      FROM cliente cl JOIN usuario u ON u.id = cl.usuario_id JOIN coach c ON c.id = cl.coach_id
      WHERE cl.gimnasio_id = ${gimnasioId} AND c.usuario_id = ${usuarioCoachId} AND cl.estado IN ('pendiente', 'activo')
      ORDER BY u.nombre`);
  }

  /** Para "ver como lo ve el cliente": la cuenta detrás de un registro. */
  async usuarioDe(gimnasioId: string, clienteId: string) {
    const [f] = await enGimnasio(this.sql, gimnasioId, (tx) => tx<{ usuarioId: string; nombre: string }[]>`
      SELECT cl.usuario_id AS "usuarioId", u.nombre FROM cliente cl JOIN usuario u ON u.id = cl.usuario_id
      WHERE cl.gimnasio_id = ${gimnasioId} AND cl.id = ${clienteId}`);
    return f ?? null;
  }

  async delUsuario(gimnasioId: string, usuarioId: string): Promise<FilaCliente | null> {
    const [f] = await enGimnasio(this.sql, gimnasioId, (tx) => tx<FilaCliente[]>`
      SELECT cl.id, u.nombre, u.correo, u.telefono, c.apodo AS coach, cl.estado, cl.creado_en AS "creadoEn",
             (SELECT p.fecha_nacimiento::text FROM perfil_cliente p WHERE p.cliente_id = cl.id) AS nacimiento,
             cl.privacidad_version IS NOT DISTINCT FROM ${AVISO_VIGENTE} AS "aceptoPrivacidad"
      FROM cliente cl JOIN usuario u ON u.id = cl.usuario_id JOIN coach c ON c.id = cl.coach_id
      WHERE cl.gimnasio_id = ${gimnasioId} AND cl.usuario_id = ${usuarioId}`);
    return f ?? null;
  }
}
