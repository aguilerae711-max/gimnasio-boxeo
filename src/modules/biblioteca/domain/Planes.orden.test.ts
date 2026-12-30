import { describe, expect, it } from "vitest";
import { claveTurno, nombreEnDia, ordenarPorDia, pilaresDe, siguienteNombre } from "./Planes";

const r = (nombre: string) => ({ id: nombre, nombre });

describe("orden de las rutinas", () => {
  it("van de lunes a domingo aunque el abecedario diga otra cosa", () => {
    const nombres = ["Domingo · Suave", "Jueves · Estrategia", "Lunes · Fuerza", "Libre", "Martes · Velocidad", "Miércoles · Resistencia", "Viernes · Sparring"];
    expect(ordenarPorDia(nombres.map(r)).map((x) => x.nombre)).toEqual([
      "Lunes · Fuerza", "Martes · Velocidad", "Miércoles · Resistencia", "Jueves · Estrategia", "Viernes · Sparring", "Domingo · Suave", "Libre",
    ]);
  });

  it("manda el primer día en que se usan, y el nombre solo si no se usan", () => {
    const plan = new Map([[claveTurno(5, "a"), "Costal"], [claveTurno(2, "a"), "Costal"], [claveTurno(1, "a"), "Zurdos"], [claveTurno(0, "a"), "Abdomen"]]);
    expect(ordenarPorDia(["Abdomen", "Costal", "Miércoles · Pies", "Zurdos"].map(r), plan).map((x) => x.nombre)).toEqual(["Zurdos", "Costal", "Miércoles · Pies", "Abdomen"]);
  });

  it("quita el día del nombre solo cuando coincide", () => {
    expect(nombreEnDia("Lunes · Fuerza", 1)).toBe("Fuerza");
    expect(nombreEnDia("miércoles - Pies", 3)).toBe("Pies");
    expect(nombreEnDia("Lunes · Fuerza", 2)).toBe("Lunes · Fuerza");
    expect(nombreEnDia("Lunes", 1)).toBe("Lunes");
  });

  it("junta los minutos de cada pilar, sin calentamiento ni enfriamiento salvo que no haya otro", () => {
    expect(pilaresDe([{ tipo: "calentamiento", minutos: 60 }, { tipo: "velocidad", minutos: 12 }, { tipo: "fuerza", minutos: 10 }, { tipo: "fuerza", minutos: 5 }])).toEqual([
      { tipo: "fuerza", minutos: 15 },
      { tipo: "velocidad", minutos: 12 },
    ]);
    expect(pilaresDe([{ tipo: "calentamiento", minutos: 20 }, { tipo: "enfriamiento", minutos: 5 }])).toEqual([{ tipo: "calentamiento", minutos: 20 }]);
    expect(pilaresDe([])).toEqual([]);
  });
});

describe("siguiente nombre de una rutina", () => {
  it("sube el número y se salta los que ya existen", () => {
    expect(siguienteNombre("Fuerza 1", ["Fuerza 1"])).toBe("Fuerza 2");
    expect(siguienteNombre("Lunes · Fuerza", ["fuerza 2"])).toBe("Fuerza 3");
    expect(siguienteNombre("x".repeat(60), []).length).toBeLessThanOrEqual(60);
  });
});
