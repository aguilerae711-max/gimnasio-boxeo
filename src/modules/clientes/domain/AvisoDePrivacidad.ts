/**
 * Aviso de privacidad que acepta cada cliente. BORRADOR: falta que lo revise un abogado.
 * Al cambiar el texto se cambia la versión, y la app vuelve a pedir la aceptación.
 */
export const AVISO_VIGENTE = "borrador-2";

/** Datos de quien responde por la información. Los da el dueño del gimnasio; mientras falten, la página lo dice. */
export const RESPONSABLE: { nombre: string | null; domicilio: string | null; contacto: string | null } = {
  nombre: null,
  domicilio: null,
  contacto: null,
};

export const AVISO: { titulo: string; parrafos: string[] }[] = [
  {
    titulo: "Qué datos guardamos",
    parrafos: [
      "Para tu cuenta: nombre, correo, teléfono, fecha de nacimiento y tu contraseña protegida (nadie puede leerla).",
      "Para tu entrenamiento: coach, horario, pagos y sus comprobantes, resultados de tus evaluaciones. Si haces sparring, la foto de tu permiso firmado.",
      "Datos sensibles: peso, estatura, y las lesiones o condiciones médicas que tú decidas escribir. También tu contacto de emergencia y, si eres menor de edad, el de tu madre, padre o tutor.",
    ],
  },
  {
    titulo: "Para qué los usamos",
    parrafos: [
      "Para darte el servicio: registrarte, asignarte coach y horario, llevar tus pagos, medir tu avance y cuidar tu salud al entrenar o en una emergencia.",
      "Para avisarte de tu membresía y del gimnasio. No los usamos para publicidad de terceros ni los vendemos.",
    ],
  },
  {
    titulo: "Quién los ve",
    parrafos: [
      "Tú, tu coach y la administración del gimnasio, cada quien lo que necesita. Quien da mantenimiento al sistema puede verlos solo para resolver problemas.",
      "Se guardan en servicios de cómputo contratados para operar la app, que pueden estar fuera de México. Las notas médicas y los contactos de emergencia se guardan cifrados.",
    ],
  },
  {
    titulo: "Menores de edad",
    parrafos: [
      "Si tienes menos de 18 años, tu madre, padre o tutor debe autorizar tu registro y entregar su autorización firmada antes de que se apruebe.",
    ],
  },
  {
    titulo: "Tus derechos",
    parrafos: [
      "Puedes pedir ver tus datos, corregirlos, que se eliminen, oponerte a algún uso o retirar tu autorización. Pídelo a la administración del gimnasio.",
      "Algunos registros, como los pagos, se conservan el tiempo que obliguen las leyes. Las copias de respaldo se borran a los 90 días.",
      "Si este aviso cambia, la app te lo mostrará para que lo aceptes de nuevo.",
    ],
  },
];
