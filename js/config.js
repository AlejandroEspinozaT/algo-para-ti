/*
 * ✏️ ÚNICO ARCHIVO QUE NECESITAS EDITAR
 * - Textos de cada slide
 * - Fotos (ruta) y pie de foto (caption) de cada una
 * Para cambiar fotos: copia las tuyas a assets/slides/N/ y ajusta "src" aquí.
 * Puedes poner de 1 a 5 fotos por slide.
 */
window.CONFIG = {
  // Pantalla de inicio: las líneas aparecen una por una y al final el botón
  intro: {
    lines: ["Hola Ali 💕", "Tengo algo que decirte…", "Pero primero…"],
    button: "Toca para ver 💌"
  },

  slides: [
    {
      title: "Al principio no podía creer que nos volveríamos a encontrar… y mucho menos que aceptarías salir conmigo.",
      photos: [
        { src: "assets/slides/1/foto1.jpg", caption: "" },
        { src: "assets/slides/1/foto2.jpg", caption: "" },
        { src: "assets/slides/1/foto3.jpg", caption: "" }
      ]
    },
    {
      title: "No tenía ni idea de todo lo que vendría al conocerte un poquito más cada día.",
      photos: [
        { src: "assets/slides/2/foto1.jpg", caption: "" },
        { src: "assets/slides/2/foto2.jpg", caption: "" },
        { src: "assets/slides/2/foto3.jpg", caption: "" }
      ]
    },
    {
      title: "Y sin darme cuenta me fui quedando absorto en ti: perdido en tu mirada, en tu risa, en cada cosa que haces.",
      photos: [
        { src: "assets/slides/3/foto1.jpg", caption: "" },
        { src: "assets/slides/3/foto2.jpg", caption: "" },
        { src: "assets/slides/3/foto3.jpg", caption: "" }
      ]
    },
    {
      title: "Me tomó un tiempo decirlo, pero hoy estoy más seguro que nunca: me enamoré de ti.",
      photos: [
        { src: "assets/slides/4/foto1.jpg", caption: "" },
        { src: "assets/slides/4/foto2.jpg", caption: "" },
        { src: "assets/slides/4/foto3.jpg", caption: "" }
      ]
    }
  ],

  question: {
    lead: "Así que solo me queda una pregunta…",
    text: "¿Quieres ser mi novia?",
    yes: "Sí 💖",
    no: "No",
    noTexts: ["¿Segura?", "Piénsalo bien 🥺", "Error 404", "Ese botón no funciona 😇", "Nop", "Intenta el otro 👉"]
  },

  final: {
    title: "¡Sabía que dirías que sí! 💖",
    text: "Prometo seguir llenando de momentos lindos cada día contigo."
  },

  // Música opcional: pon "assets/music.mp3" para activarla (arranca tras el toque inicial)
  music: null
};
