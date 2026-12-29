import type postgres from "postgres";
import { enGimnasio } from "@/shared/infrastructure/baseDeDatos";
import type { RepositorioBajas, RolDeEquipo, SituacionEnEquipo } from "../application/Bajas";

/** Cierra un rol con fecha, anula enlaces y sesiones y, si a la cuenta no le queda ningún rol, la suspende. */
export async function cerrarRol(tx: postgres.TransactionSql, b: { gimnasioId: string; usuarioId: string; rol: string; en: Date }) {
  await tx`
    UPDATE usuario_rol SET hasta = ${b.en}
    WHERE usuario_id = ${b.usuarioId} AND gimnasio_id = ${b.gimnasioId} AND rol_codigo = ${b.rol} AND hasta IS NULL`;
  await tx`UPDATE enlace_acceso SET anulado_en = ${b.en} WHERE usuario_id = ${b.usuarioId} AND usado_en IS NULL AND anulado_en IS NULL`;
  await tx`UPDATE sesion SET revocada_en = now() WHERE usuario_id = ${b.usuarioId} AND revocada_en IS NULL`;
  await tx`
    UPDATE usuario SET estado = 'suspendido'
    WHERE id = ${b.usuarioId} AND NOT EXISTS (SELECT 1 FROM usuario_rol WHERE usuario_id = ${b.usuarioId} AND hasta IS NULL)`;
}

/** Devuelve un rol y reabre la cuenta: activa si ya tenía contraseña; si no, pendiente de activar. */
export async function reabrirRol(tx: postgres.TransactionSql, b: { gimnasioId: string; usuarioId: string; rol: string }) {
  await tx`
    INSERT INTO usuario_rol (usuario_id, rol_codigo, gimnasio_id)
    SELECT ${b.usuarioId}, ${b.rol}, ${b.gimnasioId}
    WHERE NOT EXISTS (
      SELECT 1 FROM usuario_rol WHERE usuario_id = ${b.usuarioId} AND rol_codigo = ${b.rol} AND gimnasio_id = ${b.gimnasioId} AND hasta IS NULL)`;
  await tx`
    UPDATE usuario SET estado = CASE WHEN hash_clave IS NULL THEN 'pendiente' ELSE 'activo' END
    WHERE id = ${b.usuarioId} AND estado = 'suspendido'`;
}

export class BajasPostgres implements RepositorioBajas {
  constructor(private readonly sql: postgres.Sql) {}

  async situacion(gimnasioId: string, usuarioId: string): Promise<SituacionEnEquipo | null> {
    return enGimnasio(this.sql, gimnasioId, async (tx) => {
      const [u] = await tx<{ nombre: string; sistema: boolean }[]>`
        SELECT nombre, EXISTS (SELECT 1 FROM usuario_rol s WHERE s.usuario_id = u.id AND s.rol_codigo = 'superadmin' AND s.hasta IS NULL) AS sistema
        FROM usuario u WHERE id = ${usuarioId} AND eliminado_en IS NULL`;
      const roles = await tx<{ rol: RolDeEquipo; vigente: boolean }[]>`
        SELECT rol_codigo AS rol, bool_or(hasta IS NULL) AS vigente FROM usuario_rol
        WHERE usuario_id = ${usuarioId} AND gimnasio_id = ${gimnasioId} AND rol_codigo IN ('admin', 'coach') GROUP BY rol_codigo`;
      if (!u || roles.length === 0) return null;
      const [c] = await tx<{ id: string; clientes: number }[]>`
        SELECT c.id, (SELECT count(*)::int FROM cliente cl WHERE cl.coach_id = c.id AND cl.estado IN ('pendiente', 'activo')) AS clientes
        FROM coach c WHERE c.gimnasio_id = ${gimnasioId} AND c.usuario_id = ${usuarioId}`;
      return {
        nombre: u.nombre,
        esCuentaDelSistema: u.sistema,
        vigentes: roles.filter((r) => r.vigente).map((r) => r.rol),
        anteriores: roles.filter((r) => !r.vigente).map((r) => r.rol),
        coachId: c?.id ?? null,
        clientes: c?.clientes ?? 0,
      };
    });
  }

  async otrasAdministraciones(gimnasioId: string, usuarioId: string) {
    const [f] = await this.sql<{ n: number }[]>`
      SELECT count(DISTINCT ur.usuario_id)::int AS n FROM usuario_rol ur JOIN usuario u ON u.id = ur.usuario_id
      WHERE ur.gimnasio_id = ${gimnasioId} AND ur.rol_codigo = 'admin' AND ur.hasta IS NULL AND ur.usuario_id <> ${usuarioId}
        AND u.estado = 'activo' AND u.eliminado_en IS NULL
        AND NOT EXISTS (SELECT 1 FROM usuario_rol s WHERE s.usuario_id = u.id AND s.rol_codigo = 'superadmin' AND s.hasta IS NULL)`;
    return f.n;
  }

