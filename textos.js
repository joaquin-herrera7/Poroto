// Todo lo que se lee en la página está aquí.
// Cambia lo que va entre comillas, guarda y recarga el navegador.

window.TEXTOS = {
  titulo: ["Para", "mi esposita"],

  // El texto grande, justo después de la portada.
  saludo:
    "Mi amor, probablemente estés leyendo esto para estas fiestas y esta hermosa noche de Navidad. Te hago esta página porque me gusta demostrarte mi amor con las cosas que sé.",

  // Una frase por foto (estas cuatro todavía son provisionales).
  // "alt" describe la foto para quien no puede verla.
  fotos: [
    {
      archivo: "fotos/atardecer.jpg",
      frase: "Mi lugar favorito es al lado tuyo.",
      alt: "Selfie al atardecer: él le da un beso en la cabeza y ella sonríe",
    },
    {
      archivo: "fotos/parque.jpg",
      frase: "Contigo, hasta las fotos serias salen así.",
      alt: "Los dos en el parque, tirando besos a la cámara",
    },
    {
      archivo: "fotos/muecas.jpg",
      frase: "Y así también te amo.",
      alt: "Los dos en el parque: ella hace una mueca y él se asoma detrás",
    },
    {
      archivo: "fotos/beso.jpg",
      frase: "Aquí se me olvida todo lo demás.",
      alt: "Los dos dándose un beso",
    },
  ],

  // Cada texto entre comillas es un párrafo.
  carta: [
    "La primera vez que te vi nunca pensé que íbamos a estar juntos (sinceramente no podía pensar en nada más que no fueses tú), verte llegar, tu chaqueta de mezclilla, tu hermosa cara. Me deslumbré y solo no podía pensar en que no fueras mía. Desde ahí nunca te solté, y vaya que no me arrepiento.",
  ],

  // El cielo se calcula para este momento y lugar.
  // -03:00 es la hora de Chile en verano. Cambia las 22:00 si fue a otra hora.
  cielo: {
    momento: "2025-12-07T22:00:00-03:00",
    latitud: -33.45,
    longitud: -70.67,
    frase: "Así estaba el cielo de Santiago el 7 de diciembre de 2025, la noche en que salimos por primera vez.",
  },

  // Fecha desde la que se cuentan los días (año-mes-día).
  desde: "2025-12-27",

  // Cada línea entre comillas es un verso; una vacía separa estrofas.
  poema: [
    "Cuántas veces, amor, te amé sin verte y tal vez sin recuerdo,",
    "sin reconocer tu mirada, sin mirarte, centaura,",
    "en regiones contrarias, en un mediodía quemante:",
    "eras sólo el aroma de los cereales que amo.",
    "",
    "Tal vez te vi, te supuse al pasar levantando una copa",
    "en Angola, a la luz de la luna de Junio,",
    "o eras tú la cintura de aquella guitarra",
    "que toqué en las tinieblas y sonó como el mar desmedido.",
    "",
    "Te amé sin que yo lo supiera, y busqué tu memoria.",
    "En las casas vacías entré con linterna a robar tu retrato.",
    "Pero yo ya sabía cómo era. De pronto",
    "",
    "mientras ibas conmigo te toqué y se detuvo mi vida:",
    "frente a mis ojos estabas, reinándome, y reinas.",
    "Como hoguera en los bosques el fuego es tu reino.",
  ],
  autor: "Pablo Neruda, Soneto XXII",

  // La parte final del enlace de Spotify: open.spotify.com/track/ESTO
  cancion: {
    id: "4W71wFr8KFDcscVr0lBL5f",
    nombre: "De quererte así, de Luis Miguel",
    frase: "Y esta canción es para ti.",
  },

  final: ["Te amo,", "poroto."],
};
