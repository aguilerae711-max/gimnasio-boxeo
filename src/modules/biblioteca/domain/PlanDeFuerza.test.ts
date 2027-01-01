import { describe, expect, it } from "vitest";
import { bloqueDeFuerza, DIAS_DE_FUERZA } from "./PlanDeFuerza";

describe("días de fuerza", () => {
  it("se vuelven un bloque y omiten lo que no está en la biblioteca", () => {
    const [a] = DIAS_DE_FUERZA;
    const b = bloqueDeFuerza(a, [{ id: "x", nombre: "Sentadilla con peso" }]);
    expect(b).toMatchObject({ tipo: "fuerza", minutos: 50, elementos: [{ ejercicioId: "x", detalle: "4 × 5, descanso 2.5 min" }] });
  });
});
