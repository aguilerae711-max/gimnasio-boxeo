import { describe, expect, it } from "vitest";
import { medirPeso, medirReps, tablaDe, TABLAS_DE_NIVELES } from "./NivelesDeFuerza";

const banca = TABLAS_DE_NIVELES.banca;
const LB = 2.20462;
const conVeces = (rama: "M" | "F") => (veces: number) => medirPeso(banca, rama, { pesoKg: 80, cargaLb: 80 * LB * veces, reps: 1 }).nivel?.nombre ?? null;

describe("niveles de fuerza por peso corporal", () => {
  it("cada nivel empieza en su número y depende de la rama", () => {
    expect([0.4, 0.5, 0.99, 1, 1.25, 1.5, 1.99, 2].map(conVeces("M"))).toEqual([null, "Principiante", "Principiante", "Novato", "Intermedio", "Avanzado", "Avanzado", "Élite"]);
    expect([0.2, 0.5, 0.75, 1.45].map(conVeces("F"))).toEqual([null, "Novato", "Intermedio", "Élite"]);
  });

  it("estima la máxima con varias repeticiones y rechaza datos que no sirven", () => {
    expect(medirPeso(banca, "M", { pesoKg: 70, cargaLb: 135, reps: 6 })).toMatchObject({ maximoLb: 162, veces: 1.05 });
    expect(() => medirPeso(banca, "M", { pesoKg: 70, cargaLb: 135, reps: 11 })).toThrow(/1 a 10/);
    expect(() => medirPeso(banca, "M", { pesoKg: NaN, cargaLb: 135, reps: 5 })).toThrow(/peso corporal/);
  });

  it("por repeticiones: sin completar una no hay nivel", () => {
    const d = (rama: "M" | "F", n: number) => medirReps(TABLAS_DE_NIVELES.dominadas, rama, n)?.nombre ?? null;
    expect([0, 1, 7, 30].map((n) => d("M", n))).toEqual([null, "Principiante", "Novato", "Élite"]);
    expect([1, 6, 19].map((n) => d("F", n))).toEqual(["Novato", "Intermedio", "Élite"]);
  });

  it("todas las tablas van en orden, y un código desconocido no truena", () => {
    for (const t of Object.values(TABLAS_DE_NIVELES)) for (const r of [t.M, t.F]) expect([...r].sort((a, b) => a - b), t.nombre).toEqual([...r]);
    expect(tablaDe("toString")).toBeNull();
  });
});
