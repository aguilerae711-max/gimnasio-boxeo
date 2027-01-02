# Cambios

Cada versión publicada queda aquí, con su etiqueta en Git (`vX.Y.Z`) y su revisión en Cloud Run
(`gimnasio-boxeo-vX-Y-Z`). Numeración: **X.Y.Z**

- **Z** (corrección): arreglos y ajustes de texto o diseño, sin funciones nuevas.
- **Y** (función): algo nuevo que se puede usar, o una fase del plan.
- **X** (mayor): cambios que obligan a todos a cambiar su forma de usar la app. `1.0.0` será el piloto en uso real.

## [0.36.3] - 2027-01-01 · Aviso de 10 segundos más fuerte

### Cambiado

- El aviso de los últimos 10 segundos suena con tablas de madera reales y se oye casi tan fuerte como la campana.

## [0.36.2] - 2027-01-01 · Campana libre de 12 rounds

### Cambiado

- En **Libre**, la campana empieza en 12 rounds; se puede subir o bajar. Con el programa sigue igual.

## [0.36.1] - 2027-01-01 · Campana de verdad

### Cambiado

- La campana suena con la grabación de una campana de box real, en vez de un sonido generado.

## [0.36.0] - 2027-01-01 · Campana, turno en curso y nivel de las rutinas

### Agregado

- **Campana de box** en Hoy del coach: una campanada empieza, tres terminan y las tablillas avisan los últimos 10 segundos. Va **con el programa** del turno según la hora, o **libre**.
- El cliente **elige su horario al registrarse**. Quien ya estaba y no tiene, lo elige al entrar.
- **Nivel de cada rutina**: suma las barras de sus ejercicios por pilar, hasta 12. Lo ve el coach al armarla.
- **Copiar y cambiar** y **Quitar** una rutina (si no está en ningún turno).
- Pestaña **Clientes** para el coach: por vencer, sus clientes, sparring e invitación.

### Cambiado

- Hoy del coach muestra solo el turno que corre: qué deberían estar haciendo y quiénes deberían estar.
- Rutinas explica para qué sirven y cómo intercalarlas. El calendario del mes pasó a **Mi plan**.

### Corregido

- Se quitó la rutina «Fuerza lunes» de Mike; sus turnos pasan a «Fuerza 1».

## [0.35.0] - 2027-01-01 · Estaciones cuando el equipo no alcanza

### Agregado

- **Estaciones** en el cronómetro: si una parte usa la barra de pesas o la de dominadas y son más de 3, reparte al grupo en equipos que cambian con la campana. La barra nunca se pide dos veces a la vez; las demás estaciones se completan con costal, sombra o cuerda.
- **Quien llega tarde**: el coach toca + y la app dice a qué equipo entra, sin detener a los demás.
- El coach puede elegir **Todos juntos** si prefiere llevarlo a su modo.
- **Equipo limitado** en Biblioteca, para la administración: qué hay, cuántos y qué ejercicios lo usan.

## [0.34.0] - 2027-01-01 · Cobros y cronómetro

### Agregado

- **Cobro del coach en efectivo**: a precio normal queda listo al momento; la membresía se activa y el coach aparta su comisión.
- **Entregas**: el coach ve cuánto debe entregar y lo reporta; la administración confirma. Avisa a los 7 días o al juntar $3,000.
- **Cuántos** planes paga el cliente (12 mensualidades cubren un año) y la **promoción** cuando el precio es otro.
- **Anular** un pago registrado por error, con motivo. No se borra.
- El cliente ve su último pago y quién lo recibió.
- **Cronómetro** para el coach, desde su turno: por rounds o siguiendo su rutina parte por parte. Si van tarde, recorta lo que falta para salir a la hora.

### Cambiado

- «Carga inicial» ahora se llama «Ya venía pagado» y corre siempre desde la fecha del pago, para anotar anualidades y pagos anteriores.
- El cuadre muestra lo pendiente a hoy. Al cerrar un mes, lo que faltaba queda como entregado.

## [0.33.0] - 2027-01-01 · Línea de ataque

### Cambiado

- La técnica de Estrategia se ordena en tres momentos: **entrar**, **dentro** y **salir** de la línea de ataque. También al armar rutinas y al proponer un ejercicio.
- Cabeceos, esquivas, bloqueos, contragolpes y pivoteos van juntos, cada uno en un renglón que se abre.

## [0.32.0] - 2027-01-01 · Importancia según el boxeo

### Cambiado

- **Todos los ejercicios tienen su barra de importancia**, con una razón corta: por los músculos que trabajan o por lo que aportan en la pelea, como entrar, pegar y salir de la línea.
- Los estudios acompañan cuando los hay, pero ya no deciden el nivel. El nivel por peso corporal solo aparece donde hay datos publicados.
- Los ejercicios que propone un coach también muestran su importancia.

## [0.31.1] - 2027-01-01 · Recto al cuerpo

### Corregido

- Faltaba el **recto al cuerpo (2c)** en los golpes. Ya está entre los rectos, con su dibujo en movimiento.

## [0.31.0] - 2027-01-01 · Golpes en movimiento, más velocidad y resistencia

### Agregado

