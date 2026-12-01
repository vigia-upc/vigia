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
    Entonces veo el botón "Reportar incidente" sin que se me pida crear una cuenta

  # US02
  Escenario: Seleccionar el tipo de incidente
    Dado que estoy en el paso 1 de 4 del reporte
    Cuando elijo "Llamada de cobro de cupo"
    Entonces la opción queda marcada con un check y puedo continuar

  # US02
  Escenario: Continuar sin elegir un tipo de incidente
    Dado que estoy en el paso 1 de 4 del reporte
    Cuando presiono "Siguiente" sin elegir ninguna opción
    Entonces veo el mensaje "Elige el tipo de incidente para continuar" y no avanzo

  # US03
  Escenario: Elegir distrito en vez de ubicación exacta
    Dado que estoy en el paso 2 de 4 del reporte
    Cuando busco y elijo un distrito de la lista
    Entonces solo puedo elegir un distrito y veo que nunca se registra la ubicación exacta del negocio

  # US04
  Escenario: Descripción breve opcional
    Dado que estoy en el paso 3 de 4 del reporte
    Cuando dejo la descripción vacía y presiono "Siguiente"
    Entonces llego a "Revisa tu reporte" sin ningún error y la descripción figura como "Sin descripción"

  # US05
  Escenario: Aviso de anonimato al iniciar el reporte
    Cuando presiono "Reportar incidente"
    Entonces veo la pantalla "Tu reporte es 100% anónimo" antes del primer paso

  # US06
  Escenario: Enviar el reporte en menos de 30 segundos
    Dado que inicio un reporte
    Cuando completo los 4 pasos y presiono "Enviar reporte anónimo"
    Entonces el panel "Lo que pasa por dentro" muestra que el envío tomó menos de 30 segundos

  # US07
  Escenario: Confirmación de envío
    Cuando envío un reporte con conexión
    Entonces veo la pantalla "¡Reporte enviado!" con los reportes que me quedan hoy y el botón "Volver al inicio"

  # US08
  Escenario: Reporte en cola sin conexión
    Dado que activé "Sin conexión a internet" en los controles de la demo
    Cuando envío un reporte
    Entonces veo "Reporte guardado en cola" con la etiqueta "Pendiente de envío"
    Y en el inicio veo el aviso de reportes pendientes de envío
    Y cuando desactivo la simulación el reporte se envía solo

  # US09
  Escenario: Adjuntar foto opcional
    Dado que estoy en el paso 3 de 4 del reporte
    Cuando toco "Toca para tomar o elegir una foto" y elijo una imagen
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
    Entonces el envío no se realiza y veo la pantalla "Llegaste al límite de hoy" con "3 de 3" y la hora en que podré reportar de nuevo
