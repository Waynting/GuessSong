import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "how-to-host-a-music-quiz-night";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        La música es la parte fácil. Elige cualquier playlist decente y las canciones van a
        estar bien. Lo que decide si una noche de quiz funciona es una serie de decisiones
        mucho más aburridas —cuánto dura una ronda, quién controla el botón de pausa, qué
        pasa cuando resulta que una persona se las sabe todas—, y esas se toman mal por
        defecto, porque la mayoría de los anfitriones está pensando en las canciones.
      </p>
      <p>
        Esto es lo que hemos aprendido viendo cómo salen estas noches, y qué hacer distinto.
      </p>

      <h2>Decide la duración antes de que llegue nadie</h2>
      <p>
        Un quiz musical no es el entretenimiento de toda una noche. Es una{" "}
        <strong>apertura de cuarenta minutos</strong> que la gente recuerda con cariño, o
        noventa minutos pesados que recuerda como el rato anterior a la parte buena de la
        noche. La diferencia es casi por completo la duración.
      </p>
      <p>
        Una estructura que funciona para un grupo de seis a diez:
      </p>
      <ul>
        <li>
          <strong>20 canciones</strong> para una primera vez con este grupo. Unos 25
          minutos contando la conversación.
        </li>
        <li>
          <strong>30 canciones</strong> si ya jugaron antes y pidieron repetir.
        </li>
        <li>
          <strong>50 canciones</strong> solo si vas a hacer rondas de verdad, con pausas
          entre una y otra, y alguien más se encarga de las bebidas.
        </li>
      </ul>
      <p>
        Mejor quedarse corto. Una sala que quería tres canciones más va a volver a jugar el
        mes que viene. Una sala que recibió ocho más de las que quería, no.
      </p>

      <h2>Una pantalla, un anfitrión, y el anfitrión no juega</h2>
      <p>
        La decisión de estructura más fuerte que puedes tomar es que el anfitrión juzgue en
        lugar de competir. Elimina toda discusión sobre quién lo dijo primero, hace que
        siempre haya alguien mirando la sala y no el marcador, y te deja hacer lo que de
        verdad vuelve bueno un quiz: ajustar la dificultad sobre la marcha.
      </p>
      <p>
        Los anfitriones se resisten porque suena a quedarse sin jugar. En la práctica, el
        anfitrión tiene el mejor asiento. Ves el momento exacto en que el reconocimiento le
        cruza la cara a alguien, tres segundos antes de que pueda nombrar lo que está
        oyendo, y te toca decidir si lo dejas seguir.
      </p>
      <div className="callout">
        <p className="callout-title">Si el anfitrión quiere jugar</p>
        <p>
          Roten. Sé anfitrión durante las primeras diez canciones, pásale el dispositivo a
          quien vaya último en el marcador y deja que esa persona lleve las diez
          siguientes. Arregla dos problemas a la vez: al anfitrión le toca jugar, y a quien
          le está yendo peor le toca un descanso de que le vaya peor.
        </p>
      </div>

      <h2>Con este tamaño, las respuestas en voz alta les ganan a las escritas</h2>
      <p>
        Los quiz de bar usan hojas de respuestas porque cuarenta personas no pueden
        gritarle a un solo anfitrión. Ocho personas sí. Por debajo de más o menos una
        docena de jugadores, las respuestas gritadas son mejores sin discusión:
      </p>
      <ul>
        <li>
          <strong>Sin tiempos muertos.</strong> Las rondas por escrito tienen una pausa
          para contar puntos cada diez canciones en la que no pasa nada y la sala revisa
          el celular.
        </li>
        <li>
          <strong>Los casi aciertos son lo divertido.</strong> Alguien gritando el nombre
          de la banda equivocada con total seguridad es casi todo lo que la gente
          recuerda. Una hoja se traga eso.
        </li>
        <li>
          <strong>Sin discusiones de ortografía.</strong> Nadie tiene que resolver si
          &ldquo;Chilli Peppers&rdquo; cuenta.
        </li>
      </ul>
      <p>
        El costo es que dominan los que hablan rápido. Es un costo real, y se arregla en
        la sección sobre el puntaje, más abajo.
      </p>

      <h2>La persona que se las sabe todas</h2>
      <p>
        Todo grupo tiene una. Para la sexta canción, el resto de la sala ya entendió que
        no puede ganar y deja de intentarlo, y ese es el verdadero fracaso: no que alguien
        vaya ganando, sino que otras seis personas dejaron de jugar sin decirlo.
      </p>
      <p>Tres soluciones, ordenadas de la que menos a la que más se siente como un castigo:</p>
      <ol>
        <li>
          <strong>Dale un trabajo.</strong> Pídele que sea coanfitrión en la segunda mitad.
          Es más divertido lucir lo que uno sabe como comentario que como puntaje.
        </li>
        <li>
          <strong>Cambia la pregunta.</strong> Pasa a una ronda en la que cada quien
          aporta su propia playlist y la pregunta es &ldquo;de quién es esta
          canción&rdquo;. Un conocimiento enciclopédico de la música no te ayuda a
          adivinar que a tu colega le encanta Enya en secreto.
        </li>
        <li>
          <strong>Compensa con el formato, no con la persona.</strong> Una ronda de
          remontada en la que los puntos valen doble para todos los que van por debajo del
          líder es justa, es pública y no señala a nadie. Hay más de estas en{" "}
          <a href="/es/guides/music-quiz-scoring-rules">la guía de puntaje</a>.
        </li>
      </ol>
      <p>
        Lo que no funciona es una desventaja impuesta en privado. La gente se da cuenta, y
        se lee como lástima.
      </p>

      <h2>El sonido: la falla para la que nadie se prepara</h2>
      <p>
        Los previews están masterizados a volúmenes muy distintos, y la bocina de una
        laptop en una sala con diez personas hablando no alcanza. Dos minutos de
        preparación resuelven toda una noche de &ldquo;¿le puedes subir?&rdquo;:
      </p>
      <ul>
        <li>
          Usa una bocina de verdad. Cualquier bocina Bluetooth le gana a cualquier laptop.
          Conéctala <em>antes</em> de que llegue la gente: emparejarla frente al público es
          la forma más común de que una noche de quiz empiece mal.
        </li>
        <li>
          Ajusta el volumen con la canción más fuerte que encuentres, no con la primera.
          Después no lo toques.
        </li>
        <li>
          Si usas Bluetooth, cuenta con una fracción de segundo de retraso cuando arranca
          un fragmento. Inclúyela en tus tiempos en vez de pelear contra ella.
        </li>
        <li>
          Sienta a la gente de modo que nadie quede detrás de la bocina. Suena obvio; se
          hace mal todo el tiempo.
        </li>
      </ul>

      <h2>Acomoda la sala para que todos vean al anfitrión</h2>
      <p>
        La cara del anfitrión es la interfaz. La gente necesita ver si su respuesta se
        registró, y necesita ver el momento en que se revela la respuesta. Un semicírculo
        aproximado mirando al anfitrión, con la bocina detrás o a un lado, funciona. Una
        mesa larga en la que cuatro personas le están viendo la nuca a alguien, no.
      </p>

      <h2>Cinco errores que apagan una buena noche</h2>
      <ol>
        <li>
          <strong>Explicar las reglas durante cuatro minutos.</strong> Explica solo la
          primera ronda, en dos frases, y empieza. Las reglas que se aprenden jugando se
          quedan; las que se explican de entrada, no.
        </li>
        <li>
          <strong>Dejar que una canción suene demasiado.</strong> Si nadie la tiene en
          quince segundos, nadie la tiene. Revela, reacciona, sigue. La revelación es
          entretenimiento rápido; el silencio no.
        </li>
        <li>
          <strong>Anunciar el marcador después de cada canción.</strong> Cada tres o
          cuatro es más que suficiente. Actualizar el marcador todo el tiempo hace que se
          sienta como un trámite.
        </li>
        <li>
          <strong>Elegir una playlist que solo tú conoces.</strong> Tu gusto no es un
          ajuste de dificultad, es una exclusión. Consulta{" "}
          <a href="/es/guides/best-playlists-for-a-guess-the-song-game">cómo elegir una playlist</a>.
        </li>
        <li>
          <strong>No saber cómo termina.</strong> Di en voz alta el número de canciones al
          principio. Una partida con una meta a la vista tiene una última ronda por la que
          la gente se esfuerza; una sin meta simplemente se acaba cuando alguien se
          aburre.
        </li>
      </ol>

      <h2>Un orden de la noche que funciona</h2>
      <table>
        <thead>
          <tr>
            <th>Etapa</th>
            <th>Canciones</th>
            <th>Duración del fragmento</th>
            <th>Para qué sirve</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Calentamiento</td>
            <td>5</td>
            <td>15–30s</td>
            <td>Todos anotan algo. Nadie va perdiendo todavía.</td>
          </tr>
          <tr>
            <td>Principal</td>
            <td>10–15</td>
            <td>10s</td>
            <td>El juego de verdad. Rápido, competitivo.</td>
          </tr>
          <tr>
            <td>Remontada</td>
            <td>5</td>
            <td>10s</td>
            <td>Puntos dobles por debajo del líder. Vuelve a abrir la noche.</td>
          </tr>
          <tr>
            <td>Cierre</td>
            <td>3–5</td>
            <td>5s</td>
            <td>Corto y brutal. Termina en un pico, no apagándose.</td>
          </tr>
        </tbody>
      </table>
      <p>
        La forma importa más que los números: empieza generoso, aprieta en el medio,
        vuelve a abrir el marcador, termina rápido. Una noche que se va poniendo más
        difícil se siente como que va creciendo. Una noche con una sola dificultad se
        siente como una lista.
      </p>

      <h2>Ten un plan para una canción sin audio</h2>
      <p>
        Algunas canciones no tienen un fragmento disponible en ningún lado; es una
        limitación real de cómo funcionan los previews de música, explicada en{" "}
        <a href="/es/guides/why-spotify-previews-disappeared">este texto sobre lo que pasó con los previews de Spotify</a>.
        No te detengas a buscar la falla frente a la sala. Sáltala, di &ldquo;esa no
        sirve, la que sigue&rdquo; y mantén el ritmo. A la sala no le va a importar a
        menos que tú hagas que le importe.
      </p>
    </GuideShell>
  );
}
