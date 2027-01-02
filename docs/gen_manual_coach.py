"""Manual para coaches, una sección de la app por página, con pantallas de ejemplo.
Uso: python docs/gen_manual_coach.py docs  ->  Manual_para_coaches.pdf
Las pantallas están en docs/capturas_coach (clientes y montos ficticios)."""
import os
import sys

from PIL import Image as Foto
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import Image, Paragraph, Spacer, Table, TableStyle

sys.path.insert(0, os.path.dirname(__file__))
from pdf_comun import GREY, INK, LINE, RED, SOFT, W, Documento, sP  # noqa: E402

AQUI = os.path.dirname(__file__)
SALIDA = sys.argv[1] if len(sys.argv) > 1 else "docs"
VERSION, FECHA = "v0.36.2", "enero de 2027"
LOGO = os.path.join(AQUI, "..", "public", "marca", "diamante-boxing-club.png")

sNum = ParagraphStyle("num", fontName="AB", fontSize=26, leading=28, textColor=RED)
sTit = ParagraphStyle("tit", fontName="AB", fontSize=21, leading=25, textColor=INK)
sRuta = ParagraphStyle("ruta", fontName="A", fontSize=9, leading=12, textColor=GREY)
sTexto = ParagraphStyle("texto", fontName="A", fontSize=10.5, leading=15, textColor=INK, spaceAfter=4)
sIntro = ParagraphStyle("intro", leftIndent=-6, fontName="A", fontSize=11.5, leading=16.5, textColor=INK, spaceAfter=8)
sSubt = ParagraphStyle("subt", fontName="AB", fontSize=12, leading=16, textColor=RED, spaceBefore=9, spaceAfter=4)
sPaso = ParagraphStyle("paso", fontName="A", fontSize=10.5, leading=15, textColor=INK, leftIndent=18, bulletIndent=1, spaceAfter=4,
                       bulletFontName="AB", bulletFontSize=10.5, bulletColor=RED)
sPie = ParagraphStyle("piefoto", fontName="AI", fontSize=8, leading=10.5, textColor=GREY, alignment=1, spaceBefore=3)

d = Documento(os.path.join(SALIDA, "Manual_para_coaches.pdf"), "Manual para coaches",
              f"Diamante Boxing Club · Manual para coaches · {VERSION} · {FECHA}")
n = 0


def captura(nombre, ancho, alto_max=18.5 * cm):
    ruta = os.path.join(AQUI, "capturas_coach", nombre + ".jpg")
    with Foto.open(ruta) as f:
        w, h = f.size
    alto = ancho * h / w
    if alto > alto_max:
        ancho, alto = ancho * alto_max / alto, alto_max
    return Image(ruta, width=ancho, height=alto, hAlign="CENTER")


def pasos(items, desde=1):
    return [Paragraph(t, sPaso, bulletText=f"{k}.") for k, t in enumerate(items, desde)]


def puntos(items):
    return [Paragraph(t, sPaso, bulletText="•") for t in items]


def sub(t):
    return Paragraph(t, sSubt)


def aviso(titulo, texto, ancho):
    t = Table([[Paragraph(f"<b>{titulo}</b> {texto}", sP)]], colWidths=[ancho])
    t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), SOFT), ("LINEBEFORE", (0, 0), (0, -1), 3, RED),
                           ("LEFTPADDING", (0, 0), (-1, -1), 9), ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 4)]))
    return [Spacer(1, 8), t]


