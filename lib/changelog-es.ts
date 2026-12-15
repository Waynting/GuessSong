import type { ChangelogTranslation } from "@/lib/changelog";

/** The release notes in Spanish, by version. Same order and number of changes as lib/changelog.ts. */
export const CHANGELOG_ES: Record<string, ChangelogTranslation> = {
  "1.28.0": {
    headline: "Escribe el nombre de un artista en lugar de un enlace.",
    changes: [
      "¿No tienes a mano el enlace de una playlist? Escribe el nombre de un artista en el cuadro, como Beyoncé o Bad Bunny, y toca Empezar para jugar con sus diez canciones más populares. El nombre tiene que estar escrito como aparece el artista en Spotify; si no encontramos una coincidencia exacta, te lo decimos y puedes pegar un enlace.",
    ],
  },
  "1.27.2": {
    headline: "Las canciones explícitas suenan en la versión que está en tu playlist.",
    changes: [
      "Si tu playlist tenía la versión explícita de una canción, el fragmento siempre era la versión limpia de radio, con palabras cortadas. Ahora GuessSong busca la grabación explícita cuando Spotify dice que esa es la que agregaste, y las canciones que ya se jugaron se corrigen la próxima vez que salgan.",
    ],
  },
  "1.27.1": {
    headline: "La canción que escuchas ahora coincide con la respuesta.",
    changes: [
      "En algunas rondas sonaba otra canción del mismo artista, así que podías adivinar bien y aun así ver el nombre equivocado. Ahora el fragmento se compara con el título de la canción, y las canciones que ya se jugaron en GuessSong también se revisan de nuevo.",
    ],
  },
  "1.27.0": {
    headline:
      "Respuestas más claras cuando pegas Canciones que te gustan o un perfil, y una segunda lista para el juego de ordenar.",
    changes: [
      "Al pegar el enlace de tus Canciones que te gustan, ahora te decimos por qué no se puede jugar (necesita tu sesión de Spotify, y GuessSong no tiene inicio de sesión) y qué hacer: pon las canciones en una playlist y pega esa.",
      "Al pegar el enlace de un perfil de Spotify, ahora te lo decimos y te mandamos a una de tus propias playlists públicas.",
      "«Ponlas en orden» tiene una segunda lista ya armada: «Un himno por año», de The Beach Boys a Sabrina Carpenter.",
    ],
  },
  "1.26.0": {
    headline:
      "Un botón de intentar de nuevo que espera a Spotify, y Quizzes de Gusto que empiezan con preguntas de letras.",
    changes: [
      "Cuando una playlist se rechaza por ser privada, el botón «Ya la hice pública — intentar de nuevo» ahora cuenta unos segundos antes de dejarte tocarlo. Spotify necesita ese tiempo para notar el cambio, y tocarlo antes no podía traer una respuesta real.",
      "Al crear un Quiz de Gusto, ahora se empieza con preguntas de letras: un verso de una canción, y tus amigos eligen de cuál de dos canciones es. El quiz original, «qué canción está en la playlist», queda a un toque.",
      "¿Juegas solo y preferirías escuchar las canciones? Debajo de «Solo yo» hay un enlace para decírnoslo. Ese juego todavía no existe; cada toque se cuenta y decide si se hace.",
    ],
  },
  "1.25.0": {
    headline: "Un reto del día, un juego para uno que empieza con un toque, y el sitio en portugués.",
    changes: [
      "Reto del día: cinco canciones, las mismas para todos cada día. Ponlas en orden de la más antigua a la más nueva y luego comparte tu cuadrícula de cuadritos. No muestra nombres de canciones, así que no le arruina nada a nadie.",
      "¿Juegas solo? Elige «Solo yo» y toca Empezar. Si no pegaste ningún enlace, el juego usa nuestra propia lista de éxitos de todas las décadas.",
      "La página de inicio, el juego de ordenar y todos los mensajes de error ahora están en portugués de Brasil para los celulares configurados en portugués.",
      "«Leer un verso de la letra» en el juego de adivinar: cuando una canción no tiene fragmento, o solo quieres variar, el anfitrión puede leer un verso en voz alta para que todos adivinen.",
      "El Quiz de Gusto puede hacer preguntas de letras: un verso de una canción, y tus amigos eligen de cuál de dos canciones de tu playlist es.",
      "Después de jugar solo ves tu racha de días, tu mejor puntaje en esa playlist y, en el juego de ordenar, una «edad musical»: el año en el que viven tus oídos.",
      "Las salas de cuatro o más pueden dividirse en dos equipos desde la página de inicio.",
      "En la primera ronda del juego de ordenar, una línea debajo del botón dice que puedes revelar los años aunque no estés seguro. Adivinar también cuenta.",
      "Cuando el sitio se queda sin su cuota diaria de Spotify, el aviso ahora empieza diciendo que no es por ti ni por tu enlace.",
      "Los celulares que traducen las páginas automáticamente ya no se traban al tocar Empezar.",
      "Un botón Compartir que no hacía nada en algunos navegadores integrados en apps ahora copia tu resultado para que lo pegues.",
      "Los quizzes de letras con muchas preguntas a veces se armaban como preguntas de títulos porque las letras no llegaban a tiempo. Ahora esperan y reciben sus versos.",
    ],
  },
  "1.24.0": {
    headline:
      "Los enlaces de artista ya se pueden jugar: pega la página de un artista y el juego son sus diez canciones más grandes.",
    changes: [
      "Pega un enlace de artista de Spotify y el juego se arma con las diez canciones más populares del artista en donde estás. Funciona en todos los formularios, incluidos «La playlist de cada uno» y el Quiz de Gusto.",
      "Debajo del campo de la playlist, un enlace de artista muestra una nota que dice que se juegan sus 10 canciones principales, y el mensaje para un enlace que no es de playlist, álbum ni artista lo dice así.",
    ],
  },
  "1.23.0": {
    headline:
      "Jugar solo tiene su propia playlist y una primera ronda que te muestra el movimiento; los enlaces equivocados dicen qué son.",
    changes: [
      "«Solo yo» ofrece una playlist hecha para poner canciones en orden, «Éxitos de todas las décadas», de los años 60 hasta hoy, justo al lado de las playlists que ya jugaste.",
      "La primera ronda del juego de ordenar te muestra el movimiento: cada carta tiene un agarre, la carta de abajo se levanta hacia arriba hasta que arrastras una, y el botón de revelar espera con un borde verde hasta que lo hagas. Si revelas sin mover nada, te dice qué te saltaste.",
      "Las cartas de una ronda se reparten con los años más separados cuando la playlist lo permite, así que 2019 contra 2021 contra 2022 sale menos seguido.",
      "La opción «Solo yo» dice lo que te toca: cuatro canciones, de la más antigua a la más nueva, sin sonido, y el juego anota los puntos.",
      "Si pegas un enlace de Spotify que no es de una playlist ni de un álbum (tu perfil, Canciones que te gustan, un podcast), el mensaje lo dice y te indica qué pegar, en lugar de decir que no es un enlace de Spotify.",
      "Quiz de Gusto: cuando una playlist solo tenía canciones distintas suficientes para un quiz más corto del que elegiste, el panel lo dice.",
      "Para un grupo, el timbre se ofrece justo debajo de los nombres («¿Todos tienen celular? Cada quien toca el timbre en el suyo»), y en computadora el Fin del juego con dos o más jugadores muestra el enlace de «La playlist de cada uno» junto al código QR.",
      "La página de inicio es más corta: el aviso sobre «La playlist de cada uno» que aparecía debajo de tres nombres ya no está, porque la opción «La playlist de cada uno» ya hace ese trabajo.",
    ],
  },
  "1.22.0": {
    headline:
      "Los enlaces de álbum ya se pueden jugar, el juego de ordenar funciona en el celular de todos, y la página de inicio pregunta quién juega.",
    changes: [
      "Pega el enlace de un álbum en lugar de una playlist y se juega igual.",
      "La página de inicio empieza con «¿Quién juega?»: «Solo yo» va directo a poner canciones en orden, que puedes jugar por tu cuenta; «Un grupo» es el juego de adivinar; «La playlist de cada uno» mezcla las playlists de todos.",
      "Ponlas en orden: arrastra las cartas a su lugar antes de revelar, y al revelar se ve cuántas acertaste. Si juegas solo, el juego lleva los puntos por ti.",
      "Con «Jugar en los celulares» activado, cada quien ordena las cartas en su propio celular y fija su respuesta, y todos los que aciertan suman puntos.",
      "Quiz de Gusto: puedes mandarles tu quiz a tus amigos directo desde tu propia vista previa.",
      "Si Spotify dice que tu playlist es privada, hay un botón «Ya la hice pública — intentar de nuevo», y la página revisa una vez más por su cuenta medio minuto después, porque Spotify puede tardar un momento en notar que una playlist se hizo pública.",
      "Cuando Spotify está saturado, una playlist que alguien jugó en la última semana igual carga.",
    ],
  },
  "1.21.0": {
    headline: "Una nueva forma de jugar: pon cuatro canciones en orden por año de lanzamiento, sin audio.",
    changes: [
      "«Ponlas en orden» es una segunda forma de jugar cualquier playlist. Cada ronda muestra cuatro canciones (título, artista, portada) y la sala tiene que ordenarlas de la más antigua a la más nueva. El anfitrión revela los años, le da 3 puntos a quien dijo el orden completo y 1 a quien nombró la canción más antigua. No suena nada, así que funciona en un bar ruidoso, con mala conexión o cuando un fragmento no carga. Elígelo en «Cómo jugar», en la página de inicio.",
      "También funciona con «La playlist de cada uno»: cada quien trae una playlist, y al revelar se ve de la playlist de quién salió cada canción.",
      "La página de inicio recuerda de qué forma jugaste la última vez, junto con la playlist y los nombres.",
    ],
  },
  "1.20.1": {
    headline: "La base para una nueva forma de jugar: cada canción ahora lleva su año de lanzamiento.",
    changes: [
      "Cuando se carga una playlist, cada canción ahora recuerda el año en que salió su álbum. En pantalla todavía no cambia nada; en la próxima versión llega un modo que te pide poner canciones en orden, y necesita que esto esté listo un día antes.",
    ],
  },
  "1.20.0": {
    headline: "Quiz de Gusto: una página para ver todos los quizzes que has hecho, sin iniciar sesión.",
    changes: [
      "«Mis quizzes» muestra todos los quizzes hechos en este dispositivo: cuántos amigos respondieron, quién va primero, cuándo llegó la última respuesta y cuánto tiempo le queda al enlace. Dice cuántas respuestas nuevas llegaron desde la última vez que miraste. Está debajo del botón de crear en la página del quiz, o en cualquier página de resultados.",
      "La página del quiz ahora explica cómo funciona y responde las preguntas frecuentes, en el idioma de tu celular, así es más fácil encontrarla en una búsqueda y mostrársela a un amigo.",
      "Los enlaces a las guías, las páginas de políticas y la página de cómo se juega ahora muestran su propio título e imagen cuando los pegas en un chat, en lugar de los de la página de inicio.",
      "Las dos playlists sugeridas debajo del formulario de inicio ahora están en la cuenta de Spotify de GuessSong, así que no van a desaparecer si otra persona borra la suya.",
    ],
  },
  "1.19.2": {
    headline: "Modo Timbre: la música se detiene cuando alguien toca el timbre, incluso después de un corte de conexión.",
    changes: [
      "Si la pantalla del anfitrión perdía la conexión un momento justo cuando alguien tocaba el timbre, su nombre aparecía igual pero la canción seguía sonando. Ahora la música se detiene en cuanto la pantalla del anfitrión se reconecta.",
    ],
  },
  "1.19.1": {
    headline: "Un pequeño arreglo en la página de inicio.",
    changes: [
      "En celulares, los enlaces debajo del botón Empezar ya no dejan un punto suelto al final de una línea.",
    ],
  },
  "1.19.0": {
    headline: "¿Son tres jugadores o más? La página de inicio ahora te sugiere «La playlist de cada uno».",
    changes: [
      "En cuanto escribes el nombre de un tercer jugador, un aviso debajo de la lista de jugadores sugiere «La playlist de cada uno», donde cada quien trae su propia playlist y además adivinan de quién era la canción. Se cambia con un toque.",
    ],
  },
  "1.18.0": {
    headline:
      "¿No tienes una playlist a mano? Elige una de las nuestras. Además, un Modo Timbre más estable y un marcador final que cabe en celulares chicos.",
    changes: [
      "Si no tienes una playlist lista, o la que pegaste no carga, la página de inicio ahora ofrece dos para empezar: éxitos de fiesta de 2010 hasta hoy, y reggaetón de la vieja escuela.",
      "En el Modo Timbre, si la conexión del anfitrión se cortaba un momento, los celulares podían quedarse en «Espera el fragmento» durante toda una canción. Ahora la ronda se abre en todos los celulares en cuanto el anfitrión vuelve.",
      "Un timbre que se tocó en la ronda anterior podía quedar muerto después de que el celular salía del reposo. Ahora se reinicia en cada ronda, y una sala vencida lo dice en lugar de reintentar para siempre.",
      "En celulares chicos, el marcador final podía encogerse hasta desaparecer debajo del primer lugar. Ahora mantiene algunas filas a la vista y la pantalla se desplaza.",
      "La tarjeta de gusto de «La playlist de cada uno» ya no culpa a un jugador por las canciones que no tenían audio y se saltaron, y terminar el juego justo después de revelar conserva los puntos de esa ronda en el resumen.",
      "En el Quiz de Gusto, una pista que el navegador se negaba a reproducir se podía repetir gratis, y una canción con dos etiquetas en el título (como una colaboración y un remix) podía aparecer como su propia respuesta equivocada. Las dos cosas están arregladas.",
    ],
  },
  "1.17.1": {
    headline:
      "Canciones mejor repartidas en playlists grandes, y puntos que siempre llegan al jugador correcto.",
    changes: [
      "Las canciones de una playlist grande se elegían de forma dispareja: las primeras salían mucho más seguido que las últimas. Ahora todas las canciones tienen la misma probabilidad.",
      "En el Modo Timbre, un jugador cuyo nombre en el celular se diferenciaba del marcador solo por las mayúsculas («amy» y «Amy») podía tocar primero y no recibir nada por Correcto. Ahora los puntos le llegan.",
      "Dos jugadores con el mismo nombre compartían todos los puntos. Ahora la página de inicio te pide diferenciarlos antes de que empiece el juego.",
      "En una sala de «La playlist de cada uno», dos celulares que entraban con el mismo nombre en el mismo instante podían hacer que la playlist del que ganó el nombre desapareciera del juego sin aviso. Ahora se queda.",
    ],
  },
  "1.17.0": {
    headline:
      "Los enlaces cortos de Spotify vuelven a funcionar, y mandar un Quiz de Gusto toma un toque desde cualquier dispositivo.",
    changes: [
      "Pegar un enlace corto de spotify.link (el que te da el botón Compartir de la app de Spotify) fallaba siempre y pedía el enlace completo. Ahora abre la playlist.",
      "En computadora, el Quiz de Gusto ahora tiene botones de LINE, Threads, X, Facebook y WhatsApp junto al de mandar, para que publiques el enlace sin copiarlo primero. Los celulares siguen con su propio menú de compartir.",
      "Los amigos que terminan tu quiz tienen un botón «Copiar enlace» junto a «Compartir mi puntaje», y el «Copiar enlace» de quien hizo el quiz ahora se ve como un botón.",
    ],
  },
  "1.16.0": {
    headline:
      "La página de inicio recuerda tu último juego, un fragmento en silencio ya no finge que suena, y un enlace pegado que no sirve ahora dice qué pegar en su lugar.",
    changes: [
      "La página de inicio recuerda tu último juego en este dispositivo (la playlist, los nombres de los jugadores, la duración del fragmento y el número de canciones), así que «Jugar de nuevo» ya no significa escribir todo otra vez. Tus últimas cinco playlists quedan debajo del cuadro del enlace, listas para elegir con un toque. «Empezar de cero» lo borra todo. Nada de esto sale de tu dispositivo.",
      "Cuando el navegador del celular frenaba el sonido, el juego mostraba «Escuchando…» y hacía la cuenta regresiva sobre el silencio. Ahora vuelve al botón Play y te pide tocar otra vez, y eso sí funciona.",
      "Las canciones que no tienen fragmento en ningún lado ahora se saltan automáticamente, como siempre decían las preguntas frecuentes, y una línea pequeña te dice cuántas fueron. Cuando un fragmento no se puede traer por culpa nuestra y no de la canción, aparece un botón «Intentar de nuevo».",
      "Si pegas un álbum, una sola canción o la página de un artista, te decimos cuál es y qué pegar en su lugar. Los enlaces cortos de spotify.link ya funcionan, y los enlaces copiados de Spotify fuera de Estados Unidos ya se pueden enviar al entrar a una sala.",
      "Un enlace de playlist rechazado ahora viene con la solución y un enlace a la guía de ayuda, y la advertencia sobre las playlists del propio Spotify dice sin vueltas que no se pueden cargar y cómo resolverlo.",
      "En un celular, la pantalla de Fin del juego ofrece «Próximo juego: cada quien trae su playlist» en lugar de un código QR que nadie podía escanear del celular que tienes en la mano.",
      "El enlace de tu Quiz de Gusto ya no desaparece cuando vuelves a la página del quiz, y puedes ver una vista previa de tu propio quiz: tu puntaje no se guarda ni se le muestra a nadie. Copiar el enlace ahora copia también una frase que lo acompaña, y la página del quiz está en chino en los dispositivos configurados en chino.",
    ],
  },
  "1.15.0": {
    headline:
      "Los quizzes empiezan en diez preguntas, la tarjeta de puntajes tiene un pie más limpio, y la app ahora cuenta algunas cosas más sobre sí misma.",
    changes: [
      "Un Quiz de Gusto ahora empieza en diez preguntas en lugar de veinte. Diez es lo que un amigo en un chat de grupo de verdad termina: los quizzes de veinte preguntas se terminaban cuatro veces menos. Veinte, treinta y cincuenta siguen a un toque.",
      "La tarjeta de puntajes que guardas al final de un juego ya no lleva un código QR en la esquina. En su lugar trae escrita la dirección del sitio, así que la tarjeta es solo puntajes y nombres. Nadie escaneó uno en las once semanas que estuvo ahí.",
      "Tras bambalinas, la app ahora cuenta algunas cosas más sobre sí misma (cómo terminan los juegos, si el enlace de un quiz de verdad se manda, y por qué se rechazó un enlace de playlist), para que los próximos cambios salgan de números y no de suposiciones.",
    ],
  },
  "1.14.0": {
    headline:
      "El Modo Timbre ya no se cae en celulares viejos ni en navegación privada, y un celular que se sale de una sala recupera su lugar.",
    changes: [
      "En celulares que no actualizan su navegador desde 2022, y en navegadores configurados para bloquear todos los datos de los sitios, activar el Modo Timbre terminaba siempre en «El juego se detuvo»: en la página de inicio, en el juego y para los jugadores que escaneaban para entrar. Lo único que el timbre necesitaba del navegador ahora se pide de una forma que todos los navegadores pueden responder.",
      "Si tu celular se sale de una sala de timbre (una recarga, una conexión perdida, un navegador que olvida), volver a entrar con el mismo nombre te devuelve a tu lugar, con tu puesto en la fila y tu puntaje. El celular que tuvo el lugar primero siempre lo recupera, y solo el anfitrión puede tomar el lugar del anfitrión.",
      "La pantalla del anfitrión decía «Conectando…» para siempre cuando en realidad la sala la había rechazado. Ahora dice qué pasó, con palabras pensadas para el anfitrión, y un jugador que no logra llegar a la sala ve un «Intentar de nuevo» en lugar de leer que la sala terminó.",
      "En una sala de playlists compartidas, un celular que recarga antes de que empiece el juego ya no se queda atascado en el formulario que ya llenó: sigue de largo hasta el timbre.",
    ],
  },
  "1.13.0": {
    headline:
      "Ser anfitrión desde un celular ahora funciona bien: toda la ronda cabe en una pantalla, la pantalla se queda encendida, y nada se amplía ni se corta.",
    changes: [
      "En un celular, la página del juego está armada como un control remoto. La portada del álbum se achica cuando se muestra la respuesta, así que la canción, los jugadores y «Siguiente canción» quedan en pantalla sin desplazarse, y el marcador es una sola fila que puedes deslizar hacia los lados en lugar de una lista que mostraba dos nombres.",
      "En los celulares que lo permiten, la pantalla se queda encendida durante todo el juego, incluido el marcador final. Antes, un celular que nadie tocaba durante una adivinanza larga se bloqueaba y pausaba el fragmento.",
      "En celulares, el borde derecho del juego se cortaba: «Terminar» era medio botón y los puntos del marcador quedaban fuera de la pantalla. Ahora el nombre de la playlist se acorta para caber en lugar de empujar todo más allá del ancho de la pantalla.",
      "Tocar el enlace de la playlist o el nombre de un jugador en un iPhone ya no amplía la página y la deja así.",
      "Mantener presionada la portada borrosa del álbum en un iPhone hacía aparecer una vista previa nítida: la respuesta, servida en plena adivinanza. Ya no pasa.",
      "Los botones responden al toque en el instante en que apoyas el dedo, y jalar hacia abajo en la página del juego ya no la recarga: una recarga reinicia el juego desde la primera ronda.",
    ],
  },
  "1.12.2": {
    headline:
      "El Modo Timbre vuelve a funcionar en celulares viejos: escanear el QR y tocar para entrar ya no termina en «El juego se detuvo».",
    changes: [
      "En celulares que no actualizan su navegador desde principios de 2024 (un iPhone 8 o X, un Samsung más viejo, un enlace abierto dentro de LINE en un Android antiguo), tocar «Entrar a la sala» hacía caer la página, mientras la pantalla del anfitrión seguía diciendo que nadie había escaneado. La dirección que el celular usaba para llegar a la sala estaba escrita de una forma que esos navegadores rechazan; ahora está escrita de la forma que todos los navegadores aceptan.",
    ],
  },
  "1.12.1": {
    headline:
      "El Quiz de Gusto ya no marca como respuesta equivocada una canción de tu playlist, y «La playlist de cada uno» conserva todas las canciones en chino, japonés y coreano.",
    changes: [
      "Una canción que está en tu playlist podía aparecer como la respuesta equivocada cada vez que Spotify la escribe distinto a nuestra lista: chino simplificado para un artista de China continental (演员 junto a 演員), un título en inglés para el K-pop (Spring Day es 봄날), un paréntesis de ancho completo, un espacio de más. Ahora el quiz lee todo eso como la misma canción.",
      "«La playlist de cada uno» juntaba todas las canciones en chino, japonés o coreano de un mismo artista en una sola, así que una playlist de Jay Chou terminaba siendo una única canción de Jay Chou. Ahora cada canción cuenta.",
      "Una pregunta de K-pop muestra la opción falsa en el mismo idioma que la canción real: 봄날 junto a un título en coreano, Spring Day junto a uno en inglés. Y un artista que aparece escrito de dos formas en Spotify (周興哲 y 周兴哲) cuenta como uno solo, así que el quiz todavía puede elegir la opción falsa más difícil, la del mismo artista.",
    ],
  },
  "1.12.0": {
    headline:
      "Un comienzo más simple: pega una playlist, agrega jugadores, toca Empezar. Los otros modos y los ajustes se hacen a un lado, y el Quiz de Gusto tiene su propia página.",
    changes: [
      "El Quiz de Gusto ahora vive en guessong.app/quiz: su propia página en lugar de un tercer botón en el formulario de la fiesta. Los enlaces viejos igual te llevan ahí.",
      "La página de inicio pide tres cosas: playlist, jugadores, Empezar. La duración del fragmento, el número de canciones y el Modo Timbre quedan detrás de una línea que muestra cómo están configurados, y «La playlist de cada uno» es un enlace debajo de Empezar.",
      "Durante una ronda, «Revelar la respuesta» es el único botón grande; pausar, repetir y la pista de la portada del álbum quedan más chicos debajo. Los tres botones «Nadie» ya no están: si nadie la supo, solo toca «Siguiente canción». «Salir» tampoco está: «Terminar» te lleva al marcador.",
      "Todas las páginas cargan más livianas: estas notas de versión solo se descargan cuando las abres, y los botones y enlaces son más fáciles de tocar en un celular.",
      "En el enlace de un quiz que ya venció, «Haz tu propio quiz» ahora lleva a la página del quiz y no al juego de fiesta.",
    ],
  },
  "1.11.0": {
    headline:
      "Quiz de Gusto: cada pregunta te dice si acertaste al tocarla, y la vista previa del enlace en el chat habla de tu quiz, no del juego de fiesta.",
    changes: [
      "Toca una canción y ahí mismo te decimos si es la correcta (la canción correcta se enciende en verde, una elección equivocada se pone roja); después entra la siguiente pregunta. El puntaje llega al final; la lista de respuestas que había debajo ya no está, porque ya viste todas las respuestas.",
      "Pegado en Facebook, Messenger o X, el enlace del quiz ahora se muestra como tu quiz (el gusto de quién, cuántas preguntas, con su propia imagen) en lugar de la tarjeta de la página de inicio. Antes mostraba «Guess the Song — Free Music Guessing Party Game» y tu nombre no aparecía en ningún lado.",
      "Una pregunta que ya respondiste se queda respondida: al volver atrás se muestra con su resultado, y recargar a mitad del quiz te deja en la misma pregunta con los resultados que ya viste.",
    ],
  },
  "1.10.0": {
    headline:
      "Quiz de Gusto, una semana después: el enlace abre directo en el quiz, tu avance sobrevive a una recarga, y un nombre ya usado se rechaza antes de empezar.",
    changes: [
      "«Haz uno para tus amigos» ahora llega al formulario del Quiz de Gusto, no al juego de fiesta en la parte de arriba de la página.",
      "Si alguien en la tabla ya tiene tu nombre, te enteras antes de empezar, no después de veinte preguntas. ¿Ya lo terminaste antes en este celular? Tu resultado vuelve con un toque en lugar de sumar una segunda fila a la tabla.",
      "Recargar a mitad del quiz, o deslizar hacia atrás en el celular, ya no tira tus respuestas. Atrás va a la pregunta anterior; tu avance está donde lo dejaste.",
      "Las dos canciones ya no delatan la respuesta por cómo está escrito el nombre del cantante: la opción falsa lleva el crédito tal como tu playlist escribe a ese artista.",
      "Pegado en un chat de grupo, el enlace del quiz ahora se muestra con una imagen, como el de la página de inicio.",
      "Un resultado nuevo entre «Vas por buen camino» y «Completo desconocido»: si aciertas entre la mitad y seis de cada diez, es cara o cruz, no un desconocido. Desconocido ahora significa peor que adivinar al azar.",
      "La página de resultados se actualiza con un toque y solo corona «Todos la sabían» cuando de verdad todos la supieron. Compartir y copiar avisan cuando fallan. Hacer un segundo quiz ya no esconde el enlace que acabas de crear, y la página de inicio en chino y la página de cómo se juega ahora mencionan el quiz.",
    ],
  },
  "1.9.0": {
    headline:
      "Quiz de Gusto: convierte tu playlist en un enlace. Tus amigos lo abren en su propio celular, adivinan qué canciones son de verdad tuyas y llegan a una tabla de quién te conoce mejor.",
    changes: [
      "Un tercer modo en la página de inicio. Pega una playlist, elige entre 10 y 50 preguntas, agrega tu nombre si quieres, y recibes un enlace y un código QR. Nada que instalar, y nadie tiene que estar en el mismo lugar.",
      "Cada pregunta es un duelo: dos canciones llenan la pantalla, una está de verdad en la playlist, toca la que creas. Si te trabas, una pista racionada pone la canción que sí está ahí. Las pistas cuentan en tu contra en un empate, así que el juego sigue siendo adivinar.",
      "Una tabla de posiciones en el mismo enlace. Los primeros cincuenta en terminar entran a la tabla con el nombre que escribieron, una vez cada uno. El enlace dura una semana.",
      "Una página de resultados para quien hizo el quiz: cuántos lo respondieron, la clasificación completa y, para cada pregunta, cuántas personas acertaron. Solo se ve en el dispositivo que creó el quiz, porque muestra las respuestas.",
      "La página del quiz se lee en el idioma de tu celular, y la vista previa del enlace en un chat de grupo lleva el nombre de quien lo creó, en su idioma.",
    ],
  },
  "1.8.0": {
    headline:
      "Seis guías nuevas: ideas de rondas para un quiz, cómo llevar uno con un grupo grande, cómo jugar por videollamada, y qué hacer cuando una sola canción no tiene fragmento.",
    changes: [
      "Doce formatos de rondas para un quiz musical, ordenados según lo que cada uno le hace a la sala: cuáles dejan ganar a un jugador más callado, y en qué parte de la noche va cada uno.",
      "Una guía para llevar un quiz con veinte personas o más: las tres cosas que se rompen con ese tamaño, y por qué los equipos las arreglan todas de una vez.",
      "Cómo hacer uno por Zoom, Meet o Discord: el ajuste de audio exacto que hay que activar en cada uno, y la única regla que tienes que abandonar porque cada quien escucha el fragmento en un momento distinto.",
      "Por qué una canción puede quedar en silencio cuando el resto de la playlist suena bien, y cómo distinguir un hueco real en el catálogo de un límite temporal que nos pusieron a nosotros.",
      "Las reglas de adivina la canción escritas como se debe, con nueve variantes y las cuatro reglas de la casa que conviene acordar antes de empezar.",
      "Una mirada en lenguaje sencillo a las licencias de música para noches de quiz: cuándo aplican, quién normalmente ya tiene la licencia, y qué cubre y qué no un fragmento de vista previa de treinta segundos.",
    ],
  },
  "1.7.5": {
    headline:
      "Arreglamos el fragmento que sonaba con una canción distinta a la de la tarjeta de respuesta: tanto el que llegaba tarde como el de la grabación equivocada.",
    changes: [
      "Si te cansabas de esperar en «Buscando el audio…» y tocabas «Saltar canción» o «Revelar la respuesta», el fragmento que todavía estaba cargando podía empezar a sonar en la canción siguiente, o encima de la respuesta que acababas de revelar. Ahora se descarta.",
      "Las canciones con títulos muy comunes podían sonar en la versión de una banda tributo o de karaoke en lugar de la grabación real, y eso contradecía la tarjeta de respuesta. La revisión que compara al artista ya no toma un nombre como «Hello Adele Tribute» por Adele.",
      "Las canciones etiquetadas como remasterizadas o en vivo podían terminar sonando como otra canción del mismo álbum. Ahora el título se compara sin esas etiquetas, así que la versión remasterizada encuentra su propia grabación.",
    ],
  },
  "1.7.4": {
    headline:
      "Arreglamos la pantalla de error que podía reemplazar un juego entero, y el sitio ahora te avisa antes de que se acabe la cuota de playlists del día, no después.",
    changes: [
      "Tocar Empezar podía terminar en «Application error: a client-side exception has occurred», sin nada que tocar y nada que leer. Eso ya no pasa, y si alguna otra cosa llega a romperse así, ahora ves un mensaje de verdad y un botón para empezar de nuevo en lugar de una página en blanco.",
      "Si tu navegador no deja que los sitios guarden datos, el juego te decía que la playlist no se había podido cargar, así que cambiabas de playlist toda la noche sin llegar a ningún lado. Ahora dice que es tu navegador, y qué cambiar.",
      "Aquí todos comparten una sola cuota de Spotify, y en un día de mucho movimiento se puede acabar. Cuando falta poco, ahora ves un aviso mientras el sitio todavía funciona, para que cargues tu playlist antes de que haga falta. Las playlists que ya se jugaron nunca se ven afectadas.",
    ],
  },
  "1.7.3": {
    headline:
      "Cuando el sitio no puede cargar playlists nuevas, el aviso ahora te dice por qué, pide disculpas y te muestra dónde está el código si prefieres no esperar.",
    changes: [
      "El aviso dice que GuessSong es gratis y que las reglas de Spotify no dejan ninguna forma de comprar una cuota más grande. Antes solo decía que la cuota se había acabado, y eso se lee como que nadie cuida el sitio o como algo que el dinero arreglaría. Ninguna de las dos cosas es cierta, y el aviso pide disculpas por eso.",
      "El aviso ahora tiene un enlace al código fuente. GuessSong es open source (código abierto), así que quien prefiera no compartir una cuota con todos los demás puede correr su propia copia con su propia cuenta de Spotify.",
      "En un celular chico, el aviso se puede desplazar. El mensaje se alargó, y la página de atrás queda bloqueada mientras está abierto, así que la última línea quedaba fuera de alcance.",
    ],
  },
  "1.7.2": {
    headline:
      "Cuando Spotify le corta el acceso al sitio, ahora te enteras antes de pegar una playlist y no después de tocar Empezar.",
    changes: [
      "Un aviso al entrar cuando las playlists nuevas no están cargando. Spotify limita a todo este sitio como si fuera uno solo, así que cuando se acaba su cuota diaria nadie puede cargar nada nuevo, y hasta ahora la única forma de descubrirlo era pegar un enlace, tocar Empezar y ser rechazado.",
      "El aviso se quita solo. Lee la misma señal que el juego, así que en el momento en que Spotify vuelve a responder desaparece, sin que nadie tenga que acordarse de quitarlo.",
      "Los jugadores que entran a una sala de playlists mezcladas también lo ven, porque lo que envían pasa por el mismo lugar. Una sala que en silencio no juntaba nada era la peor versión de esto.",
      "El sitio ahora reparte a lo largo del día cuántas playlists nuevas carga desde Spotify, en lugar de gastar la cuota tan rápido como llega. En un día de mucho movimiento eso significa que a unos pocos anfitriones se les pide esperar, y es el precio de que Spotify no deje fuera todas las playlists nuevas durante trece horas seguidas, que es lo que pasó esta semana.",
      "Las playlists que ya cargaste siguen funcionando durante todo esto. Pase lo que pase con Spotify, una fiesta que ya empezó no se interrumpe.",
    ],
  },
  "1.7.1": {
    headline:
      "Spotify le cortó el acceso a todo el sitio durante un día, así que cargar una playlist ahora cuesta la mitad y el mensaje que recibes cuando pasa es honesto.",
    changes: [
      "Cargar una playlist le pide a Spotify la mitad. Cada juego mandaba dos solicitudes donde bastaba una, y esa es buena parte de la razón por la que la cuota compartida se acabó.",
      "Una playlist que usaste anoche carga al instante esta noche. Antes se olvidaban después de seis horas, justo lo bastante poco para no alcanzar a cubrir el tiempo entre dos fiestas.",
      "Cuando Spotify sí rechaza a todos, te decimos lo que pasó de verdad en lugar de mostrar una cuenta regresiva. El mensaje viejo prometía una espera de unos minutos aunque la respuesta real fuera el día siguiente, así que volvías y te decían lo mismo otra vez.",
      "Las playlists ya cargadas siguen funcionando mientras eso pasa, así que una fiesta a mitad de juego no se interrumpe porque otra persona empiece uno.",
    ],
  },
  "1.7.0": {
    headline:
      "Ahora hay una sección de guías, y todas las páginas llevan un pie de página completo con política de privacidad y términos.",
    changes: [
      "Guías. Ocho textos más largos sobre cómo llevar una de estas noches: cómo ser anfitrión de una noche de quiz musical, cómo elegir una playlist que de verdad se juegue bien, qué le hace la duración del fragmento a una sala, cómo puntuar un juego para que la última ronda todavía importe, y qué hacer cuando una playlist de Spotify se niega a cargar. Están enlazadas desde el pie de todas las páginas.",
      "Una política de privacidad, términos de uso y una página de contacto; la política de privacidad y los términos, en inglés y en chino. La política de privacidad dice exactamente qué se guarda y por cuánto tiempo, que para un juego sin cuentas es una lista más corta de lo que esperarías.",
      "Un solo pie de página en todos lados. La página de inicio, la de cómo se juega y la página en chino tenían cada una el suyo; ahora comparten uno, así que los enlaces a las políticas, las guías y las notas de versión están en el mismo lugar en todas las páginas.",
    ],
  },
  "1.6.0": {
    headline:
      "Los juegos de «La playlist de cada uno» ahora te devuelven la playlist mezclada al final, y te cuentan cómo estuvo de verdad la adivinada.",
    changes: [
      "«Copiar la mezcla». Al final de un juego de «La playlist de cada uno» hay un botón que copia toda la lista mezclada de canciones, cada una con el nombre de quien la trajo, lista para pegar en tu chat de grupo. Quien envió una playlist aparece nombrado aunque ninguna de sus canciones haya entrado: llegó, así que está en la lista.",
      "Una línea debajo del marcador final que dice cuántas canciones nadie supo nombrar y cuántas se atribuyeron a la playlist correcta. Dos fiestas pueden terminar con el mismo marcador después de noches completamente distintas, y esa es la parte que el marcador no puede mostrar.",
      "La tarjeta de gusto ya no imprime un encabezado de premios vacío cuando un grupo no comparte canciones y no se puede calcular ningún premio, que es justo lo que pasa cuando la música de cada quien viene de un lugar distinto.",
      "«El gusto más raro» se lo llevaba quien había enviado su playlist primero cada vez que nadie adivinaba bien las canciones de nadie. Ahora se lo lleva quien trajo más canciones que nadie supo ubicar.",
    ],
  },
  "1.5.0": {
    headline:
      "Ahora puedes elegir cualquier número de canciones, y las playlists de muestra de la página de inicio ya no están.",
    changes: [
      "«Número de canciones» tiene un cuadro donde puedes escribir. Los botones siguen ahí para 10, 20, 30, 50 o toda la playlist, pero si quieres una ronda de 7 canciones antes de la cena, escribe 7. Funciona cualquier número hasta 500, y una playlist más corta simplemente pone todas las canciones que tiene.",
      "Las tres playlists de muestra de la página de inicio se quitaron, junto con la ronda para uno solo que iniciaban. GuessSong es un juego para una sala llena de gente, y la página de inicio ahora dice solo eso: pega una playlist, agrega nombres, juega.",
    ],
  },
  "1.4.0": {
    headline:
      "Las salas son más estables cuando mucha gente escanea a la vez, y toda la app depende mucho menos de su almacenamiento.",
    changes: [
      "Cuando varias personas enviaban una playlist en el mismo instante (que es lo que pasa cuando todos escanean el código QR juntos), una de ellas podía desaparecer de la sala sin aviso. Tampoco pueden ya dos personas terminar compartiendo un mismo nombre.",
      "El mes pasado el sitio se cayó porque nuestro almacenamiento llegó a su límite mensual. Revisamos todo lo que lo toca: la pantalla de la sala ahora consulta menos seguido cuando ya no llega nadie nuevo, y las partes que traen los fragmentos de las canciones dejaron de hacer la misma pregunta una y otra vez. El mismo juego, con una fracción del uso.",
      "La lista de la sala se sigue actualizando igual de rápido mientras entra gente: solo se hace más lenta después de un rato sin nadie nuevo, y vuelve a acelerar en el momento en que alguien llega.",
    ],
  },
  "1.3.2": {
    headline:
      "Las playlists vuelven a cargar, y un juego de playlists mezcladas ahora pone el número completo de canciones que elegiste.",
    changes: [
      "Durante un tiempo no cargaba ninguna playlist, y el mensaje culpaba a tu enlace. El enlace estaba bien: nuestro almacenamiento había llegado a su límite mensual y todo el sitio se cayó con él. Ahora el juego sigue funcionando cuando eso pasa.",
      "Los juegos de «La playlist de cada uno» salían más cortos que el número que pedías, sin avisar, y cuanto más gusto compartían dos jugadores, más cortos: dos personas a las que les gusta la misma música podían elegir 8 canciones cada una y recibir 12 en lugar de 16. Ahora se completa hasta la cantidad entera.",
      "Cuando una sala vence o el juego ya empezó, la app deja de consultarla. Antes, una pestaña olvidada seguía preguntando por esa sala todo el día.",
    ],
  },
  "1.3.1": {
    headline:
      "Cuando una playlist no abre, el juego lo dice de inmediato en lugar de hacerte esperar dos veces la misma respuesta.",
    changes: [
      "Tocar Empezar otra vez con una playlist que no podemos abrir ahora responde al instante. Antes, cada toque iba y volvía con el mismo mensaje.",
      "Los íconos de la app y la imagen de vista previa de los enlaces compartidos ahora se preparan por adelantado, así que las páginas y los enlaces compartidos abren más rápido.",
    ],
  },
  "1.3.0": {
    headline:
      "Si jugaste en el celular de otra persona, ahora puedes encontrar el camino de vuelta: el juego por fin te dice cómo se llama.",
    changes: [
      "La pantalla de Fin del juego ahora muestra un código QR. Todos en la sala ya tienen el celular en la mano por haber tocado el timbre, así que quien quiera armar la próxima fiesta solo tiene que apuntarlo a la pantalla.",
      "Las tarjetas de resultados guardadas también llevan un código QR. Hasta ahora, una tarjeta que mandabas a un chat de grupo decía el nombre del juego y nada más, así que quien la recibía ya tenía que saber dónde encontrarnos.",
      "Las páginas del timbre y de la playlist en tu celular ahora dicen qué es esto y enlazan de vuelta. Antes eran un callejón sin salida: tocabas el timbre, el juego terminaba, y la página nunca mencionaba el nombre.",
    ],
  },
  "1.2.0": {
    headline:
      "El fragmento que escuchas ahora es la grabación de la tarjeta de respuesta: no un cover, ni otra canción que casualmente tenía el mismo título.",
    changes: [
      "A veces el fragmento que sonaba era la grabación equivocada. Buscábamos las canciones por título y tomábamos lo primero que volvía, así que podía ganar un cover, o una canción sin relación con el mismo nombre: pedir Hello de Adele podía traerte una versión infantil. Peor aún, recordábamos esa respuesta durante un año. Ahora revisamos el artista y la duración exacta de la canción antes de poner cualquier cosa, y si ninguna de las dos coincide decimos que no hay audio en lugar de ponerte algo equivocado.",
      "Las canciones en chino, japonés y coreano se identifican con mucha más confiabilidad. Los servicios de música de donde sacamos los fragmentos suelen listarlas con un nombre en inglés, así que revisar solo el artista nunca les sirvió; la duración de una grabación, en cambio, es el mismo número en todos los idiomas, y eso es lo que comparamos ahora.",
    ],
  },
  "1.1.0": {
    headline:
      "Menos canciones salen en silencio, y las que sí suenan empiezan más rápido. Además, los mensajes que recibes cuando algo sale mal por fin están en tu idioma.",
    changes: [
      "Las canciones que aparecían como «sin audio» muchas veces sí tenían audio. Cuando mucha gente jugaba a la vez, el servicio de donde sacamos los fragmentos nos pedía ir más despacio, y nosotros lo anotábamos como «esta canción no tiene fragmento» y dejábamos de preguntar por una semana. Ahora distinguimos las dos cosas, y una canción solo se descarta cuando de verdad no tiene nada.",
      "Los fragmentos de todo un juego ahora se traen en el momento en que llegas a la pantalla del juego, en lugar de uno por uno mientras juegas. El primer Play es más rápido, y un mal momento de internet ya no te cae a mitad de una ronda.",
      "Si un fragmento se queda en silencio porque su enlace venció, el juego trae uno nuevo y sigue adelante en lugar de saltarse la ronda.",
      "Playlists que se negaban a cargar en las horas de más movimiento. Spotify limita cuánto puede pedir todo el sitio, no cuánto puedes pedir tú, así que la playlist de una persona podía fallar por las de todos los demás. Ahora recordamos las playlists que ya vimos, y cuando sí nos piden esperar, lo decimos en lugar de decirte que tu enlace está mal.",
      "Todos los mensajes de error ahora aparecen en chino o en inglés según el celular que los lee, así que un invitado que escanea el código QR de otra persona puede leer qué salió mal, sin importar qué idioma use el anfitrión.",
      "Las playlists muy largas ahora sacan sus canciones al azar de toda la lista en lugar de tomar siempre los primeros cientos, así que la misma playlist te da un juego distinto cada vez.",
    ],
  },
  "1.0.0": {
    headline:
      "GuessSong 1.0. El juego de fiesta, el Modo Timbre, «La playlist de cada uno» y el sitio en chino están terminados: esta versión le pone nombre a eso en lugar de agregarle algo.",
    changes: [
      "Este panel. De ahora en adelante, cada versión tiene aquí una nota en lenguaje sencillo, en inglés y en chino, desde el pie de cualquier página.",
      "El recorrido del código QR ahora se mide de principio a fin. Un código que la gente escanea pero no logra pasar aparece como algo que hay que arreglar, en lugar de verse como si nadie lo hubiera escaneado.",
    ],
  },
  "0.4.0": {
    headline: "Más fácil de encontrar, y ahora se puede leer en chino.",
    changes: [
      "Una versión del sitio en chino tradicional en /zh, escrita directamente en chino y no traducida por una máquina.",
      "La página de inicio ahora explica cómo funciona de verdad el juego, y responde las seis preguntas que la gente más hace, en lugar de ser un formulario y un párrafo.",
    ],
  },
  "0.3.0": {
    headline: "Un timbre para cada quien.",
    changes: [
      "Modo Timbre: cada jugador toca el timbre desde su propio celular, así que el anfitrión puede dejar de arbitrar «quién lo dijo primero» y jugar de verdad. El anfitrión toca el timbre con la barra espaciadora.",
      "Un solo código QR para todo. El Modo Timbre y «La playlist de cada uno» entregaban dos códigos distintos en dos páginas distintas; ahora los jugadores escanean una vez y reciben los dos.",
      "El anfitrión puede agregar su propia playlist en «La playlist de cada uno». Tiene en la mano la pantalla que todos los demás escanean, así que nunca podía escanearla él mismo.",
      "Tocar el timbre pausa el fragmento para que la sala escuche la respuesta, y Continuar, Detener y Repetir siguen disponibles hasta que la revelas.",
      "Una respuesta incorrecta le pasa la pregunta a quien tocó el timbre después, en lugar de terminar la ronda.",
      "El código de la sala ahora aparece después de los ajustes, no antes: es el último paso, cuando de verdad es hora de juntar a la gente.",
      "Correcto e Incorrecto no hacían nada de nada una vez revelada la respuesta.",
    ],
  },
  "0.2.0": {
    headline: "Juega con la música de todos, no solo con la del anfitrión.",
    changes: [
      "La playlist de cada uno (Mixed Playlist Mode): cada quien agrega su propia playlist, y GuessSong las mezcla en una sola ronda y quita las repetidas. Pasen el celular del anfitrión de mano en mano, o dejen que cada quien escanee un código QR desde el suyo.",
      "Un punto extra por adivinar de la playlist de quién salió una canción.",
      "Una tarjeta de gusto para compartir al final de un juego de playlists mezcladas: las canciones que todos tenían, el gusto más raro y el más popular.",
      "Dos jugadores que enviaban una playlist en el mismo momento podían sobrescribirse el uno al otro sin aviso.",
    ],
  },
};
