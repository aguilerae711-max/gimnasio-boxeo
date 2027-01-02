import { describe, expect, it } from "vitest";
import { nivelDeRutina } from "./NivelDeRutina";

const importancia = new Map([["a", 3], ["b", 3], ["c", 2], ["d", 1]]);
const bloque = (tipo: string, ...ids: (string | null)[]) => ({ tipo, elementos: ids.map((ejercicioId) => ({ ejercicioId })) });

describe("nivel de la rutina", () => {
  it("suma las barras de cada pilar", () => {
    const n = nivelDeRutina([bloque("fuerza", "a", "b"), bloque("fuerza", "c"), bloque("velocidad", "d"), bloque("calentamiento", "a")], importancia);
    expect(n.pilares.map((p) => [p.pilar, p.suma, p.barras])).toEqual([["fuerza", 8, 3], ["velocidad", 1, 1], ["resistencia", 0, 0], ["estrategia", 0, 0]]);
    expect([n.total, n.nombre]).toEqual([4, "Enfocada"]);
  });
  it("repetir un ejercicio no sube el nivel y las combinaciones no cuentan", () => {
    expect(nivelDeRutina([bloque("fuerza", "a", "a", null), bloque("fuerza", "a")], importancia).pilares[0]).toMatchObject({ suma: 3, barras: 1 });
  });
  it("mezclar los cuatro pilares la hace completa", () => {
    const todo = ["a", "b", "c"];
    expect(nivelDeRutina(["fuerza", "velocidad", "resistencia", "estrategia"].map((t) => bloque(t, ...todo)), importancia)).toMatchObject({ total: 12, nombre: "Completa" });
    expect(nivelDeRutina([], importancia).nombre).toBe("Sin ejercicios");
  });
});
