import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "mixed-playlist-mode-guide";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        Un quiz musical estándar hace una sola pregunta: qué canción es esta. Es una buena
        pregunta, pero tiene un techo: gana la persona que más música conoce, y después de
        dos rondas todos en la sala saben quién es.
      </p>
      <p>
        La playlist de cada uno (Mixed Playlist Mode) hace una pregunta distinta. Cada
        quien aporta su propia playlist, las listas se combinan en un solo conjunto y la
        ronda pasa a ser: <strong>¿de la playlist de quién salió esto?</strong> Esa
        pregunta no tiene expertos. Tu amigo que puede nombrar cualquier lado B de 1997 no
        tiene idea de que la persona al otro lado de la mesa lleva una década escuchando a
        Enya en silencio.
      </p>

      <h2>Por qué la pregunta es mejor</h2>
      <ul>
        <li>
          <strong>Nadie puede estudiar para ella.</strong> La respuesta no está en la
          música, está en las personas, y todos en la sala tienen más o menos el mismo
          acceso a eso.
        </li>
        <li>
          <strong>Cada canción es de alguien.</strong> En un quiz normal, una canción que
          nadie conoce es tiempo muerto. Aquí es la ronda más interesante de la noche,
          porque alguien tiene que hacerse cargo de ella.
        </li>
        <li>
          <strong>Produce la revelación.</strong> El momento en que aparece un nombre junto
          a una canción y la sala se voltea a mirar a esa persona es de lo que la gente
          habla después. La revelación de un título no ha logrado eso ni una sola vez.
        </li>
        <li>
          <strong>Funciona con pocos.</strong> Cuatro personas bastan. Un quiz convencional
          necesita seis o más para sentirse como un evento.
        </li>
      </ul>

      <h2>Dos maneras de reunir las playlists</h2>

      <h3>Pasar este celular</h3>
      <p>
        El dispositivo del anfitrión da la vuelta a la sala. Cada persona escribe su nombre
        y pega el enlace de su playlist, y luego lo pasa. Una confirmación enmascarada
        muestra que se agregó una playlist sin revelar lo que tiene, para que la siguiente
        persona no pueda espiar.
      </p>
      <p>
        Ideal para: una mesa de cuatro a seis, todos en el mismo lugar, sin enredarse con
        códigos. No necesita nada más que el único dispositivo en el que ya corre el
        juego.
      </p>

      <h3>Sala con código QR</h3>
      <p>
        El anfitrión crea una sala y recibe un código corto y un código QR. Cada quien lo
        escanea en su propio celular, envía su propia playlist y va apareciendo en la
        pantalla del anfitrión a medida que llega. Nadie instala nada: es una página web.
      </p>
      <p>
        Ideal para: más de seis personas, grupos repartidos por una sala y cualquiera que
        no quiera entregarle su celular desbloqueado a siete personas. También es mucho más
        rápido: todos envían a la vez en lugar de uno tras otro.
      </p>
      <div className="callout">
        <p className="callout-title">Las salas caducan a propósito</p>
        <p>
          Una sala vive unas pocas horas y está pensada para usarse una sola vez, cuando el
          anfitrión empieza el juego. Es deliberado: nada de la noche debería durar más que
          la noche. Si estás preparando todo con mucha anticipación, crea la sala cuando la
          gente llegue de verdad, no la noche anterior.
        </p>
      </div>

      <h2>Qué pasa con las canciones</h2>
      <p>Una vez que están las playlists, pasan tres cosas antes de que suene el primer fragmento:</p>
      <ol>
        <li>
          <strong>Muestreo.</strong> Cada playlist aporta una parte del conjunto, así que
          quien envió 800 canciones no ahoga a quien envió 40. Traer una playlist más
          grande no es una ventaja.
        </li>
        <li>
          <strong>Eliminación de duplicados.</strong> Las canciones que aparecen en más de
          una playlist se funden en una sola. Esto importa para que sea justo —una canción
          que eligieron tres personas haría imposible responder &ldquo;de quién es&rdquo;—
          y las coincidencias se conservan, porque resultan ser la parte interesante al
          final.
        </li>
        <li>
          <strong>Mezcla.</strong> El conjunto se ordena al azar, así que los aportes no
          llegan en bloques. Si cuatro canciones seguidas son obviamente de la misma
          persona, adivinar deja de ser adivinar.
        </li>
      </ol>

      <h2>Cómo se puntúa</h2>
      <p>
        Los 3 puntos de siempre por el título y 1 por el álbum se mantienen, con{" "}
        <strong>2 puntos por decir correctamente de la playlist de quién salió la canción</strong>.
      </p>
      <p>
        Dos es el peso correcto. Con menos, nadie se molesta; con más, la música en sí se
        vuelve un número secundario. Además tiene una propiedad útil como mecanismo de
        remontada: está disponible en todas y cada una de las rondas, incluidas aquellas en
        las que nadie tiene idea de qué canción es, así que un jugador que va atrás en
        títulos siempre tiene cómo volver a meterse.{" "}
        <Link href="/es/guides/music-quiz-scoring-rules">Aquí hay más variantes de puntaje.</Link>
      </p>

      <h2>Cómo lograr un buen conjunto</h2>
      <ul>
        <li>
          <strong>Pide una playlist honesta, no una curada.</strong> La instrucción que
          funciona es &ldquo;manda la que de verdad escuchas&rdquo;. Quien arma una
          playlist para el juego envía lo que quiere que lo vean escuchando, y eso es a la
          vez más difícil de adivinar y mucho menos gracioso.
        </li>
        <li>
          <strong>De cincuenta a cien canciones por persona es más que suficiente.</strong>{" "}
          Con el muestreo, una playlist enorme no compra nada.
        </li>
        <li>
          <strong>Solo playlists públicas, y no las de Spotify.</strong> Las playlists
          editoriales no pueden ser leídas por aplicaciones de terceros.{" "}
          <Link href="/es/guides/spotify-playlist-not-working">Por qué, y qué hacer en su lugar.</Link>
        </li>
        <li>
          <strong>Los apodos están bien.</strong> Lo que alguien escriba es lo que ve la
          sala.
        </li>
      </ul>

      <h2>Cómo leer la tarjeta de gusto</h2>
      <p>
        Al final puedes guardar una tarjeta para compartir (la Taste Card) que resume lo
        que reveló el conjunto combinado. Trae tres cosas que vale la pena entender:
      </p>
      <ul>
        <li>
          <strong>Canciones en común</strong>: las canciones que
          aparecieron en más de una playlist. Es el terreno común de la sala, calculado y
          no adivinado, y suele ser la parte a la que la gente le toma captura.
        </li>
        <li>
          <strong>Gusto más raro</strong>: la persona cuyos
          aportes a la sala le costó más ubicar. Vale la pena leerlo como un cumplido, diga
          lo que diga quien lo recibe.
        </li>
        <li>
          <strong>Más popular</strong>: el promedio de popularidad
          más alto entre las canciones enviadas. También es un cumplido, y nadie lo toma
          como tal.
        </li>
      </ul>
      <p>
        Al final también puedes copiar toda la lista de canciones combinada, con cada
        canción atribuida a quien la trajo. Es una playlist buena de verdad —es la
        intersección de una sala de personas que se caen bien— y es la razón principal por
        la que los grupos juegan este modo dos veces.
      </p>

      <h2>Cuándo no usarlo</h2>
      <p>
        Necesita un grupo que se conozca al menos un poco. &ldquo;De quién es esta
        canción&rdquo; no es una pregunta que puedas hacer la primera noche de un retiro
        de trabajo en el que nadie se conoce. Para esos casos, empieza con una{" "}
        <Link href="/es/guides/best-playlists-for-a-guess-the-song-game">playlist de una época compartida</Link>{" "}
        y guarda esto para la segunda ronda, cuando la gente ya se sepa los nombres.
      </p>
    </GuideShell>
  );
}
