import { describe, expect, it } from "vitest";
import { duracion, parteEnPrograma, pasoEn, pasosDeParte, pasosDeRounds, reloj, segundoDelDia } from "./Cronometro";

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

  it("dice en qué parte va el programa a cada hora y nunca pasa del fin del turno", () => {
    const partes = [{ minutos: 20 }, { minutos: 40 }, { minutos: 90 }];
    const turno = { inicio: 8 * 3600, fin: 10 * 3600 };
    expect(parteEnPrograma(partes, turno, 8 * 3600 - 1)).toBeNull();
    expect(parteEnPrograma(partes, turno, 8 * 3600)).toEqual({ indice: 0, van: 0, quedan: 1200 });
    expect(parteEnPrograma(partes, turno, 8 * 3600 + 1200)).toEqual({ indice: 1, van: 0, quedan: 2400 });
    expect(parteEnPrograma(partes, turno, 10 * 3600 - 5)).toEqual({ indice: 2, van: 3595, quedan: 5 });
    expect(parteEnPrograma(partes, turno, 10 * 3600)).toBeNull();
    expect(parteEnPrograma(partes.slice(0, 1), turno, 9 * 3600)).toBeNull();
  });

  it("lee la hora del gimnasio, no la del teléfono", () => {
    expect(segundoDelDia("America/Ciudad_Juarez", Date.UTC(2027, 0, 1, 15, 30, 5))).toBe(8 * 3600 + 30 * 60 + 5);
  });

  it("escribe el tiempo como en el ring", () => {
    expect([reloj(180), reloj(9.2), reloj(-1)]).toEqual(["3:00", "0:10", "0:00"]);
  });
});
