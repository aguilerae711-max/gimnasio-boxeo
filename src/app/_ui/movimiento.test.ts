import { describe, expect, it } from "vitest";
import { DIBUJOS, MOVIMIENTO_FIGURA, MOVIMIENTO_PIES, type Cuadro } from "./dibujos";
import { caminoArriba, emparejar } from "./movimiento";

describe("movimiento de los dibujos", () => {
  it("todos los que tienen inicio y final se pueden mover, con el mismo número de puntos", () => {
    const pares: [string, Cuadro, Cuadro][] = Object.entries(DIBUJOS).flatMap(([k, d]) => (d.vista === "figura" && d.cuadros.length > 1 ? [[k, d.cuadros[0], d.cuadros[1]] as [string, Cuadro, Cuadro]] : []));
    pares.push(...Object.entries(MOVIMIENTO_FIGURA).map(([k, m]) => [k, m.de, m.a] as [string, Cuadro, Cuadro]));
    for (const [k, a, b] of pares) {
      const trazos = emparejar(a, b);
      expect(trazos, k).not.toBeNull();
      for (const t of trazos!) expect(t.de.split(" ").length, k).toBe(t.a.split(" ").length);
    }
  });

  it("todo movimiento propio corresponde a un dibujo", () => {
    expect([...Object.keys(MOVIMIENTO_FIGURA), ...Object.keys(MOVIMIENTO_PIES)].filter((k) => !Object.hasOwn(DIBUJOS, k))).toEqual([]);
  });

  it("la cabeza va y regresa al mismo lugar", () => {
    expect(caminoArriba([[10, 10], [30, 10]], ["M12 12 L28 12"])).toBe("M10 10 L12 12 L28 12 L30 10 L28 12 L12 12 L10 10");
  });
});
