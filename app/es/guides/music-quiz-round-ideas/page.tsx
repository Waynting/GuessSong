import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "music-quiz-round-ideas";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        Un quiz musical hecho solo de rondas de “adivina la canción” es la misma ronda
        jugada ocho veces. Funciona unos veinticinco minutos. Después, la sala ya aprendió
        todo lo que el formato puede enseñarle, ganan las mismas dos personas, y la noche
        sigue andando por pura cortesía.
      </p>
      <p>
        Lo que lo arregla no son canciones más difíciles. Son rondas que hacen una
        pregunta distinta, de modo que ser bueno en una no prediga ser bueno en la
        siguiente. Aquí van doce que no necesitan nada más que una playlist y un
        anfitrión, ordenadas por lo que le hacen a la sala y no por tema.
      </p>

      <h2>Rondas que cambian lo que se pone a prueba</h2>

      <h3>1. Solo intros</h3>
      <p>
        Dos o tres segundos, nada más. No es una versión más difícil de la ronda normal:
        es otra habilidad. Los fragmentos muy cortos premian el detalle de producción: el
        sonido de una batería, un timbre de sintetizador, la reverberación exacta de un
        redoblante. Quien la gana muchas veces no es quien más música conoce, y ese es
        todo el sentido de ponerla a la mitad de una noche en la que alguien se está
        escapando.
      </p>

      <h3>2. Completa la letra</h3>
      <p>
        Corta el fragmento a mitad de un verso y deja que la sala lo complete. Recordar
        letras y recordar títulos viven en partes distintas de la memoria de la gente, y
        la distancia entre las dos es grande. Cuenta con que al menos una persona que no
        ha anotado nada en toda la noche gane esta de calle.
      </p>

      <h3>3. Década a ciegas</h3>
      <p>
        Nadie nombra nada. Cada quien escribe el año en que cree que salió la canción y
        la respuesta más cercana se lleva los puntos. La razón para jugarla es práctica:
        vuelve jugable la música desconocida. Una playlist que estaría muerta como ronda
        de nombrar canciones es una ronda de estimar perfectamente buena, lo que significa
        que por fin puedes usar las favoritas rebuscadas de alguien sin dejar varado al
        resto de la mesa.
      </p>
      <p>
        GuessSong trae integrada una versión de esto que no necesita nada de audio:{" "}
        <Link href="/">elige “Ponlas en orden” en la página de inicio</Link> y cada ronda reparte cuatro
        canciones de la playlist para que la sala las ordene por año de lanzamiento, de la
        más antigua a la más nueva. El anfitrión revela los años y da los puntos.
      </p>

      <h3>4. Resumen en una palabra</h3>
      <p>
        El anfitrión describe la canción con exactamente una palabra, antes de que suene
        nada de música. La sala adivina. Si nadie acierta, pon el fragmento. Es una ronda
        de calentamiento más que de puntos, y es la mejor manera que hay de abrir una
        noche con un grupo que no se conoce, porque la risa sale de la palabra del
        anfitrión y no de la ignorancia de nadie.
      </p>

      <h3>5. La versión cover</h3>
      <p>
        Pon un cover y pregunta por el artista original. Dos cosas la hacen buena: los
        covers suelen ser reconocibles para quien no conoce el original, y la respuesta
        premia un tipo de conocimiento completamente distinto. Cuidado al buscar: mucho de
        lo que aparece como cover en los servicios de streaming es una grabación imitada
        por una banda tributo, que no es la misma ronda.
      </p>

      <h2>Rondas que cambian quién puede ganar</h2>

      <h3>6. ¿De quién es la playlist?</h3>
      <p>
        Cada quien aporta su propia música, todo se mezcla en un solo montón, y la
        pregunta no es qué canción es sino qué persona de la sala la puso ahí. La mejor
        ronda de esta lista, y la única en la que saber menos de música casi no cuesta
        nada. El razonamiento detrás de ella, y qué hacer con los resultados, está en{" "}
        <a href="/es/guides/mixed-playlist-mode-guide">
          la guía de La playlist de cada uno (Mixed Playlist Mode)
        </a>
        .
      </p>

      <h3>7. Ronda con hándicap</h3>
      <p>
        Quien va ganando responde al último. Recibe el mismo fragmento y la misma
        pregunta, pero solo después de que todos los demás lo intentaron. Brutalmente
        eficaz, ligeramente humillante, y mucho mejor recibida que cualquiera de las
        alternativas corteses: la sala disfruta mucho más ver sufrir al líder que un
        ajuste de puntaje que nadie logra seguir.
      </p>

      <h3>8. Parejas</h3>
      <p>
        Divídanse en parejas durante una ronda, desparejas a propósito: quien más música
        conoce con quien menos conoce. Las respuestas solo cuentan si la pareja está de
        acuerdo. Es una ronda de conversación disfrazada de ronda de quiz, y es la forma
        más rápida de hacer que un grupo que llegó por separado empiece a hablarse.
      </p>

      <h3>9. Robo</h3>
      <p>
        Si nadie saca una canción antes de que termine el fragmento, pasa a quien vaya en
        último lugar para un intento gratis con un fragmento más largo. No cuesta nada,
        toma diez segundos, y le da al fondo de la tabla una razón para seguir escuchando
        en la segunda mitad.
      </p>

      <h2>Rondas que cambian el ritmo</h2>

      <h3>10. Ronda relámpago</h3>
      <p>
        De seis a diez canciones seguidas. Fragmentos cortos, sin puntos por álbum, sin
        discusión, siguiente canción en cuanto alguien acierta o pasan cinco segundos.
        Úsala como final. El propósito no es la dificultad: es que los últimos diez
        minutos de la noche no se sientan como los cuarenta del medio.
      </p>

      <h3>11. Ronda para cantar</h3>
      <p>
        Fragmentos de treinta segundos, todo obvio, el puntaje casi de adorno. Más o menos
        a los veinte segundos una sala deja de competir y empieza a cantar, y eso es una
        virtud si lo usas a propósito. Pon una a la mitad cuando baje la energía, y otra
        al final si el grupo es más de fiesta que de quiz.{" "}
        <a href="/es/guides/clip-length-and-difficulty">
          Por qué la duración del fragmento cambia la actividad y no solo la dificultad.
        </a>
      </p>

      <h3>12. El comodín</h3>
      <p>
        Una canción, anunciada de antemano, que vale el triple. Los jugadores declaran
        antes de que suene si entran o no, y una respuesta incorrecta en un comodín cuesta
        puntos. Es la única ronda de esta lista en la que alguien puede perder terreno, y
        justo por eso funciona como cierre: una noche que se decidió hace veinte minutos
        vuelve a estar abierta.
      </p>

      <div className="callout">
        <p className="callout-title">Un orden que funciona</p>
        <p>
          Resumen en una palabra para abrir, tres rondas normales, completa la letra, de
          quién es la playlist, una para cantar cuando baje la energía, solo intros, y
          luego una ronda relámpago y el comodín. Unos noventa minutos para entre ocho y
          doce personas, y la forma que tiene — fácil, competitivo, social, difícil,
          rápido — importa más que cualquier ronda por separado.
        </p>
      </div>

      <h2>Dos reglas para armar una noche</h2>
      <p>
        <strong>Nunca pongas dos rondas del mismo tipo seguidas.</strong> Dos rondas
        difíciles una tras otra le suenan a la sala como “este juego empeoró”, aunque cada
        una por su cuenta habría estado bien. Alterna lo que se pone a prueba y el mismo
        material se siente variado.
      </p>
      <p>
        <strong>Anuncia la ronda antes de la música, siempre.</strong> Una ronda cuyas
        reglas llegan después del primer fragmento ya le costó a alguien la respuesta que
        estaba por dar, y eso es lo único que una sala de verdad resiente. Veinte segundos
        de explicación no son tiempo muerto: son la parte en la que cada quien decide
        cuánto se va a esforzar.
      </p>
      <p>
        El resto de la mecánica — dónde se sienta la gente, qué hacer con la persona que
        se lo sabe todo, cuánto debería durar todo el asunto — está en{" "}
        <a href="/es/guides/how-to-host-a-music-quiz-night">
          cómo organizar una noche de quiz musical
        </a>
        . Si tu grupo pasa de unas quince personas, lee primero{" "}
        <a href="/es/guides/music-quiz-for-large-groups">la guía para grupos grandes</a>,
        porque varias de estas rondas hay que rehacerlas antes de que sobrevivan a una
        multitud.
      </p>
    </GuideShell>
  );
}
