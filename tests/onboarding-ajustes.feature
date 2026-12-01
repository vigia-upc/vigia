# language: es
Característica: Onboarding, primer uso y preferencias (Epics E06 y E08)
  Como usuario nuevo de Vigía
  Quiero entender la app y configurar mi zona una sola vez
  Para usarla rápido y sin dejar rastro de mi identidad

  # US37
  Escenario: Introducción la primera vez
    Dado que abro la demo por primera vez
    Cuando pasa la pantalla de inicio de Vigía
    Entonces veo una introducción de 3 pasos

  # US38
  Escenario: El onboarding explica que no se piden datos personales
    Dado que estoy en el paso 1 de 3 del onboarding
    Entonces leo que puedo reportar sin compartir mi nombre ni mis datos personales

  # US39
  Escenario: Saltar el onboarding
    Dado que estoy en el onboarding
    Cuando presiono "Saltar"
    Entonces llego al paso para elegir mi zona y puedo empezar de inmediato

  # US40
  Escenario: Inicio con accesos claros
    Cuando llego al inicio
    Entonces veo "Reportar incidente", el mapa de calor, las alertas recientes, la barra con Inicio, Mapa, Alertas y Comunidad y el botón de Ajustes

  # US41
  Escenario: Onboarding solo la primera vez
    Dado que ya completé el onboarding
    Cuando navego por las pestañas y vuelvo al inicio
    Entonces la introducción no vuelve a aparecer durante la visita

  # US48
  Escenario: Configurar la zona de interés una vez
    Dado que elijo mi distrito en "Elige tu zona de interés" y presiono "Guardar zona y empezar"
    Cuando abro el mapa o las alertas
    Entonces ambos usan ese distrito

  # US49
  Escenario: Cambiar la zona de interés
    Dado que estoy en Ajustes
    Cuando presiono "Cambiar" y elijo otro distrito
    Entonces el inicio, el mapa y las alertas usan el nuevo distrito

  # US50
  Escenario: Desactivar las notificaciones push
    Dado que estoy en Ajustes
    Cuando desactivo "Notificaciones push"
    Entonces las nuevas alertas no muestran notificaciones emergentes

  # US51
  Escenario: Borrar los datos locales
    Dado que estoy en Ajustes
    Cuando presiono "Borrar datos locales" y confirmo con "Sí, borrar datos"
    Entonces se borran la zona y las preferencias y vuelvo a la introducción

  # US52
  Escenario: Preferencias guardadas solo en el dispositivo
    Dado que configuré mi zona y mis notificaciones
    Cuando reviso la tarjeta "Guardado solo en tu dispositivo" en Ajustes
    Entonces confirmo que nada se envía a un servidor
    Y al recargar la página la demo empieza de cero, sin guardar ningún dato

  # US57
  Escenario: Activar el modo oscuro
    Dado que estoy en Ajustes, en la sección "Accesibilidad"
    Cuando activo "Modo oscuro"
    Entonces todas las pantallas de la app usan fondo azul noche y texto claro
    Y al desactivarlo vuelven los colores claros

  # US58
  Esquema del escenario: Elegir un modo para daltonismo
    Dado que estoy en Ajustes, en la sección "Accesibilidad"
    Cuando elijo "<modo>" en "Modo para daltonismo"
    Entonces la app cambia su paleta a una que distingue quien tiene <tipo>
    Y el modo elegido queda marcado

    Ejemplos:
      | modo         | tipo                                   |
      | Protanopía   | dificultad con el rojo                 |
      | Deuteranopía | dificultad con el verde                |
      | Tritanopía   | dificultad con el azul y el amarillo   |

  # US58
  Escenario: Los niveles del mapa no dependen solo del color
    Dado que activé un modo para daltonismo
    Cuando abro el mapa de calor
    Entonces cada punto y la leyenda muestran su letra: A (alto), M (medio) y B (bajo)

  # US58
  Escenario: Volver a los colores normales
    Dado que tengo activo un modo para daltonismo
    Cuando elijo "Ninguno"
    Entonces la app vuelve a su paleta azul marino y amarillo y los puntos del mapa ya no muestran letras
