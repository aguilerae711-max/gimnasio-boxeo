import { DIAS_AVISO_ANTICIPADO, situacionDePago } from "@/modules/membresias/domain/Cuentas";
import { Fecha } from "@/shared/domain/Fecha";
import { casosDeOperacion, casosDePagos } from "./contenedor";

/** Los clientes de un coach y cómo va el pago de cada uno. */
export async function situacionDeClientes(sesion: { gimnasioId: string; zonaHoraria: string; permisos: readonly string[] }, coachId: string) {
  const [clientes, periodos] = await Promise.all([
    casosDeOperacion(sesion.permisos, sesion.zonaHoraria).consultas.clientesDelCoach(sesion.gimnasioId, coachId),
    casosDePagos(sesion.permisos, sesion.zonaHoraria).consultas.periodos(sesion.gimnasioId),
  ]);
  const hoy = Fecha.hoyEn(sesion.zonaHoraria, new Date());
  return { clientes, pago: new Map(clientes.map((c) => [c.clienteId, situacionDePago(periodos.get(c.clienteId) ?? [], hoy)])) };
}

type Situacion = Awaited<ReturnType<typeof situacionDeClientes>>;

/** A quién avisarle: una semana antes de vencer y hasta dos semanas después. */
export function porVencerDe(clientes: Situacion["clientes"], pago: Situacion["pago"]) {
  return clientes
    .filter((c) => c.estado === "activo")
    .map((c) => ({ ...c, ...pago.get(c.clienteId)! }))
    .filter((c): c is typeof c & { dias: number } => c.dias !== null && c.dias <= DIAS_AVISO_ANTICIPADO && c.dias > -14)
    .sort((a, b) => a.dias - b.dias);
}
