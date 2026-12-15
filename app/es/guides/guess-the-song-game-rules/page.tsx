import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "guess-the-song-game-rules";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        “Adivina la canción” no es un solo juego. Es una familia de juegos que comparten un
        fragmento de música y no se ponen de acuerdo en nada más: quién puede responder,
        cuándo puede responder y qué cuenta como haber respondido. La mayoría de las
        discusiones en una noche de quiz no son sobre música. Son sobre una de esas tres
        preguntas, planteada por primera vez en medio de una ronda.
      </p>
      <p>
        Así que aquí está el juego base explicado como se debe, luego las nueve variantes
        que vale la pena conocer y después las cuatro reglas de la casa que frenan las
        discusiones antes de que empiecen.
      </p>

      <h2>El juego base</h2>
      <p>
        Una persona es el anfitrión y no juega. Los demás se sientan donde puedan oír. El
        anfitrión pone un fragmento corto de una canción al azar —de cinco a treinta
        segundos, decidido de antemano— y la sala grita el título. La primera respuesta
        correcta se lleva los puntos. El anfitrión es el juez y lo que dice el juez es
        definitivo.
      </p>
      <p>De verdad, eso es todo. El puntaje al que llega la mayoría de los grupos:</p>
      <ul>
        <li>
          <strong>3 puntos por el título.</strong> Este es el juego. Tiene que valer lo
          suficiente como para que nada más pueda superarlo.
        </li>
        <li>
          <strong>1 punto por el álbum.</strong> Un extra para quien conoce el disco y no
          solo el sencillo. Se da además de los puntos del título, a quien lo diga
          primero, que no es necesariamente la misma persona.
        </li>
        <li>
          <strong>Nada por el artista.</strong> Va contra la intuición, y es el agregado
          más común entre las reglas de la casa. Vale la pena resistirse: el artista suele
          ser más fácil que el título, así que pagar por él premia la respuesta que la
          gente iba a dar de todos modos y frena la ronda mientras todos recitan nombres.
        </li>
      </ul>
      <p>
        Hay más sobre el porqué de esos números en particular, y sobre lo que le pasa a una
        sala cuando están mal, en{" "}
        <a href="/es/guides/music-quiz-scoring-rules">cómo puntuar un quiz musical</a>.
      </p>

      <h2>Por qué gritar le gana a escribir</h2>
      <p>
        Casi todas las versiones digitales de este juego les piden a los jugadores que
        escriban la respuesta. Es el diseño obvio y es peor que gritar, por tres razones
        que solo aparecen cuando juega gente de verdad.
      </p>
      <p>
        Escribir convierte un juego social en catorce personas mirando cada una su propio
        celular. El autocorrector convierte los casi aciertos en respuestas equivocadas y
        las respuestas correctas en disparates. Y la comparación exacta de texto no puede
        saber que “Bohemian Rhapsody”, “bohemian rapsody” y “la de Bohemian Rhapsody” son
        la misma respuesta, así que el juego o rechaza a quienes sí la sabían o acepta a
        quienes no.
      </p>
      <p>
        Un anfitrión humano resuelve las tres cosas al instante y gratis. El costo es que
        necesitas un anfitrión, y por eso el juego base tiene uno.
      </p>

      <h2>Nueve variantes</h2>
      <p>
        Cada una cambia exactamente una de las tres preguntas: quién responde, cuándo o qué
        cuenta. Mezclar dos a la vez suele terminar en un enredo, así que preséntalas de a
        una.
      </p>

      <h3>1. Timbres</h3>
      <p>
        En lugar de gritar, los jugadores tocan el timbre y el primero en tocarlo tiene la
        palabra. Arregla el problema crónico del juego base: en una sala ruidosa, la voz
        más fuerte gana los empates, y tener la voz más fuerte es un rasgo de personalidad
        y no una habilidad. A cambio pierdes el caos de voces encimadas que hace divertido
        gritar. Ideal para grupos competitivos y para cualquier partida cuyo resultado se
        supone que hay que tomarse en serio.
      </p>

      <h3>2. Rondas por escrito</h3>
      <p>
        Todos anotan su respuesta y se revelan todas al final de la ronda. Nadie queda
        fuera por ser lento, así que una sala con conocimientos muy desiguales sigue
        enganchada. También es la única variante que funciona de forma confiable en una{" "}
        <a href="/es/guides/music-quiz-over-video-call">videollamada</a>, donde el retraso
        del audio le quita todo sentido a “el primero en responder”. Más lenta, y mucho
        menos ruidosa.
      </p>

      <h3>3. Equipos</h3>
      <p>
        De dos a cinco personas por equipo, con una persona designada para gritar. Reduce a
        la mitad la cantidad de unidades que responden, que es lo que hace manejable una
        sala grande; consulta{" "}
        <a href="/es/guides/music-quiz-for-large-groups">cómo llevar un quiz para veinte
        personas o más</a>. De paso resuelve en silencio el problema de la confianza: gente
        que jamás gritaría sola se lo dice con gusto a su equipo.
      </p>

      <h3>4. Termina la letra</h3>
      <p>
        El anfitrión detiene el fragmento a mitad de un verso y la sala lo completa. Pone a
        prueba un tipo de conocimiento completamente distinto al de recordar títulos
        —quienes son malos con los nombres suelen ser excelentes en esto—, así que es la
        mejor ronda para agregar si un jugador sigue ganándolo todo.
      </p>

      <h3>5. Ronda relámpago</h3>
      <p>
        Fragmentos muy cortos, sin puntos por el álbum, sin discusión, y la siguiente
        canción en cuanto alguien acierta o pasan cinco segundos. Haz seis u ocho de estas
        seguidas como cierre. No se trata de dificultad, se trata de ritmo: hace que el
        final de la noche se sienta distinto de la mitad.
      </p>

      <h3>6. ¿De quién es la playlist?</h3>
      <p>
        Cada jugador aporta su propia música, todo se mezcla en un solo conjunto y la
        pregunta pasa a ser “quién de esta sala puso esto en una playlist”. Es la mejor
        variante de la familia, porque la respuesta tiene que ver con la gente de la sala y
        no con la música pop, así que saber menos de música no te cuesta casi nada.{" "}
        <a href="/es/guides/mixed-playlist-mode-guide">Cómo organizarla y cómo leer los
        resultados.</a>
      </p>

      <h3>7. Tarareo y a capela</h3>
      <p>
        Sin ninguna grabación: un jugador tararea o canta una canción y los demás
        adivinan. No requiere nada, funciona en un auto y es la única variante de esta
        lista que sobrevive a un celular sin batería. También es mucho más difícil de lo
        que parece: la mayoría de la gente no puede tararear una canción que conoce
        perfectamente.
      </p>

      <h3>8. Asociación de canciones</h3>
      <p>
        El anfitrión dice una palabra y los jugadores se turnan para cantar un verso que
        la contenga. Sin repetir y sin dudar; gana la última persona que siga en pie.
        Apenas es un quiz, se parece más a un juego de fiesta, y funciona especialmente
        bien con un grupo en el que algunos no saben nada de música actual: todo el mundo
        lleva dentro unos cuantos cientos de versos de canciones.
      </p>

      <h3>9. Década a ciegas</h3>
      <p>
        Nadie nombra la canción. Todos anotan el año, o la década, y anota quien más se
        acerque. Convierte la música desconocida en una ronda jugable, lo que significa
        que por fin puedes usar la playlist que nadie en la sala conoce. En GuessSong lo
        más parecido es <Link href="/">Ponlas en orden</Link>: cuatro canciones a la vez, ordenadas por
        año de lanzamiento, sin que suene ningún fragmento.
      </p>

      <div className="callout">
        <p className="callout-title">Agregar una variante a mitad de la partida</p>
        <p>
          Anúnciala antes del fragmento, no después. Una regla que se introduce después de
          que sonó una canción es una regla que cambia quién ganó esa canción, y la sala lo
          va a notar aunque nadie diga nada.
        </p>
      </div>

      <h2>Las cuatro reglas de la casa que conviene decidir de antemano</h2>
      <p>
        Estas son las verdaderas fuentes de todas las discusiones. Decidirlas toma treinta
        segundos al principio y te ahorra tener la misma conversación cuatro veces.
      </p>
      <ol>
        <li>
          <strong>Títulos incompletos.</strong> ¿“Bohemian” vale por “Bohemian Rhapsody”?
          La regla que funciona es que un título incompleto cuenta si no podría ser ninguna
          otra canción, y el anfitrión decide en el momento. La mayoría de los grupos son
          mucho más generosos de lo que esperaban, y el juego sale ganando.
        </li>
        <li>
          <strong>Celulares.</strong> O todos pueden buscar cosas o nadie puede. La
          posición intermedia —técnicamente prohibido, tolerado en silencio— es la peor,
          porque castiga a los honestos. La mayoría de los grupos los prohíbe; un grupo
          con una gran diferencia de conocimientos a veces juega con ellos permitidos para
          todos.
        </li>
        <li>
          <strong>Gritar encima del fragmento.</strong> Decide si la música se detiene con
          la primera respuesta o suena hasta el final. Detenerla es más rápido y más
          competitivo. Dejarla sonar significa que la persona que iba dos segundos atrás
          igual alcanza a disfrutar la canción, algo que en una fiesta importa más de lo
          que parece.
        </li>
        <li>
          <strong>El anfitrión.</strong> Una sola persona, toda la noche, sin jugar; o
          rotar cada diez canciones para que a todos les toque jugar. Rotar es más justo y
          más lento. Elijas lo que elijas, dilo al principio, porque un anfitrión que
          esperaba rotar y no rota va a pasar la noche sintiéndose el personal de
          servicio.
        </li>
      </ol>

      <h2>Lo que las reglas no pueden arreglar</h2>
      <p>
        Una partida en la que una persona gana todas las rondas no es un problema de
        reglas, y ninguna variante de puntaje la va a rescatar. Casi siempre es un problema
        de playlist: la música es de la época de una persona, o del género de una persona,
        y todos los demás están adivinando a ciegas.{" "}
        <a href="/es/guides/best-playlists-for-a-guess-the-song-game">
          Elegir una playlist que reparta el conocimiento
        </a>{" "}
        hace más por una partida pareja que todas las reglas de esta página juntas.
      </p>
      <p>
        El segundo fallo más común es un ajuste de dificultad que nadie tocó.{" "}
        <a href="/es/guides/clip-length-and-difficulty">
          La duración del fragmento es la perilla para eso
        </a>
        , y está pensada para moverse durante la noche, no para elegirse una sola vez.
      </p>
    </GuideShell>
  );
}
