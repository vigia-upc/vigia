# language: es
Característica: Alertas comunitarias (Epic E03)
  Como comerciante o nuevo emprendedor
  Quiero recibir alertas de incidentes cercanos
  Para tomar precauciones a tiempo

  Antecedentes:
    Dado que abro la demo "Pruébalo aquí" de la landing y ya pasé el onboarding

  # US19
  Escenario: Alerta por un incidente cercano
    Dado que tengo las notificaciones push activadas
    Cuando presiono "Llega el reporte de un vecino" en los controles de la demo
    Entonces aparece una notificación en el celular y la alerta se suma a la pestaña "Alertas"

  # US20
  Escenario: Activar alertas en una zona que estoy evaluando
    Dado que estoy en "Configuración de alertas"
    Cuando elijo un distrito en "+ Activar alertas para otro distrito"
    Entonces ese distrito aparece como "Zona en evaluación" y recibo sus alertas además de las de mi zona

  # US21
  Escenario: Elegir el alcance de las alertas
    Dado que estoy en "Configuración de alertas"
    Cuando elijo "Vecinos"
    Entonces el historial muestra alertas de mi distrito y de los distritos de mi misma zona de Lima

  # US22
  Escenario: Historial de alertas recientes
    Cuando entro a la pestaña "Alertas"
    Entonces veo las alertas ordenadas de la más reciente a la más antigua y puedo abrir su detalle

  # US23
  Escenario: Silenciar alertas temporalmente
    Cuando activo "Silenciar temporalmente" y elijo "8 horas"
    Entonces veo hasta qué hora están silenciadas y no aparecen notificaciones
    Pero las alertas siguen guardándose en el historial

  # US24
  Escenario: Alertas sin exponer al negocio afectado
    Cuando abro el detalle de cualquier alerta
    Entonces solo veo el distrito, el tipo de incidente, los reportes similares y el nivel de riesgo