- **Golpes en movimiento** en Biblioteca: cada golpe sale de la guardia, llega y regresa. Van separados en rectos y curvos.
- **Velocidad**: 7 ejercicios nuevos de pies y manos, como desplazamientos por intervalos, escalera con reacción y lanzamientos de balón.
- **Resistencia**: grupo nuevo "Otras disciplinas", con 6 ejercicios de ciclismo, atletismo, judo, taekwondo y lucha, cada uno con su estudio.

### Cambiado

- Donde no hay estudio, solo dice "Sin estudios de respaldo" y las barras quedan vacías.
- Sombra con mancuernas, sprints en costal, carrera por intervalos y escalera de agilidad tienen mejor respaldo.

## [0.30.0] - 2027-01-01 · Importancia con respaldo y Biblioteca más corta

### Agregado

- **Importancia en el boxeo** de cada ejercicio, con tres barras: alta, media o complemento. Al abrirlo dice qué encontró el estudio y enlaza a la publicación. Si no hay estudio en boxeo, también lo dice.
- **Nivel por peso corporal** dentro de 13 ejercicios, separado en varonil y femenil, con su fuente.
- **Rutinas sugeridas**, en Rutinas del coach y en Planes de trabajo: los días A, B y C con sus dibujos. El coach copia uno y lo cambia a su gusto.
- **Dibujos en movimiento**: los ejercicios, la técnica de pies y los cabeceos se mueven como se hacen. Lo que se sostiene, como la plancha, queda quieto. También los ve el cliente en su rutina.

### Cambiado

- El plan de fuerza salió de Biblioteca; ahora son las rutinas sugeridas.
- Los índices de fuerza usan niveles publicados, por rama, en lugar de la tabla general. En Biblioteca queda solo la calculadora.
- Las variantes de un mismo ejercicio van juntas en un renglón y lo más importante aparece primero.
- En el mono, el rojo sigue lo que dicen los estudios: piernas, cadera y tronco. Pecho y tríceps pasan a naranja.

## [0.29.0] - 2027-01-01 · Plan de fuerza, músculos e índices

### Agregado

- **Músculos del boxeo**, en Biblioteca: el cuerpo de frente y de espalda con sus músculos señalados. En rojo, naranja y azul los que más usa el boxeo; al tocar uno dice para qué sirve y qué ejercicios lo trabajan.
- **Plan de fuerza de 3 días** (A, B y C), con sus reglas para avanzar parejo de los dos lados. En Rutinas, el coach agrega un día completo con un toque.
- **Índices de fuerza**: niveles de principiante a élite en seis ejercicios y un cálculo rápido del nivel de un cliente. No se guarda.
- **13 ejercicios de fuerza nuevos**, con dibujo, pasos y error a evitar. Los de fuerza dicen qué músculos trabajan.

El mono, el plan y los índices solo los ven los coaches y la administración.

## [0.28.0] - 2026-12-30 · Rutinas por número y todos sus pilares

### Cambiado

- **Las rutinas de Mike ya no llevan el día en el nombre**: «Lunes · Fuerza» ahora es «Fuerza 1», y así las demás. La misma sirve para cualquier día u horario.
- **El color muestra todos los pilares de la rutina**, no solo el principal: la franja se divide según los minutos de cada uno. Abajo del calendario se indica qué color es cada pilar.
- Al crear otra a partir de una rutina con día en el nombre, la copia ya no lo lleva.

## [0.27.0] - 2026-12-29 · Rutina directa en cada turno

### Agregado

- **Turnos sin rutina**: cuando un coach recibe un turno nuevo, en Rutinas le aparece un aviso con la rutina de ese mismo día ya elegida. Guarda todos con un toque.
- **Cambiar la rutina de un turno** desde el calendario, aunque el plan ya esté aprobado. También lo puede hacer la administración en Planes.
- **Crear otra a partir de la que ya tiene**: de «Fuerza 1» sale una copia llamada «Fuerza 2»; cambia los ejercicios y al guardar queda en ese turno.

### Cambiado

- Poner o cambiar la rutina de un turno ya no espera al plan del mes siguiente ni a una nueva aprobación. El primer plan de un coach sí se sigue enviando a la administración.

## [0.26.0] - 2026-12-29 · Ejercicios con dibujo e instrucciones

### Agregado

- **Cada ejercicio trae un dibujo, sus pasos y el error a evitar.** Se ven en Biblioteca y al tocar un ejercicio dentro de la rutina, también para el cliente.
- **95 ejercicios nuevos**, 121 en total, ordenados por grupo dentro de cada pilar.
- **Fuerza**: potencia con barra, dominadas por agarre, piernas y cadera, abdomen e isométricos.
- **Velocidad**: movimientos básicos de pies, como shuffle lateral, toques rápidos y saltos cortos, y manos rápidas.
- **Técnica, dentro de estrategia**: pasos, pivoteos, ángulos y salidas, cabeceos y esquivas, bloqueos y desvíos, y contragolpe.
- Más opciones de calentamiento, resistencia y enfriamiento.

### Cambiado

- Al armar una rutina, los ejercicios salen por grupo. Al proponer uno nuevo se puede elegir su grupo.
- Los ejercicios no indican pesos: los decide cada coach con su cliente.

## [0.25.0] - 2026-12-29 · Día, horario y supervisión

### Agregado

