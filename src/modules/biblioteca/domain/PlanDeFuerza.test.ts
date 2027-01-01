import { describe, expect, it } from "vitest";
import { bloqueDeFuerza, DIAS_DE_FUERZA, INDICES_DE_FUERZA, medirDominadas, medirFuerza } from "./PlanDeFuerza";

const banca = INDICES_DE_FUERZA.find((i) => i.codigo === "banca")!;
const LB = 2.20462;
const conVeces = (veces: number) => medirFuerza(banca, { pesoKg: 80, cargaLb: 80 * LB * veces, reps: 1 }).nivel;

describe("índices de fuerza", () => {
  it("cada nivel empieza en su número; entre dos rangos se queda en el de abajo y élite es por arriba", () => {
    expect([0.4, 0.5, 0.9, 1, 1.2, 1.25, 1.75, 1.76].map(conVeces)).toEqual([null, "Principiante", "Principiante", "Intermedio", "Intermedio", "Alto", "Alto", "Élite"]);
  });

  it("estima la máxima con varias repeticiones", () => {
    expect(medirFuerza(banca, { pesoKg: 70, cargaLb: 135, reps: 6 })).toEqual({ maximoLb: 162, veces: 1.05, nivel: "Intermedio" });
    expect(medirFuerza(banca, { pesoKg: 70, cargaLb: 135, reps: 1 }).maximoLb).toBe(135);
  });

  it("rechaza datos que no sirven para estimar", () => {
    expect(() => medirFuerza(banca, { pesoKg: 70, cargaLb: 135, reps: 11 })).toThrow(/1 a 10/);
    expect(() => medirFuerza(banca, { pesoKg: NaN, cargaLb: 135, reps: 5 })).toThrow(/peso corporal/);
    expect(() => medirFuerza(banca, { pesoKg: 70, cargaLb: 0, reps: 5 })).toThrow(/libras/);
  });

  it("dominadas: por repeticiones o por peso extra", () => {
    const d = (reps: number, extraLb = 0) => medirDominadas({ pesoKg: 80, reps, extraLb });
    expect([0, 1, 7, 8, 15, 20, 21].map((n) => d(n))).toEqual([null, "Principiante", "Principiante", "Intermedio", "Alto", "Alto", "Élite"]);
    expect(d(3, 45)).toBe("Alto");
    expect(d(25, 45)).toBe("Élite");
    expect(d(1, 90)).toBe("Élite");
    expect(d(0, 90)).toBeNull();
  });
});

describe("días de fuerza", () => {
  it("se vuelven un bloque y omiten lo que no está en la biblioteca", () => {
    const [a] = DIAS_DE_FUERZA;
    const b = bloqueDeFuerza(a, [{ id: "x", nombre: "Sentadilla con peso" }]);
    expect(b).toMatchObject({ tipo: "fuerza", minutos: 50, elementos: [{ ejercicioId: "x", detalle: "4 × 5, descanso 2.5 min" }] });
  });
});
