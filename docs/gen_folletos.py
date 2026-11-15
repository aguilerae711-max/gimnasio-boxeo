"""Folletos de capacitación (v0.19.0).
Uso: python docs/gen_folletos.py docs
  -> Folleto_Coaches_y_Clientes.pdf (para entregar) y Folleto_Administracion.pdf (uso interno)."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from pdf_comun import Documento  # noqa: E402

SALIDA = sys.argv[1] if len(sys.argv) > 1 else "docs"
VERSION = "v0.19.0"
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
    ["1. Cómo está organizada", "2. Entrar y tu cuenta", "3. Coach (Doy clases)", "4. Cliente (Entreno)",
     "5. Procesos del mes", "6. Quién ve qué"],
    f"Versión de la app: {VERSION}. Lo que no aparece en tu menú no es parte de tu rol.",
    logo=LOGO,
)

d.h1("1. Cómo está organizada")
d.p("La app sigue la estructura del gimnasio, de arriba hacia abajo. Cada nivel ve lo suyo y lo de quienes dependen de él.")
d.codigo(
    "Administración   aprueba, cobra, asigna horarios, evalúa y publica\n"
    "+-- Coach          da sus turnos, arma rutinas y su plan, reporta pagos\n"
    "    +-- Cliente    ve sus días pagados, su rutina, su peso y su mejora"
)
d.tabla([
    ["Rol", "Menú", "Alcance"],
    ["Coach", "Doy clases: Hoy · Entrenamiento (Rutinas, Mi plan, Biblioteca, Resultados) · Mis pagos · Novedades",
     "Solo <b>sus</b> clientes y <b>sus</b> turnos. No ve clientes de otros coaches ni el dinero del gimnasio."],
    ["Cliente", "Entreno: Hoy · Mi progreso · Novedades",
     "Solo <b>sus</b> datos: días pagados, coach y horario, rutina del día, peso, división y calificaciones."],
], [0.9, 2.7, 2.4])

d.h1("2. Entrar y tu cuenta")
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
d.h1("3. Coach · Doy clases")
d.recuadro("Alcance del coach", "Ve sus turnos y la rutina de cada uno, la lista de <b>sus</b> clientes con sus días pagados, "
           "contacto de emergencia y resultados. Arma rutinas y su plan del mes, reporta pagos y ve su comisión. "
           "<b>No puede</b>: aprobar clientes, confirmar pagos, cambiar horarios, evaluar ni ver a clientes de otros coaches.")
pantalla(d, "3.1", "Hoy", "Doy clases → Hoy", [
    ["Turno de hoy", "Tu turno del día con su rutina y los clientes asignados."],
    ["Por vencer", "Clientes cuya membresía vence en los próximos <b>7 días</b>, con botón de <b>WhatsApp</b> y mensaje listo para avisarles."],
    ["Mis clientes", "Tus clientes con sus días pagados. <b>Emergencia y salud</b> abre su contacto de emergencia y notas médicas."],
    ["Mis turnos de la semana", "Cada turno de la semana y la rutina que le toca según tu plan."],
    ["Invitar a un cliente", "Tu enlace de registro: tócalo para mandarlo por WhatsApp o copiarlo. Quien se registra con él "
     "queda como tu cliente, «por aprobar» hasta que la administración lo apruebe."],
])
pantalla(d, "3.2", "Rutinas", "Entrenamiento → Rutinas", [
    ["Nueva rutina", "Lo que harás en un turno de 2 horas, por <b>bloques de pilar</b>: calentamiento, fuerza, velocidad, "
     "resistencia, estrategia y enfriamiento."],
    ["Duración del bloque", "<b>Por tiempo</b> (minutos) o <b>por rounds</b> (1 round = 3 min de trabajo + 1 de descanso = 4 min). "
     "Uno u otro, no los dos."],
    ["Ejercicios", "Cada bloque sugiere los ejercicios de su pilar, de la biblioteca."],
    ["Nota para clientes", "Texto corto que el cliente ve junto a la rutina del día."],
    ["Barra de minutos", "Cuánto llevas; la rutina no puede pasar de 120 minutos."],
])
pantalla(d, "3.3", "Mi plan", "Entrenamiento → Mi plan", [
    ["¿Qué harás en cada turno?", "Eliges una rutina para cada uno de tus turnos del mes."],
    ["Guardar borrador / Enviar", "Guardas mientras armas; al terminar lo envías a la administración para aprobación."],
    ["Cambios pedidos", "Si la administración pide cambios, ves su comentario; corriges y reenvías. Mientras, sigue vigente tu plan aprobado anterior."],
    ["Sí, mantenerlo", "Desde el día 25, si tu plan es fijo, un toque lo deja aprobado para el mes siguiente."],
    ["Historial", "Tus planes anteriores y su estado."],
])
pantalla(d, "3.4", "Biblioteca", "Entrenamiento → Biblioteca", [
    ["Golpes", "Cada golpe con su número oficial, sus otros nombres y una ilustración de su trayectoria."],
    ["Ejercicios", "Ejercicios por pilar con su ejecución y errores comunes."],
    ["Proponer ejercicio", "Si usas uno que no está, lo propones con nombre y descripción: lo usas de inmediato y la "
     "administración lo formaliza. Si la app avisa que se parece a otro, revisa antes de marcar «Es distinto»."],
])
pantalla(d, "3.5", "Resultados", "Entrenamiento → Resultados", [
    ["Mis clientes", "Última evaluación de cada cliente por pilar (1 al 10) y su división."],
    ["Tu resultado del mes", "Promedio por pilar de tus clientes evaluados y cobertura (cuántos de tus activos se evaluaron). "
     "Cuenta el <b>avance</b> de cada cliente, no su nivel."],
])
pantalla(d, "3.6", "Mis pagos", "Doy clases → Mis pagos", [
    ["Reportar pago", "Eliges cliente y plan (el monto se llena solo y se puede corregir), indicas si te pagó a ti o en la "
     "administración y tomas foto del comprobante. Queda <b>por confirmar</b>."],
    ["Pagos recientes", "Tus reportes y su estado: por confirmar, confirmado o rechazado (con motivo)."],
    ["Resumen del mes", "Una línea con tu comisión según tus clientes con pago confirmado."],
], nota="La comisión se suma cuando la administración confirma el pago. Si cobraste dinero tú, se cuadra a fin de mes.")
pantalla(d, "3.7", "Novedades", "Doy clases → Novedades", [
    ["Publicaciones", "Avisos, eventos, sparrings y felicitaciones del gimnasio. El número junto a Novedades son las nuevas."],
    ["Inscribirme", "En eventos con cupo, mientras haya lugares. Se puede cancelar antes de que empiece."],
])

# ---- Cliente -----------------------------------------------------------------------------------------
d.salto()
d.h1("4. Cliente · Entreno")
d.recuadro("Alcance del cliente", "Ve solo lo suyo: días pagados, su coach y horario, la rutina del día, su peso y división, "
           "su calificación por pilar y su mejora. Decide qué días va a entrenar. <b>No ve</b> datos de otros clientes, "
           "los tests individuales ni comentarios internos.")
pantalla(d, "4.1", "Hoy", "Entreno → Hoy", [
    ["Aviso de vencimiento", "Aparece cuando a su membresía le quedan 1–2 días o ya venció."],
    ["Tu membresía", "Anillo con los días que le quedan pagados, estado (al corriente, por vencer, vencida) y fecha de vencimiento."],
    ["Coach y horario", "Su coach y su franja horaria."],
    ["Tu peso", "Peso actual, <b>división</b> con su rama y su límite (ej. «Ligero · Femenil · hasta 61.2 kg»), cambio desde su "
     "inicio y desde el último pesaje, y gráfica. Si falta su rama, le pide indicarla en Mi cuenta."],
    ["Rutina de hoy", "La rutina que preparó su coach, en los días que hay clase."],
    ["Calendario", "Los días pagados del mes y el día que vence."],
    ["Tus pilares", "Calificación promedio (1 al 10) y cuánto ha subido desde su inicio. Botón <b>Ver mi mejora</b>."],
])
pantalla(d, "4.2", "Mi progreso", "Entreno → Mi progreso", [
    ["Tu mejora", "Primera evaluación contra la última: promedio y cada pilar (ej. Fuerza 6.0 → 8.8 ▲ 2.8), con la gráfica mes a mes."],
    ["Peso y división", "Peso, división, cambio desde su inicio, gráfica y todos los pesajes. El peso <b>no</b> cuenta en la calificación."],
    ["Tu última evaluación", "Radar de los 4 pilares: dorado = élite (10), punteado = su inicio."],
    ["Historial mes a mes", "Tabla de calificaciones por mes, con peso y división."],
])
pantalla(d, "4.3", "Novedades", "Entreno → Novedades", [
    ["Publicaciones", "Igual que el coach: avisos, eventos, sparrings, felicitaciones (las suyas, destacadas en verde) e inscripción a eventos."],
])
d.h2("Cómo se califica")
d.tabla([
    ["Concepto", "Regla"],
    ["Pilares", "Fuerza, velocidad, resistencia y estrategia."],
    ["Escala", "Del 1 al 10: <b>6 aprueba</b>, 10 es nivel élite para su rama."],
    ["Cuándo", "Evaluación inicial al empezar y una al mes."],
    ["División", "Una de las 17 divisiones profesionales (Paja a Pesado) según su último pesaje y su rama. Se mantiene hasta el siguiente pesaje."],
], A)

# ---- Procesos ----------------------------------------------------------------------------------------
d.salto()
d.h1("5. Procesos del mes")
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

d.h1("6. Quién ve qué")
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
     "6. Entrenamiento", "7. Novedades", "8. Mi cuenta (administración)", "9. Responsabilidades del mes", "10. Nivel sistema"],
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

d.h1("10. Nivel sistema (solo tu cuenta de superadministrador)")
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
