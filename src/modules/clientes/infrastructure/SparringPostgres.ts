import type postgres from "postgres";
import { enGimnasio } from "@/shared/infrastructure/baseDeDatos";
import type { PermisoDeCliente, RepositorioSparring } from "../application/PermisoDeSparring";

export interface FilaSparring {
  clienteId: string;
  nombre: string;
  coachId: string;
  coach: string;
  /** Pidió hacer sparring y aceptó las reglas al inscribirse. */
  pidio: boolean;
  conPermiso: boolean;
  /** La administración ya tiene el papel. */
  recibido: boolean;
}

export class SparringPostgres implements RepositorioSparring {
  constructor(private readonly sql: postgres.Sql) {}

  /** Clientes activos: primero quien lo pidió y le falta el permiso, luego quien ya lo tiene y al final el resto. */
  lista(gimnasioId: string, filtro: { coachId?: string; clienteId?: string } = {}) {
    return enGimnasio(this.sql, gimnasioId, (tx) => tx<FilaSparring[]>`
      SELECT cl.id AS "clienteId", u.nombre, c.id AS "coachId", c.apodo AS coach,
             p.pedido_en IS NOT NULL AS pidio, p.foto_ruta IS NOT NULL AS "conPermiso", p.recibido_en IS NOT NULL AS recibido
      FROM cliente cl JOIN usuario u ON u.id = cl.usuario_id JOIN coach c ON c.id = cl.coach_id
      LEFT JOIN permiso_sparring p ON p.cliente_id = cl.id
      WHERE cl.gimnasio_id = ${gimnasioId} AND cl.estado = 'activo'
        ${filtro.coachId ? tx`AND cl.coach_id = ${filtro.coachId}` : tx``} ${filtro.clienteId ? tx`AND cl.id = ${filtro.clienteId}` : tx``}
      ORDER BY CASE WHEN p.foto_ruta IS NOT NULL THEN 1 WHEN p.pedido_en IS NOT NULL THEN 0 ELSE 2 END, u.nombre`);
  }

  async permiso(gimnasioId: string, clienteId: string) {
    const [f] = await enGimnasio(this.sql, gimnasioId, (tx) => tx<PermisoDeCliente[]>`
      SELECT cl.id AS "clienteId", cl.estado, c.usuario_id AS "coachUsuarioId", p.foto_ruta AS "fotoRuta", p.recibido_en IS NOT NULL AS recibido
      FROM cliente cl JOIN coach c ON c.id = cl.coach_id LEFT JOIN permiso_sparring p ON p.cliente_id = cl.id
      WHERE cl.gimnasio_id = ${gimnasioId} AND cl.id = ${clienteId}`);
    return f ?? null;
  }

  async guardarFoto(gimnasioId: string, clienteId: string, f: { ruta: string; por: string; en: Date }) {
    // Una foto nueva es otro papel: vuelve a quedar por recibir.
    await enGimnasio(this.sql, gimnasioId, (tx) => tx`
      INSERT INTO permiso_sparring (cliente_id, gimnasio_id, foto_ruta, foto_en, foto_por) VALUES (${clienteId}, ${gimnasioId}, ${f.ruta}, ${f.en}, ${f.por})
      ON CONFLICT (cliente_id) DO UPDATE SET foto_ruta = EXCLUDED.foto_ruta, foto_en = EXCLUDED.foto_en, foto_por = EXCLUDED.foto_por,
        recibido_en = NULL, recibido_por = NULL`);
  }

  async recibir(gimnasioId: string, clienteId: string, por: string, en: Date) {
    await enGimnasio(this.sql, gimnasioId, (tx) => tx`
      UPDATE permiso_sparring SET recibido_en = ${en}, recibido_por = ${por} WHERE cliente_id = ${clienteId} AND gimnasio_id = ${gimnasioId}`);
  }

  async quitar(gimnasioId: string, clienteId: string) {
    await enGimnasio(this.sql, gimnasioId, (tx) => tx`
      UPDATE permiso_sparring SET foto_ruta = NULL, foto_en = NULL, foto_por = NULL, recibido_en = NULL, recibido_por = NULL
      WHERE cliente_id = ${clienteId} AND gimnasio_id = ${gimnasioId}`);
  }
}
