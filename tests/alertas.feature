# language: es
Característica: Alertas comunitarias (Epic E03)
  Como comerciante o nuevo emprendedor
  Quiero recibir alertas de incidentes cercanos
  Para tomar precauciones a tiempo

  Antecedentes:
    Dado que abro la demo "Pruébalo aquí" de la landing y ya pasé el onboarding

  # US19
  Escenario: Alerta por un incidente cercano
    Dado que tengo las notificaciones activadas
    Cuando presiono "Simular el reporte de un vecino" en mi distrito
    Entonces aparece una alerta nueva y el contador de alertas del inicio aumenta

  # US20
  Escenario: Activar alertas en una zona que estoy evaluando
    Dado que estoy en la sección "Alertas"
    Cuando elijo un distrito en "Zona que estoy evaluando"
    Entonces empiezo a recibir alertas de ese distrito además del mío

  # US21
  Escenario: Elegir el alcance de las alertas
    Dado que estoy en la sección "Alertas"
    Cuando elijo "Mi distrito y los vecinos"
    Entonces el historial muestra alertas de mi distrito y de los distritos colindantes

  # US22
  Escenario: Historial de alertas recientes
    Cuando entro a la sección "Alertas"
    Entonces veo las alertas ordenadas de la más reciente a la más antigua

  # US23
  Escenario: Silenciar alertas por una hora
    Cuando activo "Silenciar 1 hora"
    Entonces no aparecen avisos emergentes durante ese tiempo
    Pero las alertas siguen guardándose en el historial

  # US24
  Escenario: Alertas sin exponer al negocio afectado
    Cuando leo cualquier alerta
    Entonces solo veo el tipo de incidente, el distrito y la hora aproximada