  async coachAprobado(gimnasioId: string, coachId: string) {
    const [f] = await enGimnasio(this.sql, gimnasioId, (tx) => tx`
      SELECT 1 FROM coach WHERE id::text = ${coachId} AND gimnasio_id = ${gimnasioId} AND estado = 'aprobado'`);
    return Boolean(f);
  }

  async quitarRol(gimnasioId: string, b: Parameters<RepositorioBajas["quitarRol"]>[1]) {
    await enGimnasio(this.sql, gimnasioId, async (tx) => {
      if (b.rol === "coach" && b.coachId) {
        // Primero deja de estar aprobado: así nadie se registra con su invitación mientras se mueven sus clientes.
        await tx`UPDATE coach SET estado = 'suspendido' WHERE id = ${b.coachId} AND gimnasio_id = ${gimnasioId}`;
        if (b.clientesPasanA) {
          await tx`
            UPDATE asignacion_coach_cliente SET hasta = ${b.en}
            WHERE gimnasio_id = ${gimnasioId} AND hasta IS NULL
              AND cliente_id IN (SELECT id FROM cliente WHERE coach_id = ${b.coachId} AND estado IN ('pendiente', 'activo'))`;
          await tx`
            INSERT INTO asignacion_coach_cliente (id, gimnasio_id, cliente_id, coach_id, desde, motivo, creado_por)
            SELECT gen_random_uuid(), ${gimnasioId}, id, ${b.clientesPasanA}, ${b.en}, 'Baja de su coach anterior', ${b.por}
            FROM cliente WHERE gimnasio_id = ${gimnasioId} AND coach_id = ${b.coachId} AND estado IN ('pendiente', 'activo')`;
          await tx`
            UPDATE cliente SET coach_id = ${b.clientesPasanA}
            WHERE gimnasio_id = ${gimnasioId} AND coach_id = ${b.coachId} AND estado IN ('pendiente', 'activo')`;
        }
        await tx`UPDATE asignacion_horario SET hasta = ${b.en} WHERE gimnasio_id = ${gimnasioId} AND coach_id = ${b.coachId} AND hasta IS NULL`;
      }
      await cerrarRol(tx, { gimnasioId, usuarioId: b.usuarioId, rol: b.rol, en: b.en });
    });
  }

  async devolverRol(gimnasioId: string, b: { usuarioId: string; rol: RolDeEquipo }) {
    await enGimnasio(this.sql, gimnasioId, async (tx) => {
      if (b.rol === "coach") {
        await tx`UPDATE coach SET estado = 'aprobado' WHERE gimnasio_id = ${gimnasioId} AND usuario_id = ${b.usuarioId}`;
      }
      await reabrirRol(tx, { gimnasioId, ...b });
    });
  }

  /** Quién tuvo un rol de equipo aquí y ya no lo tiene (sin la cuenta del sistema). */
  async anteriores(gimnasioId: string): Promise<{ usuarioId: string; nombre: string; rol: RolDeEquipo; hasta: Date }[]> {
    return this.sql<{ usuarioId: string; nombre: string; rol: RolDeEquipo; hasta: Date }[]>`
      SELECT u.id AS "usuarioId", u.nombre, ur.rol_codigo AS rol, max(ur.hasta) AS hasta
      FROM usuario_rol ur JOIN usuario u ON u.id = ur.usuario_id
      WHERE ur.gimnasio_id = ${gimnasioId} AND ur.rol_codigo IN ('admin', 'coach') AND u.eliminado_en IS NULL
        AND NOT EXISTS (SELECT 1 FROM usuario_rol s WHERE s.usuario_id = u.id AND s.rol_codigo = 'superadmin' AND s.hasta IS NULL)
      GROUP BY u.id, ur.rol_codigo HAVING bool_and(ur.hasta IS NOT NULL) ORDER BY max(ur.hasta) DESC`;
  }

  /** Coaches vigentes con su cuenta y cuántos clientes tienen, para el formulario de baja. */
  async coachesConClientes(gimnasioId: string): Promise<{ coachId: string; usuarioId: string; apodo: string; clientes: number }[]> {
    return enGimnasio(this.sql, gimnasioId, (tx) => tx<{ coachId: string; usuarioId: string; apodo: string; clientes: number }[]>`
      SELECT c.id AS "coachId", c.usuario_id AS "usuarioId", c.apodo,
             (SELECT count(*)::int FROM cliente cl WHERE cl.coach_id = c.id AND cl.estado IN ('pendiente', 'activo')) AS clientes
      FROM coach c WHERE c.gimnasio_id = ${gimnasioId} AND c.estado = 'aprobado' ORDER BY c.apodo`);
  }
}
