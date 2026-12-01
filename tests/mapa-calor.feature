# language: es
Característica: Mapa de calor y consulta de riesgo (Epic E02)
  Como nuevo emprendedor o comerciante
  Quiero ver el riesgo de extorsión por distrito
  Para decidir dónde abrir o cómo proteger mi negocio

  Antecedentes:
    Dado que abro la demo "Pruébalo aquí" de la landing y ya pasé el onboarding

  # US11
  Escenario: Ver el mapa de calor
    Cuando abro la sección "Mapa"
    Entonces veo los distritos coloreados según su nivel de riesgo con una leyenda

  # US12
  Escenario: Filtrar el mapa por distrito
    Dado que estoy en el mapa de calor
    Cuando elijo un distrito en el filtro
    Entonces ese distrito queda resaltado y se abre su detalle

  # US13
  Escenario: Ver la cantidad de reportes recientes de una zona
    Cuando abro el detalle de un distrito
    Entonces veo su nivel de riesgo, los reportes de los últimos 30 días y los de los últimos 7 días

  # US14
  Escenario: Mapa centrado en mi zona
    Dado que configuré mi zona de interés
    Cuando abro el mapa de calor
    Entonces mi distrito aparece marcado y su detalle se muestra al entrar

  # US15
  Escenario: Resumen de incidentes al tocar una zona
    Cuando toco un distrito del mapa
    Entonces veo cuántos reportes hay de cada tipo de incidente

  # US16
  Escenario: Datos agregados sin exponer negocios
    Cuando reviso el detalle de cualquier distrito
    Entonces no aparece ninguna dirección, nombre de negocio ni punto exacto

  # US17
  Escenario: Consultar el mapa sin crear cuenta
    Dado que nunca creé una cuenta
    Cuando abro el mapa de calor
    Entonces puedo consultar cualquier distrito

  # US18
  Escenario: Mapa actualizado con un reporte nuevo
    Cuando envío un reporte de un distrito y vuelvo a abrir el mapa
    Entonces el conteo de ese distrito aumenta y su color se recalcula

  # US55
  Escenario: Zona con pocos reportes
    Dado que un distrito tiene menos de 5 reportes en los últimos 30 días
    Cuando abro el mapa de calor
    Entonces ese distrito se muestra como "Sin datos suficientes" y no se revela su conteo exacto
