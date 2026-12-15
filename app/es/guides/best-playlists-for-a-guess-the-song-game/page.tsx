import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "best-playlists-for-a-guess-the-song-game";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        La playlist que pondrías en una fiesta y la playlist que sirve para un juego de
        adivinar canciones casi nunca son la misma. Una playlist de fiesta busca fluidez:
        tonalidades que combinan, un tempo que va subiendo, ninguna transición brusca. Una
        playlist de quiz busca lo contrario: canciones que no tienen nada que ver entre sí
        y que llegan en un orden que nadie puede anticipar.
      </p>
      <p>
        Así puedes saber, antes de que empiece el juego, si la que elegiste va a funcionar.
      </p>

      <h2>La única propiedad que de verdad importa</h2>
      <p>
        Una canción sirve para un quiz si <strong>la mayoría de la sala puede nombrarla y
        una parte de la sala no</strong>. Eso es todo. Las dos mitades sostienen el juego.
      </p>
      <p>
        Si nadie puede nombrarla, la ronda es tiempo muerto: quince segundos de una canción,
        caras en blanco y una revelación ante la que nadie reacciona. Si <em>todos</em>{" "}
        pueden nombrarla, ya no es un quiz sino una carrera, y las carreras premian a quien
        habla más rápido y no a quien más sabe.
      </p>
      <p>
        En la práctica, busca una playlist en la que tú reconozcas algo así como{" "}
        <strong>entre el 70 y el 80 por ciento</strong> de las canciones. Por debajo de eso,
        elegiste algo demasiado oscuro para la sala. Por encima del 90, elegiste una lista
        de grandes éxitos, que está bien durante cinco minutos y aburre durante treinta.
      </p>

      <h2>Apunta a lo que comparten, no a tu gusto</h2>
      <p>
        El error que comete casi todo anfitrión primerizo es elegir una playlist que le
        encanta. Tu gusto es algo estrecho y específico que tardó años en formarse. En una
        sala de ocho personas, es una playlist con la que siete van a perder.
      </p>
      <p>
        Lo que buscas es el <em>terreno común</em>: la música que este grupo en particular
        comparte. Dos maneras confiables de encontrarlo:
      </p>
      <ul>
        <li>
          <strong>La edad, no el género.</strong> Un grupo de personas que fueron
          adolescentes más o menos en la misma época comparte mucho más que un grupo en el
          que todos dicen que les gusta el indie. &ldquo;De 2008 a 2014&rdquo; es mejor
          filtro que cualquier etiqueta de género.
        </li>
        <li>
          <strong>Dónde sonaba la música, no qué música era.</strong> Las canciones de las
          que no había escapatoria —en la radio, en los comerciales, en una película que
          todos vieron— superan por mucho a las canciones queridas por la crítica. Lo que
          estás poniendo a prueba es la omnipresencia.
        </li>
      </ul>

      <h2>Formas de playlist que funcionan casi siempre</h2>
      <h3>Una década, muchos géneros</h3>
      <p>
        Una tajada amplia de una sola década es el formato más sólido que existe. Todos en
        la sala tienen de dónde agarrarse en algún punto, y el salto entre géneros evita
        que las canciones seguidas se confundan entre sí. &ldquo;Los 90&rdquo; le gana
        siempre a &ldquo;rock de los 90&rdquo;.
      </p>

      <h3>Canciones con unos primeros cinco segundos inconfundibles</h3>
      <p>
        Una playlist hecha de canciones con comienzos inconfundibles —un riff concreto, un
        patrón de batería, un sintetizador que se reconoce al instante— aguanta fragmentos
        mucho más cortos, y es con los fragmentos cortos que el juego se pone emocionante.
        Si estás armando una playlist a mano, este es el criterio de selección que más
        rinde.
      </p>

      <h3>Bandas sonoras</h3>
      <p>
        Las bandas sonoras de películas y series son discretamente excelentes. Cruzan
        generaciones, traen una capa extra de reconocimiento (quien no puede nombrar la
        canción puede nombrar la escena) y generan las discusiones que hacen buena una
        ronda.
      </p>

      <h3>Una playlist de las listas de éxitos locales</h3>
      <p>
        Si la sala comparte un país, una playlist con los éxitos nacionales es una gran
        elección que las listas internacionales no van a igualar. Además esquiva un
        problema más sutil: las canciones populares en un mercado están mucho mejor
        representadas en los catálogos de previews de los que estos juegos sacan sus
        fragmentos.
      </p>

      <h2>Formas que decepcionan</h2>
      <ul>
        <li>
          <strong>Mezclas algorítmicas hechas para ti.</strong> Todo lo que se genera a
          partir de lo que escucha una sola persona es, por definición, una lista de cosas
          que solo esa persona conoce bien.
        </li>
        <li>
          <strong>Playlists de un solo artista.</strong> Las canciones menos conocidas son
          invisibles para todos menos para los fans y, después de ocho canciones del mismo
          artista, cada fragmento suena igual al anterior.
        </li>
        <li>
          <strong>Ambient, lo-fi, clásica, estándares de jazz.</strong> Música maravillosa,
          formato imposible de adivinar. Para empezar, la mayor parte no tiene un título
          que la gente conozca.
        </li>
        <li>
          <strong>Lanzamientos muy recientes.</strong> Una canción necesita seis meses de
          saturación antes de que se pueda esperar que una sala la nombre.
        </li>
        <li>
          <strong>Álbumes en vivo y remixes.</strong> La intro es la parte que la gente
          reconoce, y las versiones en vivo y los remixes la cambian por otra cosa.
        </li>
      </ul>

      <h2>Las restricciones técnicas, en breve</h2>
      <p>
        Dos de ellas deciden si una playlist funciona antes de que el gusto entre siquiera
        en juego:
      </p>
      <ul>
        <li>
          <strong>Tiene que ser pública, y tiene que ser tuya o de alguien, no de
          Spotify.</strong> Las playlists editoriales de Spotify (las que arma el propio
          Spotify, con identificadores que empiezan por <code>37i9</code>) no pueden ser
          leídas por aplicaciones de terceros de ninguna manera. Es la razón más común por
          la que una playlist no carga. Copia las canciones a una playlist tuya y
          funciona.{" "}
          <a href="/es/guides/spotify-playlist-not-working">Aquí está la guía completa de solución de problemas.</a>
        </li>
        <li>
          <strong>Las canciones conocidas tienen más probabilidad de tener un fragmento
          reproducible.</strong> Los juegos como este buscan previews de 30 segundos en
          catálogos públicos de música, y la cobertura es más escasa para lanzamientos
          oscuros, sellos independientes regionales y cualquier cosa con un título poco
          común. Una playlist de canciones conocidas es una playlist en la que suenan casi
          todas. <a href="/es/guides/why-spotify-previews-disappeared">Por qué es así</a>{" "}
          es toda una historia aparte.
        </li>
      </ul>

      <h2>Tamaño: menos canciones de las que crees</h2>
      <p>
        No necesitas una playlist grande. En una partida suenan de 20 a 50 canciones,
        elegidas al azar, así que una playlist de 60 canciones y una de 600 dan una noche
        igual de variada; la diferencia es que la pequeña la revisaste de verdad y la
        grande está llena de canciones que olvidaste que tenía.
      </p>
      <p>
        <strong>Entre 50 y 150 canciones</strong> es el punto ideal. Suficientes para que
        el sorteo se sienta impredecible, y lo bastante pocas para repasar la lista antes y
        borrar las cuatro canciones que van a apagar la sala.
      </p>

      <h2>Una revisión de dos minutos antes de empezar</h2>
      <ol>
        <li>Abre la playlist y repasa los títulos. ¿Reconoces más o menos tres de cada cuatro?</li>
        <li>¿Hay más de tres canciones de un mismo artista? Recórtalas.</li>
        <li>¿Las canciones abarcan al menos dos décadas, o una década y varios géneros?</li>
        <li>¿Es pública, y la hiciste tú, o la hizo alguien que conoces?</li>
        <li>
          ¿La persona con menos confianza musical de la sala acertaría al menos unas
          cuantas? Si no, amplíala. Esa persona es la que decide si el juego es divertido.
        </li>
      </ol>

      <h2>O deja que la sala la arme</h2>
      <p>
        La playlist más confiable para un grupo concreto es la que hizo ese grupo. Si cada
        quien envía la suya y las listas se combinan, el resultado queda por definición
        centrado en lo que la sala comparte, y viene con una pregunta mejor: no &ldquo;qué
        canción es esta&rdquo; sino{" "}
        <a href="/es/guides/mixed-playlist-mode-guide">&ldquo;de quién es esta canción&rdquo;</a>.
      </p>
    </GuideShell>
  );
}
