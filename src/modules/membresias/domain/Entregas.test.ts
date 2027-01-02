import { describe, expect, it } from "vitest";
import { Fecha } from "@/shared/domain/Fecha";
import { porLiquidar, situacionDeEntrega, validarEntrega, type CuentaCoach } from "./Entregas";

const cuenta = (c: Partial<CuentaCoach>): CuentaCoach => ({ coachId: "mike", comisiones: 0, cobros: 0, entregado: 0, recibido: 0, porConfirmar: 0, cobraDesde: null, ...c });
const hoy = Fecha.de("2027-01-15");

describe("entregas del coach", () => {
  it("cobró $600 con 50%: se queda $300 y debe $300; lo que se le debe por otros pagos se descuenta", () => {
    expect(situacionDeEntrega(cuenta({ cobros: 60000, comisiones: 30000 }), hoy).saldo).toBe(-30000);
    expect(situacionDeEntrega(cuenta({ cobros: 60000, comisiones: 60000 }), hoy).saldo).toBe(0);
  });

  it("toca entregar a los 7 días o al juntar $3,000, sin contar lo que ya reportó", () => {
    const c = cuenta({ cobros: 60000, comisiones: 30000, cobraDesde: Fecha.de("2027-01-09") });
    expect(situacionDeEntrega(c, hoy).tocaEntregar).toBe(false);
    expect(situacionDeEntrega({ ...c, cobraDesde: Fecha.de("2027-01-08") }, hoy).tocaEntregar).toBe(true);
    expect(situacionDeEntrega({ ...c, cobros: 600000, comisiones: 300000 }, hoy).tocaEntregar).toBe(true);
    expect(situacionDeEntrega({ ...c, cobraDesde: Fecha.de("2027-01-01"), porConfirmar: 30000 }, hoy).tocaEntregar).toBe(false);
  });

  it("no se entrega ni se paga más de lo pendiente", () => {
    const debe = cuenta({ cobros: 60000, comisiones: 30000, porConfirmar: 10000 });
    expect(() => validarEntrega("a_administracion", 20000, debe)).not.toThrow();
    expect(() => validarEntrega("a_administracion", 20001, debe)).toThrow(/200/);
    expect(() => validarEntrega("a_coach", 1, debe)).toThrow(/nada pendiente/);
  });

  it("al cerrar un mes solo se liquida lo que faltaba de ese mes", () => {
    expect(porLiquidar(-20000, 0)).toBe(-20000);
    expect(porLiquidar(-20000, 5000)).toBe(-15000);
    expect(porLiquidar(-20000, 30000)).toBe(0);
    expect(porLiquidar(20000, -5000)).toBe(15000);
    expect(porLiquidar(20000, 30000)).toBe(20000);
  });
});
