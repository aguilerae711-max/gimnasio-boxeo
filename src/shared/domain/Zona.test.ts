import { describe, expect, it } from "vitest";
import { Fecha } from "./Fecha";
import { instanteEn, ZONA_PREDETERMINADA } from "./Zona";

const enJuarez = (local: string) => instanteEn(ZONA_PREDETERMINADA, local).toISOString();

describe("hora de Ciudad Juárez", () => {
  it("en invierno va 7 horas atrás de UTC y en verano 6", () => {
    expect(enJuarez("2027-01-15T18:00")).toBe("2027-01-16T01:00:00.000Z");
    expect(enJuarez("2027-07-15T18:00")).toBe("2027-07-16T00:00:00.000Z");
  });

  it("respeta el cambio de horario del 14 de marzo de 2027", () => {
    expect(enJuarez("2027-03-14T01:30")).toBe("2027-03-14T08:30:00.000Z");
    expect(enJuarez("2027-03-14T08:00")).toBe("2027-03-14T14:00:00.000Z");
  });

  it("el día cambia a la medianoche de Juárez, no a las 11 de la noche", () => {
    expect(Fecha.hoyEn(ZONA_PREDETERMINADA, instanteEn(ZONA_PREDETERMINADA, "2026-12-31T23:30")).valor).toBe("2026-12-31");
    expect(Fecha.hoyEn(ZONA_PREDETERMINADA, instanteEn(ZONA_PREDETERMINADA, "2027-01-01T00:05")).valor).toBe("2027-01-01");
  });
});
