import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { armarHorario, type DatosDelHorario } from "./HorarioDelDia";

const datos: DatosDelHorario = {
  abre: true,
  turnos: [
    { inicio: "08:00", fin: "10:00", coach: "Coach B", clientes: 0, rutina: null, partes: [] },
    {
      inicio: "18:00",
      fin: "20:00",
      coach: "Coach A",
      clientes: 5,
      rutina: "Miércoles · Resistencia",
      partes: [
        { tipo: "calentamiento", minutos: 20, rounds: null, ejercicios: ["Trote", "Movilidad articular"] },
        { tipo: "resistencia", minutos: 90, rounds: 10, ejercicios: ["Costal"] },
        // Se pasa del turno: se corta a la hora de salida.
        { tipo: "enfriamiento", minutos: 25, rounds: null, ejercicios: [] },
      ],
    },
  ],
};
const horario = (d = datos) => JSON.parse(JSON.stringify(armarHorario(d, "2027-03-31", "America/Ciudad_Juarez", new Date("2027-04-01T00:20:00.500Z"))));

describe("contrato v1 del horario", () => {
  it("es idéntico al ejemplo guardado: si esto falla, el cambio debe salir como v2", () => {
    expect(horario()).toEqual(JSON.parse(readFileSync(join(__dirname, "contrato-horario-v1.json"), "utf8")));
  });

  it("un día cerrado no lleva turnos", () => {
    expect(horario({ ...datos, abre: false })).toMatchObject({ abre: false, turnos: [] });
  });
});
