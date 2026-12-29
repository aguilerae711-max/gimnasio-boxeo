import type postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { argon2id } from "@/modules/acceso/infrastructure/AccesoPostgres";
import { PermisoDeSparring } from "@/modules/clientes/application/PermisoDeSparring";
import { RegistrarCliente } from "@/modules/clientes/application/RegistroDeClientes";
import { ClientesPostgres } from "@/modules/clientes/infrastructure/ClientesPostgres";
import { SparringPostgres } from "@/modules/clientes/infrastructure/SparringPostgres";
import { enGimnasio } from "@/shared/infrastructure/baseDeDatos";
import { AuditoriaPostgres, autorizacionConPermisos, idsAleatorios } from "@/shared/infrastructure/comunes";
import { cifradorDePrueba, servidorDePrueba } from "./pgliteDePrueba";

const GIMNASIO = "00000000-0000-4000-8000-000000000101";
const de = (n: number) => ({ usuarioId: `00000000-0000-4000-8000-000000000${n}`, gimnasioId: GIMNASIO });
const [ivan, mike, chato] = [de(201), de(202), de(203)];
const reloj = { ahora: () => new Date("2026-12-29T18:00:00Z") };
const foto = (tipo = "image/jpeg", bytes = 3) => ({ contenido: new Uint8Array(bytes).fill(7), tipo });

describe("permiso de sparring", () => {
  let sql: postgres.Sql;
  let cerrar: () => Promise<void>;
  let ana: string;
  let beto: string;
  const archivos = new Map<string, { contenido: Uint8Array; tipo: string }>();
  const permiso = (permisos: string[] = []) =>
    new PermisoDeSparring({
      permisos: new SparringPostgres(sql),
      // Como en producción: se crean archivos, no se reemplazan.
      archivos: {
        guardar: async (ruta, contenido, tipo) => {
          if (archivos.has(ruta)) throw new Error("ya existe");
          archivos.set(ruta, { contenido, tipo });
        },
        leer: async (ruta) => archivos.get(ruta) ?? null,
      },
      autorizacion: autorizacionConPermisos(permisos),
      auditoria: new AuditoriaPostgres(sql),
      ids: idsAleatorios,
      reloj,
    });
  const admin = () => permiso(["cliente.aprobar"]);
  const lista = async () => (await new SparringPostgres(sql).lista(GIMNASIO)).map((p) => [p.nombre, p.pidio, p.conPermiso, p.recibido]);

  beforeAll(async () => {
    ({ sql, cerrar } = await servidorDePrueba(55_449));
    const clientes = new ClientesPostgres(sql);
    const codigoCoach = (await clientes.coachesParaRegistro()).find((c) => c.apodo === "Mike")!.codigo;
    const registrar = async (nombre: string, quiereSparring: boolean) => {
      const r = await new RegistrarCliente(clientes, argon2id, idsAleatorios, reloj, cifradorDePrueba).ejecutar({
        codigoCoach, nombre, correo: `${nombre.split(" ")[0].toLowerCase()}@correo.mx`, telefono: "", clave: "jab cruzado gancho", aceptaReglamento: true, aceptaPrivacidad: true, fechaNacimiento: "1998-05-20", sexo: "F", quiereSparring,
      });
      return r.clienteId;
    };
    ana = await registrar("Ana López", false);
    beto = await registrar("Beto Ruiz", true);
  }, 60_000);
  afterAll(() => cerrar());

  it("no se sube a quien no está aprobado", async () => {
    await expect(permiso().subir(mike, beto, foto())).rejects.toThrow(/aprobado/);
    for (const id of [ana, beto]) await new ClientesPostgres(sql).cambiarEstado(GIMNASIO, id, "activo", ivan.usuarioId, reloj.ahora());
  });

  it("primero sale quien lo pidió al inscribirse y le falta firmar", async () => {
    expect(await lista()).toEqual([["Beto Ruiz", true, false, false], ["Ana López", false, false, false]]);
  });

  it("solo su coach o la administración suben y ven la foto", async () => {
    await expect(permiso().subir(chato, beto, foto())).rejects.toThrow(/tus clientes/);
    await expect(permiso().subir(mike, beto, null)).rejects.toThrow(/Toma la foto/);
    await expect(permiso().subir(mike, beto, foto("text/html"))).rejects.toThrow(/debe ser foto/);
    await expect(permiso().subir(mike, beto, foto("image/jpeg", 5 * 1024 * 1024 + 1))).rejects.toThrow(/5 MB/);
    await permiso().subir(mike, beto, foto());
    expect((await permiso().foto(mike, beto))?.tipo).toBe("image/jpeg");
    expect(await admin().foto(ivan, beto)).not.toBeNull();
    expect(await permiso().foto(chato, beto)).toBeNull();
    expect(await permiso().foto({ ...mike, gimnasioId: "00000000-0000-4000-8000-000000000999" }, beto)).toBeNull();
  });

  it("la administración recibe el papel; el coach no puede marcarlo, y otra foto lo deja por recibir", async () => {
    await expect(permiso().recibir(mike, beto)).rejects.toThrow();
    await expect(admin().recibir(ivan, ana)).rejects.toThrow(/subir la foto/);
    await admin().recibir(ivan, beto);
    expect((await lista())[0]).toEqual(["Beto Ruiz", true, true, true]);
    await permiso().subir(mike, beto, foto("image/png"));
    expect((await lista())[0]).toEqual(["Beto Ruiz", true, true, false]);
  });

  it("solo la administración lo quita, y nada se borra de la base", async () => {
    await expect(permiso().quitar(mike, beto)).rejects.toThrow();
    await admin().quitar(ivan, beto);
    expect((await lista())[0]).toEqual(["Beto Ruiz", true, false, false]);
    await expect(enGimnasio(sql, GIMNASIO, (tx) => tx`DELETE FROM permiso_sparring`)).rejects.toThrow(/permission denied/);
  });

  it("la rutina y el ejercicio ya no traen las advertencias", async () => {
    const [f] = await enGimnasio(sql, GIMNASIO, (tx) => tx<{ n: number }[]>`
      SELECT (SELECT count(*) FROM rutina_bloque WHERE descripcion ~* '16 oz|careta|tutor')::int + (SELECT count(*) FROM ejercicio WHERE descripcion ~* '16 oz|careta')::int AS n`);
    expect(f.n).toBe(0);
  });
});
