import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "music-quiz-scoring-rules";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        El puntaje parece contabilidad. No lo es. El sistema de puntaje es lo que decide
        si la gente sigue jugando en el último tercio de la noche, y casi todos los quiz
        musicales que mueren, mueren porque alguien sacó diez puntos de ventaja en la
        canción doce y cinco personas dejaron de intentarlo sin decir nada.
      </p>
      <p>
        Esto es lo que están haciendo los números, y cinco variantes que arreglan el
        problema específico que tienes.
      </p>

      <h2>Por qué tres puntos por el título y uno por el álbum</h2>
      <p>
        Lo predeterminado en GuessSong es{" "}
        <strong>
          3 puntos por decir la canción y 1 más por decir el álbum del que salió
        </strong>
        , y cada uno se da como máximo una vez por ronda. Esa proporción cumple tres
        funciones.
      </p>
      <ul>
        <li>
          <strong>La respuesta principal sigue siendo la principal.</strong> En 3:1, vale
          la pena ir por el bono, pero nunca puede sustituir la habilidad principal. Un
          reparto 1:1 convertiría el juego en un concurso de trivia de álbumes con música
          de fondo.
        </li>
        <li>
          <strong>Le da a la sala una segunda pregunta.</strong> El momento después de
          que alguien grita el título normalmente está muerto. Un bono en juego mantiene
          a otras seis personas atentas unos segundos más, y es otro tipo de
          conocimiento, así que por lo general se lo lleva otra persona.
        </li>
        <li>
          <strong>Crea un escalón para remontar que no es una ronda entera.</strong>{" "}
          Alguien que va cuatro puntos abajo puede cerrar la brecha en tres o cuatro
          canciones a punta de bonos. Alcanza para mantenerlo en la pelea sin regalarle
          nunca un atajo.
        </li>
      </ul>
      <p>
        La regla de un solo premio por tipo importa tanto como los números. Sin ella, un
        anfitrión generoso infla sin querer una sola ronda a ocho o nueve puntos, y esa
        ronda decide la noche.
      </p>

      <h2>El problema del líder que se escapa</h2>
      <p>
        Este es el modo de falla. Tiene una señal reconocible: la sala se va apagando, dos
        personas siguen gritando, y el resto ya se puso a platicar entre sí.
      </p>
      <p>
        Lo importante es entender que{" "}
        <strong>
          el problema no es que alguien vaya ganando. Es que los demás calcularon,
          correctamente, que ellos no pueden.
        </strong>{" "}
        A nadie le molesta perder un juego reñido. Lo que mata una noche de quiz es un
        juego que lleva veinte minutos matemáticamente terminado y se sigue jugando.
      </p>
      <p>
        Así que el arreglo no es frenar al líder. Es mantener abierta la aritmética.
      </p>

      <h2>Cinco variantes que lo mantienen reñido</h2>

      <h3>1. La ronda de remontada</h3>
      <p>
        Durante un bloque de cinco canciones cerca del final,{" "}
        <strong>todos los que van por debajo del líder actual anotan doble</strong>.
        Anúncialo en voz alta, antes de que empiece el bloque.
      </p>
      <p>
        Es la mejor de las cinco, porque es pública, mecánica e impersonal. No es un favor
        para nadie y no señala al líder: simplemente reabre el marcador justo en el punto
        de la noche en que normalmente ya se cerró. Un líder con ocho puntos de ventaja
        deja de estar a salvo, así que también sigue jugando en serio.
      </p>

      <h3>2. El robo</h3>
      <p>
        Si nadie dice la canción antes de que termine el fragmento, el anfitrión lo pone
        una vez más y{" "}
        <strong>solo puede responder el jugador que va en último lugar</strong>, por el
        doble de puntos.
      </p>
      <p>
        Convierte las rondas muertas — esas en las que el fragmento termina en silencio —
        en los momentos más interesantes de la noche. No cuesta nada, porque esas rondas
        ya estaban perdidas.
      </p>

      <h3>3. Apuestas, antes del fragmento</h3>
      <p>
        Una vez cada cinco canciones, los jugadores se comprometen en privado a una
        apuesta de 1, 2 o 3 puntos antes de escuchar nada. Si aciertas, ganas la apuesta;
        si fallas, la pierdes.
      </p>
      <p>
        Agrega una decisión que no tiene nada que ver con saber de música, y precisamente
        por eso redistribuye puntos. Que sea de vez en cuando: en todas las rondas
        convertiría el juego en aritmética.
      </p>

      <h3>4. Equipos, armados después del primer bloque</h3>
      <p>
        Jueguen diez canciones de forma individual, luego divídanse en parejas, el más
        fuerte con el más débil, y jueguen el resto por equipos. Dos efectos: los
        jugadores más fuertes ya no compiten entre sí, y el jugador con menos confianza
        ahora tiene a alguien que le confirma sus respuestas en voz alta, que casi siempre
        era lo único que le hacía falta.
      </p>
      <p>
        Este es el arreglo para un grupo en el que una o dos personas de verdad van muy
        por delante del resto.
      </p>

      <h3>5. Cambia lo que se puntúa</h3>
      <p>
        El arreglo más completo es dejar de hacer la pregunta en la que el experto es
        bueno. En una ronda armada con las playlists de cada quien, la pregunta que da
        puntos pasa a ser <strong>de qué playlist salió esto</strong>, y conocer todas las
        canciones que se han grabado no te ayuda a adivinar que tu colega callado escucha
        baladas rockeras. Mira{" "}
        <a href="/es/guides/mixed-playlist-mode-guide">
          La playlist de cada uno (Mixed Playlist Mode)
        </a>
        , donde esa respuesta vale 2 puntos además de los 3 y 1 de siempre.
      </p>

      <h2>Reglas que conviene dejar claras antes de la primera canción</h2>
      <ul>
        <li>
          <strong>Las respuestas incorrectas no cuestan nada.</strong> Las penalizaciones
          hacen que la gente deje de adivinar, y una sala que dejó de adivinar es una sala
          que dejó de jugar. La excepción es una apuesta declarada, que el jugador eligió.
        </li>
        <li>
          <strong>El artista solo no es la canción.</strong> Si no, media sala grita el
          nombre de la banda en cada fragmento. Si quieres premiarlo, que valga 1 punto,
          como el álbum.
        </li>
        <li>
          <strong>Lo bastante cerca es lo bastante cerca.</strong> Un artículo que falta,
          un acento, una traducción aproximada del título: todo vale. Ponerse a juzgar la
          redacción exacta es la forma más rápida de hacer que una fiesta se sienta como
          un examen.
        </li>
        <li>
          <strong>
            La decisión del anfitrión es definitiva, y el anfitrión lo dice al empezar.
          </strong>{" "}
          Una frase al principio evita todas las discusiones de después. Si dos gritan a
          la vez, se lo lleva quien el anfitrión haya oído primero; eso es un juicio, no
          una medición, y todos deberían saberlo desde el arranque.
        </li>
      </ul>

      <h2>Cada cuánto leer el marcador en voz alta</h2>
      <p>
        Cada tres o cuatro canciones. No en cada canción: eso convierte el juego en
        trámite y hace que la diferencia sea lo más visible de la sala. Tampoco nunca: la
        gente necesita saber si los últimos cinco minutos cambiaron algo.
      </p>
      <p>
        Un detalle que vale el esfuerzo: cuando lo leas, léelo <em>hacia arriba</em>,
        desde el último lugar, y lee las diferencias en vez de los totales. “Tres puntos
        entre el cuarto y el primero” es un juego abierto. “Sam tiene 22” es un resultado.
      </p>

      <h2>Cómo terminarlo</h2>
      <p>
        Di el número de canciones al empezar, y detente ahí aunque el juego esté reñido;
        sobre todo si está reñido. Un quiz que termina cuando la gente todavía quiere otra
        ronda es un quiz que se vuelve a jugar. El desempate a muerte súbita es la única
        buena razón para agregar canciones: mismas reglas, fragmentos de cinco segundos,
        la primera respuesta correcta se lo lleva.
      </p>
    </GuideShell>
  );
}
