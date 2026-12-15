import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "spotify-playlist-not-working";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        Una playlist que no carga es lo que más seguido sale mal en un juego basado en
        Spotify, y casi siempre pasa en el peor momento posible: ocho personas
        sentándose, el anfitrión pegando un enlace, y nada.
      </p>
      <p>
        La buena noticia es que las causas son pocas y se pueden distinguir. En nuestra
        experiencia, cuatro de ellas explican casi todo, y tres se arreglan en menos de un
        minuto. Recorre esta lista en orden.
      </p>

      <h2>1. Es una de las playlists del propio Spotify</h2>
      <p>
        Esta es, por mucho, la causa principal, y sorprende a todo el mundo, porque esas
        playlists son las más visibles de la app.
      </p>
      <p>
        Las playlists creadas por el propio Spotify — Today&rsquo;s Top Hits,
        Descubrimiento semanal, RapCaviar, All Out 2000s, todas las playlists “This Is”,
        la mayoría de las mezclas por estado de ánimo y género de la página de explorar —{" "}
        <strong>no pueden ser leídas por aplicaciones de terceros de ninguna manera</strong>.
        A finales de 2024 Spotify restringió el acceso a su catálogo editorial para las
        aplicaciones recién registradas, y las solicitudes de esas playlists ahora
        vuelven como “no encontrada”, aunque la playlist evidentemente existe y la estás
        viendo.
      </p>
      <div className="callout">
        <p className="callout-title">Cómo reconocer una en dos segundos</p>
        <p>
          Mira el id de la playlist en el enlace. Si empieza con <code>37i9</code>, es una
          playlist editorial de Spotify y ninguna app de terceros puede cargarla:
          <br />
          <code>open.spotify.com/playlist/<strong>37i9</strong>dQZF1DXcBWIGoYBM5M</code>
        </p>
      </div>
      <p>
        <strong>El arreglo, que toma unos treinta segundos:</strong> abre la playlist en
        Spotify, selecciona todas las canciones, agrégalas a una playlist nueva tuya, haz
        pública esa playlist, y usa su enlace. Una copia que pertenece a una cuenta de
        usuario normal se lee perfectamente. Las canciones son idénticas.
      </p>
      <p>
        También es una buena excusa para recortarla. Una playlist de éxitos copiada suele
        quedar mejor para un quiz después de borrar las diez canciones que nadie en tu
        sala va a conocer:{" "}
        <Link href="/es/guides/best-playlists-for-a-guess-the-song-game">más sobre eso aquí</Link>.
      </p>

      <h2>2. La playlist es privada, o solo colaborativa</h2>
      <p>
        Una playlist tiene que ser pública para que la vea una app que no inició sesión
        como tú. Esto agarra desprevenida a la gente porque una playlist privada igual
        genera un enlace para compartir perfectamente normal: el enlace te funciona a ti,
        porque tienes la sesión iniciada como su dueño, y le falla a todos y a todo lo
        demás.
      </p>
      <p>
        <strong>El arreglo:</strong> en Spotify, abre la playlist, usa el menú de los tres
        puntos, y elige la opción de hacerla pública. En el celular el texto cambia un
        poco según la versión, pero siempre está en ese menú. Después vuelve a copiar el
        enlace, y dale unos segundos, porque el cambio no siempre es instantáneo.
      </p>
      <p>
        Ten en cuenta que “colaborativa” no es lo mismo que “pública”. Una playlist
        colaborativa que no sea también pública sigue sin poder leerse.
      </p>

      <h2>3. Es el tipo de enlace equivocado</h2>
      <p>
        Spotify tiene varias formas de compartir y no todas producen la URL de una
        playlist. Las que fallan:
      </p>
      <ul>
        <li>
          <strong>Un enlace de canción.</strong> <code>/track/…</code> es una sola
          canción, no un <code>/playlist/…</code>; fíjate en ese segmento de la ruta.
          GuessSong te lo dice, en vez de decir solo que el enlace está mal. Agrega la
          canción a una playlist tuya y usa esa, o pega en su lugar la página del artista,
          que pone sus diez canciones más populares.
        </li>
        <li>
          <strong>Una carpeta.</strong> Las carpetas agrupan playlists en la app de
          escritorio y no son playlists en sí. No hay nada que compartir.
        </li>
        <li>
          <strong>Un enlace cortado.</strong> El id de una playlist tiene exactamente 22
          letras y dígitos. Si el final del enlace se perdió al copiarlo de un chat, lo
          que queda ya no es una playlist.
        </li>
      </ul>
      <p>
        <strong>Cómo se ve un enlace que funciona:</strong>
        <br />
        <code>https://open.spotify.com/playlist/3cEYpjA9oz9GiPac4AsH4n</code>
      </p>
      <p>
        Todo lo que va después de un <code>?</code> son parámetros de seguimiento y se
        puede dejar o quitar; no cambia nada. Tampoco cambia nada un segmento de idioma en
        el medio (<code>open.spotify.com/intl-ja/playlist/…</code>), que el reproductor
        web agrega fuera de Estados Unidos.
      </p>
      <p>
        Cuatro formas que parecen incorrectas y no lo son, al menos aquí:
      </p>
      <ul>
        <li>
          <strong>Un enlace de artista.</strong> <code>/artist/…</code> pone las diez
          canciones más populares del artista en donde estás: un juego corto, o una ronda
          del juego de ordenar si sus años están bien repartidos. Antes se rechazaba;
          desde noviembre de 2026 carga.
        </li>
        <li>
          <strong>Un enlace de álbum.</strong> <code>/album/…</code> se juega como una
          playlist: pégalo y el juego se arma con las canciones del álbum. (Antes se
          rechazaba; si te dijeron que copiaras las canciones a una playlist, ya no hace
          falta.) Lo único que no puede hacer es el juego de Ponlas en orden, porque
          todas las canciones comparten el año de lanzamiento del álbum.
        </li>
        <li>
          <strong>Un URI de Spotify.</strong> <code>spotify:playlist:…</code> es el
          formato interno de la app de escritorio y no una dirección web. GuessSong lo
          lee; muchas otras herramientas no, así que si alguna lo rechaza, usa el enlace
          web.
        </li>
        <li>
          <strong>Una URL corta de <code>spotify.link</code>.</strong> Algunos menús de
          compartir del celular entregan una redirección en lugar de la dirección real.
          GuessSong la sigue por ti. Si dice que no pudo abrir el enlace corto, es una
          falla pasajera de nuestro lado y no un enlace malo: inténtalo de nuevo, o abre
          el enlace corto en un navegador y copia la dirección a la que llega.
        </li>
      </ul>

      <h2>4. Límite de solicitudes, y cómo distinguirlo</h2>
      <p>
        Esta es de otra naturaleza que las tres primeras, y confundirla con ellas es lo
        que más tiempo hace perder.
      </p>
      <p>
        Spotify limita la frecuencia con la que una aplicación puede llamar a su API, y
        el límite se aplica a{" "}
        <strong>la aplicación en su conjunto, no a ti</strong>. Así que si mucha gente
        está empezando juegos al mismo tiempo, una playlist que está perfectamente bien
        puede ser rechazada durante un rato. El problema no es tu enlace, y volver a
        pegarlo no va a ayudar.
      </p>
      <p>
        Una app bien hecha te dirá la diferencia de forma explícita en lugar de mostrar
        un error genérico: que te digan que revises si tu playlist es pública cuando
        siempre lo fue es la manera en que un anfitrión termina pasando diez minutos
        cambiando ajustes que nunca estuvieron mal. Si ves un mensaje de que el servicio
        está ocupado o con un tiempo de espera, es esto.
      </p>
      <p>
        <strong>El arreglo:</strong> espera uno o dos minutos e inténtalo de nuevo. De tu
        lado no hay nada que cambiar. Las playlists que ya se cargaron hace poco suelen
        seguir funcionando todo el tiempo, así que si tienes una playlist de respaldo que
        usaste antes, probablemente arranque igual.
      </p>

      <h2>Causas menos frecuentes que conviene conocer</h2>
      <ul>
        <li>
          <strong>
            La playlist está vacía, o tiene menos canciones de las que el juego necesita.
          </strong>{" "}
          Los archivos locales de una playlist no cuentan: no están en los servidores de
          Spotify y son invisibles para cualquier API.
        </li>
        <li>
          <strong>Restricciones por región.</strong> Una playlist armada por completo con
          canciones no disponibles en el mercado que consulta la app puede volver como si
          estuviera vacía.
        </li>
        <li>
          <strong>De las playlists muy grandes se toma una muestra.</strong> Las
          playlists de miles de canciones normalmente se leen solo hasta un tope: unos
          cientos de canciones, tomadas de toda la lista. Para un juego de 30 canciones
          esto no cambia nada, pero es la razón por la que una playlist de 4,000
          canciones no tarda un minuto en cargar.
        </li>
        <li>
          <strong>
            La playlist fue eliminada, o el dueño la hizo privada después de compartirla.
          </strong>{" "}
          El enlace sobrevive; la playlist no.
        </li>
      </ul>

      <h2>Otro problema: cargó, pero hay canciones sin audio</h2>
      <p>
        Si la playlist cargó bien y el juego corre pero algunas canciones están en
        silencio o se saltan, nada de lo anterior aplica. Ese es el problema de los
        fragmentos de vista previa, y tiene una causa que no está relacionada: Spotify
        dejó de dar URLs de vista previa de 30 segundos a las aplicaciones nuevas, así
        que ahora los juegos buscan los fragmentos en otro lado y la cobertura no es
        total.
      </p>
      <p>
        <Link href="/es/guides/why-spotify-previews-disappeared">
          Qué pasó en realidad, y qué medimos
        </Link>{" "}
        es la historia completa. La versión corta: elige canciones conocidas y la tasa de
        acierto es muy alta.
      </p>

      <h2>Referencia rápida</h2>
      <table>
        <thead>
          <tr>
            <th>Síntoma</th>
            <th>Causa más probable</th>
            <th>Arreglo</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>No encontrada, pero la playlist claramente existe</td>
            <td>Playlist editorial (<code>37i9…</code>)</td>
            <td>Copia las canciones a una playlist pública tuya</td>
          </tr>
          <tr>
            <td>No encontrada, y es tu propia playlist</td>
            <td>Privada</td>
            <td>Hazla pública y vuelve a copiar el enlace</td>
          </tr>
          <tr>
            <td>Rechazada de inmediato como inválida</td>
            <td>Enlace de canción, o un enlace cortado</td>
            <td>Usa una URL <code>/playlist/</code>, <code>/album/</code> o <code>/artist/</code></td>
          </tr>
          <tr>
            <td>Antes funcionaba, ahora falla</td>
            <td>Límite de solicitudes</td>
            <td>Espera un minuto; no cambies nada</td>
          </tr>
          <tr>
            <td>Carga, pero las canciones están en silencio</td>
            <td>No hay fragmento de vista previa disponible</td>
            <td>Prefiere canciones conocidas</td>
          </tr>
        </tbody>
      </table>
    </GuideShell>
  );
}
