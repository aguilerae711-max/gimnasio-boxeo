import type postgres from "postgres";
import { enGimnasio } from "@/shared/infrastructure/baseDeDatos";
import type { LlaveDeConexion, RepositorioConexion } from "../application/Conexion";
import type { DatosDelHorario } from "../domain/HorarioDelDia";
import type { DatosDelResumen } from "../domain/Resumen";

export interface LlaveVisible {
  id: string;
  creadaEn: Date;
  expiraEn: Date;
  vencida: boolean;
  ultimaConsulta: Date | null;
}

export class SeguimientoPostgres implements RepositorioConexion {
  constructor(private readonly sql: postgres.Sql) {}

  async porHuella(huella: string) {
    const [f] = await this.sql<LlaveDeConexion[]>`
      SELECT id, gimnasio_id AS "gimnasioId", zona_horaria AS "zonaHoraria", expira_en AS "expiraEn", cancelada_en AS "canceladaEn"
      FROM llave_de_conexion(${huella})`;
    return f ?? null;
  }

  anotarConsulta(llave: LlaveDeConexion, consulta: { ruta: string; fecha: string | null }, limite: number) {
    return enGimnasio(this.sql, llave.gimnasioId, async (tx) => {
      // De una en una por llave, para que consultas simultáneas no se salten el límite.
      await tx`SELECT pg_advisory_xact_lock(hashtextextended(${llave.id}, 0))`;
      const filas = await tx`
        INSERT INTO auditoria (gimnasio_id, accion, entidad, entidad_id, despues)
        SELECT ${llave.gimnasioId}, 'conexion.consulta', 'llave_conexion', ${llave.id}, ${tx.json(consulta)}
        WHERE (SELECT count(*) FROM auditoria
               WHERE accion = 'conexion.consulta' AND entidad_id = ${llave.id} AND creado_en > now() - interval '1 hour') < ${limite}
        RETURNING 1`;
      return filas.length > 0;
    });
  }

  datosAl(gimnasioId: string, zona: string, fecha: string): Promise<DatosDelResumen> {
    return enGimnasio(this.sql, gimnasioId, async (tx) => {
      // Si tarda, se corta: nunca debe hacer lenta la app para coaches y clientes.
      await tx`SET LOCAL statement_timeout = '5s'`;
      return {
        coaches: await tx<DatosDelResumen["coaches"]>`
          SELECT id, apodo FROM coach WHERE gimnasio_id = ${gimnasioId} AND estado = 'aprobado' ORDER BY apodo, id`,
        clientes: await tx<DatosDelResumen["clientes"]>`
          SELECT id, coach_id AS "coachId", estado = 'activo' AS activo, (creado_en AT TIME ZONE ${zona})::date::text AS creado
          FROM cliente WHERE gimnasio_id = ${gimnasioId}`,
        movimientos: await tx<DatosDelResumen["movimientos"]>`
          SELECT entidad_id AS "clienteId", (creado_en AT TIME ZONE ${zona})::date::text AS dia,
                 CASE accion WHEN 'cliente.baja' THEN 'baja' WHEN 'cliente.reactivado' THEN 'regreso' ELSE 'alta' END AS tipo
          FROM auditoria
          WHERE gimnasio_id = ${gimnasioId} AND entidad = 'cliente'
            AND (accion IN ('cliente.baja', 'cliente.reactivado')
                 OR (accion IN ('cliente.aprobado', 'cliente.inscrito_con_su_cuenta') AND despues->>'estado' = 'activo'))
          ORDER BY id`,
        asignaciones: await tx<DatosDelResumen["asignaciones"]>`
          SELECT cliente_id AS "clienteId", coach_id AS "coachId", (desde AT TIME ZONE ${zona})::date::text AS desde,
                 (hasta AT TIME ZONE ${zona})::date::text AS hasta
          FROM asignacion_coach_cliente WHERE gimnasio_id = ${gimnasioId} ORDER BY desde`,
        pagos: await tx<DatosDelResumen["pagos"]>`
          SELECT cliente_id AS "clienteId", coach_cliente_id AS "coachId", monto_centavos AS centavos, es_carga_inicial AS "cargaInicial",
                 fecha_pago::text AS pagado, fecha_confirmacion::text AS confirmado, periodo_hasta::text AS "cubreHasta"
          FROM pago WHERE gimnasio_id = ${gimnasioId} AND estado = 'confirmado' AND fecha_confirmacion <= ${fecha}::date`,
        evaluaciones: (
          await tx<{ clienteId: string; coachId: string; periodo: string; fuerza: number | null; velocidad: number | null; resistencia: number | null; estrategia: number | null }[]>`
            SELECT s.cliente_id AS "clienteId", s.coach_id AS "coachId", s.periodo,
              max(p.calificacion) FILTER (WHERE p.pilar = 'fuerza')::float8 AS fuerza,
              max(p.calificacion) FILTER (WHERE p.pilar = 'velocidad')::float8 AS velocidad,
              max(p.calificacion) FILTER (WHERE p.pilar = 'resistencia')::float8 AS resistencia,
              max(p.calificacion) FILTER (WHERE p.pilar = 'estrategia')::float8 AS estrategia
            FROM sesion_evaluacion s LEFT JOIN calificacion_pilar p ON p.sesion_id = s.id
            WHERE s.gimnasio_id = ${gimnasioId} AND s.estado IN ('completa', 'parcial')
              AND (s.finalizada_en AT TIME ZONE ${zona})::date <= ${fecha}::date
            GROUP BY s.id ORDER BY s.periodo, s.iniciada_en`
        ).map(({ clienteId, coachId, periodo, ...calificaciones }) => ({ clienteId, coachId, periodo, calificaciones })),
      };
    });
  }

