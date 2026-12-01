# language: es
Característica: Comunidad, feed de reportes (Epic E04)
  Como comerciante o nuevo emprendedor
  Quiero ver los reportes recientes de una zona
  Para conocer los patrones sin exponer a nadie

  Antecedentes:
    Dado que abro la demo "Pruébalo aquí" de la landing y ya pasé el onboarding

  # US25
  Escenario: Feed de reportes de mi zona
    Cuando entro a la pestaña "Comunidad"
    Entonces veo los reportes de mi distrito, del más reciente al más antiguo

  # US26
  Escenario: Feed sin datos del negocio y con retraso
    Cuando reviso cualquier reporte del feed
    Entonces solo veo el tipo de incidente, el distrito como "zona aproximada" y la semana
    Y veo el aviso "Se publican con 24 h de retraso como mínimo y sin datos de negocios"

  # US27
  Escenario: Revisar la actividad de otro distrito
    Cuando cambio el filtro "Distrito" por otro distrito
    Entonces veo solo los reportes recientes de ese distrito
    Y si no hay reportes veo "No hay reportes recientes" con el botón "Ver otro distrito"

  # US28
  Escenario: Marcar "Me pasó algo similar"
    Cuando presiono "Me pasó algo similar" en un reporte
    Entonces el contador del reporte aumenta en uno y el botón queda resaltado en amarillo
