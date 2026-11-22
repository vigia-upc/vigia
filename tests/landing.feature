# language: es
Característica: Landing Page de Vigía (Epic E07)
  Como visitante de la landing page
  Quiero entender qué es Vigía y cómo usarlo
  Para decidir rápido si me interesa descargar la app

  # US42
  Escenario: Entender la propuesta de valor en segundos
    Dado que entro a la landing page de Vigía
    Cuando la página termina de cargar
    Entonces veo un titular y un subtítulo que explican la propuesta de valor sin hacer scroll

  # US43
  Escenario: Botones de descarga visibles sin scroll
    Dado que entro a la landing page
    Cuando veo la sección principal (hero)
    Entonces los botones de Google Play y App Store están visibles sin hacer scroll

  # US44
  Escenario: Explicación del reporte en 3 pasos
    Dado que estoy navegando la landing page
    Cuando llego a la sección "Cómo funciona"
    Entonces veo el proceso de reporte resumido en 3 pasos numerados

  # US45
  Escenario: Dato estadístico que respalda el problema
    Dado que estoy navegando la landing page
    Cuando llego a la sección del problema
    Entonces veo un dato porcentual citado con su fuente

  # US46
  Escenario: Landing adaptada a pantalla de escritorio
    Dado que abro la landing page en un navegador de escritorio de más de 1024px de ancho
    Cuando la página carga
    Entonces el contenido se muestra en un layout centrado de máximo 1200px con las secciones bien distribuidas

  # US47
  Escenario: Navegación accesible por teclado
    Dado que navego la landing page usando la tecla Tab
    Cuando el foco pasa por un botón o enlace interactivo
    Entonces el elemento muestra un estado de foco claramente visible
