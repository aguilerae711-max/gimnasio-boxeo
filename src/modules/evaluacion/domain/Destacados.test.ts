import { describe, expect, it } from "vitest";
import { destacado, promedioCompleto } from "./Destacados";

const ev = (periodo: string, f: number, v: number, r: number, e: number | null) => ({
  periodo,
  pilares: { fuerza: f, velocidad: v, resistencia: r, estrategia: e },
});

describe("destacados (solo administración)", () => {
  it("dos meses seguidos con promedio ≥ 8.5, ningún pilar < 7 y estrategia ≥ 8", () => {
    expect(destacado([ev("2026-09", 8.8, 8.6, 8.8, 8.6), ev("2026-10", 9.2, 8.8, 9.0, 9.0)])).toEqual({
      promedio: 9,
      promedioAnterior: 8.7,
      periodo: "2026-10",
      pilares: { fuerza: 9.2, velocidad: 8.8, resistencia: 9, estrategia: 9 },
    });
  });
  it("con una sola evaluación todavía no", () => {
    expect(destacado([ev("2026-10", 9.5, 9.5, 9.5, 9.5)])).toBeNull();
  });
  it("las dos últimas deben ser de meses seguidos (también de diciembre a enero)", () => {
    expect(destacado([ev("2026-08", 9, 9, 9, 9), ev("2026-10", 9, 9, 9, 9)])).toBeNull();
    expect(destacado([ev("2026-12", 9, 9, 9, 9), ev("2027-01", 9, 9, 9, 9)])).not.toBeNull();
  });
  it("un mes anterior bajo no cuenta como sostenido", () => {
    expect(destacado([ev("2026-09", 8.2, 8.2, 8.2, 8.2), ev("2026-10", 9.2, 9.2, 9.2, 9.2)])).toBeNull();
  });
  it("un pilar débil o estrategia baja lo deja fuera aunque el promedio sea alto", () => {
    expect(destacado([ev("2026-09", 9, 9, 9, 9), ev("2026-10", 10, 10, 6.9, 10)])).toBeNull();
    expect(destacado([ev("2026-09", 9, 9, 9, 9), ev("2026-10", 9.5, 9.5, 9.5, 7.8)])).toBeNull();
  });
  it("sin los 4 pilares (evaluación parcial) no se considera", () => {
    expect(promedioCompleto({ fuerza: 9, velocidad: 9, resistencia: 9, estrategia: null })).toBeNull();
    expect(destacado([ev("2026-09", 9, 9, 9, 9), ev("2026-10", 9, 9, 9, null)])).toBeNull();
  });
});
