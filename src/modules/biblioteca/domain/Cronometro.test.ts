import { describe, expect, it } from "vitest";
import { ajustar, duracion, pasoEn, pasosDeParte, pasosDeRounds, reloj } from "./Cronometro";

const ritmo = { trabajo: 180, descanso: 60 };

describe("cronómetro", () => {
  it("tres rounds llevan dos descansos", () => {
    const pasos = pasosDeRounds(3, ritmo);
    expect(pasos.map((p) => p.tipo)).toEqual(["trabajo", "descanso", "trabajo", "descanso", "trabajo"]);
    expect(duracion(pasos)).toBe(660);
  });

  it("dice en qué paso va y cuánto queda", () => {
    const pasos = pasosDeRounds(2, ritmo);
    expect(pasoEn(pasos, 0)).toEqual({ indice: 0, quedan: 180 });
    expect(pasoEn(pasos, 180)).toEqual({ indice: 1, quedan: 60 });
    expect(pasoEn(pasos, 419)).toEqual({ indice: 2, quedan: 1 });
    expect(pasoEn(pasos, 420)).toBeNull();
  });

  it("una parte por minutos corre de corrido", () => {
    expect(duracion(pasosDeParte({ minutos: 20, rounds: null }, ritmo))).toBe(1200);
  });

  it("al ajustar cabe en el tiempo que queda, sin quitar partes ni alargar", () => {
    const partes = [{ minutos: 40, rounds: null }, { minutos: 24, rounds: 6 }, { minutos: 10, rounds: null }];
    const pasos = (p: { minutos: number; rounds: number | null }) => pasosDeParte(p, ritmo);
    const corto = ajustar(partes, 45, pasos);
    expect(corto).toHaveLength(3);
    expect(corto.reduce((s, p) => s + duracion(pasosDeParte(p, ritmo)) / 60, 0)).toBeLessThanOrEqual(45);
    expect(corto[1].rounds).toBeGreaterThanOrEqual(1);
    expect(ajustar(partes, 120, pasos)).toEqual(partes);
  });

  it("escribe el tiempo como en el ring", () => {
    expect([reloj(180), reloj(9.2), reloj(-1)]).toEqual(["3:00", "0:10", "0:00"]);
  });
});
