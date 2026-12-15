export const SCALE = Object.freeze([
  { value: 0, label: "Nada" },
  { value: 1, label: "Poco" },
  { value: 2, label: "Algo" },
  { value: 3, label: "Bastante" },
  { value: 4, label: "Mucho" },
  { value: 5, label: "Totalmente" }
]);

export const ARCHETYPES = Object.freeze([
  {
    id: "explorador",
    name: "Explorador",
    subtitle: "El mapa es solo el comienzo.",
    icon: "⌖",
    image: "./assets/images/characters/explorador.jpg",
    description: "Te mueve la curiosidad. Disfrutas descubrir lugares, sistemas y posibilidades que otras personas pasan por alto."
  },
  {
    id: "pensador",
    name: "Pensador",
    subtitle: "Cada detalle cuenta una historia.",
    icon: "⌘",
    image: "./assets/images/characters/pensador.jpg",
    description: "Observas, conectas pistas y buscas comprender cómo funcionan las cosas antes de dar el siguiente paso."
  },
  {
    id: "triunfador",
    name: "Triunfador",
    subtitle: "Un reto más. Una meta más.",
    icon: "✦",
    image: "./assets/images/characters/triunfador.jpg",
    description: "Te impulsan los objetivos claros, superar retos y ver que tu esfuerzo se transforma en progreso."
  },
  {
    id: "socializador",
    name: "Socializador",
    subtitle: "La mejor partida se juega en equipo.",
    icon: "◎",
    image: "./assets/images/characters/socializador.jpg",
    description: "La conexión con otras personas hace especial cada partida. Te gusta conversar, colaborar y compartir momentos."
  },
  {
    id: "filantropo",
    name: "Filántropo",
    subtitle: "Ayudar también es avanzar.",
    icon: "♡",
    image: "./assets/images/characters/filantropo.jpg",
    description: "Encuentras satisfacción en apoyar a otras personas y contribuir a que el grupo alcance sus objetivos."
  },
  {
    id: "revolucionario",
    name: "Revolucionario",
    subtitle: "Si hay otra forma, la encontrarás.",
    icon: "⚡",
    image: "./assets/images/characters/revolucionario.jpg",
    description: "Te atrae experimentar, cambiar las reglas establecidas y encontrar soluciones originales a los desafíos."
  }
]);

export const HYBRID_IMAGE = "./assets/images/characters/hibrido.jpg";

export const LEVELS = Object.freeze([
  { id: "latente", label: "Esencia latente", min: 0, max: 39 },
  { id: "emergente", label: "En pleno desarrollo", min: 40, max: 69 },
  { id: "dominante", label: "ADN dominante", min: 70, max: 100 }
]);

export const QUESTIONS = Object.freeze([
  { id: "q01", archetype: "explorador", prompt: "Cuando llegas a un mundo nuevo, ¿cuánto disfrutas recorrer cada rincón?" },
  { id: "q02", archetype: "pensador", prompt: "¿Te gusta analizar pistas y patrones antes de tomar una decisión?" },
  { id: "q03", archetype: "triunfador", prompt: "¿Te motivan las metas difíciles que puedes completar paso a paso?" },
  { id: "q04", archetype: "socializador", prompt: "¿Disfrutas conocer a otras personas mientras juegas?" },
  { id: "q05", archetype: "filantropo", prompt: "¿Sueles ofrecer ayuda a alguien que está aprendiendo a jugar?" },
  { id: "q06", archetype: "revolucionario", prompt: "¿Te divierte probar estrategias poco comunes, aunque puedan fallar?" },
  { id: "q07", archetype: "explorador", prompt: "¿Te interesa descubrir secretos y contenido opcional?" },
  { id: "q08", archetype: "pensador", prompt: "¿Te gusta entender las reglas y sistemas que hay detrás del juego?" },
  { id: "q09", archetype: "triunfador", prompt: "¿Sientes satisfacción al completar desafíos y ver tu progreso?" },
  { id: "q10", archetype: "socializador", prompt: "¿Prefieres compartir una experiencia de juego antes que vivirla a solas?" },
  { id: "q11", archetype: "filantropo", prompt: "¿Te importa que tus decisiones beneficien al grupo, no solo a ti?" },
  { id: "q12", archetype: "revolucionario", prompt: "¿Te gusta modificar tu estilo de juego para sorprender a los demás?" },
  { id: "q13", archetype: "explorador", prompt: "¿A menudo eliges el camino desconocido en vez de seguir la ruta principal?" },
  { id: "q14", archetype: "pensador", prompt: "¿Disfrutas resolver acertijos o planear varios movimientos por adelantado?" },
  { id: "q15", archetype: "triunfador", prompt: "¿Te impulsa mejorar tu marca personal o dominar una habilidad?" },
  { id: "q16", archetype: "socializador", prompt: "¿Te gusta coordinarte y comunicarte con tu equipo durante una partida?" },
  { id: "q17", archetype: "filantropo", prompt: "¿Te resulta gratificante compartir recursos, consejos o tiempo con tu equipo?" },
  { id: "q18", archetype: "revolucionario", prompt: "¿Te interesa cambiar las convenciones y ver qué nuevas posibilidades aparecen?" }
]);
