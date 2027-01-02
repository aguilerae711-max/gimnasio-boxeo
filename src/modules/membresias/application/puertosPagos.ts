import type { Fecha } from "@/shared/domain/Fecha";
import type { CuadreCoach, PagoConfirmado, TarifaSistema } from "../domain/Cuentas";
import type { CuentaCoach, SentidoEntrega } from "../domain/Entregas";
import type { Dinero } from "@/shared/domain/Dinero";
import type { Pago } from "../domain/Pago";
import type { DatosPlan } from "../domain/Plan";

export interface ClienteParaPago {
  clienteId: string;
  /** Coach actual del cliente: le toca la comisión. */
  coachId: string;
  estado: "pendiente" | "activo" | "rechazado" | "baja";
}

export interface NuevaEntrega {
  id: string;
  coachId: string;
  sentido: SentidoEntrega;
  monto: Dinero;
  fecha: Fecha;
  estado: "reportada" | "confirmada";
  nota: string | null;
  reportadoPor: string;
}

export interface RepositorioPagos {
  planes(gimnasioId: string): Promise<DatosPlan[]>;
  guardarPlan(gimnasioId: string, plan: DatosPlan): Promise<void>;

  clienteParaPago(gimnasioId: string, clienteId: string): Promise<ClienteParaPago | null>;
  coachDelUsuario(gimnasioId: string, usuarioId: string): Promise<{ id: string } | null>;

  pago(gimnasioId: string, pagoId: string): Promise<Pago | null>;
  /** Último día pagado (confirmado) del cliente, o null. */
  finVigente(gimnasioId: string, clienteId: string): Promise<Fecha | null>;
  guardarNuevo(pago: Pago, extra: { comprobanteRuta: string | null; nota: string | null; reportadoPor: string; revisadoPor: string | null }): Promise<void>;
  guardarAnulacion(pago: Pago, revisadoPor: string): Promise<void>;
  /** Mismo cliente, monto y fecha, sin contar los rechazados: casi siempre es el mismo pago dos veces. */
  hayPagoIgual(gimnasioId: string, p: { clienteId: string; centavos: number; fechaPago: Fecha }): Promise<boolean>;
  guardarRevision(pago: Pago, revisadoPor: string): Promise<void>;

  confirmadosDelMes(gimnasioId: string, mes: string): Promise<PagoConfirmado[]>;
  cuadreCerrado(gimnasioId: string, coachId: string, mes: string): Promise<boolean>;
  cerrarCuadre(gimnasioId: string, cierre: { id: string; liquidacion: NuevaEntrega | null; coachId: string; mes: string; cuadre: CuadreCoach; nota: string | null; cerradoPor: string }): Promise<void>;

  cuentas(gimnasioId: string): Promise<Map<string, CuentaCoach>>;
  /** Revisa la cuenta y guarda sin que otra entrega se cruce. */
  guardarEntrega(gimnasioId: string, entrega: NuevaEntrega, validar: (cuenta: CuentaCoach) => void): Promise<void>;
  /** false si ya estaba revisada. */
  revisarEntrega(gimnasioId: string, entregaId: string, estado: "confirmada" | "rechazada", motivo: string | null, revisadoPor: string, hoy: Fecha): Promise<boolean>;
  /** Saldo con todo lo confirmado hasta el último día del mes, y las entregas posteriores (con el mismo signo). */
  saldoAlCierre(gimnasioId: string, coachId: string, mes: string): Promise<{ alCierre: number; despues: number; porConfirmar: boolean }>;

  tarifas(gimnasioId: string): Promise<TarifaSistema[]>;
  agregarTarifa(gimnasioId: string, tarifa: TarifaSistema & { id: string; motivo: string; creadoPor: string }): Promise<void>;
}
