# language: es
Característica: Panel para asociaciones y gremios (Epic E05)
  Como representante de una asociación de comerciantes
  Quiero ver métricas agregadas de mi zona
  Para gestionar la seguridad con datos ante las autoridades

  Antecedentes:
    Dado que abro "¿Eres dirigente? Acceso para asociaciones" en la demo "Pruébalo aquí"

  # US53
  Escenario: Entrar con el código de la asociación
    Cuando ingreso el código "SJL-4K7P" y presiono "Verificar código"
    Entonces veo "Panel de tu zona" con la etiqueta "Dirigente verificado" y el nombre de mi asociación

  # US53
  Escenario: Código no válido
    Cuando ingreso un código incorrecto
    Entonces veo "Código no válido o vencido" y cuántos intentos me quedan

  # US53
  Escenario: Bloqueo tras 3 intentos fallidos
    Cuando ingreso un código incorrecto 3 veces
    Entonces el acceso queda bloqueado por 30 minutos y veo hasta qué hora

  # US29
  Escenario: Métricas agregadas de la zona
    Dado que entré al panel
    Entonces veo los reportes en 30 días, los de esta semana y el nivel de riesgo

  # US30
  Escenario: Frecuencia por horario
    Dado que entré al panel
    Cuando presiono "Ver detalle y exportar"
    Entonces veo las barras de "Horario con más reportes" por mañana, tarde y noche

  # US31
  Escenario: Frecuencia por tipo de incidente
    Dado que entré al panel
    Entonces veo las barras de "Tipos más frecuentes" con su cantidad de reportes

  # US32
  Escenario: Exportar los datos
    Dado que estoy en "Detalle de zona"
    Cuando presiono "Descargar informe PDF"
    Entonces se descarga un PDF con las métricas agregadas de la zona

  # US33
  Escenario: Evolución semanal
    Dado que entré al panel
    Entonces veo el gráfico "Reportes por semana" de las últimas 4 semanas con la semana actual resaltada

  # US34
  Escenario: Panel sin identificar comerciantes
    Dado que entré al panel
    Entonces ninguna métrica muestra nombres, direcciones ni reportes individuales
    Y los sectores con menos de 5 reportes aparecen agrupados

  # US35
  Escenario: Comparar con zonas vecinas
    Dado que estoy en "Detalle de zona"
    Cuando abro "Comparar con zonas vecinas"
    Entonces veo mi distrito resaltado junto a sus vecinos con 5 reportes o más

  # US36
  Escenario: Resumen semanal
    Dado que estoy en "Detalle de zona"
    Cuando abro "Resumen semanal" y activo "Recibir este resumen cada lunes"
    Entonces veo los reportes de la semana comparados con la semana anterior