- **Supervisión para la administración**, arriba en Hoy: el horario en curso, qué coach da la clase, con qué clientes y en qué parte de la rutina deberían ir. Con un toque se ven los demás horarios del día.
- **Coco puede consultar el horario** de un día: turnos, coach, cuántos clientes y la rutina por horas. Sin nombres de clientes ni asistencia.

### Cambiado

- **El calendario va por día y horario.** Si hay varios turnos en un día, cada casilla muestra sus horas y, al tocarla, cada horario sale por separado con su rutina. Coach y administración ven además qué clientes tiene cada uno.
- En Hoy del coach, varios turnos del mismo día se ven juntos y se marca el que está en curso. «Mis turnos de la semana» quedó agrupado por día.

## [0.24.0] - 2026-12-29 · Permiso de sparring

### Agregado

- **Al inscribirse** hay una casilla opcional, «Quiero hacer sparring»: ahí se aceptan las reglas y el equipo de protección.
- **El coach ve quién tiene permiso y quién no**, en Hoy → Sparring. Hace firmar el papel, sube la foto y lo entrega en la administración.
- **La administración** ve la foto en Hoy, marca «Recibí el papel» y puede quitar un permiso desde la ficha del cliente.
- La foto solo la ven la administración y el coach de ese cliente. En el celular se achica antes de enviarse.

### Cambiado

- La rutina del viernes ya no trae las advertencias de equipo y permisos.
- El aviso de privacidad menciona la foto del permiso, así que cada cliente lo acepta de nuevo.

## [0.23.0] - 2026-12-29 · Calendario de rutinas

### Agregado

- **Un solo calendario para coach, clientes y administración.** Cada día lleva el nombre y el color de lo que se trabaja; al tocarlo se ve su rutina completa. Muestra este mes y el siguiente.
- El coach lo tiene en Rutinas, y desde ahí edita la del día. El cliente, en Hoy, junto con sus días pagados. La administración, en Planes de trabajo, con todos los coaches o uno solo.

### Cambiado

- La rutina se lee por renglones: cuánto dura cada parte, qué pilar trabaja y cada ejercicio con su cantidad.
- En Rutinas, la lista completa queda cerrada y «Nueva rutina» va al final.
- Se completó cuánto se hace en los ejercicios de la semana de Mike que solo traían el nombre. Los tiempos no cambian, y lo que Mike haya editado no se toca.

### Corregido

- Las rutinas salían por orden alfabético (jueves, lunes, martes…). Ahora van de lunes a domingo en todas las pantallas.

## [0.22.0] - 2026-12-29 · Conexión con Coco

### Agregado

- Coco puede consultar un resumen diario del gimnasio y de cada coach. Solo lee: sin nombres de clientes, sin pesos y sin asistencia.
- En Sistema → la administración aparece «Conexión con Coco»: ahí se crea la llave de 90 días, se ve cuándo se usó por última vez y se cancela al instante.
- Las versiones nuevas de la app no cambian esta conexión: una prueba detiene la publicación si algo de su formato cambia.

## [0.21.2] - 2026-12-29 · Hora de Ciudad Juárez

### Corregido

- La app usaba la hora de la Ciudad de México. Ahora usa la de Ciudad Juárez, también con su horario de verano: el día cambia a medianoche y no a las 11 de la noche en invierno.
- Los eventos de Novedades guardan bien su hora todo el año. Los que ya estaban conservan la hora que se escribió.
- La fecha de «agendada el» en las clases de prueba podía salir un día adelantada por la tarde.

## [0.21.1] - 2026-12-29 · La semana del coach Mike

### Agregado

- **El rol semanal de Mike ya está en la app**, de lunes a viernes: fuerza, velocidad, resistencia, estrategia y sparring. Se respetaron sus ejercicios y tiempos, y se completó cada día a 120 minutos con movilidad, enfriamiento y algo de fuerza o velocidad donde faltaba.
- Queda asignado a sus turnos y aprobado, si aún no tenía plan este mes. Mike puede editar cada rutina.
- **20 ejercicios nuevos** en la Biblioteca, con su descripción y su pilar, para todos los coaches.

## [0.21.0] - 2026-12-29 · Bajas, privacidad y respaldo

### Agregado

- **Dar de baja y reactivar.** En Personas → Equipo, bajo cada persona, se le quita su rol con un motivo; si es coach con clientes, se elige qué coach los recibe y sale del horario. A los clientes se les da de baja desde su ficha. La sesión se cierra al momento, el historial se conserva y se puede reactivar con un botón.
- Un coach dado de baja sigue en el cuadre de los meses en que tuvo movimientos, para poder cerrarlo con él.
- **Aviso de privacidad** (borrador, falta la revisión de un abogado): se acepta al registrarse, con permiso expreso para peso, estatura y datos de salud. Quien ya era cliente lo acepta en Hoy.
- **Menores de edad.** El registro pide fecha de nacimiento; si es menor, pide nombre y teléfono de su madre, padre o tutor (se guardan cifrados) y su autorización. La administración ve el recordatorio antes de aprobar.

### Cambiado

- Al generar un enlace de acceso nuevo, los anteriores de esa persona dejan de servir.
- Desde un gimnasio ya no se puede generar un enlace para la cuenta del sistema; esa se restablece solo con el comando de terminal.
- La conexión de la app ya no puede cambiar permisos, roles ni catálogos, ni dar el rol del sistema.

