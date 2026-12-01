# language: es
Característica: Onboarding, primer uso y preferencias (Epics E06 y E08)
  Como usuario nuevo de Vigía
  Quiero entender la app y configurar mi zona una sola vez
  Para usarla rápido y sin dejar rastro de mi identidad

  # US37
  Escenario: Introducción la primera vez
    Dado que abro la demo por primera vez
    Cuando carga la app simulada
    Entonces veo una introducción de 3 pantallas

  # US38
  Escenario: El onboarding explica que no se piden datos personales
    Dado que estoy en el onboarding
    Cuando avanzo a la segunda pantalla
    Entonces leo que no se piden nombre, DNI, teléfono ni correo

  # US39
  Escenario: Saltar el onboarding
    Dado que estoy en el onboarding
    Cuando presiono "Saltar"
    Entonces llego directo al inicio

  # US40
  Escenario: Inicio con accesos claros
    Cuando llego al inicio
    Entonces veo accesos a Reportar, Mapa de calor, Alertas, Comunidad y Ajustes

  # US41
  Escenario: Onboarding solo la primera vez
    Dado que ya completé o salté el onboarding
    Cuando recargo la página
    Entonces la app simulada abre directo en el inicio

  # US48
  Escenario: Configurar la zona de interés una vez
    Dado que elijo mi distrito en el onboarding
    Cuando abro el mapa o las alertas
    Entonces ambos usan ese distrito

  # US49
  Escenario: Cambiar la zona de interés
    Dado que estoy en Ajustes
    Cuando elijo otro distrito
    Entonces el inicio, el mapa y las alertas usan el nuevo distrito

  # US50
  Escenario: Desactivar las notificaciones push
    Dado que estoy en Ajustes
    Cuando desactivo "Notificaciones push"
    Entonces las nuevas alertas no muestran avisos emergentes

  # US51
  Escenario: Borrar los datos locales
    Dado que estoy en Ajustes
    Cuando presiono "Borrar todos mis datos de la app"
    Entonces se borran la zona y las preferencias y vuelvo al onboarding

  # US52
  Escenario: Preferencias guardadas solo en el dispositivo
    Dado que configuré mi zona y mis notificaciones
    Cuando recargo la página
    Entonces mis preferencias siguen ahí y no se enviaron a ningún servidor
