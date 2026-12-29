import type postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DarDeBajaDelEquipo, ReactivarEnEquipo } from "@/modules/acceso/application/Bajas";
import { GenerarEnlaceDeAcceso, UsarEnlaceDeAcceso } from "@/modules/acceso/application/EnlacesDeAcceso";
import { IniciarSesion } from "@/modules/acceso/application/IniciarSesion";
import { argon2id, CuentasPostgres, EnlacesPostgres, IntentosPostgres, SesionesPostgres, tokensAleatorios } from "@/modules/acceso/infrastructure/AccesoPostgres";
import { BajasPostgres } from "@/modules/acceso/infrastructure/BajasPostgres";
import { RegistrarCliente } from "@/modules/clientes/application/RegistroDeClientes";
import { AceptarPrivacidad, DarDeBajaCliente, ReactivarCliente } from "@/modules/clientes/application/VigenciaDeClientes";
import { ClientesPostgres, ConsultasClientes } from "@/modules/clientes/infrastructure/ClientesPostgres";
import { ConsultasOperacion, OperacionPostgres } from "@/modules/operacion/infrastructure/OperacionPostgres";
import { enGimnasio } from "@/shared/infrastructure/baseDeDatos";
import { AuditoriaPostgres, autorizacionConPermisos, idsAleatorios } from "@/shared/infrastructure/comunes";
import { cifradorDePrueba, servidorDePrueba } from "./pgliteDePrueba";

const GIMNASIO = "00000000-0000-4000-8000-000000000101";
const SISTEMA = "00000000-0000-4000-8000-000000000201";
const MIKE = "00000000-0000-4000-8000-000000000202";
const ADMIN = "00000000-0000-4000-8000-000000000777";
const OTRA = "00000000-0000-4000-8000-000000000778";
const admin = { usuarioId: ADMIN, gimnasioId: GIMNASIO };
const reloj = { ahora: () => new Date() };
const CLAVE = "jab cruzado gancho";