  horarioDel(gimnasioId: string, fecha: string): Promise<DatosDelHorario> {
    return enGimnasio(this.sql, gimnasioId, async (tx) => {
      await tx`SET LOCAL statement_timeout = '5s'`;
      const [{ abre }] = await tx<{ abre: boolean }[]>`
        SELECT EXISTS (SELECT 1 FROM dia_operacion WHERE gimnasio_id = ${gimnasioId} AND dia_semana = extract(dow FROM ${fecha}::date)) AS abre`;
      // La rutina sale del último plan aprobado hasta ese mes, igual que en el calendario.
      const turnos = await tx<(Omit<DatosDelHorario["turnos"][number], "partes"> & { rutinaId: string | null })[]>`
        SELECT to_char(f.hora_inicio, 'HH24:MI') AS inicio, to_char(f.hora_fin, 'HH24:MI') AS fin, c.apodo AS coach, r.id AS "rutinaId", r.nombre AS rutina,
               (SELECT count(*)::int FROM cliente cl JOIN asignacion_coach_cliente x ON x.cliente_id = cl.id AND x.hasta IS NULL
                WHERE cl.gimnasio_id = ${gimnasioId} AND cl.estado = 'activo' AND cl.coach_id = c.id AND x.franja_id = f.id) AS clientes
        FROM asignacion_horario a
        JOIN coach c ON c.id = a.coach_id AND c.estado = 'aprobado'
        JOIN franja_horaria f ON f.id = a.franja_id
        LEFT JOIN LATERAL (
          SELECT id FROM plan_trabajo WHERE coach_id = a.coach_id AND estado = 'aprobado' AND mes <= ${fecha.slice(0, 7)} ORDER BY mes DESC LIMIT 1
        ) p ON true
        LEFT JOIN plan_turno pt ON pt.plan_id = p.id AND pt.dia_semana = a.dia_semana AND pt.franja_id = a.franja_id
        LEFT JOIN rutina r ON r.id = pt.rutina_id
        WHERE a.gimnasio_id = ${gimnasioId} AND a.hasta IS NULL AND a.dia_semana = extract(dow FROM ${fecha}::date)
        ORDER BY f.hora_inicio, c.apodo, c.id`;
      const ids = [...new Set(turnos.flatMap((t) => (t.rutinaId ? [t.rutinaId] : [])))];
      const partes = await tx<{ rutinaId: string; tipo: string; minutos: number; rounds: number | null; ejercicios: string[] }[]>`
        SELECT b.rutina_id AS "rutinaId", b.tipo, b.minutos, b.rounds,
               coalesce((SELECT array_agg(coalesce(e.nombre, el.combinacion) ORDER BY el.orden)
                         FROM bloque_elemento el LEFT JOIN ejercicio e ON e.id = el.ejercicio_id WHERE el.bloque_id = b.id), '{}') AS ejercicios
        FROM rutina_bloque b WHERE b.gimnasio_id = ${gimnasioId} AND b.rutina_id = ANY(${ids}::uuid[]) ORDER BY b.rutina_id, b.orden`;
      return {
        abre,
        turnos: turnos.map(({ rutinaId, ...t }) => ({
          ...t,
          partes: partes.filter((p) => p.rutinaId === rutinaId).map(({ tipo, minutos, rounds, ejercicios }) => ({ tipo, minutos, rounds, ejercicios })),
        })),
      };
    });
  }

  crear(l: Parameters<RepositorioConexion["crear"]>[0], maximo: number) {
    return enGimnasio(this.sql, l.gimnasioId, async (tx) => {
      await tx`SELECT pg_advisory_xact_lock(hashtextextended(${"llaves:" + l.gimnasioId}, 0))`;
      const filas = await tx`
        INSERT INTO llave_conexion (id, gimnasio_id, huella, creada_por, creada_en, expira_en)
        SELECT ${l.id}, ${l.gimnasioId}, ${l.huella}, ${l.por}, ${l.en}, ${l.expiraEn}
        WHERE (SELECT count(*) FROM llave_conexion
               WHERE gimnasio_id = ${l.gimnasioId} AND cancelada_en IS NULL AND expira_en > ${l.en}) < ${maximo}
        RETURNING 1`;
      return filas.length > 0;
    });
  }

  async cancelar(gimnasioId: string, llaveId: string, por: string, en: Date) {
    const filas = await enGimnasio(this.sql, gimnasioId, (tx) => tx`
      UPDATE llave_conexion SET cancelada_en = ${en}, cancelada_por = ${por}
      WHERE id = ${llaveId} AND gimnasio_id = ${gimnasioId} AND cancelada_en IS NULL RETURNING 1`);
    return filas.length > 0;
  }

  /** Las que no se han cancelado, para el panel del sistema. Nunca incluye la llave ni su huella. */
  llaves(gimnasioId: string): Promise<LlaveVisible[]> {
    return enGimnasio(this.sql, gimnasioId, (tx) => tx<LlaveVisible[]>`
      SELECT l.id, l.creada_en AS "creadaEn", l.expira_en AS "expiraEn", l.expira_en <= now() AS vencida,
             (SELECT max(a.creado_en) FROM auditoria a WHERE a.accion = 'conexion.consulta' AND a.entidad_id = l.id::text) AS "ultimaConsulta"
      FROM llave_conexion l WHERE l.gimnasio_id = ${gimnasioId} AND l.cancelada_en IS NULL ORDER BY l.creada_en DESC`);
  }
}
