# language: es
Característica: Reporte anónimo de amenaza (Epic E01)
  Como comerciante víctima de extorsión
  Quiero reportar una amenaza de forma anónima y rápida
  Para alertar a mi zona sin exponer mi identidad

  Antecedentes:
    Dado que abro la demo "Pruébalo aquí" de la landing y ya pasé el onboarding

  # US01
  Escenario: Acceso directo al reporte sin cuenta
    Cuando llego a la pantalla de inicio
    Entonces veo el botón "Reportar una amenaza" sin que se me pida crear una cuenta

  # US02
  Escenario: Seleccionar el tipo de incidente
    Dado que estoy en el paso "Qué pasó" del reporte
    Cuando elijo "Llamada amenazante"
    Entonces la opción queda marcada y puedo continuar

  # US02
  Escenario: Continuar sin elegir un tipo de incidente
    Dado que estoy en el paso "Qué pasó" del reporte
    Cuando presiono "Continuar" sin elegir ninguna opción
    Entonces veo el mensaje "Elige el tipo de incidente para continuar" y no avanzo

  # US03
  Escenario: Elegir distrito en vez de ubicación exacta
    Dado que estoy en el paso "Zona" del reporte
    Cuando abro la lista desplegable
    Entonces solo puedo elegir un distrito y veo que nunca se guarda la dirección del negocio

  # US04
  Escenario: Descripción breve opcional
    Dado que estoy en el paso "Detalle" del reporte
    Cuando dejo la descripción vacía y presiono "Revisar reporte"
    Entonces avanzo al resumen sin ningún error

  # US05
  Escenario: Aviso de anonimato al iniciar el reporte
    Cuando inicio un reporte
    Entonces el primer paso me muestra un aviso de que el reporte es 100% anónimo

  # US06
  Escenario: Enviar el reporte en menos de 30 segundos
    Dado que inicio un reporte
    Cuando completo los pasos y presiono "Enviar reporte anónimo"
    Entonces el cronómetro del reporte marca menos de 30 segundos

  # US07
  Escenario: Confirmación de envío
    Cuando envío un reporte con conexión
    Entonces veo la pantalla "Reporte enviado" con opciones para ver mi zona o volver al inicio

  # US08
  Escenario: Reporte en cola sin conexión
    Dado que activé "Simular que no tengo conexión" en Ajustes
    Cuando envío un reporte
    Entonces el reporte queda en cola y en el inicio veo "reportes pendientes de envío"
    Y cuando desactivo la simulación el reporte se envía solo

  # US09
  Escenario: Adjuntar foto opcional
    Dado que estoy en el paso "Detalle" del reporte
    Cuando adjunto una foto desde mi galería
    Entonces veo una vista previa de la foto en el reporte

  # US10
  Escenario: Ningún dato personal solicitado
    Cuando recorro todos los pasos del reporte
    Entonces en ningún paso se me pide nombre, DNI, teléfono ni correo

  # US54
  Escenario: Limpiar metadatos de la foto
    Cuando adjunto una foto
    Entonces la foto se vuelve a dibujar en el celular
    Y veo el aviso "Metadatos eliminados en tu celular: ubicación GPS, fecha y modelo del teléfono"

  # US56
  Escenario: Límite de envíos por dispositivo
    Dado que ya envié 3 reportes en las últimas 24 horas desde este dispositivo
    Cuando intento enviar un cuarto reporte
    Entonces el envío no se realiza y veo el mensaje del límite de 3 reportes en 24 horas
