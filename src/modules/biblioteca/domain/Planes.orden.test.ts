import { describe, expect, it } from "vitest";
import { claveTurno, enfoquePrincipal, nombreEnDia, ordenarPorDia, siguienteNombre } from "./Planes";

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

  it("el enfoque es el pilar con más minutos, sin calentamiento ni enfriamiento", () => {
    expect(enfoquePrincipal([{ tipo: "calentamiento", minutos: 60 }, { tipo: "fuerza", minutos: 10 }, { tipo: "velocidad", minutos: 12 }, { tipo: "fuerza", minutos: 5 }])).toBe("fuerza");
    expect(enfoquePrincipal([{ tipo: "calentamiento", minutos: 20 }])).toBe("calentamiento");
  });
});

describe("siguiente nombre de una rutina", () => {
  it("sube el número y se salta los que ya existen", () => {
    expect(siguienteNombre("Fuerza 1", ["Fuerza 1"])).toBe("Fuerza 2");
    expect(siguienteNombre("Lunes · Fuerza", ["lunes · fuerza 2"])).toBe("Lunes · Fuerza 3");
    expect(siguienteNombre("x".repeat(60), []).length).toBeLessThanOrEqual(60);
  });
});