### Corregido

- El respaldo nocturno podía darse por bueno aunque se cortara a la mitad. Ahora se revisa completo antes de subirlo e incluye los permisos, sin los que una base restaurada no dejaba entrar a la app.

## [0.20.2] - 2026-12-29 · Permisos mínimos en Google Cloud

### Cambiado

- La app corre con su propia cuenta de Google Cloud, que solo puede leer sus dos secretos y guardar y leer comprobantes. Antes podía modificar casi todo el proyecto y leer la conexión del dueño de la base. Las pantallas y funciones no cambian.
- Ya no se puede regresar a versiones anteriores a esta moviendo el tráfico: habría que publicarlas de nuevo.

## [0.20.1] - 2026-12-29 · Actualización de seguridad

### Corregido

- Se actualizó Next.js (la base con la que está hecha la app) de 15.5.4 a 15.5.31, que cierra una vulnerabilidad crítica conocida y otras de menor gravedad. Las pantallas y funciones no cambian.
- También se actualizaron otras piezas internas con avisos de seguridad. Lo que llega a producción queda sin vulnerabilidades conocidas a esta fecha.
- Las letras de la app van guardadas en el proyecto: publicar ya no depende de que Google Fonts responda. Se ven igual.
- Las pruebas automáticas ya no dependen de la fecha en que se corren.

## [0.20.0] - 2026-11-15 · Destacados (solo administración)

### Agregado

- En Entrenamiento → Evaluación, la administración ve **Destacados**: quienes tienen promedio de 8.5 o más en sus dos últimas evaluaciones (de meses seguidos), ningún pilar abajo de 7 y estrategia de 8 o más. Muestra su coach, división, pilares y el promedio del mes anterior, con enlace a su ficha. Sirve para considerarlos en sparrings de exigencia y combates.
- Es información interna: no la ven coaches ni clientes.
- Folletos de capacitación: el de coaches y clientes suma la portada pública, la explicación de los tests y el instructivo de cada uno; el de administración, los niveles y destacados.

## [0.19.1] - 2026-11-15 · Historial del cliente siempre visible

### Corregido

- La gráfica del historial en Mi progreso solo aparecía con dos evaluaciones o más; la mayoría de los clientes, con solo su evaluación inicial, no veían ningún historial.
- Ahora «Tu historial mes a mes» se ve siempre: marca los próximos 6 meses desde su primera evaluación y se va llenando con cada evaluación mensual. Sin evaluaciones, muestra dónde aparecerá la primera.
- La gráfica suma una línea blanca con el promedio de sus pilares, además de cada pilar.

## [0.19.0] - 2026-11-10 · Tu mejora y divisiones con nombre

### Agregado

- En Mi progreso del cliente, «Tu mejora» va primero: compara su primera evaluación con la última (promedio y cada pilar, del 1 al 10) con la gráfica mes a mes. Si apenas tiene una, la marca como su punto de partida.
- Se aclara que el peso va aparte y no cuenta en la calificación.

### Cambiado

- El cliente ya no ve su IMC ni palabras como «sobrepeso»: en su lugar ve cuánto ha cambiado su peso desde su inicio. El coach y la administración siguen viendo el IMC.
- Las divisiones de peso ahora son las 17 del boxeo profesional con su nombre (Paja, Minimosca, Mosca, Supermosca, Gallo, Supergallo, Pluma, Superpluma, Ligero, Superligero, Welter, Superwelter, Mediano, Supermediano, Semipesado, Crucero y Pesado), con su límite en kg, igual en ambas ramas. Las evaluaciones anteriores toman el nombre nuevo según su peso.
- La división se muestra siempre en Hoy, bajo el peso, con su rama y su límite («Ligero · Femenil · hasta 61.2 kg»); si falta la rama, le pide indicarla en Mi cuenta.
- El botón de Hoy ahora dice «Ver mi mejora».

## [0.18.1] - 2026-11-08 · Panel del sistema en el celular

### Corregido

- En el celular, el panel del sistema era más ancho que la pantalla: la tabla de administraciones empujaba todo a la derecha y se cortaban el botón de tu cuenta, el árbol de niveles y «Ver como».
- Las administraciones ahora se ven como tarjetas en el celular (la tabla queda en la computadora).
- El árbol Administración → Coaches → Clientes se compacta en pantallas chicas para que los nombres y «Ver como» quepan.

## [0.18.0] - 2026-11-08 · Cambiar de cuenta

### Agregado

- **Cambiar de cuenta sin contraseña:** en el mismo celular o computadora puedes tener abiertas varias cuentas (por ejemplo, la del sistema y la de tu administración). Toca tu inicial arriba a la derecha → «Cambiar a» y pasas a la otra con un toque. «+ Agregar otra cuenta» abre una más sin cerrar la actual; al activar una cuenta con su enlace, la que ya estaba abierta también se queda.
- **Salir de esta cuenta** pasa a la siguiente que tengas abierta; **Salir de todas** cierra todas.
- El panel del sistema usa el mismo menú de cuenta.

## [0.17.0] - 2026-11-07 · Separar la cuenta del sistema

### Agregado

