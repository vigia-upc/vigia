# language: es
Característica: Panel para asociaciones y gremios (Epic E05)
  Como representante de una asociación de comerciantes
  Quiero ver métricas agregadas de mi zona
  Para gestionar la seguridad con datos ante las autoridades

  Antecedentes:
    Dado que estoy en el panel de la demo "Pruébalo aquí"

  # US53
  Escenario: Entrar con el código de la asociación
    Cuando ingreso el código "ASOC-OLIVOS-2026" y presiono "Entrar al panel"
    Entonces veo el panel con el nombre de mi asociación

  # US53
  Escenario: Bloqueo tras 3 intentos fallidos
    Cuando ingreso un código incorrecto 3 veces
    Entonces el acceso queda bloqueado por 30 minutos

  # US29
  Escenario: Métricas agregadas de la zona
    Dado que entré al panel
    Entonces veo los reportes de 30 días, la variación frente al periodo anterior, el tipo más frecuente y el horario de mayor riesgo

  # US30
  Escenario: Frecuencia por horario
    Dado que entré al panel
    Entonces veo un gráfico de barras con los reportes por franja horaria

  # US31
  Escenario: Frecuencia por tipo de incidente
    Dado que entré al panel
    Entonces veo un gráfico de barras con los reportes por tipo de incidente

  # US32
  Escenario: Exportar los datos
    Dado que entré al panel
    Cuando presiono "Exportar reporte (CSV)"
    Entonces se descarga un archivo CSV con las métricas de la zona

  # US33
  Escenario: Evolución semanal
    Dado que entré al panel
    Entonces veo la cantidad de reportes de las últimas 8 semanas

  # US34
  Escenario: Panel sin identificar comerciantes
    Dado que entré al panel
    Entonces ninguna métrica muestra nombres, direcciones ni reportes individuales

  # US35
  Escenario: Comparar con zonas vecinas
    Dado que entré al panel
    Entonces veo una tabla con mi distrito y sus distritos vecinos con sus reportes y nivel de riesgo

  # US36
  Escenario: Resumen semanal
    Dado que entré al panel
    Cuando activo "Recibir resumen semanal"
    Entonces veo la vista previa del resumen que recibiría cada lunes
