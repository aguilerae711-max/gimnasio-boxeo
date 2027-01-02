import Link from "next/link";
import { cuadreDelMes } from "@/modules/membresias/domain/Cuentas";
import { situacionDeEntrega } from "@/modules/membresias/domain/Entregas";
import { Fecha } from "@/shared/domain/Fecha";
import { casosDeOperacion, casosDePagos } from "../../../_servidor/contenedor";
import { requerirSesion } from "../../../_servidor/sesion";
import { nombreMes, pesos } from "../../../_ui/formato";
import { Formulario } from "../../../_ui/Formulario";
import { Desplegable, Estado, Filas, Titulo, Vacio } from "../../../_ui/piezas";
import { EntregasPorConfirmar, FormularioEntrega, ListaEntregas } from "../../pagos/Entregas";
import { cerrarCuadre } from "../../pagos/acciones";

export default async function Cuadre({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const sesion = await requerirSesion("cuadre.cerrar");
  const hoy = Fecha.hoyEn(sesion.zonaHoraria, new Date());
  const pedido = (await searchParams).mes ?? "";
  const mes = /^\d{4}-\d{2}$/.test(pedido) && pedido <= hoy.mes ? pedido : hoy.mes;
  const inicio = Fecha.de(`${mes}-01`);
  const [anterior, siguiente] = [inicio.sumarMeses(-1).mes, inicio.sumarMeses(1).mes];

  const casos = casosDePagos(sesion.permisos, sesion.zonaHoraria);
  const consultas = casosDeOperacion(sesion.permisos, sesion.zonaHoraria).consultas;
  const [pagos, cerrados, activos, deBaja, cuentas, entregas] = await Promise.all([
    casos.repositorio.confirmadosDelMes(sesion.gimnasioId, mes),
    casos.consultas.cuadresDelMes(sesion.gimnasioId, mes),
    consultas.coaches(sesion.gimnasioId),
    consultas.coachesDeBaja(sesion.gimnasioId),
    casos.repositorio.cuentas(sesion.gimnasioId),
    casos.consultas.entregas(sesion.gimnasioId),
  ]);
  // Un coach dado de baja sigue aquí en los meses en que tuvo movimientos, para poder cuadrar con él.
  const conMovimientos = deBaja.filter((c) => {
    const { comisiones, cobrosEnMano } = cuadreDelMes(pagos, c.id, mes);
    return comisiones.centavos !== 0 || cobrosEnMano.centavos !== 0 || cerrados.some((x) => x.coachId === c.id);
  });
  const coaches = [...activos, ...conMovimientos];
  const terminado = mes < hoy.mes;
  const porConfirmar = entregas.filter((e) => e.estado === "reportada");
  const pendientes = [...activos, ...deBaja].flatMap((c) => {
    const cuenta = cuentas.get(c.id);
    if (!cuenta) return [];
    const { saldo, tocaEntregar } = situacionDeEntrega(cuenta, hoy);
    const centavos = saldo > 0 ? saldo : -saldo - cuenta.porConfirmar;
    return centavos > 0 ? [{ id: c.id, apodo: c.apodo, leDeben: saldo > 0, centavos, tocaEntregar }] : [];
  });

  return (
    <>
      <Titulo antetitulo="Cuentas">Cuadre</Titulo>

      {porConfirmar.length > 0 && (
        <Desplegable titulo="Entregas por confirmar" cuenta={porConfirmar.length} alerta abierto>
          <EntregasPorConfirmar entregas={porConfirmar} />
        </Desplegable>
      )}

      <Desplegable titulo="Pendiente hoy" cuenta={pendientes.length} abierto>
        {pendientes.length === 0 ? (
          <Vacio>Nadie debe entregar y no se debe ninguna comisión.</Vacio>
        ) : (
          <Filas>
            {pendientes.map((p) => (
              <li key={p.id}>
                <details>
                  <summary className="flex min-h-12 cursor-pointer select-none items-center justify-between gap-3 py-2">
                    <span>
                      <span className="block font-semibold">Coach {p.apodo}</span>
                      <span className={`text-sm ${p.tocaEntregar ? "text-[#f1d9a8]" : "text-texto-suave"}`}>
                        {p.leDeben ? "se le debe su comisión" : p.tocaEntregar ? "ya toca que entregue" : "tiene por entregar"}
                      </span>
                    </span>
                    <span className="cifras font-titulos text-2xl font-bold">{pesos(p.centavos)}</span>
                  </summary>
                  <div className="pb-4 pt-2">
                    <FormularioEntrega centavos={p.centavos} coachId={p.id} sentido={p.leDeben ? "a_coach" : "a_administracion"} boton={p.leDeben ? "Ya le pagué" : "Lo recibí"} />
                  </div>
                </details>
              </li>
            ))}
          </Filas>
        )}
        {entregas.some((e) => e.estado !== "reportada") && (
          <details className="mt-3 text-sm">
            <summary className="flex min-h-10 cursor-pointer items-center text-texto-suave">Últimas entregas</summary>
            <ListaEntregas entregas={entregas.filter((e) => e.estado !== "reportada")} conCoach />
          </details>
        )}
      </Desplegable>

      <div className="flex items-center gap-3">
        <Link href={`/admin/cuadre?mes=${anterior}`} className="min-h-10 rounded-lg border border-[#3a3d46] px-3 py-2 text-sm text-texto no-underline">
          ←
        </Link>
        <span className="font-titulos text-2xl font-bold uppercase">{nombreMes(mes)}</span>
        {mes < hoy.mes && (
          <Link href={`/admin/cuadre?mes=${siguiente}`} className="min-h-10 rounded-lg border border-[#3a3d46] px-3 py-2 text-sm text-texto no-underline">
            →
          </Link>
        )}
        {!terminado && <span className="text-sm text-texto-suave">Mes en curso: se cuadra cuando termine.</span>}
      </div>

      <Desplegable titulo="Resumen del mes" abierto={terminado}>
        <p className="text-xs text-texto-suave">
          Comisión de sus clientes contra el dinero que cobró él. Al marcarlo cuadrado, lo que falte de ese mes se anota como entregado.
        </p>
        <ul className="mt-2 divide-y divide-[#2a2d36]">
          {coaches.map((c) => {
            const cuadre = cuadreDelMes(pagos, c.id, mes);
            const cerrado = cerrados.find((x) => x.coachId === c.id);
            const saldo = cerrado?.saldoCentavos ?? cuadre.saldoCentavos;
            return (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-semibold">
                    <span className="h-3 w-3 rounded" style={{ background: c.color }} /> Coach {c.apodo}
                  </p>
                  <p className="text-sm text-texto-suave">
                    Comisión {pesos(cuadre.comisiones.centavos)} · cobró {pesos(cuadre.cobrosEnMano.centavos)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-titulos text-2xl font-bold">{pesos(Math.abs(saldo))}</p>
                  <p className="text-xs text-texto-suave">
                    {saldo === 0 ? "Sin saldo" : saldo > 0 ? "a favor del coach" : "a favor de la administración"}
                  </p>
                </div>
                <div className="w-full sm:w-auto">
                  {cerrado ? (
                    <Estado valor="activo" texto={`cuadrado por ${cerrado.cerradoPor}`} />
                  ) : terminado ? (
                    <Formulario accion={cerrarCuadre} boton="Marcar cuadrado" variante="secundario" className="gap-2!">
                      <input type="hidden" name="coachId" value={c.id} />
                      <input type="hidden" name="mes" value={mes} />
                      <input name="nota" placeholder="Nota (opcional)" className="min-h-11 rounded-xl border border-[#2a2d36] bg-[#23262e] px-3 text-sm text-texto" />
                    </Formulario>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      </Desplegable>

    </>
  );
}