- **Separar mi cuenta** (panel del sistema → la administración): si tu cuenta del sistema todavía es administración o coach en una administración, eliges tu cuenta de esa administración y tu coach pasa completo a ella (clientes, turnos, planes, rutinas, comisiones y pagos), sin copiar ni borrar nada. El sistema queda independiente y sigues entrando con «Entrar a su panel». Queda en la auditoría.

## [0.16.0] - 2026-11-07 · Calificación del 1 al 10 y rutinas por pilar

### Agregado

- **Calificación del 1 al 10**, como en la escuela: 6 aprueba y 10 es nivel élite para la rama (femenil o varonil). Desde la primera evaluación el cliente ve qué tan cerca está de la élite y, después, cuánto ha subido desde su inicio. Colores de boleta: rojo, ámbar, verde y dorado. Todo el historial se recalcula desde los valores reales de cada test.
- **Meta élite por test y rama**, con sus fuentes, en Evaluación → «Calificación y meta élite» (solo administración). Es aproximada: no hay estudios publicados de boxeadores élite con estos tests exactos.
- **Rutinas por pilar:** cada bloque es calentamiento, fuerza, velocidad, resistencia, estrategia o enfriamiento, y te sugiere primero los ejercicios de ese pilar. Abajo ves cuántos minutos del turno van a cada pilar. Cada ejercicio de la biblioteca tiene su pilar.

### Cambiado

- Mi progreso, el radar, las gráficas y los resultados del coach y de la administración usan la calificación del 1 al 10.
- Mis pagos del coach: en lugar de las tarjetas de «Mi cuenta», una línea discreta con cuántos de sus clientes están al corriente, su comisión y el saldo del mes.

## [0.15.1] - 2026-11-07 · Rutinas más simples

### Cambiado

- **Crear rutina, más simple:** cada bloque es por tiempo o por rounds (uno u otro; con rounds los minutos se calculan solos: 3 min de trabajo y 1 de descanso), solo se agregan ejercicios de la biblioteca y las indicaciones ahora son una nota opcional para los clientes. Una barra muestra cuánto del turno de 2 horas llevas.
- El botón de tu cuenta, arriba a la derecha, es solo tu inicial, más discreto.

## [0.15.0] - 2026-11-07 · Vencimientos, seguimiento, peso y golpes ilustrados

### Agregado

- **Por vencer (coach):** en su Hoy ve a sus clientes que vencen en los próximos 7 días (o se les venció hace poco) con un botón de WhatsApp con el mensaje listo; en Mis clientes ve los días pagados de cada uno.
- **Aviso al cliente:** el día anterior y el día que vence, y si ya venció, su pantalla Hoy se lo dice arriba.
- **Dinero → Seguimiento:** al corriente, por vencer (7 días), vencidas, cuántos renovaron este mes y quién dejó de pagar, con WhatsApp para avisar a cada uno.
- **Después de su prueba:** a quien ya se le agendó la clase de prueba se le manda la inscripción por WhatsApp y se marca «Ya se inscribió» o «No se quedó».
- **Para felicitar:** en Hoy aparecen los clientes con un avance de peso notable en el último mes; «Felicitar» abre Novedades con la felicitación lista para revisar.
- **Golpes ilustrados:** cada golpe de la biblioteca tiene un dibujo de su trayectoria; el volado se tira con cualquiera de las dos manos.

### Cambiado

- El peso va primero: en Hoy del cliente, con el cambio desde su inicio y su gráfica; en Mi progreso, antes que los pilares.
- Equipo en orden: Administración, Coaches, Clientes y Agregar.
- La cuota del servicio se programa solo desde el panel del sistema; la administración ya no la ve.
- Se quitaron las combinaciones de la biblioteca.

## [0.14.0] - 2026-11-07 · Orden por rol, secciones desplegables y cliente visual

### Agregado

- **Menú por rol:** arriba eliges «Administro · Doy clases · Entreno» y abajo va el menú corto de ese rol; las opciones con varias pantallas tienen subpestañas. Tu nombre, arriba a la derecha, abre Mi cuenta, Ayuda y Salir.
- **Hoy (administración):** solo lo pendiente, cada cosa desplegable con su número: registros, pagos por confirmar, clases de prueba, quieren ser coach, planes por revisar y membresías por vencer. Si no hay nada, dice «Todo al día».
- **Personas → Equipo:** clientes agrupados por coach, Administración y Coaches en secciones desplegables; la cuenta del sistema ya no aparece en el equipo.
- **Hoy (coach):** su turno de hoy con la rutina y los clientes; abajo, sus turnos de la semana, sus clientes e invitar.
- **Hoy (cliente):** anillo con los días pagados que le quedan, su coach y horario, la rutina del día, el calendario del mes con lo pagado y cuándo vence, y un resumen de su progreso.
- **Mi progreso (cliente):** gráfica de sus pilares mes a mes, su última evaluación, su peso con gráfica y el historial.

### Cambiado

- Todas las pantallas usan secciones desplegables: la más usada abierta, las demás cerradas.
- Botones, tipografía y tarjetas más finos; logotipo y nombre del gimnasio más pequeños en el encabezado.
- Mi perfil ahora se llama Mi cuenta.

## [0.13.0] - 2026-11-07 · También doy clases

### Agregado

