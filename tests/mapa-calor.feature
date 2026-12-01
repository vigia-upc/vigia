# language: es
Característica: Mapa de calor y consulta de riesgo (Epic E02)
  Como nuevo emprendedor o comerciante
  Quiero ver el riesgo de extorsión por distrito
  Para decidir dónde abrir o cómo proteger mi negocio

  Antecedentes:
    Dado que abro la demo "Pruébalo aquí" de la landing y ya pasé el onboarding

  # US11
  Escenario: Ver el mapa de calor
    Cuando abro la pestaña "Mapa"
    Entonces veo los distritos de mi zona marcados según su nivel de riesgo y la leyenda "Alto, Medio, Bajo"

  # US12
  Escenario: Filtrar el mapa por distrito
    Dado que estoy en el mapa de calor
    Cuando elijo otro distrito en el filtro "Mi zona"
    Entonces el mapa se mueve a ese distrito y la tarjeta inferior muestra su resumen

  # US13
  Escenario: Ver la cantidad de reportes recientes de una zona
    Cuando abro el detalle de un distrito
    Entonces veo su nivel de riesgo, los reportes en 30 días y los de esta semana

  # US14
  Escenario: Mapa centrado en mi zona
    Dado que configuré mi zona de interés
    Cuando abro el mapa de calor
    Entonces mi distrito aparece resaltado y el botón "Mi zona" me devuelve a él

  # US15
  Escenario: Resumen de incidentes al tocar una zona
    Cuando toco un distrito del mapa y abro su detalle
    Entonces veo los tipos de incidente más frecuentes con su cantidad de reportes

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
    Entonces el conteo de ese distrito aumenta y su nivel de riesgo se recalcula

  # US55
  Escenario: Zona con pocos reportes
    Dado que un distrito tiene menos de 5 reportes en los últimos 30 días
    Cuando abro su detalle en el mapa
    Entonces veo "Datos insuficientes" y "Aún no hay suficientes reportes en esta zona" sin su conteo exacto
