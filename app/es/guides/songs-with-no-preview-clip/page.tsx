import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "songs-with-no-preview-clip";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        Cuarenta y nueve canciones de una playlist suenan bien y una está en silencio.
        Parece un error de lo que sea que estés usando, y a veces lo es; pero mucho más a
        menudo es un hecho estructural sobre de dónde salen los fragmentos de vista
        previa, y vale la pena entenderlo porque te dice con qué canciones esperar
        problemas antes de sentarte a jugar.
      </p>
      <p>
        Esto está escrito desde la experiencia de construir uno de estos juegos. Los
        detalles de abajo son cosas con las que nos topamos y tuvimos que arreglar, no
        consejos generales.
      </p>

      <h2>El fragmento no viene de Spotify</h2>
      <p>
        Empieza por aquí, porque todo lo demás se desprende de esto. La API de Spotify
        solía entregar un <code>preview_url</code> de treinta segundos para la mayoría de
        las canciones. A finales de 2024 dejó de hacerlo para las aplicaciones nuevas, y
        con las credenciales que puede conseguir una app pequeña sin inicio de sesión, el
        campo ahora llega vacío para prácticamente todo: medimos cero vistas previas en
        veinte canciones de cuatro mercados distintos antes de aceptar que no era un
        error de configuración.
      </p>
      <p>
        Así que un juego de adivinar basado en Spotify lee la <em>lista de canciones</em>{" "}
        de Spotify y luego va a buscar el audio a un lugar completamente distinto; en
        nuestro caso, primero la iTunes Search API y después Deezer. Lo que significa que
        la pregunta nunca es “¿Spotify tiene esta canción?”. Es{" "}
        <strong>
          “¿se puede lograr que un segundo catálogo esté de acuerdo en que su grabación es
          la misma grabación?”
        </strong>
        , y esa es una pregunta mucho más difícil.{" "}
        <a href="/es/guides/why-spotify-previews-disappeared">
          El relato completo de qué cambió y qué rompió.
        </a>
      </p>

      <h2>Cinco razones por las que una canción en particular no tiene fragmento</h2>

      <h3>1. De verdad no está en el otro catálogo</h3>
      <p>
        Canciones autopublicadas, material de sellos pequeños, lanzamientos regionales,
        episodios de pódcast archivados como música, y una cantidad sorprendente de
        música muy nueva. El catálogo de Spotify y el de iTunes son grandes y se
        superponen, pero no son idénticos. Con esta no hay nada que hacer.
      </p>

      <h3>2. El título no coincide por culpa de un calificador</h3>
      <p>
        Spotify guarda <code>Karma Police - Remastered 2011</code>. iTunes tiene la misma
        grabación como <code>Karma Police</code> a secas. Una comparación exacta no
        empareja ninguna de las dos, así que la búsqueda o falla o — peor — cae a una
        regla más laxa y elige otra canción del mismo artista. Es una de las causas más
        comunes y desde afuera es invisible: la canción está ahí, en los dos catálogos,
        con dos nombres.
      </p>
      <p>
        Las versiones en vivo, las ediciones para radio, las mezclas extendidas, las
        regrabaciones de ediciones deluxe y los créditos “(feat.)” que una plataforma
        incluye y la otra no hacen todos lo mismo.
      </p>

      <h3>3. El artista aparece acreditado de otra forma</h3>
      <p>
        Los catálogos en alfabetos no latinos son donde esto de verdad duele. Spotify
        acredita 小幸運 a 田馥甄; iTunes la devuelve como “A Little Happiness” de “Hebe
        Tien”. Las dos son correctas, ninguna coincide con la otra, y cualquier
        comparador lo bastante estricto para rechazar respuestas equivocadas va a
        rechazar esta también. Con las colaboraciones pasa lo mismo en menor escala: “The
        Beatles” contra “Beatles”, o una plataforma que lista tres artistas invitados
        donde la otra lista uno.
      </p>

      <h3>4. Había un fragmento, y la URL caducó</h3>
      <p>
        Los fragmentos de vista previa son archivos en una red de distribución de
        contenido, y esas direcciones rotan. Una canción que sonaba el mes pasado puede
        estar en silencio hoy sin que nada de la canción haya cambiado. Por eso un juego
        bien hecho guarda lo suficiente para volver a resolver un fragmento en lugar de
        solo guardar la dirección en caché; pero si estás usando algo que no lo hace, una
        respuesta vieja en caché es una respuesta permanente.
      </p>

      <h3>5. No hay nada mal y te están limitando las solicitudes</h3>
      <p>
        La que más importa y la que menos se parece a sí misma. Las búsquedas de
        fragmentos son por canción y no por playlist, así que un juego de cincuenta
        canciones son cincuenta solicitudes separadas a un servicio de terceros; y las
        apps alojadas comparten sus direcciones de salida, de modo que desde el lado del
        catálogo toda una base de usuarios se ve como un solo cliente muy ruidoso.
      </p>
      <p>
        Una solicitud limitada y una canción sin fragmento se ven idénticas a menos que
        la app se cuide de distinguirlas. Nosotros publicamos una versión que no lo
        hacía: cada falla se guardaba en caché como “esta canción no tiene vista previa”
        durante una semana, así que un minuto de limitación en hora pico dejaba una
        porción del catálogo marcada como silenciosa por siete días. Nunca se reprodujo
        en las pruebas, porque la dirección de una laptop nunca es la que están
        limitando.
      </p>

      <div className="callout">
        <p className="callout-title">Cómo distinguir la causa cinco de las demás</p>
        <p>
          Si varias canciones seguidas se quedan calladas, es la limitación o un problema
          de red, no el catálogo. Los huecos del catálogo están dispersos. Una racha de
          fallas consecutivas es casi siempre que le están negando el acceso a la app.
          Espera un par de minutos e inténtalo de nuevo.
        </p>
      </div>

      <h2>La falla que es peor que el silencio</h2>
      <p>
        Un fragmento que falta es evidente y apenas molesto. La falla que de verdad hace
        daño es el fragmento <em>equivocado</em>: el audio suena, todos adivinan, y la
        tarjeta de respuesta dice otra cosa.
      </p>
      <p>
        Pasa porque una búsqueda que no encuentra una coincidencia exacta se va volviendo
        cada vez más laxa, y la pregunta más laxa — el título sin ningún artista — se
        responde por popularidad. Pídele a iTunes “Hello” sin ninguna otra restricción y
        te puede salir la canción infantil de Pinkfong. Pide “Alone” y te sale Heart. Pide
        “Hello Adele” y el segundo resultado es una banda tributo cuya canción tiene el
        título exactamente correcto, que es justo lo que saca a flote una búsqueda
        ordenada por popularidad.
      </p>
      <p>
        La defensa es exigir que cualquier candidato emparejado de forma laxa coincida
        con el original en algo que la búsqueda no aportó: la duración, o un crédito que
        nombre a los mismos artistas. Un candidato cuya duración está a cincuenta segundos
        de la canción de Spotify es un cover, y la grabación que querías es aquella en la
        que el reloj coincide.
      </p>
      <p>
        Si estás jugando y un fragmento claramente no corresponde a la respuesta, eso fue
        lo que pasó. Sáltalo en lugar de discutirlo, y no des puntos por la canción que
        sonó en realidad.
      </p>

      <h2>Qué hacer como anfitrión</h2>
      <ol>
        <li>
          <strong>Salta y sigue.</strong> Una canción en silencio te cuesta quince
          segundos. Ponerte a depurarla en plena fiesta te cuesta la sala.
        </li>
        <li>
          <strong>Prueba la playlist una vez antes de que llegue la gente.</strong> No
          entera: empieza un juego, pasa por ocho o diez canciones, y mira si los
          silencios están dispersos o agrupados. Dos minutos, y te dice qué playlist
          usar.
        </li>
        <li>
          <strong>Prefiere grabaciones de estudio conocidas.</strong> No por razones
          musicales: son las grabaciones con más probabilidad de existir en los dos
          catálogos con nombres compatibles. Los catálogos antiguos llenos de
          remasterizaciones, los álbumes en vivo y los lanzamientos regionales son donde
          se concentran los huecos.{" "}
          <a href="/es/guides/best-playlists-for-a-guess-the-song-game">
            Más sobre cómo elegir una playlist que se juegue bien.
          </a>
        </li>
        <li>
          <strong>Ten lista una segunda playlist.</strong> El seguro más barato que hay.
          Si la primera resulta estar medio en silencio, cambias en vez de terminar la
          noche.
        </li>
        <li>
          <strong>O juega sin fragmentos.</strong> <Link href="/">Ponlas en orden</Link>, en la
          página de inicio, reparte cuatro canciones por ronda para que la sala las ordene
          por año de lanzamiento, y no reproduce nada; así que una canción sin fragmento
          en ningún lado no le cuesta nada.
        </li>
      </ol>
      <p>
        Si la que falla es la playlist entera y no canciones sueltas, ese es otro
        problema con cuatro causas comunes, y tres de ellas las puedes arreglar desde la
        página en la que estás:{" "}
        <a href="/es/guides/spotify-playlist-not-working">
          por qué tu playlist de Spotify no carga
        </a>
        .
      </p>
    </GuideShell>
  );
}
