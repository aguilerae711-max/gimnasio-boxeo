import Link from "next/link";
import { casosDeAcceso, casosDeBajas, casosDeClientes } from "../../../_servidor/contenedor";
import { requerirSesion } from "../../../_servidor/sesion";
import { Formulario } from "../../../_ui/Formulario";
import { Campo, Desplegable, Estado, Filas, Titulo, Vacio } from "../../../_ui/piezas";
import { darDeBajaDelEquipo, reactivarEnEquipo } from "../acciones";
import { AgregarAlEquipo } from "../AgregarAlEquipo";
import { GenerarEnlace } from "../GenerarEnlace";

const NOMBRE_ROL: Record<string, string> = { admin: "Administración", coach: "Coach" };
const ESTADO_CLIENTE: Record<string, string> = { activo: "activo", pendiente: "por aprobar", rechazado: "rechazado", baja: "baja" };

/** Equipo, de arriba hacia abajo: administración, coaches, clientes (por coach) y agregar. */
export default async function Personas() {
  const sesion = await requerirSesion("cliente.aprobar");
  const bajas = casosDeBajas(sesion.permisos).consultas;
  const [clientes, equipo, anterioresEquipo, coaches] = await Promise.all([
    casosDeClientes().consultas.delGimnasio(sesion.gimnasioId),
    (await casosDeAcceso()).equipo.delGimnasio(sesion.gimnasioId),
    bajas.anteriores(sesion.gimnasioId),
    bajas.coachesConClientes(sesion.gimnasioId),
  ]);
  const puedeEnlazar = sesion.permisos.includes("usuario.enlace_acceso");
  const puedeDarDeBaja = sesion.permisos.includes("equipo.agregar");
  const vigentes = clientes.filter((c) => c.estado === "activo" || c.estado === "pendiente");
  const anteriores = clientes.filter((c) => c.estado !== "activo" && c.estado !== "pendiente");
  const porCoach = [...new Set(vigentes.map((c) => c.coach))].sort().map((coach) => ({ coach, clientes: vigentes.filter((c) => c.coach === coach) }));

  const filaCliente = (c: (typeof clientes)[number]) => (
    <li key={c.id}>
      <Link href={`/admin/clientes/${c.id}`} className="flex items-center justify-between gap-3 py-2.5 text-texto no-underline hover:text-white">
        <span className="truncate font-medium">{c.nombre}</span>
        {c.estado !== "activo" && <Estado valor={c.estado} texto={ESTADO_CLIENTE[c.estado]} />}
      </Link>
    </li>
  );

  const formularioDeBaja = (m: (typeof equipo)[number], rol: "admin" | "coach") => {
    const suyo = rol === "coach" ? coaches.find((c) => c.usuarioId === m.usuarioId) : undefined;
    return (
      <details className="w-full">
        <summary className="w-fit cursor-pointer text-sm text-texto-suave">{rol === "admin" ? "Quitar de administración" : "Dar de baja como coach"}</summary>
        <Formulario accion={darDeBajaDelEquipo} boton="Confirmar baja" variante="secundario" className="mt-3 gap-3!">
          <input type="hidden" name="usuarioId" value={m.usuarioId} />
          <input type="hidden" name="rol" value={rol} />
          <p className="text-sm text-texto-suave">
            {rol === "coach" ? "Sale del horario. " : ""}
            {m.roles.length > 1 ? "Conserva su otro rol." : "Ya no podrá entrar al equipo."} Su historial se conserva y lo puedes reactivar.
          </p>
          {suyo && suyo.clientes > 0 && (
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-medium text-[#c9ccd3]">Sus clientes ({suyo.clientes}) pasan a</span>
              <select name="clientesPasanA" required defaultValue="" className="min-h-12 rounded-xl border border-borde bg-campo px-3 text-base text-texto">
                <option value="">Elige un coach</option>
                {coaches
                  .filter((c) => c.coachId !== suyo.coachId)
                  .map((c) => (
                    <option key={c.coachId} value={c.coachId}>
                      Coach {c.apodo}
                    </option>
                  ))}
              </select>
            </label>
          )}
          <Campo etiqueta="Motivo" name="motivo" maxLength={200} required />
        </Formulario>
      </details>
    );
  };

  return (
    <>
      <Titulo antetitulo="Personas">Equipo</Titulo>

      {(["admin", "coach"] as const).map((rol) => {
        const miembros = equipo.filter((m) => m.roles.includes(rol));
        return (
          <Desplegable key={rol} titulo={rol === "admin" ? "Administración" : "Coaches"} cuenta={miembros.length} abierto={rol === "admin"}>
            {miembros.length === 0 ? (
              <Vacio>Nadie todavía.</Vacio>
            ) : (
              <Filas>
                {miembros.map((m, i) => (
                  <li key={m.usuarioId} className="flex flex-wrap items-start justify-between gap-3 py-3">
                    <div className="flex min-w-0 gap-3">
                      <span className="cifras w-5 shrink-0 pt-0.5 text-sm text-texto-suave">{i + 1}</span>
                      <div className="min-w-0">
                        <p className="font-semibold">
                          {m.nombre} {m.estado !== "activo" && <Estado valor="pendiente" texto="sin activar" />}
                        </p>
                        <p className="text-sm text-texto-suave">
                          {m.roles.length > 1 && <>{m.roles.map((r) => NOMBRE_ROL[r] ?? r).join(" y ")} · </>}
                          {m.usuario ? <>entra como <b className="text-texto">{m.usuario}</b></> : "sin usuario corto"}
                        </p>
                      </div>
                    </div>
                    {puedeEnlazar && m.usuarioId !== sesion.usuarioId && (
                      <div className="w-full sm:w-auto">
                        <GenerarEnlace usuarioId={m.usuarioId} nombre={m.nombre} activa={m.estado === "activo"} />
                      </div>
                    )}
                    {puedeDarDeBaja && m.usuarioId !== sesion.usuarioId && formularioDeBaja(m, rol)}
                  </li>
                ))}
              </Filas>
            )}
          </Desplegable>
        );
      })}

      <Desplegable titulo="Clientes" cuenta={vigentes.length}>
        {porCoach.length === 0 ? (
          <Vacio>Aún no hay clientes. Cada coach tiene su invitación en su pantalla Hoy.</Vacio>
        ) : (
          <div className="flex flex-col gap-2">
            {porCoach.map((g) => (
              <details key={g.coach} className="rounded-xl border border-borde px-4" open={porCoach.length === 1}>
                <summary className="flex min-h-12 cursor-pointer items-center gap-2 font-semibold">
                  <span aria-hidden className="flecha text-[10px] text-texto-suave transition-transform">
                    ▶
                  </span>
                  Coach {g.coach}
                  <span className="cifras text-sm font-normal text-texto-suave">({g.clientes.length})</span>
                </summary>
                <Filas>{g.clientes.map(filaCliente)}</Filas>
              </details>
            ))}
          </div>
        )}
        {anteriores.length > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-semibold text-texto-suave">Bajas y rechazados ({anteriores.length})</summary>
            <Filas>{anteriores.map(filaCliente)}</Filas>
          </details>
        )}
      </Desplegable>

      {puedeDarDeBaja && (
        <Desplegable titulo="Agregar al equipo">
          <AgregarAlEquipo />
        </Desplegable>
      )}

      {puedeDarDeBaja && anterioresEquipo.length > 0 && (
        <Desplegable titulo="Bajas del equipo" cuenta={anterioresEquipo.length}>
          <Filas>
            {anterioresEquipo.map((b) => (
              <li key={`${b.usuarioId}-${b.rol}`} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span>
                  <span className="block font-semibold">{b.nombre}</span>
                  <span className="text-sm text-texto-suave">{NOMBRE_ROL[b.rol]}</span>
                </span>
                <Formulario accion={reactivarEnEquipo} boton="Reactivar" variante="secundario">
                  <input type="hidden" name="usuarioId" value={b.usuarioId} />
                  <input type="hidden" name="rol" value={b.rol} />
                </Formulario>
              </li>
            ))}
          </Filas>
        </Desplegable>
      )}
    </>
  );
}