- **También doy clases** (Mi perfil): quien administra el gimnasio se suma como coach con su misma cuenta. Tiene el grupo Coach en el menú y su código para invitar clientes. Así la cuenta del sistema queda independiente y la de la administración hace las dos cosas.

## [0.12.0] - 2026-11-07 · Administración del sistema: árbol de administraciones y Ver como

### Agregado
- **Árbol del sistema**: Administración del sistema (tú) → Administración 1, 2… → sus coaches (1.1, 1.2…) → los clientes de cada coach (1.1.1, 1.1.2…). Cada administración tiene su página con su marca, sus cifras, su estructura y su actividad.
- **Ver como** en cualquier nodo del árbol: abre la app exactamente como la ve esa persona (panel de administración, coach o cliente), con la marca de su administración. Es **solo lectura**: nada se guarda, dura 2 horas, se termina con «Terminar vista» (regresa a esa administración) y queda en la auditoría.
- **Entrar a su panel**: el superadministrador entra al panel de una administración desde su página, con una franja para regresar a la Administración del sistema.
- En la Administración del sistema: **actividad reciente**, **salud del sistema** y la lista de **próximos controles**.

### Cambiado
- La Administración del sistema ya no está atada a ninguna administración: encabezado y colores neutros propios, sin logotipo ni menú de Diamante. Al entrar con la cuenta de superadministrador se llega ahí directo.
- Tu cuenta es la del sistema: no aparece como coach en el árbol ni cuenta en los indicadores.
- Diseño más profesional del panel: indicadores, tabla numerada de administraciones y secciones con descripción.

## [0.11.1] - 2026-11-04 · Manuales y textos de ayuda

### Agregado
- **Manual de uso** por interfaz con su alcance (`docs/Manual_de_uso.pdf`) e **Informe de ingeniería de software** con los fundamentos teóricos (`docs/Informe_de_ingenieria.pdf`).

### Corregido
- Ayuda de Administración: ya no menciona la cuenta con el sistema en el cuadre (solo la ve el superadministrador).
- Ayuda y perfil del coach: la especialidad ya no aparece en la portada; la activación de cuenta menciona el usuario corto.

## [0.11.0] - 2026-11-04 · Portada nueva, quiero ser coach y panel del sistema

### Agregado
- **Panel del sistema** (menú Sistema), solo para el superadministrador: gimnasios, clientes activos, coaches, ingresos del mes y cuota del servicio de cada uno.
- **Quiero ser coach** desde la portada: quien quiere dar clases deja su experiencia y disponibilidad y ve “¡Gracias por aplicar como coach!”. En Administración aparece en **Quieren ser coach**, con WhatsApp, **Aprobar como coach** (lo da de alta y muestra su enlace de activación) o **Descartar**.
- **Registrarme como cliente** pregunta primero “¿Ya entrenas aquí?”: si sí, elige a su coach; si no, lo lleva a pedir su clase de prueba.

### Cambiado
- Portada: logotipo más chico, nombre y eslogan del gimnasio en letras góticas, y botones de Entrar, Registrarme como cliente y Quiero ser coach. La clase de prueba es un botón discreto que despliega el formulario.
- La portada ya no muestra a los coaches.
- El nombre del gimnasio en el encabezado de la app también va en letras góticas.

## [0.10.0] - 2026-11-04 · Diamante Boxing Club

### Agregado
- **Marca de cada gimnasio**: nombre, eslogan, frase y logotipo propios en la portada, el encabezado, la pestaña del navegador y las pantallas de entrar y registrarse. El gimnasio piloto queda como **Diamante Boxing Club** · “Forjado bajo presión”.
- **También entreno aquí** (Mi perfil): quien es de la administración o coach se inscribe como cliente con su mismo usuario y tiene el grupo Cliente en el menú. La administración queda activa de una vez; un coach queda por aprobar.
- **Ver como lo ve el cliente** (ficha del cliente): muestra su Mi estado tal cual, solo para revisar.

### Cambiado
- La portada ya no muestra todos los horarios ni el texto genérico: logotipo, eslogan, la clase de prueba, novedades y coaches.
- El cuadre **Con el sistema** (cuota del servicio) solo lo ve el superadministrador; la administración del gimnasio ve solo el cuadre con sus coaches.

## [0.9.0] - 2026-11-04 · Rutina de hoy, menú agrupado, reinicio y clase de prueba

### Agregado
- **Rutina de hoy para el cliente** (Mi estado): los días que entrena ve la rutina que publicó su coach; si hoy no le toca, le dice cuál es su siguiente día.
- **Clase de prueba desde la portada**: nombre, WhatsApp, horario preferido y un comentario, con permiso explícito para escribirle. Un mismo teléfono no se duplica en 24 horas y hay una trampa contra robots.
- **Clases de prueba por agendar** (Administración): botón de WhatsApp con el mensaje listo, y “Ya la agendé” o “Descartar”.
- **Reiniciar punto de partida** (ficha del cliente): para quien regresa tras 3 meses o más, o de una lesión. Pide motivo; su siguiente evaluación vuelve a ser la inicial (vale 100) y las anteriores se conservan.

### Cambiado
- **Menú agrupado** en Gimnasio, Coach y Cliente: arriba los grupos, abajo las opciones del grupo en el que estás. Quien solo tiene un rol ve su menú de siempre.