def seccion(titulo, ruta, intro, izquierda, fotos=(), ancho_foto=6.1 * cm, salto=True):
    """Texto a la izquierda y pantallas a la derecha."""
    global n
    n += 1
    cab = Table([[Paragraph(str(n), sNum), [Paragraph(titulo, sTit), Paragraph(ruta, sRuta)]]], colWidths=[1.55 * cm, W - 1.55 * cm])
    cab.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 0),
                             ("LINEBELOW", (0, 0), (-1, -1), 0.8, LINE), ("BOTTOMPADDING", (0, 0), (-1, -1), 8)]))
    d.story += [cab, Spacer(1, 10), Paragraph(intro, sIntro)]
    if fotos:
        der = []
        for nombre, pie, alto in fotos:
            der += [captura(nombre, ancho_foto, alto), Paragraph(pie, sPie), Spacer(1, 8)]
        t = Table([[izquierda(W - ancho_foto - 0.7 * cm), der]], colWidths=[W - ancho_foto - 0.3 * cm, ancho_foto + 0.3 * cm])
        t.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (0, 0), 0.4 * cm),
                               ("RIGHTPADDING", (1, 0), (1, 0), 0), ("TOPPADDING", (0, 0), (-1, -1), 0), ("ALIGN", (1, 0), (1, 0), "RIGHT")]))
        d.story.append(t)
    else:
        t = Table([[izquierda(W)]], colWidths=[W])
        t.setStyle(TableStyle([("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 0)]))
        d.story.append(t)
    if salto:
        d.salto()


d.portada("Manual para coaches", "Diamante Boxing Club", "Cómo usar la app en tu clase, paso a paso",
          ["1. Entrar por primera vez", "2. Hoy: tu turno y la campana", "3. Cuando el equipo no alcanza", "4. Rutinas", "5. Mi plan",
           "6. Biblioteca", "7. Clientes", "8. Mis pagos", "9. Resultados y Novedades", "10. Tu semana en la app", "11. Dudas comunes"],
          f"Corresponde a la versión {VERSION} de la app. Los clientes y montos de las imágenes son ejemplos.", logo=LOGO)

seccion("Entrar por primera vez", "Enlace de activación", "La administración te manda un enlace por WhatsApp. Sirve una sola vez y vence en 72 horas.", lambda w: [
    *pasos(["Abre el enlace en tu teléfono.",
            "Elige un usuario corto, o usa tu correo.",
            "Escribe una contraseña de al menos 10 caracteres.",
            "Desde entonces entras con ese usuario o correo y tu contraseña."]),
    sub("Ponla a la mano"),
    *puntos(["Android (Chrome): abre el menú de los tres puntos y toca <b>Agregar a la pantalla principal</b>.",
             "iPhone (Safari): toca <b>Compartir</b> y luego <b>Agregar a inicio</b>."]),
    sub("Tu menú"),
    *puntos(["<b>Hoy:</b> el turno que está corriendo.",
             "<b>Clientes:</b> tu gente, sus vencimientos, sparring e invitación.",
             "<b>Entrenamiento:</b> Rutinas, Mi plan, Biblioteca y Resultados.",
             "<b>Mis pagos:</b> lo que cobras y lo que entregas.",
             "<b>Novedades:</b> avisos y eventos del gimnasio. Desliza el menú a la izquierda para verla.",
             "Tu inicial, arriba a la derecha: <b>Mi cuenta</b>, <b>Ayuda</b> y <b>Salir</b>."]),
    *aviso("¿Olvidaste tu contraseña?", "Pide a la administración un enlace para cambiarla. No compartas tu cuenta: lo que se hace con ella queda a tu nombre.", w),
], [("entrar", "Pantalla para entrar", 12 * cm)])

seccion("Hoy: tu turno y la campana", "Menú → Hoy", "Durante tu turno ves solo lo del momento: qué deberían estar haciendo y quiénes deberían estar. Fuera de turno, ves el siguiente.", lambda w: [
    sub("Con el programa"),
    *pasos(["Abre Hoy al empezar tu turno.",
            "Toca la campana una vez para que suene. Otra vez la calla.",
            "Deja la app abierta: cambia sola de parte, round y descanso."]),
    *aviso("Va con la hora del horario.", "Si el turno es a las 18:00, cuenta desde las 18:00 aunque abras la app más tarde. Tocar la campana no mueve el tiempo.", w),
    sub("Libre"),
    *pasos(["Toca <b>Libre</b>.",
            "Elige rounds, trabajo y descanso. Empieza en 12 rounds de 3 minutos con 1 de descanso.",
            "Toca la campana para empezar. Tócala otra vez para hacer pausa."]),
    Paragraph("Úsala si empezaron tarde o si quieres otro ritmo. No cambia el programa del día.", sTexto),
    sub("Qué significa cada sonido"),
    *puntos(["<b>Una campanada:</b> empieza.", "<b>Tablillas:</b> quedan 10 segundos.", "<b>Tres campanadas:</b> termina."]),
], [("hoy", "Con el programa", 11.6 * cm), ("libre", "Libre", 5.9 * cm)], ancho_foto=5 * cm)

seccion("Cuando el equipo no alcanza", "Menú → Hoy, en la parte que usa equipo limitado", "Si una parte de tu rutina usa algo que no alcanza para todos, como la barra, la app arma estaciones y reparte al grupo en equipos.", lambda w: [
    *pasos(["En <b>¿Cuántos son?</b> pon cuántos llegaron, con − y +.",
            "Si son más de los que alcanza el equipo, salen las estaciones y qué equipo va en cada una.",
            "Cuando la campana marque el cambio, todos pasan a la estación de abajo. Los de la última suben a la primera.",
            "Si alguien llega tarde, toca <b>+</b>: la app te dice a qué equipo entra, sin mover a los demás."]),
    sub("Cómo leerlo"),
    *puntos(["Con borde dorado: la estación usa equipo limitado y se turnan.",
             "Sin borde: ejercicios que todos pueden hacer a la vez.",
             "Si son pocos y el equipo alcanza, no salen estaciones: trabajan todos juntos."]),
    *aviso("Es una ayuda, no una obligación.", "Si prefieres acomodar al grupo a tu manera, hazlo. La app no registra si usaste las estaciones.", w),
], [("estaciones", "Trece personas repartidas en cinco estaciones", 12 * cm)])

seccion("Rutinas", "Menú → Entrenamiento → Rutinas", "Crea varias rutinas, ponles nombre e intercálalas. Entre más tengas, más variado y completo es el entrenamiento.", lambda w: [
    sub("Crear una"),
    *pasos(["Toca <b>Crear rutina</b>.",
            "Ponle un nombre con número, como Fuerza 1. Así la puedes usar cualquier día.",
            "En cada bloque elige el pilar y cuánto dura, por minutos o por rounds.",
            "Toca <b>+ Agregar ejercicio</b> y anota cuánto: 3 × 8, 3 × 30 s, 5 min.",
            "Agrega bloques hasta completar el turno. El máximo es de 120 minutos.",
            "Toca <b>Guardar rutina</b>."]),
    sub("El nivel"),
    Paragraph("Cada ejercicio vale de 1 a 3 barras según lo que aporta al boxeo. La app las suma por pilar: hasta 3 en fuerza, velocidad, resistencia y estrategia, 12 en total.", sTexto),
    *puntos(["<b>1 a 4, Enfocada:</b> carga sobre todo uno o dos pilares.",
             "<b>5 a 8, Combinada:</b> mezcla varios.",
             "<b>9 a 12, Completa:</b> fuerte en tres pilares o en los cuatro."]),
    Paragraph("No hay que llegar siempre a 12. Una enfocada funciona bien si otro día pones una distinta.", sTexto),
    sub("Más opciones"),
    Paragraph("Toca una rutina para <b>Editar</b>, <b>Copiar y cambiar</b> (por ejemplo, para hacer Fuerza 2) o <b>Quitar</b>. Solo se quita si no está en ninguno de tus turnos.", sTexto),
], [("rutinas", "Tus rutinas con su nivel", 9 * cm), ("nivel", "Al final del editor: minutos y nivel", 8 * cm)], ancho_foto=6.4 * cm)

seccion("Mi plan", "Menú → Entrenamiento → Mi plan", "Aquí decides qué rutina va en cada turno. Abajo está el calendario del mes, que también ven tus clientes y la administración.", lambda w: [
    sub("Tu primer plan"),
    *pasos(["Elige una rutina para cada uno de tus turnos.",
            "Toca <b>Enviar a la administración</b>.",
            "Si te piden cambios, verás el comentario. Corrige y vuelve a enviar."]),
    sub("Ver un día"),
    Paragraph("Toca el día en el calendario. Salen tus turnos hora por hora, con su rutina y tus clientes.", sTexto),
    sub("Cambiar un turno"),
    *pasos(["Toca el día y abre la rutina de ese turno.",
            "Toca <b>Cambiar rutina de este turno</b> y elige otra."]),
    sub("Turno nuevo"),
    Paragraph("Si la administración te da otro horario, aparece <b>Turnos sin rutina</b>. Elige una de las que ya tienes y guarda.", sTexto),
    sub("Cada mes"),
    Paragraph("Si tu plan es fijo, desde el día 25 la app te pregunta si lo mantienes. Con un toque queda listo el siguiente.", sTexto),
    *aviso("Los colores", "dicen qué pilar se trabaja: rojo fuerza, amarillo velocidad, azul resistencia y verde estrategia.", w),
], [("plan", "Calendario del mes", 9.3 * cm), ("dia", "Un turno abierto", 8 * cm)], ancho_foto=5.4 * cm)

seccion("Biblioteca", "Menú → Entrenamiento → Biblioteca", "Los golpes con su número y los ejercicios por pilar. De aquí salen los que usas en tus rutinas.", lambda w: [
    sub("Qué trae cada ejercicio"),
    *puntos(["Un dibujo en movimiento.", "Los pasos y el error más común.",
             "Su <b>importancia para el boxeo</b>, en barras. Solo la ven coaches y administración.",
             "Niveles según el peso corporal, cuando hay datos publicados. Si no hay, no aparecen."]),
    sub("Dónde buscar"),
    *puntos(["<b>Velocidad:</b> movimientos básicos de pies y manos.",
             "<b>Estrategia:</b> la técnica. Pasos, pivoteos, cabeceos, bloqueos y contragolpe; cómo entrar, qué hacer dentro y cómo salir."]),
    sub("Si falta uno"),
    *pasos(["Propónlo con su nombre y cómo se hace. Lo puedes usar de inmediato.",
            "Si la app dice que se parece a otro, revisa que no sea el mismo.",
            "La administración lo formaliza después."]),
    *aviso("El peso lo decides tú.", "La app no le dice al cliente con cuánto cargar.", w),
], [("ejercicio", "Un ejercicio abierto", 8.8 * cm), ("biblioteca", "Los golpes y su número", 8.5 * cm)], ancho_foto=5.6 * cm)

seccion("Clientes", "Menú → Clientes", "Solo ves a los tuyos. Cada uno elige su horario al registrarse; si cambia, lo mueve la administración.", lambda w: [
    sub("Por vencer"),
    Paragraph("Salen desde una semana antes. Toca <b>WhatsApp</b> junto a su nombre y el mensaje ya va escrito. El botón aparece si el cliente dejó su teléfono.", sTexto),
    sub("Invitar a alguien"),
    *pasos(["Abre <b>Invitar a un cliente</b>.",
            "Manda tu enlace por WhatsApp o cópialo.",
            "Se registra, elige su horario y queda contigo.",
            "Sale como «por aprobar» hasta que la administración lo aprueba."]),
    sub("Permiso de sparring"),
    *pasos(["En <b>Sparring</b> ves quién ya lo tiene y quién falta.",
            "Haz firmar el permiso en papel. Si es menor de edad, firma su madre, padre o tutor.",
            "Toca su nombre y sube la foto.",
            "Entrega el papel en la administración."]),
    sub("Emergencia y salud"),
    Paragraph("Si el cliente lo llenó, debajo de su nombre están su contacto de emergencia y sus notas médicas. Son privados: úsalos solo para cuidarlo.", sTexto),
], [("clientes", "Tus clientes y sus días pagados", 15.5 * cm)], ancho_foto=6 * cm)

seccion("Mis pagos", "Menú → Mis pagos", "Registra el cobro en el momento. Así el cliente queda al corriente y tu cuenta cuadra sola.", lambda w: [
    sub("Registrar un cobro"),
    *pasos(["Elige al cliente y su plan.",
            "En <b>Cuántos</b> pon cuántos paga, si paga varios juntos. El monto se llena solo.",
            "Elige el método y quién recibió el dinero.",
            "Si cobraste otro precio, escribe la promoción o el motivo."]),
    sub("Qué pasa después"),
    *puntos(["<b>Efectivo que te dieron a ti, a precio normal:</b> queda listo y la membresía se activa.",
             "<b>Promoción, transferencia o tarjeta:</b> queda «por confirmar» hasta que la administración lo revise."]),
    sub("Entregar el dinero"),
    *pasos(["Arriba sale cuánto entregas: lo que cobraste menos tu comisión, que ya te quedas.",
            "Entrégalo cada semana y toca <b>Ya lo entregué</b>.",
            "La administración confirma que lo recibió."]),
    Paragraph("Si tus clientes pagaron en la administración, ahí mismo ves cuánto te pagan a ti.", sTexto),
    *aviso("Registra siempre, aunque sea en efectivo.", "Lo que no se registra no le cuenta al cliente ni a tu comisión.", w),
], [("pagos", "Registrar un cobro", 15.5 * cm)], ancho_foto=6.6 * cm)

seccion("Resultados y Novedades", "Menú → Entrenamiento → Resultados · Menú → Novedades", "La administración evalúa a los clientes al empezar y cada mes. Tú ves cómo van.", lambda w: [
    sub("Resultados"),
    *puntos(["Cada cliente tiene una calificación del 1 al 10 en fuerza, velocidad, resistencia y estrategia. El 6 aprueba y el 10 es nivel élite.",
             "<b>Tu resultado</b> del mes es el promedio de tus clientes evaluados. <b>Cobertura</b> dice a cuántos de tus activos se evaluó.",
             "Cuenta el avance de cada uno, no su nivel: un principiante que mejora vale igual que un avanzado.",
             "Úsalo para tu plan. Si tu grupo sale bajo en resistencia, intercala más rutinas de resistencia."]),
    sub("Novedades"),
    *puntos(["Avisos, eventos, sparrings y felicitaciones del gimnasio. El número junto al nombre son las que no has visto.",
             "Si un evento lleva inscripción, toca <b>Inscribirme</b> mientras haya lugares."]),
], salto=False)
d.sp(18)

seccion("Tu semana en la app", "Lo mínimo para que todo funcione", "Con esto basta. Lo demás es para cuando lo necesites.", lambda w: [
    *[x for t, items in [
        ("En cada turno", ["Abre Hoy y toca la campana.", "Revisa quiénes deberían estar.", "Si alguien te paga, regístralo en ese momento."]),
        ("Cada semana", ["En Clientes, avisa a los que están por vencer.", "Entrega lo que cobraste y toca <b>Ya lo entregué</b>.", "Entrega en la administración los permisos de sparring firmados."]),
        ("Cada mes", ["Desde el día 25, mantén tu plan o arma el siguiente.", "Agrega al menos una rutina nueva para dar variación.", "Mira Resultados y ajusta tu plan."]),
    ] for x in [sub(t), *puntos(items)]],
])

seccion("Dudas comunes", "Si algo no sale como esperabas", "Lo más probable y qué hacer.", lambda w: [
    *[x for p, r in [
        ("No suena la campana", "Tócala una vez: empieza callada. Revisa el volumen y, en iPhone, que no esté en silencio. Deja la app abierta y en pantalla; si la cierras o cambias a otra, puede no sonar a tiempo."),
        ("Empezamos tarde y el programa ya va adelante", "Es normal: sigue la hora del horario para que terminen a tiempo. Sigan en la parte que marca o usa <b>Libre</b>."),
        ("Hoy dice que no hay rutina para este turno", "Toca <b>Elegirla</b>. Te lleva a Mi plan para ponerla."),
        ("Un cliente no sale en «Deberían estar»", "Puede que no haya elegido horario, que siga por aprobar o que tenga otra hora. Revísalo en Clientes."),
        ("No me deja quitar una rutina", "Está puesta en alguno de tus turnos. Pon otra en Mi plan y después quítala."),
        ("Me equivoqué en un cobro", "Avisa a la administración. No lo registres otra vez."),
        ("¿Gasta muchos datos?", "No. En uso normal, menos de 1 MB por turno, sin contar las fotos que subas. Lleva cargador: la pantalla se queda encendida mientras suena la campana."),
        ("¿Dónde encuentro esto en la app?", "Toca tu inicial, arriba a la derecha, y luego <b>Ayuda</b>."),
    ] for x in (sub(p), Paragraph(r, sTexto))],
], salto=False)

d.construir()
print("listo")
