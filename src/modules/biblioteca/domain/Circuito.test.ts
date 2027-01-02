import { describe, expect, it } from "vitest";
import { armarCircuito, equipoEn, equipoParaElQueLlega, pasosDeCircuito, tamanos, tocaEn, type EjercicioDeParte } from "./Circuito";
import { duracion } from "./Cronometro";

const barra = { id: "b", nombre: "Barra de pesas", cantidad: 1 };
const dominadas = { id: "d", nombre: "Barra de dominadas", cantidad: 1 };
const ej = (nombre: string, equipo: EjercicioDeParte["equipo"] = null): EjercicioDeParte => ({ nombre, detalle: "", equipo });
const ritmo = { trabajo: 180, descanso: 60 };
const fuerza = [ej("Sentadilla con peso", barra), ej("Peso muerto", barra), ej("Dominadas", dominadas), ej("Press militar")];

describe("circuito por equipo limitado", () => {
  it("no hace falta si nada es limitado o si alcanza turnándose", () => {
    expect(armarCircuito([ej("Costal"), ej("Sombra")], 20)).toBeNull();
    expect(armarCircuito(fuerza, 3)).toBeNull();
    expect(armarCircuito([ej("Sentadilla con peso", { ...barra, cantidad: 3 })], 9)).toBeNull();
  });

  it("todo lo de la barra queda en una sola estación, intercalada y con relleno sin equipo", () => {
    const c = armarCircuito(fuerza, 12)!;
    expect(c.map((s) => s.equipo?.nombre ?? s.ejercicios.map((e) => e.nombre).join())).toEqual(["Barra de pesas", "Press militar", "Barra de dominadas", "Costal"]);
    expect(Math.max(...tamanos(12, c.length))).toBe(3);
  });

  it("cada ejercicio aparece una sola vez, sea cual sea el grupo", () => {
    for (let personas = 4; personas <= 40; personas++) {
      const nombres = armarCircuito([...fuerza, ej("Sombra"), ej("Costal")], personas)!.flatMap((s) => s.ejercicios.map((e) => e.nombre));
      expect(new Set(nombres).size).toBe(nombres.length);
      expect(nombres).toEqual(expect.arrayContaining(fuerza.map((e) => e.nombre)));
    }
  });

  it("cada equipo pasa por todas las estaciones y nunca se juntan dos", () => {
    for (let round = 1; round <= 4; round++) expect(new Set([0, 1, 2, 3].map((s) => equipoEn(s, round, 4))).size).toBe(4);
    expect(new Set([1, 2, 3, 4].map((r) => equipoEn(0, r, 4))).size).toBe(4);
    // El equipo 1 empieza en la primera estación y sigue en la segunda.
    expect([equipoEn(0, 1, 4), equipoEn(1, 2, 4)]).toEqual([1, 1]);
  });

  it("da vueltas completas dentro del tiempo de la parte", () => {
    for (const minutos of [20, 30, 40, 60]) {
      for (const n of [3, 4, 5]) {
        const pasos = pasosDeCircuito({ minutos, rounds: null }, n, ritmo);
        expect(pasos[0].de % n).toBe(0);
        expect(duracion(pasos)).toBeLessThanOrEqual(minutos * 60);
      }
    }
    expect(pasosDeCircuito({ minutos: 24, rounds: 6 }, 4, { trabajo: 180, descanso: 0 }).filter((p) => p.tipo === "descanso")[0].segundos).toBe(30);
  });

  it("los ejercicios de la barra se reparten entre las vueltas; en una sola vuelta van todos", () => {
    const [sBarra] = armarCircuito(fuerza, 12)!;
    expect(tocaEn(sBarra, 1, 4, 8).map((e) => e.nombre)).toEqual(["Sentadilla con peso"]);
    expect(tocaEn(sBarra, 5, 4, 8).map((e) => e.nombre)).toEqual(["Peso muerto"]);
    expect(tocaEn(sBarra, 3, 4, 4)).toHaveLength(2);
    expect(tocaEn(sBarra, 9, 4, 12)).toHaveLength(1);
  });

  it("quien llega tarde entra al equipo más corto", () => {
    expect(equipoParaElQueLlega(10, 4)).toBe(3);
    expect(tamanos(11, 4)).toEqual([3, 3, 3, 2]);
  });
});