## [0.8.0] - 2026-11-03 · Usuarios cortos y alta de equipo

### Agregado
- **Entrar con correo o usuario corto** (ej. ivan, admin2). Cada persona tiene su propia cuenta y contraseña, en lugar de una cuenta general compartida: así la auditoría sabe quién hizo cada cosa y el freno de intentos es por persona.
- Al activar la cuenta (o cambiar la contraseña) se puede elegir usuario; el correo pasa a ser opcional si hay usuario.
- **Agregar al equipo** (Administración → Equipo): alta de administración o coach con su usuario; aparece de una vez su enlace de activación para mandarlo por WhatsApp. Un coach nuevo queda aprobado con su enlace de invitación para clientes.
- **Mi perfil → Cómo entras**: cada quien puede ponerse o cambiar su usuario. Mi perfil ahora está en el menú de todos.

### Cambiado
- El mensaje al fallar la entrada dice “Usuario o contraseña incorrectos.”

## [0.7.0] - 2026-11-03 · Fase 6 (Novedades)

### Agregado
- **Novedades**: anuncios, eventos, sparrings, felicitaciones, peleas, reuniones y días de prueba, para todos, solo coaches, solo clientes o público.
- **Eventos con fecha, lugar, cupo e inscripción**: el cliente o coach se inscribe mientras haya lugares y puede cancelar antes de que empiece; la administración ve quiénes se inscribieron.
- **Felicitaciones** mencionando clientes: a quien mencionan le aparece destacada.
- Fijar arriba, fecha para dejar de mostrarse y archivar; los eventos se ocultan solos cuando terminan.
- **Aviso en el menú** con el número de novedades sin ver.
- **Portada**: las novedades públicas aparecen arriba del horario (nunca con datos de clientes).
- Guías nuevas en Ayuda para publicar y leer novedades.

## [0.6.0] - 2026-11-03 · Fase 5 (Biblioteca y planes de trabajo)

### Agregado
- **Glosario**: los 11 golpes con su número oficial, nombres alternos y mano (incluido el volado), y traductor de combinaciones: “1-2-3c” muestra el nombre de cada golpe.
- **Biblioteca de ejercicios**: los 6 básicos (manopleo, gobernadora, perillas, costal, sombra, cuerda) con sus nombres alternos; el coach propone ejercicios con nombre y descripción y los usa de inmediato; la app avisa si se parecen a uno existente (también contra el glosario).
- **Formalizar o fusionar** (administración): nombre oficial, ejecución, errores comunes, nivel, nombres alternos y quién lo ve; al fusionar, el nombre queda como alterno y las rutinas se actualizan solas.
- **Acceso a la biblioteca compartida** por coach; los básicos y sus propios ejercicios siempre los ve.
- **Rutinas**: el coach arma lo que hará en un turno de 2 horas, por bloques (calentamiento, técnica, implementos...) con minutos, rounds y ejercicios o combinaciones; no puede pasar de 120 minutos.
- **Mi plan** (coach): una rutina para cada uno de sus turnos del mes; se envía a la administración. Plan fijo: desde el día 25 se puede mantener para el mes siguiente con un toque y queda aprobado.
- **Planes** (administración): estado de cada coach; al revisar solo se ven los turnos que cambiaron contra el mes anterior; aprobar o pedir cambios con comentario. Mientras un plan nuevo está en revisión sigue vigente el último aprobado.
- **Mis turnos** muestra la rutina que toca en cada turno.
- Guías nuevas en Ayuda para rutinas, plan, biblioteca y revisión de planes.

## [0.5.0] - 2026-11-03 · Fase 4 (Evaluación por pilares)

### Agregado
- **Batería núcleo v1** del plan: sprint en costal, cuadrantes, salto horizontal, flexiones con despegue, escenarios de estrategia A y B (rúbrica de 10 conductas), drop-off y recuperación cardíaca. Pilares, tests, rúbrica y pesos son configuración en la base, no código.
- **Modo evaluación** (solo administración, con PIN): check-in (con lesión o dolor no se evalúa y se reprograma), pesaje del día con su división, tests en orden con protocolo, cronómetro y contador táctil, y rúbrica 0-1-2 con el compañero de sparring.
- **Índices** contra la evaluación inicial de cada cliente (= 100), con tope de 150; Estrategia = Táctica 50% + Adaptabilidad 50%. Alerta si un test cambia más de 40% contra el mes anterior. Si falta un test obligatorio, ese pilar no se publica.
- **Parcial**: sin compañero de sparring se publican los otros pilares y Estrategia se completa otro día del mes.
- Una evaluación por cliente y mes; para repetirla se anula con motivo. Los datos crudos siempre se conservan.
- **Mis resultados** (cliente): radar contra su inicio, índice por pilar con el cambio contra el mes anterior, Táctica y Adaptabilidad, e historial con peso y división de cada evaluación.
- **Resultados** (coach): último resultado por pilar de cada cliente y su resultado del mes (promedio por pilar y cobertura).
- Administración: lista del mes, resultado de todos los coaches, referencia de niveles (solo administración) y las evaluaciones en la ficha del cliente.
- **PIN de evaluación** en Mi perfil (4 a 6 dígitos, se guarda como hash; 5 intentos fallidos lo bloquean 15 minutos).
- Guías nuevas en Ayuda para aplicar evaluaciones y leer resultados.

