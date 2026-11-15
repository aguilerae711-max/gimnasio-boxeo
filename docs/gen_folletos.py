"""Folletos de capacitación (v0.19.0).
Uso: python docs/gen_folletos.py docs
  -> Folleto_Coaches_y_Clientes.pdf (para entregar) y Folleto_Administracion.pdf (uso interno)."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from pdf_comun import Documento  # noqa: E402

SALIDA = sys.argv[1] if len(sys.argv) > 1 else "docs"
VERSION = "v0.20.0"
FECHA = "noviembre de 2026"
LOGO = os.path.join(os.path.dirname(__file__), "..", "public", "marca", "diamante-boxing-club.png")
A = [1.55, 4.45]  # anchos: elemento | qué hace


def pantalla(d, numero, nombre, ruta, filas, nota=None):
    d.h3(f"{numero} · {nombre} <font color='#777777' size='8'>({ruta})</font>")
    d.tabla([["Elemento", "Qué hace"]] + filas, A)
    if nota:
        d.nota(nota)


def comun(d, para_admin=False):
    d.h2("Entrar y tu cuenta")
    d.tabla([
        ["Elemento", "Qué hace"],
        ["Enlace de activación", "La administración te lo manda por WhatsApp. Sirve una vez y vence en 72 horas. Ahí eliges un "
         "usuario corto (o tu correo) y una contraseña de al menos 10 caracteres."],
        ["Entrar", "Con tu usuario o correo y tu contraseña, desde cualquier celular. Si la olvidas, pide un enlace nuevo a la administración."],
        ["Tu inicial (arriba a la derecha)", "Abre el menú de tu cuenta: <b>Mi cuenta</b> (tus datos), <b>Ayuda</b> (instructivo "
         "por rol), <b>Cambiar a</b> / <b>+ Agregar otra cuenta</b> (varias cuentas en el mismo celular, sin contraseña al cambiar) y <b>Salir</b>."],
        ["Menú", "Arriba, por rol: <b>Administro</b>, <b>Doy clases</b> o <b>Entreno</b>. Si tienes más de un rol, eliges cuál "
         "usar; la app recuerda el último. Debajo, las opciones de ese rol; algunas se abren en sub-pestañas."],
        ["Desplegables", "Las secciones con flecha se abren y cierran con un toque para que la pantalla quede limpia."],
    ], A)


# ======================================================================================================
# 1. Coaches y clientes (para entregar)
# ======================================================================================================
d = Documento(os.path.join(SALIDA, "Folleto_Coaches_y_Clientes.pdf"), "Guía de la app · Coaches y clientes",
              f"Diamante Boxing Club · Guía de la app para coaches y clientes · {VERSION} · {FECHA}")
d.portada(
    "Guía de la app",
    "Diamante Boxing Club · Coaches y clientes",
    "Qué hace cada elemento de la app y hasta dónde llega cada rol",
    ["1. Cómo está organizada", "2. Portada pública (sin cuenta)", "3. Entrar y tu cuenta", "4. Coach (Doy clases)",
     "5. Cliente (Entreno)", "6. Los tests y tu calificación", "7. Instructivo de cada test", "8. Procesos del mes",
     "9. Quién ve qué"],
    f"Versión de la app: {VERSION}. Lo que no aparece en tu menú no es parte de tu rol.",
    logo=LOGO,
)

d.h1("1. Cómo está organizada")
d.p("La app sigue la estructura del gimnasio, de arriba hacia abajo. Cada nivel ve lo suyo y lo de quienes dependen de él.")
d.codigo(
    "Administración        aprueba, cobra, asigna horarios, evalúa y publica\n"
    "+-- Coach             da sus turnos, arma rutinas y su plan, reporta pagos\n"
    "    +-- Cliente       ve sus días pagados, su rutina, su peso y su mejora"
)
d.tabla([
    ["Rol", "Menú", "Alcance"],
    ["Coach", "Doy clases: Hoy · Entrenamiento (Rutinas, Mi plan, Biblioteca, Resultados) · Mis pagos · Novedades",
     "Solo <b>sus</b> clientes y <b>sus</b> turnos. No ve clientes de otros coaches ni el dinero del gimnasio."],
    ["Cliente", "Entreno: Hoy · Mi progreso · Novedades",
     "Solo <b>sus</b> datos: días pagados, coach y horario, rutina del día, peso, división y calificaciones."],
], [0.9, 2.7, 2.4])

d.h1("2. Portada pública (sin cuenta)")
d.p("Es la primera pantalla al abrir la dirección de la app. La ve cualquier persona, sin entrar. No muestra datos de clientes.")
pantalla(d, "2.1", "Portada", "dirección principal de la app", [
    ["Marca", "Logotipo, nombre, eslogan y frase del gimnasio."],
    ["Entrar", "Para quien ya tiene cuenta (cliente, coach o administración)."],
    ["Registrarme como cliente", "Lleva al registro: elige a su coach («¿Quién es tu coach?») y llena sus datos. "
     "Si llegó con el enlace de un coach, ese coach ya viene elegido."],
    ["Quiero ser coach", "Formulario con experiencia y disponibilidad. Llega a la administración, que lo contacta por WhatsApp."],
    ["Clase de prueba gratis", "Desplegable «¿Nunca has entrenado aquí?»: nombre, WhatsApp, horario que prefiere y comentario "
     "opcional. La administración le escribe por WhatsApp para agendarla."],
    ["Novedades", "Solo las publicaciones marcadas como públicas (eventos, felicitaciones, avisos), sin datos personales."],
])
d.h3("Registro de un cliente")
d.tabla([
    ["Paso", "Detalle"],
    ["Datos", "Nombre, correo, teléfono, rama (femenil o varonil) y contraseña de al menos 10 caracteres. Peso y estatura son "
     "opcionales y pueden ser aproximados."],
    ["Aceptar", "Reglamento y responsiva."],
    ["Resultado", "Queda <b>por aprobar</b>. Cuando la administración recibe la responsiva firmada y lo aprueba, ve su pantalla completa."],
], A)
d.nota("Para invitar: el coach comparte su enlace desde Hoy → Invitar a un cliente; quien venga a una clase de prueba también puede registrarse después.")

d.h1("3. Entrar y tu cuenta")
comun(d)
d.h3("Mi cuenta")
d.tabla([
    ["Elemento", "Qué hace"],
    ["Cómo entras", "Cambiar tu usuario corto."],
    ["Mis datos y salud", "Fecha de nacimiento, rama (femenil o varonil, define la división de peso), contacto de emergencia y "
     "notas médicas. Las notas se guardan cifradas: solo las ven el coach del cliente y la administración."],
    ["Como coach", "Solo coaches: especialidad y presentación corta."],
], A)

# ---- Coach -------------------------------------------------------------------------------------------
d.salto()
d.h1("4. Coach · Doy clases")
d.recuadro("Alcance del coach", "Ve sus turnos y la rutina de cada uno, la lista de <b>sus</b> clientes con sus días pagados, "
           "contacto de emergencia y resultados. Arma rutinas y su plan del mes, reporta pagos y ve su comisión. "
           "<b>No puede</b>: aprobar clientes, confirmar pagos, cambiar horarios, evaluar ni ver a clientes de otros coaches.")
pantalla(d, "4.1", "Hoy", "Doy clases → Hoy", [
    ["Turno de hoy", "Tu turno del día con su rutina y los clientes asignados."],
    ["Por vencer", "Clientes cuya membresía vence en los próximos <b>7 días</b>, con botón de <b>WhatsApp</b> y mensaje listo para avisarles."],
    ["Mis clientes", "Tus clientes con sus días pagados. <b>Emergencia y salud</b> abre su contacto de emergencia y notas médicas."],
    ["Mis turnos de la semana", "Cada turno de la semana y la rutina que le toca según tu plan."],
    ["Invitar a un cliente", "Tu enlace de registro: tócalo para mandarlo por WhatsApp o copiarlo. Quien se registra con él "
     "queda como tu cliente, «por aprobar» hasta que la administración lo apruebe."],
])
pantalla(d, "4.2", "Rutinas", "Entrenamiento → Rutinas", [
    ["Nueva rutina", "Lo que harás en un turno de 2 horas, por <b>bloques de pilar</b>: calentamiento, fuerza, velocidad, "
     "resistencia, estrategia y enfriamiento."],
    ["Duración del bloque", "<b>Por tiempo</b> (minutos) o <b>por rounds</b> (1 round = 3 min de trabajo + 1 de descanso = 4 min). "
     "Uno u otro, no los dos."],
    ["Ejercicios", "Cada bloque sugiere los ejercicios de su pilar, de la biblioteca."],
    ["Nota para clientes", "Texto corto que el cliente ve junto a la rutina del día."],
    ["Barra de minutos", "Cuánto llevas; la rutina no puede pasar de 120 minutos."],
])
pantalla(d, "4.3", "Mi plan", "Entrenamiento → Mi plan", [
    ["¿Qué harás en cada turno?", "Eliges una rutina para cada uno de tus turnos del mes."],
    ["Guardar borrador / Enviar", "Guardas mientras armas; al terminar lo envías a la administración para aprobación."],
    ["Cambios pedidos", "Si la administración pide cambios, ves su comentario; corriges y reenvías. Mientras, sigue vigente tu plan aprobado anterior."],
    ["Sí, mantenerlo", "Desde el día 25, si tu plan es fijo, un toque lo deja aprobado para el mes siguiente."],
    ["Historial", "Tus planes anteriores y su estado."],
])
pantalla(d, "4.4", "Biblioteca", "Entrenamiento → Biblioteca", [
    ["Golpes", "Cada golpe con su número oficial, sus otros nombres y una ilustración de su trayectoria."],
    ["Ejercicios", "Ejercicios por pilar con su ejecución y errores comunes."],
    ["Proponer ejercicio", "Si usas uno que no está, lo propones con nombre y descripción: lo usas de inmediato y la "
     "administración lo formaliza. Si la app avisa que se parece a otro, revisa antes de marcar «Es distinto»."],
])
pantalla(d, "4.5", "Resultados", "Entrenamiento → Resultados", [
    ["Mis clientes", "Última evaluación de cada cliente por pilar (1 al 10) y su división."],
    ["Tu resultado del mes", "Promedio por pilar de tus clientes evaluados y cobertura (cuántos de tus activos se evaluaron). "
     "Cuenta el <b>avance</b> de cada cliente, no su nivel."],
])
pantalla(d, "4.6", "Mis pagos", "Doy clases → Mis pagos", [
    ["Reportar pago", "Eliges cliente y plan (el monto se llena solo y se puede corregir), indicas si te pagó a ti o en la "
     "administración y tomas foto del comprobante. Queda <b>por confirmar</b>."],
    ["Pagos recientes", "Tus reportes y su estado: por confirmar, confirmado o rechazado (con motivo)."],
    ["Resumen del mes", "Una línea con tu comisión según tus clientes con pago confirmado."],
], nota="La comisión se suma cuando la administración confirma el pago. Si cobraste dinero tú, se cuadra a fin de mes.")
pantalla(d, "4.7", "Novedades", "Doy clases → Novedades", [
    ["Publicaciones", "Avisos, eventos, sparrings y felicitaciones del gimnasio. El número junto a Novedades son las nuevas."],
    ["Inscribirme", "En eventos con cupo, mientras haya lugares. Se puede cancelar antes de que empiece."],
])

# ---- Cliente -----------------------------------------------------------------------------------------
d.salto()
d.h1("5. Cliente · Entreno")
d.recuadro("Alcance del cliente", "Ve solo lo suyo: días pagados, su coach y horario, la rutina del día, su peso y división, "
           "su calificación por pilar y su mejora. Decide qué días va a entrenar. <b>No ve</b> datos de otros clientes, "
           "los tests individuales ni comentarios internos.")
pantalla(d, "5.1", "Hoy", "Entreno → Hoy", [
    ["Aviso de vencimiento", "Aparece cuando a su membresía le quedan 1–2 días o ya venció."],
    ["Tu membresía", "Anillo con los días que le quedan pagados, estado (al corriente, por vencer, vencida) y fecha de vencimiento."],
    ["Coach y horario", "Su coach y su franja horaria."],
    ["Tu peso", "Peso actual, <b>división</b> con su rama y su límite (ej. «Ligero · Femenil · hasta 61.2 kg»), cambio desde su "
     "inicio y desde el último pesaje, y gráfica. Si falta su rama, le pide indicarla en Mi cuenta."],
    ["Rutina de hoy", "La rutina que preparó su coach, en los días que hay clase."],
    ["Calendario", "Los días pagados del mes y el día que vence."],
    ["Tus pilares", "Calificación promedio (1 al 10) y cuánto ha subido desde su inicio. Botón <b>Ver mi mejora</b>."],
])
pantalla(d, "5.2", "Mi progreso", "Entreno → Mi progreso", [
    ["Tu mejora", "Primera evaluación contra la última: promedio y cada pilar (ej. Fuerza 6.0 → 8.8 ▲ 2.8), con la gráfica mes a mes."],
    ["Peso y división", "Peso, división, cambio desde su inicio, gráfica y todos los pesajes. El peso <b>no</b> cuenta en la calificación."],
    ["Tu última evaluación", "Radar de los 4 pilares: dorado = élite (10), punteado = su inicio."],
    ["Historial mes a mes", "Tabla de calificaciones por mes, con peso y división."],
])
pantalla(d, "5.3", "Novedades", "Entreno → Novedades", [
    ["Publicaciones", "Igual que el coach: avisos, eventos, sparrings, felicitaciones (las suyas, destacadas en verde) e inscripción a eventos."],
])

# ---- Tests -------------------------------------------------------------------------------------------
d.salto()
d.h1("6. Los tests y tu calificación")
d.p("La evaluación mide cuatro pilares del boxeo con pruebas cortas y siempre iguales, para que cada mes se compare contra "
    "el mismo estándar. El resultado no es un examen para aprobar o reprobar: es un <b>mapa de dónde estás</b> y de qué "
    "conviene entrenar para mejorar.")
d.tabla([
    ["Concepto", "Regla"],
    ["Cuándo", "Una evaluación <b>inicial</b> al empezar (tu punto de partida) y una <b>mensual</b>. La aplica la administración."],
    ["Antes de empezar", "Check-in: si hay lesión o dolor no se evalúa ese día y se reprograma. Se pesa en la misma báscula "
     "(peso y división del mes)."],
    ["Escala", "Del 1 al 10, como en la escuela: <b>6 aprueba</b>, 8.5 es nivel avanzado y <b>10 es nivel élite</b> para tu rama."],
    ["Rama", "Las referencias son distintas para femenil y varonil."],
], A)

d.h2("Las pruebas de cada pilar")
d.tabla([
    ["Pilar", "Prueba", "Qué se hace", "Qué se mide", "Peso"],
    ["Fuerza", "Salto horizontal", "Salto con pies juntos desde parado. 3 intentos.", "Mejor distancia (cm)", "50%"],
    ["", "Flexiones con despegue 30 s", "Flexiones despegando las manos; solo cuentan las válidas.", "Repeticiones válidas", "50%"],
    ["Velocidad", "Sprint en costal 6 s", "Rectos alternados lo más rápido posible. 2 intentos.", "Golpes (cross × 2)", "60%"],
    ["", "Cuadrantes 15 s", "Tocar 4 cuadrantes marcados en el piso, en orden. 2 intentos.", "Toques limpios − pisadas", "40%"],
    ["Resistencia", "Drop-off (3 asaltos)", "Sprint de golpes en el asalto 1 y en el 3.", "Retención: G3 ÷ G1 × 100 (%)", "60%"],
    ["", "Recuperación cardíaca", "Pulso al terminar el asalto 3 y a los 60 s (con pulsómetro).", "Cuánto baja el pulso (lpm)", "40%"],
    ["Estrategia", "Escenario A · Presión (2 min)", "El compañero avanza sin golpear: salir de cuerdas, ángulos, fintas.",
     "Conductas: 0 no, 1 a veces, 2 consistente", "Táctica 50%"],
    ["", "Escenario B · Jab (2 min)", "El compañero lanza un jab cada 2–3 s: mentón, contragolpe, retorno a guardia.",
     "Conductas: 0, 1 o 2", "Adaptab. 50%"],
], [0.85, 1.35, 1.95, 1.25, 0.6])
d.nota("Estrategia se hace con careta y guantes de 16 oz. Si no hay pulsómetro, la recuperación cardíaca se omite y el pilar se calcula con el drop-off.")

d.h2("De tu resultado a tu calificación")
d.pasos([
    "Cada resultado se compara con <b>referencias de tu rama</b>: un valor que vale 5, uno que vale 7, uno que vale 8.5 y la "
    "<b>meta élite</b> que vale 10. Entre ellos la calificación sube en línea recta; arriba de la élite es 10.",
    "Cada <b>pilar</b> es el promedio de sus pruebas según su peso (por ejemplo, fuerza = 50% salto + 50% flexiones).",
    "Tu <b>calificación general</b> es el promedio de los cuatro pilares. Tu peso no cuenta en ella.",
])
d.h3("Ejemplo (rama femenil)")
d.tabla([
    ["Prueba", "Resultado", "Referencias (5 · 7 · 8.5 · 10)", "Calificación"],
    ["Salto horizontal", "185 cm", "150 · 170 · 190 · 210 cm", "8.1"],
    ["Flexiones con despegue", "18", "9 · 13 · 17 · 24", "8.7"],
    ["<b>Fuerza</b> (50% + 50%)", "", "", "<b>8.4</b>"],
], [1.7, 0.9, 2.3, 1.1])
d.h3("Referencias de cada prueba")
d.tabla([
    ["Prueba", "Varonil (5 · 7 · 8.5 · élite)", "Femenil (5 · 7 · 8.5 · élite)"],
    ["Salto horizontal (cm)", "190 · 210 · 230 · 260", "150 · 170 · 190 · 210"],
    ["Flexiones con despegue 30 s", "16 · 21 · 25 · 32", "9 · 13 · 17 · 24"],
    ["Sprint en costal 6 s (golpes)", "28 · 32 · 36 · 48", "24 · 28 · 32 · 42"],
    ["Cuadrantes 15 s (toques)", "20 · 24 · 28 · 34", "19 · 23 · 27 · 32"],
    ["Drop-off (% de retención)", "77 · 82 · 87 · 95", "77 · 82 · 87 · 95"],
    ["Recuperación cardíaca (lpm)", "25 · 33 · 40 · 55", "25 · 33 · 40 · 55"],
    ["Estrategia (rúbrica)", "Calificación directa de 0 a 10", "Calificación directa de 0 a 10"],
], [2.2, 1.9, 1.9])
d.nota("Las metas élite salen de normas publicadas cuando existen (salto, velocidad de golpeo, recuperación cardíaca); "
       "las demás son referencias del gimnasio y se ajustarán con más datos.")

d.h2("Cómo usarla para mejorar")
d.tabla([
    ["Quién", "Qué hacer con la calificación"],
    ["Cliente", "En <b>Mi progreso → Tu mejora</b> ves cada pilar de tu inicio a hoy y tu historial mes a mes. El pilar más "
     "bajo es tu prioridad: díselo a tu coach y pídele más trabajo en ese bloque. Compara siempre contra <b>ti mismo</b>, no contra otros."],
    ["Coach", "En <b>Resultados</b> ves el pilar más bajo de cada cliente y el promedio de tu grupo. En <b>Rutinas</b>, dale más "
     "minutos o rounds al bloque de ese pilar; en la siguiente evaluación mensual ves si funcionó."],
], A)
d.tabla([
    ["Si el pilar bajo es…", "Se trabaja en el bloque de…", "Para subir en…"],
    ["Fuerza", "Fuerza: potencia de piernas y empuje explosivo", "Salto horizontal, flexiones con despegue"],
    ["Velocidad", "Velocidad: manos rápidas y pies", "Sprint en costal, cuadrantes"],
    ["Resistencia", "Resistencia: asaltos a ritmo sostenido y recuperación", "Drop-off, recuperación cardíaca"],
    ["Estrategia", "Estrategia: sparring dirigido con los escenarios", "Táctica y adaptabilidad"],
], [1.4, 2.6, 2.0])
d.nota("Se mide el avance de cada quien: un principiante que sube 2 puntos tiene tanto mérito como un avanzado cerca del 10. "
       "Si alguien regresa tras 3 meses o más, o de una lesión, la administración reinicia su punto de partida.")

# ---- Instructivo de cada test ------------------------------------------------------------------------
d.salto()
d.h1("7. Instructivo de cada test")
d.p("Las pruebas se hacen en este orden, el mismo día, con la app abierta en la pantalla de evaluación (cronómetro y "
    "contador en pantalla). Para que el mes siguiente se compare igual: mismo equipo, misma báscula, mismo calentamiento.")
d.tabla([
    ["Antes de empezar", "Detalle"],
    ["Check-in", "Preguntar por lesión o dolor, si durmió bien y si comió en las últimas 3 horas. Con lesión o dolor <b>no se evalúa</b>: queda no apto y se reprograma."],
    ["Pesaje", "En la misma báscula, con ropa de entrenamiento y sin guantes. La estatura solo si cambió."],
    ["Calentamiento", "10 minutos, siempre igual: movilidad, cuerda o sombra suave y unos rectos al costal sin llegar a cansarse."],
    ["Intento nulo", "Si un intento no vale (resbalón, mala ejecución), se deja <b>vacío</b> en la app: no se pone cero."],
], A)


def test(numero, nombre, pilar, equipo, pasos, valido, registra):
    d.h3(f"{numero} · {nombre} <font color='#777777' size='8'>({pilar} · equipo: {equipo})</font>")
    d.pasos(pasos)
    d.tabla([["Cuenta como válido", "Se registra en la app"], [valido, registra]], [3.0, 3.0])


test("7.1", "Sprint en costal 6 s", "Velocidad", "costal", [
    "En guardia frente al costal, a distancia de golpeo.",
    "A la señal, rectos alternados (jab–cross) lo más rápido posible durante <b>6 segundos</b>.",
    "El evaluador cuenta <b>solo los cross</b>; la app lo multiplica por 2.",
    "Descanso de 60 s y segundo intento. Cuenta el mejor.",
], "Golpe recto que toca el costal con el puño cerrado; sin empujar.", "Cross contados de cada intento (2 intentos).")
test("7.2", "Cuadrantes 15 s", "Velocidad (pies)", "cinta en el piso formando 4 cuadrantes", [
    "Parado en el primer cuadrante, en guardia.",
    "A la señal, pasar de cuadrante en cuadrante <b>en el orden marcado</b> durante <b>15 segundos</b>, sin perder la guardia.",
    "El evaluador cuenta los toques limpios y aparte las pisadas sobre la línea.",
    "Descanso y segundo intento. Cuenta el mejor.",
], "Toque dentro del cuadrante correcto, sin pisar la cinta. Cada pisada de línea se resta.", "Toques limpios y pisadas de cada intento (2 intentos).")
test("7.3", "Salto horizontal", "Fuerza (piernas)", "cinta métrica en el piso", [
    "Pies juntos detrás de la línea de salida, desde parado (sin carrera ni paso previo).",
    "Impulso con brazos y salto hacia adelante, cayendo con ambos pies.",
    "Se mide de la línea al <b>talón más atrasado</b>.",
    "3 intentos con descanso breve. Cuenta el mejor.",
], "Cae y se mantiene sin apoyar las manos ni dar un paso atrás.", "Distancia en cm de cada intento (3 intentos; nulo = vacío).")
test("7.4", "Flexiones con despegue 30 s", "Fuerza (tren superior)", "ninguno", [
    "Posición de plancha, manos a la anchura de hombros, cuerpo recto.",
    "Bajar hasta que el pecho llegue a la altura del puño y empujar con fuerza para <b>despegar las manos</b> del piso.",
    "Repetir sin parar durante <b>30 segundos</b>; el evaluador cuenta solo las válidas.",
], "Pecho a la altura del puño, despegue de ambas manos y cuerpo recto (sin arquear la cadera).", "Repeticiones válidas (1 intento).")
test("7.5", "Escenario A · Presión (2 min)", "Estrategia", "careta y guantes de 16 oz, compañero", [
    "El compañero avanza caminando hacia adelante <b>sin golpear</b>, cerrando espacio contra las cuerdas.",
    "El evaluado trabaja 2 minutos: salir de cuerdas, moverse en ángulo, fintar antes de atacar.",
    "El evaluador califica cada conducta al terminar: <b>0</b> no lo hizo, <b>1</b> a veces, <b>2</b> consistente.",
], "Conductas: salida de cuerdas, eje de retirada, anticipación, fintas previas y ángulos de salida.", "Calificación 0–2 de cada conducta y nombre del compañero.")
test("7.6", "Escenario B · Jab (2 min)", "Estrategia", "careta y guantes de 16 oz, compañero", [
    "El compañero lanza un jab cada 2–3 segundos a intensidad controlada.",
    "El evaluado trabaja 2 minutos: mentón abajo, neutralizar el jab, contragolpear y volver a guardia.",
    "Se califica igual (0, 1 o 2), poniendo atención a los últimos 30 segundos, ya con cansancio.",
], "Conductas: disciplina de mentón, neutralización del jab, contragolpe en un tiempo, retorno a guardia y consistencia en fatiga.",
    "Calificación 0–2 de cada conducta y nombre del compañero.")
d.nota("Si no hay compañero para los escenarios, la evaluación se cierra como parcial y estrategia se completa otro día del mismo mes.")
test("7.7", "Drop-off → Retención (3 asaltos)", "Resistencia", "costal", [
    "Tres asaltos de trabajo al costal con su descanso normal.",
    "En el <b>asalto 1</b> se hace un sprint de golpes y el evaluador cuenta los golpes (G1).",
    "En el <b>asalto 3</b> se repite el mismo sprint, de la misma duración, y se cuentan los golpes (G3).",
    "La app calcula la retención: G3 ÷ G1 × 100. Mientras más cerca de 100%, mejor mantiene el ritmo.",
], "Golpes que tocan el costal con técnica; el sprint dura lo mismo en ambos asaltos.", "Golpes del asalto 1 (G1) y del asalto 3 (G3).")
test("7.8", "Recuperación cardíaca", "Resistencia", "pulsómetro", [
    "Justo al terminar el asalto 3, anotar la frecuencia cardíaca (FC pico).",
    "Quedarse de pie, quieto, durante <b>60 segundos</b> (cronómetro de la app).",
    "Anotar la FC a los 60 s. La app calcula cuánto bajó: mientras más baja, mejor recuperación.",
], "Lectura del pulsómetro en el momento exacto. Sin pulsómetro se deja vacío (no realizado).", "FC pico y FC a los 60 s (lpm).")
d.h3("Al terminar")
d.pasos([
    "Revisar que todo quedó capturado y tocar <b>Cerrar y publicar</b>: la app calcula la calificación de cada pilar.",
    "Si algún valor cambió más de 40% contra el mes anterior, la app avisa: confirmar que no hubo error de captura.",
    "Si hubo un error, la evaluación se anula con motivo y se repite.",
])

# ---- Procesos ----------------------------------------------------------------------------------------
d.salto()
d.h1("8. Procesos del mes")
d.h3("Alta de un cliente")
d.pasos([
    "El coach manda su enlace (Hoy → Invitar a un cliente), o la persona llega por una clase de prueba.",
    "El cliente se registra: nombre, contacto, rama, contraseña; acepta reglamento y responsiva. Queda <b>por aprobar</b>.",
    "La administración lo aprueba al recibir la responsiva firmada. Desde ahí ve su pantalla completa.",
])
d.h3("Pago de una membresía")
d.pasos([
    "Si el cliente le paga al coach: el coach lo reporta en Mis pagos con foto del comprobante.",
    "La administración lo confirma (o lo rechaza con motivo). Si el cliente paga en la administración, ella lo registra directo.",
    "Al confirmarse: corren sus días pagados y se suma la comisión del coach.",
    "Fin de mes: cuadre entre comisión y dinero que cobró el coach.",
])
d.h3("Vencimientos")
d.pasos([
    "7 días antes, el cliente aparece al coach en Hoy → Por vencer, con WhatsApp para avisarle.",
    "1–2 días antes, el cliente ve el aviso en su pantalla Hoy.",
])
d.h3("Plan y rutinas")
d.pasos([
    "El coach arma sus rutinas por pilar y elige una por turno en Mi plan.",
    "Lo envía; la administración lo aprueba o pide cambios. El cliente ve la rutina del día en Hoy.",
])

d.h1("9. Quién ve qué")
d.tabla([
    ["Información", "Cliente", "Coach", "Administración"],
    ["Sus días pagados y vencimiento", "Los suyos", "De sus clientes", "Todos"],
    ["Peso, división y calificaciones", "Los suyos", "De sus clientes", "Todos"],
    ["Contacto de emergencia y notas médicas", "Los suyos", "De sus clientes", "Todos"],
    ["Tests e intentos de la evaluación", "No", "No", "Sí"],
    ["Pagos", "No", "Los que reporta y su comisión", "Todos"],
    ["Horario", "Su franja", "Sus turnos", "Lo asigna"],
], [2.4, 1.0, 1.3, 1.3])

d.construir()

# ======================================================================================================
# 2. Administración (uso interno)
# ======================================================================================================
d = Documento(os.path.join(SALIDA, "Folleto_Administracion.pdf"), "Guía de la app · Administración",
              f"Diamante Boxing Club · Guía de la app para la administración (uso interno) · {VERSION} · {FECHA}")
d.portada(
    "Administración",
    "Diamante Boxing Club · Guía de la app (uso interno)",
    "Qué hace cada elemento de la interfaz de administración y su alcance",
    ["1. Jerarquía y alcance", "2. Entrar y tu cuenta", "3. Administro: Hoy", "4. Personas", "5. Dinero",
     "6. Entrenamiento", "7. Novedades", "8. Mi cuenta (administración)", "9. Responsabilidades del mes", "10. Niveles y destacados", "11. Nivel sistema"],
    f"Versión de la app: {VERSION}. Uso interno: no se entrega a coaches ni clientes. Todo cambio que hace la administración queda en la auditoría.",
    logo=LOGO,
)

d.h1("1. Jerarquía y alcance")
d.codigo(
    "1        Sistema (superadministrador)     todas las administraciones, cuota del servicio, Ver como\n"
    "+-- 1.1   Administración · Diamante        todo lo del gimnasio: personas, dinero, evaluación\n"
    "    +-- 1.1.n   Coach                      sus turnos, sus clientes, sus rutinas y pagos\n"
    "        +-- 1.1.n.m  Cliente               solo lo suyo"
)
d.recuadro("Alcance de la administración", "Ve y gestiona <b>todo el gimnasio</b>: aprueba registros, da acceso al equipo, "
           "asigna horarios, confirma pagos, cuadra con coaches, mueve comisiones, evalúa, aprueba planes, formaliza la "
           "biblioteca y publica novedades. No ve la cuota del servicio ni otras administraciones (eso es del sistema).")

d.h1("2. Entrar y tu cuenta")
comun(d, para_admin=True)

d.salto()
d.h1("3. Administro → Hoy")
d.p("La bandeja del día. Cada sección aparece solo si tiene algo pendiente.")
d.tabla([
    ["Sección", "Qué hace"],
    ["Registros por aprobar", "Clientes nuevos con nombre, coach y contacto. <b>Aprobar</b> si entregó la responsiva firmada; si no, <b>Rechazar</b>."],
    ["Pagos por confirmar", "Pagos reportados por coaches, con comprobante. Lleva a Dinero → Pagos."],
    ["Clases de prueba", "Solicitudes desde la portada: WhatsApp para escribirle; <b>Ya la agendé</b> o <b>Descartar</b>."],
    ["Después de su prueba", "Quienes ya tomaron su clase de prueba: <b>Inscribir</b> o descartar."],
    ["Quieren ser coach", "Solicitudes desde la portada: WhatsApp; <b>Aprobar como coach</b> (genera su enlace) o <b>Descartar</b>."],
    ["Planes por revisar", "Planes de coaches enviados para aprobación."],
    ["Para felicitar", "Clientes con buen cambio de peso o de calificación; lleva a Novedades con la felicitación prellenada."],
    ["Membresías por vencer", "Vencimientos próximos de todo el gimnasio."],
], A)

d.h1("4. Personas")
pantalla(d, "4.1", "Equipo", "Personas → Equipo", [
    ["Administración", "Quienes administran. <b>Enlace de activación</b> genera su enlace (o uno para cambiar contraseña)."],
    ["Coaches", "Cada coach con sus clientes; mismo botón de enlace."],
    ["Clientes", "Agrupados por coach. Al tocar uno se abre su <b>ficha</b>."],
    ["Agregar al equipo", "Nombre, rol (Administración o Coach) y usuario corto opcional. Genera su enlace para mandarlo por WhatsApp."],
])
pantalla(d, "4.2", "Ficha del cliente", "Equipo → Clientes → nombre", [
    ["Coach y turno", "Cambiar coach y franja con motivo; junto a cada franja se ve qué coaches dan clase y qué días."],
    ["Perfil", "Ver y corregir sus datos, rama y contacto de emergencia."],
    ["Peso y división", "Registrar pesaje (evaluación periódica o imprevisto); la estatura solo si cambió. Ve IMC como referencia de trabajo (el cliente no lo ve)."],
    ["Reiniciar punto de partida", "Si regresa tras 3 meses o más, o de una lesión: su siguiente evaluación vuelve a ser la inicial."],
    ["Ver como lo ve el cliente", "Su pantalla Hoy tal cual, solo lectura."],
])
pantalla(d, "4.3", "Horario", "Personas → Horario", [
    ["Celda (día y franja)", "Elegir coach y <b>Agregar al turno</b>. Varios coaches por turno; cupo opcional. <b>Quitar</b> queda en el historial."],
])

d.h1("5. Dinero")
pantalla(d, "5.1", "Pagos", "Dinero → Pagos", [
    ["Por confirmar", "Revisar comprobante: <b>Confirmar</b> o <b>Rechazar</b> con motivo."],
    ["Registrar pago", "Pago recibido por la administración: queda confirmado. Si lo cobró un coach, se indica cuál (se cuadra a fin de mes)."],
    ["Carga inicial", "Para clientes que ya pagaban antes de la app: activo hasta donde cubre, sin comisión ni ingreso del mes."],
], nota="La membresía corre desde la fecha del pago; si el cliente aún tenía días, sigue al terminar esos.")
pantalla(d, "5.2", "Seguimiento", "Dinero → Seguimiento", [
    ["Por vencer", "Membresías que vencen pronto."],
    ["Vencidas", "Ya vencidas, sin renovar."],
    ["Dejaron de pagar este mes", "Pagaban el mes anterior y no han renovado: base para darles seguimiento."],
    ["Sin ningún pago", "Clientes aprobados que nunca han pagado."],
])
pantalla(d, "5.3", "Cuadre", "Dinero → Cuadre", [
    ["Por coach", "Comisión del mes contra el dinero que cobró él. Si cobró de más, entrega la diferencia; si no, se le paga."],
    ["Marcar cuadrado", "Al cerrar el mes y quedar a mano. Queda registrado y ya no cambia."],
])
pantalla(d, "5.4", "Comisiones", "Dinero → Comisiones", [
    ["Cambiar comisión", "General o de un coach: porcentaje, desde qué fecha (hoy o después) y motivo. Las ya generadas no cambian."],
])

d.salto()
d.h1("6. Entrenamiento")
pantalla(d, "6.1", "Evaluación", "Entrenamiento → Evaluación", [
    ["Comenzar", "Junto al cliente, tu <b>PIN</b> (se define una vez en Mi cuenta). Coach y tipo (inicial o mensual) se ponen solos."],
    ["Check-in", "Si hay lesión o dolor no se evalúa (queda no apto). Se pesa en la misma báscula; se calcula la división."],
    ["Tests", "En orden, con cronómetro y contador. Intento nulo = vacío."],
    ["Estrategia", "Cada conducta 0, 1 o 2 y compañero de sparring. Sin compañero: se cierra parcial y se completa otro día del mes."],
    ["Cerrar y publicar", "Calcula la calificación 1–10; avisa si un valor cambió más de 40% contra el mes anterior. Para repetir: anular con motivo."],
    ["Destacados", "Solo administración: quienes tienen promedio de 8.5 o más en sus dos últimas evaluaciones (meses seguidos), "
     "ningún pilar abajo de 7 y estrategia de 8 o más. Ver sección 10."],
    ["Calificación y meta élite", "Tabla de referencia por test y rama: valores para 5, 7, 8.5 y 10 (élite), con su fuente o si es aproximado."],
])
pantalla(d, "6.2", "Planes de trabajo", "Entrenamiento → Planes de trabajo", [
    ["Estado por coach", "Plan de este mes y del siguiente."],
    ["Revisar", "Solo lo que cambió contra el mes anterior: <b>Aprobar</b> o <b>Pedir cambios</b> diciendo qué. Un plan fijo que el coach mantiene se aprueba solo."],
])
pantalla(d, "6.3", "Biblioteca", "Entrenamiento → Biblioteca", [
    ["Por formalizar", "Propuestas de coaches: nombre oficial, ejecución, errores comunes y nombres alternos → <b>Formalizar</b>."],
    ["Fusionar", "Si es igual a uno existente: su nombre queda como alterno y las rutinas se actualizan solas."],
    ["Acceso a la biblioteca compartida", "Qué coaches la ven; los básicos y sus propios ejercicios los ven siempre."],
])

d.h1("7. Novedades")
pantalla(d, "7.1", "Publicar", "Novedades", [
    ["Tipo y destinatarios", "Anuncio, evento, sparring, felicitación, pelea, reunión o día de prueba; para quién es."],
    ["Eventos", "Fecha y hora, lugar y cupo si lleva inscripción. <b>Ver inscritos</b>."],
    ["Felicitación", "Mencionar clientes. Lo marcado como <b>Público</b> sale en la portada, sin datos de clientes."],
    ["Fijar / Archivar", "Fijar la deja arriba; archivar la retira."],
])

d.h1("8. Mi cuenta (administración)")
d.tabla([
    ["Sección", "Qué hace"],
    ["Cómo entras", "Usuario corto."],
    ["PIN de evaluación", "Necesario para comenzar evaluaciones."],
    ["También doy clases", "Te suma como coach con la misma cuenta (aparece el rol Doy clases)."],
    ["También entreno aquí", "Te inscribe como cliente con la misma cuenta (aparece el rol Entreno)."],
], A)

d.salto()
d.h1("9. Responsabilidades del mes")
d.tabla([
    ["Cuándo", "Administración", "Coach"],
    ["Diario", "Revisar Hoy: registros, pagos por confirmar, clases de prueba, solicitudes.", "Revisar Hoy: turno, Por vencer (avisar por WhatsApp)."],
    ["Al cobrar", "Registrar o confirmar el pago.", "Reportar el pago con comprobante."],
    ["Cada mes", "Evaluar a cada cliente activo y registrar su peso.", "Asegurar que sus clientes se evalúen."],
    ["Desde el día 25", "Revisar y aprobar planes del mes siguiente.", "Enviar o mantener su plan."],
    ["Fin de mes", "Cuadre con cada coach → Marcar cuadrado. Revisar Seguimiento.", "Entregar o recibir la diferencia del cuadre."],
], [1.1, 2.6, 2.3])
d.h2("Permisos de cada rol")
d.tabla([
    ["Acción", "Administración", "Coach", "Cliente"],
    ["Aprobar clientes y dar acceso al equipo", "Sí", "No", "No"],
    ["Asignar horario y cambiar coach/franja", "Sí", "No", "No"],
    ["Reportar pago", "Registra directo", "Sí (por confirmar)", "No"],
    ["Confirmar pagos, cuadre y comisiones", "Sí", "No", "No"],
    ["Evaluar y pesar", "Sí (con PIN)", "No", "No"],
    ["Armar rutinas y plan", "Aprueba", "Sí", "No"],
    ["Proponer ejercicios", "Formaliza", "Sí", "No"],
    ["Publicar novedades", "Sí", "No", "No"],
    ["Ver datos de salud", "Todos", "Sus clientes", "Los suyos"],
], [2.6, 1.2, 1.2, 1.0])

# ---- Niveles y destacados -----------------------------------------------------------------------------
d.salto()
d.h1("10. Niveles y destacados (solo administración)")
d.p("La calificación también ordena a cada boxeador por nivel. Los niveles altos, junto con lo que observa el coach, "
    "sirven para que la administración ubique a los <b>destacados</b> y los considere para sparrings de exigencia y combates. "
    "<b>Es información interna</b>: no se comparte con clientes ni se publica como lista, para no generar comparaciones ni malos sentimientos.")
d.tabla([
    ["Nivel", "Calificación general", "Qué significa", "Siguiente paso"],
    ["En formación", "Menos de 6", "Bases en desarrollo.", "Técnica y acondicionamiento; subir el pilar más bajo."],
    ["Intermedio", "6 a 7.9", "Aprueba en los cuatro pilares o casi.", "Sparring técnico controlado."],
    ["Avanzado", "8 a 8.9", "Nivel alto y parejo.", "Sparring de exigencia; candidato a seguimiento."],
    ["Destacado / élite", "9 a 10", "Cerca o en la meta élite de su rama.", "Valorar para combate (ver criterios)."],
], [1.2, 1.2, 1.8, 1.8])
d.h2("Criterios para considerar a alguien destacado")
d.tabla([
    ["Criterio", "Qué se pide"],
    ["Calificación", "Promedio general de <b>8.5 o más</b> en <b>dos evaluaciones mensuales seguidas</b>."],
    ["Sin pilar débil", "Ningún pilar abajo de <b>7</b>."],
    ["Estrategia", "<b>8 o más</b>: sabe salir de presión y responder al jab con cansancio."],
    ["Tendencia", "Su historial va hacia arriba o se mantiene alto (Tu mejora / Resultados)."],
    ["Constancia", "Membresía al corriente y asistencia regular a sus turnos."],
], A)
d.h2("Observaciones a pedir al coach")
d.p("La calificación no basta: pregunta al coach por lo que los números no miden.")
d.tabla([
    ["Aspecto", "Qué observar"],
    ["Disciplina", "Llega a tiempo, sigue la rutina, cuida su peso."],
    ["Actitud en sparring", "Control, respeto al compañero, aplica lo que se le corrige."],
    ["Peso y división", "Peso estable dentro de su división; da el peso sin cortes extremos."],
    ["Salud", "Sin lesiones abiertas; contacto de emergencia y notas médicas al día en Mi cuenta."],
    ["Interés", "Quiere competir; si es menor de edad, con autorización de su tutor."],
], A)
d.h2("Camino a un combate")
d.pasos([
    "Abre <b>Entrenamiento → Evaluación → Destacados</b>: la app lista sola a quien cumple los criterios, con su coach, división y pilares.",
    "Platícalo en privado con su coach: sus observaciones y si el boxeador quiere competir.",
    "Sparrings de exigencia con compañeros de su división para confirmar el nivel.",
    "Requisitos antes de pelear: revisión médica vigente, responsiva firmada y, si aplica, autorización del tutor.",
    "Se busca el combate en su división. El resultado se publica en Novedades (pelea o felicitación).",
])
d.nota("Estos criterios son una propuesta del gimnasio; la decisión final es de la administración con el coach. La lista de Destacados "
       "solo la ve la administración: no aparece a coaches ni a clientes.")


d.salto()
d.h1("11. Nivel sistema (solo tu cuenta de superadministrador)")
d.tabla([
    ["Elemento", "Qué hace"],
    ["Panel del sistema", "Todas las administraciones con clientes, coaches, ingresos y cuota del mes. En el celular, una tarjeta por administración."],
    ["Detalle de la administración", "<b>Entrar a su panel</b>, cifras, cuota del servicio y actividad reciente."],
    ["Estructura y Ver como", "Árbol Administración → Coaches → Clientes; <b>Ver como</b> muestra la app exactamente como la ve esa persona. "
     "Solo lectura, dura 2 horas y queda en la auditoría."],
    ["Cambiar de cuenta", "Desde tu inicial pasas entre la cuenta del sistema y la de Diamante sin contraseña."],
], A)

d.construir()
print("listo")
