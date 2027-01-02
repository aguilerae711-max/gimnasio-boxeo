import { redirect } from "next/navigation";
import { DIAS_AVISO_ANTICIPADO } from "@/modules/membresias/domain/Cuentas";
import { porVencerDe, situacionDeClientes } from "../../../_servidor/clientesDelCoach";
import { casosDeAcceso, casosDeOperacion, casosDeSparring } from "../../../_servidor/contenedor";
import { direccionPublica, requerirSesion } from "../../../_servidor/sesion";
import { CopiarEnlace } from "../../../_ui/CopiarEnlace";
import { BOTON_WHATSAPP, fechaCorta, textoVencimiento, whatsapp } from "../../../_ui/formato";
import { Desplegable, Estado, Filas, Titulo, Vacio } from "../../../_ui/piezas";
import { EstadoSparring, FotoPermiso } from "../../../_ui/Sparring";

/** Días pagados que le quedan a un cliente, con color de semáforo. */
function DiasPagados({ dias }: { dias: number | null }) {
  if (dias === null) return <Estado valor="baja" texto="sin pago" />;
  if (dias <= 0) return <Estado valor="rechazado" texto="vencida" />;
  return <Estado valor={dias <= DIAS_AVISO_ANTICIPADO ? "pendiente" : "activo"} texto={`${dias} ${dias === 1 ? "día" : "días"}`} />;
}

export default async function ClientesDelCoach() {
  const sesion = await requerirSesion();
  if (!sesion.roles.includes("coach")) redirect("/panel");
  const operacion = casosDeOperacion(sesion.permisos, sesion.zonaHoraria);
  const yo = await operacion.repositorio.coachDelUsuario(sesion.gimnasioId, sesion.usuarioId);
  if (!yo) redirect("/panel");
  const [codigo, horario, sparring, { clientes, pago }] = await Promise.all([
    (await casosDeAcceso()).equipo.invitacionDe(sesion.gimnasioId, sesion.usuarioId),
    operacion.repositorio.horario(sesion.gimnasioId),
    casosDeSparring(sesion.permisos).consultas.lista(sesion.gimnasioId, { coachId: yo.id }),
    situacionDeClientes(sesion, yo.id),
  ]);
  const porVencer = porVencerDe(clientes, pago);
  const perfiles = new Map(
    await Promise.all(clientes.map(async (c) => [c.clienteId, await operacion.consultas.perfilCliente(sesion.gimnasioId, c.clienteId)] as const)),
  );
  const activos = clientes.filter((c) => c.estado === "activo").length;
  const sinFranja = clientes.filter((c) => !c.franjaId);
  const porAprobar = clientes.filter((c) => c.estado === "pendiente").length;
  const porFirmar = sparring.filter((p) => p.pidio && !p.conPermiso).length;

  return (
    <>
      <Titulo antetitulo={`Coach ${yo.apodo}`}>Clientes</Titulo>

      {porVencer.length > 0 && (
        <Desplegable titulo="Por vencer" cuenta={porVencer.length} alerta abierto nota="Avísales por WhatsApp">
          <Filas>
            {porVencer.map((c) => (
              <li key={c.clienteId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-semibold">{c.nombre}</p>
                  <p className={`text-sm ${c.dias <= 0 ? "text-[#ff8f97]" : "text-[#f1d9a8]"}`}>
                    {textoVencimiento(c.dias)} · {fechaCorta(c.vence!.valor)}
                  </p>
                </div>
                {c.telefono && (
                  <a
                    href={whatsapp(
                      c.telefono,
                      c.dias > 0
                        ? `Hola ${c.nombre.split(" ")[0]}, tu membresía ${textoVencimiento(c.dias)} (${fechaCorta(c.vence!.valor)}). ¿Te la renuevo? — Coach ${yo.apodo}`
                        : `Hola ${c.nombre.split(" ")[0]}, tu membresía venció el ${fechaCorta(c.vence!.valor)}. Te esperamos para renovarla. — Coach ${yo.apodo}`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className={BOTON_WHATSAPP}
                  >
                    WhatsApp
                  </a>
                )}
              </li>
            ))}
          </Filas>
        </Desplegable>
      )}

      <Desplegable titulo="Mis clientes" abierto cuenta={activos} nota={porAprobar ? `${porAprobar} por aprobar` : undefined}>
        {clientes.length === 0 ? (
          <Vacio>Aún no tienes clientes: compárteles tu invitación.</Vacio>
        ) : (
          <Filas>
            {clientes.map((c) => {
              const perfil = perfiles.get(c.clienteId);
              const franja = c.franjaId ? horario.franja(c.franjaId) : null;
              return (
                <li key={c.clienteId} className="py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{c.nombre}</p>
                      <p className="text-sm text-texto-suave">{franja ? `${franja.inicio}–${franja.fin}` : "Sin horario"}</p>
                    </div>
                    {c.estado !== "activo" ? (
                      <Estado valor={c.estado} texto={c.estado === "pendiente" ? "por aprobar" : c.estado} />
                    ) : (
                      <DiasPagados dias={pago.get(c.clienteId)?.dias ?? null} />
                    )}
                  </div>
                  {(perfil?.contactoEmergencia || perfil?.notasMedicas) && (
                    <details className="mt-2 rounded-lg bg-white/[0.04] px-3 py-2 text-sm">
                      <summary className="cursor-pointer font-semibold text-[#c9ccd3]">Emergencia y salud</summary>
                      {perfil.contactoEmergencia && <p className="mt-1">Contacto: {perfil.contactoEmergencia}</p>}
                      {perfil.notasMedicas && <p className="mt-1">Notas: {perfil.notasMedicas}</p>}
                    </details>
                  )}
                </li>
              );
            })}
          </Filas>
        )}
        {sinFranja.length > 0 && <p className="mt-2 text-xs text-texto-suave">Quien no tiene horario lo elige al entrar a su cuenta.</p>}
      </Desplegable>

      {sparring.length > 0 && (
        <Desplegable titulo="Sparring" cuenta={sparring.filter((p) => p.conPermiso).length} nota={porFirmar ? `${porFirmar} por firmar` : "con permiso"}>
          <p className="mb-2 text-sm text-texto-suave">Haz firmar el permiso en papel, sube la foto y entrega el original en la administración.</p>
          <Filas>
            {sparring.map((p) => (
              <li key={p.clienteId}>
                <details>
                  <summary className="flex min-h-12 cursor-pointer select-none items-center justify-between gap-3 py-2">
                    <span className="min-w-0 truncate font-semibold">{p.nombre}</span>
                    <EstadoSparring p={p} />
                  </summary>
                  <div className="pb-4 pt-2">
                    <FotoPermiso p={p} />
                  </div>
                </details>
              </li>
            ))}
          </Filas>
        </Desplegable>
      )}

      {codigo && (
        <Desplegable titulo="Invitar a un cliente">
          <p className="mb-3 text-sm text-texto-suave">Se registra con tu enlace, queda contigo y la administración lo aprueba.</p>
          <CopiarEnlace enlace={`${await direccionPublica()}/registro/${codigo}`} mensaje="Regístrate en el gimnasio con este enlace:" />
        </Desplegable>
      )}
    </>
  );
}