describe("bajas, enlaces y permisos de la base", () => {
  let sql: postgres.Sql;
  let cerrar: () => Promise<void>;
  let coaches: { coachId: string; apodo: string; codigo: string }[];
  let ana: { clienteId: string; usuarioId: string };

  beforeAll(async () => {
    ({ sql, cerrar } = await servidorDePrueba(55_447));
    const cuentas = new CuentasPostgres(sql);
    await cuentas.crearMiembro(GIMNASIO, { id: ADMIN, nombre: "Laura", usuario: "laura", rol: "admin" });
    await sql`UPDATE usuario SET estado = 'activo' WHERE id = ${ADMIN}`;
    const clientes = new ClientesPostgres(sql);
    coaches = await clientes.coachesParaRegistro();
    ana = await new RegistrarCliente(clientes, argon2id, idsAleatorios, reloj, cifradorDePrueba).ejecutar({
      codigoCoach: coaches.find((c) => c.apodo === "Mike")!.codigo,
      nombre: "Ana López",
      correo: "ana@correo.mx",
      telefono: "",
      clave: CLAVE,
      aceptaReglamento: true,
      aceptaPrivacidad: true,
      fechaNacimiento: `${new Date().getFullYear() - 12}-01-01`,
      tutor: "Rosa López 5512345678",
      autorizaTutor: true,
      sexo: "F",
    });
  }, 60_000);

  afterAll(() => cerrar());

  const deps = (permisos: string[]) => ({
    bajas: new BajasPostgres(sql),
    clientes: new ClientesPostgres(sql),
    autorizacion: autorizacionConPermisos(permisos),
    auditoria: new AuditoriaPostgres(sql),
    reloj,
  });
  const equipo = () => deps(["equipo.agregar"]);
  const idCoach = (apodo: string) => coaches.find((c) => c.apodo === apodo)!.coachId;
  const enlace = () =>
    new GenerarEnlaceDeAcceso(new CuentasPostgres(sql), new EnlacesPostgres(sql), autorizacionConPermisos(["usuario.enlace_acceso"]), new AuditoriaPostgres(sql), tokensAleatorios, reloj);
  const usar = () => new UsarEnlaceDeAcceso(new CuentasPostgres(sql), new EnlacesPostgres(sql), new SesionesPostgres(sql), argon2id, tokensAleatorios, reloj);
  const entrar = (quien: string) =>
    new IniciarSesion(new CuentasPostgres(sql), new SesionesPostgres(sql), new IntentosPostgres(sql), argon2id, tokensAleatorios, reloj, "x").ejecutar(quien, CLAVE);
  const contexto = (token: string) => new SesionesPostgres(sql).contexto(tokensAleatorios.huella(token));

  it("la app no puede darse permisos ni el rol del sistema", async () => {
    await expect(sql`INSERT INTO rol_permiso (rol_codigo, permiso_codigo) VALUES ('coach', 'sistema.administrar')`).rejects.toThrow(/permission denied/);
    await expect(sql`UPDATE gimnasio SET nombre = 'x'`).rejects.toThrow(/permission denied/);
    await expect(sql`DELETE FROM usuario_rol`).rejects.toThrow(/permission denied/);
    await expect(sql`INSERT INTO usuario_rol (usuario_id, rol_codigo) VALUES (${MIKE}, 'superadmin')`).rejects.toThrow(/rol del sistema/);
    await expect(sql`INSERT INTO usuario_rol (usuario_id, rol_codigo) VALUES (${MIKE}, 'admin')`).rejects.toThrow(/rol del sistema/);
    await expect(sql`UPDATE usuario_rol SET rol_codigo = 'superadmin' WHERE usuario_id = ${MIKE}`).rejects.toThrow(/rol del sistema/);
    await expect(sql`UPDATE usuario_rol SET hasta = now() WHERE rol_codigo = 'superadmin'`).rejects.toThrow(/rol del sistema/);
  });

  it("un enlace nuevo anula el anterior, y la cuenta del sistema no recibe enlaces", async () => {
    const { token: viejo } = await enlace().ejecutar(admin, MIKE);
    const { token: nuevo } = await enlace().ejecutar(admin, MIKE);
    await expect(usar().ejecutar(viejo, { correo: "", usuario: "mike", clave: CLAVE })).rejects.toThrow(/más nuevo/);
    await usar().ejecutar(nuevo, { correo: "", usuario: "mike", clave: CLAVE });
    await expect(enlace().ejecutar(admin, SISTEMA)).rejects.toThrow(/No existe/);
  });

  it("cuida lo que no se puede dar de baja", async () => {
    const baja = new DarDeBajaDelEquipo(equipo());
    const s = { usuarioId: MIKE, rol: "coach" as const, clientesPasanA: null, motivo: "Renunció" };
    await expect(new DarDeBajaDelEquipo(deps([])).ejecutar(admin, s)).rejects.toThrow(/permiso/);
    await expect(baja.ejecutar(admin, { ...s, usuarioId: ADMIN, rol: "admin" })).rejects.toThrow(/ti mismo/);
    await expect(baja.ejecutar(admin, { ...s, usuarioId: SISTEMA })).rejects.toThrow(/No existe/);
    await expect(baja.ejecutar(admin, { ...s, motivo: " " })).rejects.toThrow(/motivo/);
    await expect(baja.ejecutar(admin, s)).rejects.toThrow(/quién|qué coach recibe/);
    await expect(baja.ejecutar(admin, { ...s, clientesPasanA: idCoach("Mike") })).rejects.toThrow(/otro coach/);
    await expect(baja.ejecutar({ usuarioId: SISTEMA, gimnasioId: GIMNASIO }, { ...s, usuarioId: ADMIN, rol: "admin" })).rejects.toThrow(/única persona/);
  });

  it("al dar de baja a un coach se cierra su sesión, pasa sus clientes y sale del horario; luego se reactiva", async () => {
    const { token } = await entrar("mike");
    const { token: pendiente } = await enlace().ejecutar(admin, MIKE);
    expect(await contexto(token)).toMatchObject({ roles: ["coach"] });
    await new DarDeBajaDelEquipo(equipo()).ejecutar(admin, { usuarioId: MIKE, rol: "coach", clientesPasanA: idCoach("Iván"), motivo: "Renunció" });

    expect(await contexto(token)).toBeNull();
    await expect(entrar("mike")).rejects.toThrow(/suspendida/);
    await expect(usar().consultar(pendiente)).rejects.toThrow();
    expect((await new ClientesPostgres(sql).coachesParaRegistro()).some((c) => c.apodo === "Mike")).toBe(false);
    const consultas = new ConsultasOperacion(sql, cifradorDePrueba);
    expect((await consultas.clientesDelCoach(GIMNASIO, idCoach("Iván"))).map((c) => c.nombre)).toContain("Ana López");
    expect((await consultas.historialDeCliente(GIMNASIO, ana.clienteId)).map((h) => h.coach)).toEqual(["Iván", "Mike"]);
    const abiertos = await enGimnasio(sql, GIMNASIO, (tx) => tx`SELECT 1 FROM asignacion_horario WHERE coach_id = ${idCoach("Mike")} AND hasta IS NULL`);
    expect(abiertos).toHaveLength(0);
    expect((await consultas.coachesDeBaja(GIMNASIO)).map((c) => c.apodo)).toEqual(["Mike"]);
    expect(await new BajasPostgres(sql).anteriores(GIMNASIO)).toMatchObject([{ usuarioId: MIKE, rol: "coach" }]);

    await new ReactivarEnEquipo(equipo()).ejecutar(admin, { usuarioId: MIKE, rol: "coach" });
    await expect(entrar("mike")).resolves.toBeDefined();
    expect(await contexto(token)).toBeNull(); // la sesión vieja no revive
    expect(await new BajasPostgres(sql).anteriores(GIMNASIO)).toEqual([]);
    expect(await new OperacionPostgres(sql).coach(GIMNASIO, idCoach("Mike"))).not.toBeNull();
    await expect(new ReactivarEnEquipo(equipo()).ejecutar(admin, { usuarioId: MIKE, rol: "admin" })).rejects.toThrow(/no tuvo ese rol/);
  });

  it("quien tiene dos roles pierde solo el que se quita", async () => {
    const cuentas = new CuentasPostgres(sql);
    await cuentas.crearMiembro(GIMNASIO, { id: OTRA, nombre: "Sofía", usuario: "sofia", rol: "admin" });
    await cuentas.sumarCoach(GIMNASIO, OTRA, "Sofía");
    const { token: activar } = await enlace().ejecutar(admin, OTRA);
    await usar().ejecutar(activar, { correo: "", usuario: "sofia", clave: CLAVE });
    await new DarDeBajaDelEquipo(equipo()).ejecutar(admin, { usuarioId: OTRA, rol: "admin", clientesPasanA: null, motivo: "Solo dará clases" });
    const { token } = await entrar("sofia");
    expect(await contexto(token)).toMatchObject({ roles: ["coach"] });
  });

  it("un cliente dado de baja ya no entra; al reactivarlo vuelve con su cuenta", async () => {
    const d = deps(["cliente.aprobar"]);
    const { token } = await entrar("ana@correo.mx");
    await expect(new DarDeBajaCliente(deps([])).ejecutar(admin, ana.clienteId, "x")).rejects.toThrow(/permiso/);
    await new DarDeBajaCliente(d).ejecutar(admin, ana.clienteId, "Se mudó");
    expect(await contexto(token)).toBeNull();
    await expect(entrar("ana@correo.mx")).rejects.toThrow(/suspendida/);
    await expect(new DarDeBajaCliente(d).ejecutar(admin, ana.clienteId, "Otra vez")).rejects.toThrow(/ya no está activo/);

    await new ReactivarCliente(d).ejecutar(admin, ana.clienteId, idCoach("Mike"));
    await expect(entrar("ana@correo.mx")).resolves.toBeDefined();
    expect(await new ConsultasClientes(sql).delUsuario(GIMNASIO, ana.usuarioId)).toMatchObject({ estado: "activo", coach: "Mike" });
  });

  it("el tutor queda cifrado y el aviso de privacidad se puede aceptar después", async () => {
    const [crudo] = await enGimnasio(sql, GIMNASIO, (tx) => tx<{ t: string }[]>`SELECT tutor_cifrado AS t FROM perfil_cliente WHERE cliente_id = ${ana.clienteId}`);
    expect(crudo.t).not.toContain("Rosa");
    expect((await new ConsultasOperacion(sql, cifradorDePrueba).perfilCliente(GIMNASIO, ana.clienteId)).tutor).toBe("Rosa López 5512345678");

    await enGimnasio(sql, GIMNASIO, (tx) => tx`UPDATE cliente SET privacidad_version = NULL WHERE id = ${ana.clienteId}`);
    const consultas = new ConsultasClientes(sql);
    expect((await consultas.delUsuario(GIMNASIO, ana.usuarioId))!.aceptoPrivacidad).toBe(false);
    const aceptar = new AceptarPrivacidad({ clientes: new ClientesPostgres(sql), auditoria: new AuditoriaPostgres(sql), reloj });
    await aceptar.ejecutar({ usuarioId: ana.usuarioId, gimnasioId: GIMNASIO });
    expect((await consultas.delUsuario(GIMNASIO, ana.usuarioId))!.aceptoPrivacidad).toBe(true);
    await expect(aceptar.ejecutar({ usuarioId: OTRA, gimnasioId: GIMNASIO })).rejects.toThrow(/Solo los clientes/);
  });
});
