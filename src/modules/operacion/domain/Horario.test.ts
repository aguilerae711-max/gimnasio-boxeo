import { describe, expect, it } from "vitest";
import { Fecha } from "@/shared/domain/Fecha";
import { Horario, listaDeDias, horaEn, momentoDelTurno, porHorario } from "./Horario";
import { perfilCliente } from "./Perfiles";

const franjas = [
  { id: "f08", inicio: "08:00", fin: "10:00" },
  { id: "f18", inicio: "18:00", fin: "20:00" },
];
const horario = new Horario([1, 2, 3, 4, 5], franjas, [
  { id: "a1", coachId: "mike", franjaId: "f18", diaSemana: 1, cupoMax: null },
  { id: "a2", coachId: "mike", franjaId: "f18", diaSemana: 3, cupoMax: null },
  { id: "a3", coachId: "chato", franjaId: "f18", diaSemana: 1, cupoMax: 12 },
]);

describe("Horario", () => {
  it("deja varios coaches en la misma celda", () => {
    expect(() => horario.validarNueva({ coachId: "ivan", franjaId: "f18", diaSemana: 1, cupoMax: null })).not.toThrow();
  });

  it("no repite al mismo coach en la misma celda", () => {
    expect(() => horario.validarNueva({ coachId: "mike", franjaId: "f18", diaSemana: 1, cupoMax: null })).toThrow(/ya tiene ese turno/);
  });

  it("no asigna en días que el gimnasio no abre", () => {
    expect(() => horario.validarNueva({ coachId: "mike", franjaId: "f08", diaSemana: 6, cupoMax: null })).toThrow(/no abre el sábado/);
  });

  it("valida el cupo", () => {
    expect(() => horario.validarNueva({ coachId: "ivan", franjaId: "f08", diaSemana: 2, cupoMax: 0 })).toThrow(/cupo/);
  });

  it("sabe qué días da clase un coach en una franja", () => {
    expect(horario.diasDe("mike", "f18")).toEqual([1, 3]);
    expect(listaDeDias(horario.diasDe("mike", "f18"))).toBe("Lunes y Miércoles");
    expect(listaDeDias([1, 3, 5])).toBe("Lunes, Miércoles y Viernes");
    expect(listaDeDias([1, 2, 3, 4, 5])).toBe("Lunes a Viernes");
  });
});

describe("varios turnos al día", () => {
  it("se ordenan por horario y juntan a los coaches que coinciden", () => {
    const t = (inicio: string, fin: string, coach: string) => ({ inicio, fin, coach });
    const r = porHorario([t("18:00", "20:00", "Mike"), t("08:00", "10:00", "Chato"), t("18:00", "20:00", "Chato")]);
    expect(r.map((h) => [h.inicio, h.turnos.map((x) => x.coach)])).toEqual([["08:00", ["Chato"]], ["18:00", ["Mike", "Chato"]]]);
  });

  it("dice si un turno va, sigue o terminó, con la hora de Juárez", () => {
    const turno = { inicio: "18:00", fin: "20:00" };
    expect(["17:59", "18:00", "19:59", "20:00"].map((h) => momentoDelTurno(turno, h))).toEqual(["sigue", "ahora", "ahora", "termino"]);
    expect(horaEn("America/Ciudad_Juarez", new Date("2026-12-30T01:05:00Z"))).toBe("18:05");
    expect(horaEn("America/Ciudad_Juarez", new Date("2026-12-30T07:00:00Z"))).toBe("00:00");
  });
});

describe("perfil del cliente", () => {
  const hoy = Fecha.de("2026-11-02");

  it("acepta campos vacíos y limpia espacios", () => {
    expect(perfilCliente({ fechaNacimiento: "", contactoEmergencia: "  Mamá 5512345678 ", notasMedicas: " " }, hoy)).toEqual({
      fechaNacimiento: null,
      contactoEmergencia: "Mamá 5512345678",
      notasMedicas: null,
      tutor: null,
    });
  });

  it("a un menor de edad le pide su tutor, hasta el día que cumple 18", () => {
    const con = (fechaNacimiento: string, tutor: string) => perfilCliente({ fechaNacimiento, contactoEmergencia: "", notasMedicas: "", tutor }, hoy).tutor;
    expect(() => con("2008-11-03", "")).toThrow(/menor de edad/);
    expect(() => con("2008-11-03", "Rosa sin teléfono")).toThrow(/teléfono/);
    expect(con("2008-11-03", " Rosa López  55 1234 5678 ")).toBe("Rosa López 55 1234 5678");
    expect(con("2008-11-02", "")).toBeNull();
  });

  it("rechaza fechas de nacimiento imposibles", () => {
    expect(() => perfilCliente({ fechaNacimiento: "2025-01-01", contactoEmergencia: "", notasMedicas: "" }, hoy)).toThrow(/nacimiento/);
  });
});
