import { ErrorDeDominio } from "@/shared/domain/ErrorDeDominio";
import { Fecha } from "@/shared/domain/Fecha";

/** Con este dinero en la mano, o con estos días sin entregar, se le avisa al coach y a la administración. */
export const TOPE_EN_MANO_CENTAVOS = 300_000;
export const DIAS_PARA_ENTREGAR = 7;

/** a_administracion: el coach entrega lo que cobró. a_coach: la administración le paga su comisión. */
export type SentidoEntrega = "a_administracion" | "a_coach";

export interface CuentaCoach {
  coachId: string;
  comisiones: number;
  cobros: number;
  entregado: number;
  recibido: number;
  /** Entregas que reportó y la administración aún no confirma. */
  porConfirmar: number;
  /** Primer cobro en su mano después de su última entrega. */
  cobraDesde: Fecha | null;
}

/** Positivo: la administración le debe. Negativo: él debe entregar. En centavos, con todo lo confirmado hasta hoy. */
export const saldoDe = (c: Pick<CuentaCoach, "comisiones" | "cobros" | "entregado" | "recibido">) => c.comisiones - c.cobros + c.entregado - c.recibido;

export function situacionDeEntrega(c: CuentaCoach, hoy: Fecha): { saldo: number; tocaEntregar: boolean } {
  const saldo = saldoDe(c);
  const debe = Math.max(0, -saldo) - c.porConfirmar;
  const dias = c.cobraDesde ? c.cobraDesde.diasHasta(hoy) : 0;
  return { saldo, tocaEntregar: debe > 0 && (debe >= TOPE_EN_MANO_CENTAVOS || dias >= DIAS_PARA_ENTREGAR) };
}

/** Nadie entrega más de lo que debe: así un cero de más no descuadra la cuenta. */
export function validarEntrega(sentido: SentidoEntrega, centavos: number, c: CuentaCoach): void {
  const saldo = saldoDe(c);
  const maximo = sentido === "a_administracion" ? -saldo - c.porConfirmar : saldo;
  if (centavos <= 0) throw new ErrorDeDominio("entrega_cero", "El monto debe ser mayor a cero.");
  if (centavos > maximo) {
    const pesos = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" }).format(Math.max(0, maximo) / 100);
    throw new ErrorDeDominio("entrega_de_mas", maximo > 0 ? `Lo pendiente son ${pesos}.` : "No hay nada pendiente de entregar.");
  }
}

/**
 * Lo que falta liquidar de un mes que se cierra. Si después del mes ya hubo entregas, primero cubren lo de ese mes;
 * lo que sobre es de los meses siguientes y no se toca.
 */
export function porLiquidar(saldoAlCierre: number, movimientosDespues: number): number {
  if (saldoAlCierre < 0) return Math.min(0, saldoAlCierre + Math.max(0, movimientosDespues));
  return Math.max(0, saldoAlCierre + Math.min(0, movimientosDespues));
}
