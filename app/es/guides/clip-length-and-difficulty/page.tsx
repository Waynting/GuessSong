import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "clip-length-and-difficulty";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        La mayoría de los ajustes de un juego de adivinar cambian el contenido: qué
        canciones, cuántas, quién juega. La duración del fragmento cambia el{" "}
        <em>juego</em>. La misma playlist a cinco segundos y a treinta son dos noches
        distintas, y la distancia entre ellas es mucho mayor de lo que sugieren los
        números.
      </p>

      <h2>Qué pasa en realidad durante esos segundos</h2>
      <p>
        Reconocer una canción no es algo gradual. Es un umbral: no tienes idea, no tienes
        idea, y de pronto lo sabes; casi siempre de golpe, y casi siempre uno o dos tiempos
        antes de poder decir el título. La investigación sobre el tema ha encontrado una y
        otra vez que los oyentes identifican grabaciones conocidas a partir de fragmentos
        sorprendentemente cortos, muchas veces de bastante menos de un segundo, cuando el
        fragmento resulta contener la parte correcta de la canción.
      </p>
      <p>
        Esa última condición es todo el juego. La duración del fragmento no mide en
        realidad qué tan bien conoces la canción. Mide <strong>si el fragmento contiene el
        momento que la identifica</strong>, y si ese momento llega lo bastante pronto como
        para ganarle al resto de la sala.
      </p>
      <p>
        Por eso la misma persona puede nombrar una canción en tres segundos y fallar por
        completo otra que conoce mejor: la segunda simplemente empieza con ocho compases de
        colchón ambiental.
      </p>

      <h2>Por qué la intro es la parte difícil</h2>
      <p>
        Los fragmentos suelen empezar al principio del preview o cerca de él, lo que
        significa que el juego pone a prueba las intros, y las intros son la parte menos
        distintiva de la mayoría de las grabaciones. La voz no ha entrado. El gancho no ha
        llegado. Muchísimas canciones abren con los mismos cuatro acordes, al mismo tempo y
        con el mismo sonido de batería.
      </p>
      <p>Esto tiene dos consecuencias prácticas:</p>
      <ul>
        <li>
          <strong>Los fragmentos muy cortos premian un tipo específico de
          conocimiento</strong> —detalles de producción, sonidos de batería, el timbre
          exacto de un sintetizador— más que una familiaridad amplia. La persona que gana a
          cinco segundos no es necesariamente la que más música conoce.
        </li>
        <li>
          <strong>Sumar segundos no cambia la dificultad de forma lineal.</strong> Pasar de
          cinco a diez segundos es un cambio enorme, porque a los diez segundos casi
          siempre se llega a la primera frase cantada. Pasar de veinte a treinta apenas
          cambia algo: si veinte segundos no bastaron, treinta tampoco.
        </li>
      </ul>

      <h2>Cómo se siente en realidad cada ajuste</h2>
      <table>
        <thead>
          <tr>
            <th>Duración</th>
            <th>La sala</th>
            <th>Úsala cuando</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>5s</strong></td>
            <td>Silencio, y luego una persona gritando. Mucho tiempo entre un punto y otro.</td>
            <td>Desempates, rondas finales, grupos que ya jugaron mucho.</td>
          </tr>
          <tr>
            <td><strong>10s</strong></td>
            <td>Dos o tres personas se acercan a la vez. Ruidoso, competitivo, rápido.</td>
            <td>La opción por defecto para un grupo que conoce la época de la playlist.</td>
          </tr>
          <tr>
            <td><strong>15s</strong></td>
            <td>Casi todos llegan; la pregunta es quién primero.</td>
            <td>Grupos con niveles de confianza mezclados. La opción más segura para una primera partida.</td>
          </tr>
          <tr>
            <td><strong>20–30s</strong></td>
            <td>La gente empieza a cantar. Menos quiz, más fiesta.</td>
            <td>Grupos grandes, juego de fondo, tragos, familias.</td>
          </tr>
        </tbody>
      </table>

      <h2>Los fragmentos largos no son solo más fáciles: son otra actividad</h2>
      <p>
        Esta es la parte que los anfitriones subestiman. Alrededor de los veinte segundos,
        la sala deja de competir y empieza a cantar. El fragmento dura más que la
        respuesta, así que una vez que la respuesta es obvia quedan quince segundos sin
        nada que hacer salvo disfrutar la canción.
      </p>
      <p>
        Eso no es un fracaso. Para una reunión familiar, una fiesta grande y ruidosa o un
        grupo que todavía no se conoce del todo, muchas veces es el mejor resultado: la
        música hace el trabajo social y el puntaje es una excusa. Pero elígelo a propósito.
        Un anfitrión que quiere un quiz tenso y pone 30 segundos eligió un karaoke por
        accidente.
      </p>

      <h2>Ajusta la duración a la playlist, no solo a la gente</h2>
      <p>
        Una playlist de canciones con comienzos inconfundibles —un riff distintivo, un
        sintetizador que se ubica al instante— funciona de maravilla con fragmentos de
        cinco y diez segundos. Una playlist de canciones que entran de a poco necesita
        quince o más antes de que haya algo de dónde agarrarse.
      </p>
      <p>
        Si no sabes bien cuál tienes, mira las primeras canciones y pregúntate si las
        reconocerías solo por el primer compás. Si la respuesta es sí apenas una o dos
        veces, no uses fragmentos cortos.{" "}
        <a href="/es/guides/best-playlists-for-a-guess-the-song-game">
          Más sobre cómo armar una playlist que aguante fragmentos cortos.
        </a>
      </p>

      <h2>Cámbiala a mitad de la partida</h2>
      <p>
        El mejor uso de este ajuste no es elegirlo una vez. Es moverlo.
      </p>
      <ul>
        <li>
          <strong>Empieza largo, termina corto.</strong> Abre con 15 o 20 segundos para que
          todos anoten algo pronto, baja a 10 cuando la sala ya entró en calor y a 5 para
          las últimas. La noche se siente cada vez más apretada, que es una forma mucho
          mejor que una dificultad plana.
        </li>
        <li>
          <strong>Alarga cuando la sala se queda callada.</strong> Dos o tres canciones
          seguidas sin respuestas significan que el ajuste está mal, no que los jugadores
          sean malos. Suma cinco segundos sin comentarlo y sigue.
        </li>
        <li>
          <strong>Acorta cuando una persona se está escapando.</strong> Va contra la
          intuición pero funciona: con fragmentos muy cortos los resultados se vuelven más
          aleatorios, y el azar favorece a quien va atrás. Es una ventaja más justa que
          cualquier regla que pudieras imponerle a una persona.
        </li>
      </ul>

      <h2>Una regla práctica</h2>
      <p>
        Elige la duración con la que el <strong>tercer mejor</strong> jugador de la sala
        acierta más o menos la mitad. No el mejor jugador: ajustar el juego a esa persona
        lo vuelve imposible de ganar para los demás. No el de menos confianza: ajustarlo a
        esa persona lo vuelve trivial. El tercer mejor está lo bastante cerca del medio
        como para que el juego siga vivo para toda la sala, que es lo único para lo que
        sirven los ajustes de dificultad.
      </p>
    </GuideShell>
  );
}