### Seguridad
- El cliente y el coach nunca ven tests, intentos ni valores crudos; solo índices por pilar.
- La app no puede borrar sesiones de evaluación ni líneas base.

## [0.4.0] - 2026-11-03 · Fase 3 (Pagos) y peso

### Agregado
- **Planes**: la administración crea y ajusta los planes que vende (ej. Mensualidad, 1 mes, $600).
- **Dos formas de cobro**: el coach reporta el pago de su cliente con foto del comprobante (queda por confirmar), o la administración lo registra y queda confirmado. Siempre se anota quién tiene el dinero.
- **Confirmar o rechazar** pagos reportados, viendo el comprobante; el rechazo pide motivo.
- **Membresía**: corre desde la fecha del pago; si el cliente aún tenía días, sigue al terminar esos. Estados activo, por vencer (5 días), vencido o sin pago, en la lista de clientes, la ficha, la vista del coach y la del cliente (días restantes).
- **Carga inicial** para dar de alta a los clientes actuales con su pago vigente: los deja activos sin generar comisión ni contar como ingreso.
- **Cuadre mensual con cada coach**: su comisión del mes contra el dinero que cobró él; dice quién paga a quién y se marca como cuadrado al terminar el mes.
- **Mis pagos** (coach): reportar, su cuenta del mes y del anterior, el estado de sus clientes y sus pagos recientes.
- **Cuenta con el sistema**: ingresos del mes y cuota del sistema (hoy 0%); el superadmin puede programarla como porcentaje o cuota fija desde un mes futuro.
- **Peso y división**: al registrarse se pide la rama (femenil/varonil) y, opcionales y aproximados, peso y estatura. La administración registra pesajes de evaluación periódica o imprevistos. Se muestran peso, IMC, división amateur (World Boxing) según la rama, cambio contra el pesaje anterior y el primero, y el historial. La división se mantiene hasta el siguiente pesaje.
- Guías nuevas en Ayuda para pagos, carga inicial, cuadre, pesajes y la vista del cliente.

### Seguridad
- Los comprobantes se guardan en un bucket privado y solo los ven la administración y quien reportó el pago.
- La app no puede borrar pagos, cuadres ni cuotas del sistema: se rechazan o se corrigen con otro movimiento.

## [0.3.0] - 2026-11-02 · Seguridad y Fase 2 (Operación)

### Agregado
- **Horario**: la administración asigna coaches a cada día y franja; varios coaches por turno, cupo opcional, historial al quitar.
- **Ficha del cliente**: cambiar su coach y franja con motivo (con ayuda de qué coaches dan cada franja), ver y corregir su perfil, historial de coaches.
- **Mis turnos** (coach): turnos de la semana con sus clientes, el de hoy marcado, y contacto de emergencia y notas médicas de sus clientes.
- **Mi estado** (cliente): coach, días y horario de entrenamiento.
- **Mi perfil**: el cliente registra fecha de nacimiento, contacto de emergencia y notas médicas (cifradas con AES-256-GCM); el coach, su especialidad y presentación.
- **Portada pública** con el horario real y los coaches.
- **Respaldo nocturno**: copia completa de la base cada día a las 3:00 a Cloud Storage, conservada 90 días.
- Guías nuevas en Ayuda para horario, ficha del cliente, turnos y perfil.

### Seguridad
- La app entra a la base con su propio usuario (`app_gimnasio`), que respeta el aislamiento por gimnasio y no puede borrar la auditoría ni cambiar el esquema. Antes usaba al dueño de la base, que se salta esas reglas.
- `npm run seguridad:configurar` prepara todo en producción; `npm run publicar` se niega si falta.
- Después de publicar se comprueba que la app responda con la versión nueva; si no, indica cómo regresar a la anterior.

### Corregido
- Los clientes nuevos quedan con su primera entrada en el historial de coach.

## [0.2.1] - 2026-11-02

### Agregado
- Versión visible en la portada, en Ayuda y en `/api/salud`.
- `npm run publicar`: revisa, aplica migraciones, publica con la versión en el nombre de la revisión y sube la etiqueta a GitHub.
- Este registro de cambios.

### Cambiado
- El script de enlaces encuentra el nombre sin importar acentos (`ivan` encuentra a Iván).

## [0.2.0] - 2026-11-01 · Fase 1

### Agregado
- Entrar con correo y contraseña (Argon2id); freno tras 5 intentos fallidos en 15 minutos.
- Enlaces de un solo uso (72 h) para activar cuenta o cambiar contraseña.
- Registro de clientes con la invitación de su coach, aceptación del reglamento y aprobación de la administración.
- Pantalla de Comisiones: mover la general o la de un coach, cambios programados e historial.
- Pantallas por rol (administración, coach, cliente) y bienvenida con instructivo en Ayuda.
- Migración `0003_acceso`.

## [0.1.0] - 2026-11-01 · Fase 0

### Agregado
- Base del sistema con arquitectura limpia, migraciones `0001_base` y `0002_semilla` (MX, MXN, lunes a viernes 8–22, coaches Iván, Mike y Chato, comisión 50%).
- Reglas de comisión movible, no retroactiva y auditada.
- Despliegue en Cloud Run conectado a Neon; ruta `/api/salud`.
