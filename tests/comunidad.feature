# language: es
Característica: Comunidad, feed de reportes (Epic E04)
  Como comerciante o nuevo emprendedor
  Quiero ver los reportes recientes de una zona
  Para conocer los patrones sin exponer a nadie

  Antecedentes:
    Dado que abro la demo "Pruébalo aquí" de la landing y ya pasé el onboarding

  # US25
  Escenario: Feed de reportes de mi zona
    Cuando entro a la sección "Comunidad"
    Entonces veo los reportes de mi distrito ordenados por fecha

  # US26
  Escenario: Feed sin datos del negocio y con retraso
    Cuando reviso cualquier reporte del feed
    Entonces solo veo el tipo de incidente, el distrito y la semana aproximada
    Y los reportes de las últimas 24 horas todavía no aparecen

  # US27
  Escenario: Revisar la actividad de otro distrito
    Cuando filtro el feed por otro distrito
    Entonces veo solo los reportes recientes de ese distrito

  # US28
  Escenario: Marcar "Me pasó algo similar"
    Cuando presiono "Me pasó algo similar" en un reporte
    Entonces el contador del reporte aumenta en uno y el botón queda marcado
