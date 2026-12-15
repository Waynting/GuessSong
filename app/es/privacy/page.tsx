import type { Metadata } from "next";
import { contentMetadata } from "@/lib/content-locale";
import Link from "next/link";
import { ArticleShell } from "@/components/article-shell";
import { CONTACT_EMAIL } from "@/lib/contact";
import { POLICY_LAST_UPDATED_ES } from "@/lib/legal";

export const metadata: Metadata = contentMetadata({
  path: "/privacy",
  locale: "es",
  title: "Política de privacidad",
  description:
    "Qué guarda GuessSong, qué no, y qué terceros participan. GuessSong no tiene cuentas ni inicio de sesión: el estado del juego vive en tu propio navegador.",
  cardTitle: "Política de privacidad — GuessSong",
});

export default function EsPrivacyPage() {
  return (
    <ArticleShell
      eyebrow="Legal"
      title="Política de privacidad"
      lede="GuessSong no tiene cuentas, inicio de sesión ni perfiles de usuario. Esta página describe exactamente qué sí se guarda, por cuánto tiempo y quién más participa."
      meta={`Última actualización: ${POLICY_LAST_UPDATED_ES} · Operado por GuessSong · ${CONTACT_EMAIL}`}
      locale="es"
      backHref="/"
    >
      <div className="callout">
        <p className="callout-title">La versión corta</p>
        <p>
          Nunca te preguntamos quién eres. Tu juego —playlist, nombres de los jugadores,
          puntajes— lo guarda tu propio navegador y desaparece cuando cierras la pestaña.
          Para que no tengas que volver a escribirlos la próxima vez, la página de
          configuración conserva en ese mismo dispositivo el enlace de tu última playlist y
          los nombres de los jugadores, y &ldquo;Empezar de cero&rdquo; los borra; no se nos
          envían. Lo único que llega a un servidor es un enlace de playlist (para leer su
          lista de canciones), el título y el artista de una canción (para encontrar un
          fragmento de audio) y, si usas «La playlist de cada uno», una sala que se borra
          sola en cuestión de horas. Google AdSense y Google Analytics funcionan en este
          sitio y establecen sus propias cookies.
        </p>
      </div>

      <h2>Quiénes somos</h2>
      <p>
        GuessSong (&ldquo;nosotros&rdquo;, &ldquo;el sitio&rdquo;) es un juego de fiesta
        gratuito y de código abierto publicado en <code>www.guessong.app</code>. El código
        fuente es público en{" "}
        <a href="https://github.com/Waynting/GuessSong" target="_blank" rel="noopener noreferrer">
          github.com/Waynting/GuessSong
        </a>
        , así que cada afirmación de esta página se puede comprobar contra el código que la
        cumple. Para cualquier pregunta sobre privacidad, escribe a{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>No tenemos cuentas</h2>
      <p>
        No hay registro, inicio de sesión, contraseña ni paso de autorización de Spotify.
        No conocemos tu nombre, tu correo electrónico ni tu identidad en Spotify, porque el
        sitio nunca los pide y no tiene dónde ponerlos. No hay base de datos de usuarios.
      </p>

      <h2>Lo que se queda en tu navegador</h2>
      <p>
        Un juego en curso se guarda en el <strong>almacenamiento de sesión</strong> de tu
        dispositivo: un espacio por pestaña que el navegador vacía cuando la cierras.
        Contiene las canciones tomadas de la playlist que pegaste, los nombres de los
        jugadores que escribiste, la duración del fragmento que elegiste y los puntajes del
        momento. Nunca se nos transmite.
      </p>
      <p>
        El sitio también usa el <strong>almacenamiento local</strong> para preferencias
        pequeñas, como si ya viste las notas de la versión actual. Borrar los datos de
        navegación de este sitio elimina ambos.
      </p>
      <p>
        La página de configuración guarda una cosa más en el almacenamiento local, para que
        un anfitrión que vuelve no empiece con el formulario vacío:{" "}
        <strong>la última configuración</strong>. Son los nombres de los jugadores que
        escribiste, el enlace y el nombre de la última playlist que jugaste y de hasta
        cinco recientes, y tus ajustes: duración del fragmento, número de canciones y modo
        de juego. Se escribe en ese dispositivo cuando empieza un juego y se lee ahí mismo
        cuando vuelves a abrir la página de configuración. No se nos envía y no podemos
        verla; un enlace de playlist llega a nuestro servidor solo cuando presionas Empezar
        el juego con él, como se describe más abajo. Los nombres y las playlists que otras
        personas aportan en «La playlist de cada uno» no se conservan de esta manera.{" "}
        <strong>Empezar de cero</strong>, arriba del formulario, lo borra todo, y conviene
        presionarlo en un dispositivo compartido.
      </p>

      <h2>Lo que llega a nuestros servidores</h2>
      <h3>Consultas de playlists</h3>
      <p>
        Cuando pegas un enlace de playlist de Spotify, ese enlace se envía a nuestro
        servidor, que le pide a la Web API pública de Spotify el nombre de la playlist y su
        lista de canciones. Usamos el flujo <em>Client Credentials</em> de Spotify, que
        autentica a <em>esta aplicación</em> y no a ti: a Spotify nunca se le dice quién
        pregunta, y nunca obtenemos acceso a tu cuenta de Spotify, a tu biblioteca ni a tu
        historial de reproducción. La lista de canciones resultante se guarda en caché de
        nuestro lado durante unas horas, indexada por el id de la playlist, para que una
        playlist popular no se consulte una y otra vez.
      </p>

      <h3>Búsquedas de fragmentos de audio</h3>
      <p>
        Spotify dejó de entregar fragmentos de vista previa para la mayoría de las
        canciones a finales de 2024, así que por cada canción el sitio envía el{" "}
        <strong>título de la canción y el nombre del artista</strong> a la iTunes Search
        API y, si ahí no aparece nada, a Deezer, para localizar una vista previa de 30
        segundos. Solo se envían el título y el artista. El resultado se guarda en caché
        por id de canción, incluidos los resultados de &ldquo;no existe vista
        previa&rdquo;.
      </p>

      <h3>Salas de «La playlist de cada uno»</h3>
      <p>
        Si creas una sala para que otras personas envíen playlists desde sus celulares,
        guardamos —en un almacén temporal de clave-valor— el código de la sala, los nombres
        visibles que escriben los jugadores y las listas de canciones tomadas de las
        playlists que envían. Este registro lleva una fecha de vencimiento desde el momento
        en que se crea y se elimina automáticamente cuando esa fecha pasa; además está
        pensado para consumirse una sola vez, cuando el anfitrión empieza el juego. Escribe
        un apodo en lugar de tu nombre legal si prefieres no aparecer en él.
      </p>

      <h3>Salas de timbre</h3>
      <p>
        El Modo Timbre funciona sobre Cloudflare Durable Objects y conserva, solo mientras
        dura la sala, los nombres de los jugadores que están en ella y quién presionó
        primero. Nada sobrevive a la sala.
      </p>

      <h3>Límites de uso y prevención de abusos</h3>
      <p>
        Para evitar que un solo visitante agote las cuotas compartidas que tenemos con
        Spotify e iTunes, nuestro servidor cuenta las solicitudes por{" "}
        <strong>dirección IP</strong> en una ventana fija y corta. Lo que se guarda es un
        contador asociado a una clave derivada de la dirección, que dura lo que dura esa
        ventana (minutos) y luego desaparece. No construimos perfiles con él ni lo usamos
        para identificar a nadie.
      </p>

      <h3>Registros del servidor</h3>
      <p>
        Nuestro proveedor de alojamiento, Vercel, guarda registros estándar de las
        solicitudes (fecha y hora, ruta, estado de la respuesta, dirección IP, agente de
        usuario) como parte de la operación del servicio. Vercel los conserva según su
        propia política y se usan únicamente para depuración y seguridad.
      </p>

      <h2>Contar, no rastrear</h2>
      <p>
        Mantenemos un conjunto pequeño de contadores agregados —cuántos juegos se
        empezaron, cuántas personas llegaron desde un enlace compartido— como simples
        números por día. Son totales sin ningún identificador asociado y no se pueden
        rastrear hasta una persona o un dispositivo.
      </p>

      <h2>Terceros, cookies y publicidad</h2>
      <p>
        En este sitio funcionan tres servicios de Google, y cada uno establece sus propias
        cookies o identificadores similares según su propia política:
      </p>
      <ul>
        <li>
          <strong>Google AdSense</strong> sirve la publicidad de este sitio. Google y sus
          socios pueden usar cookies para mostrar anuncios basados en tus visitas
          anteriores a este y a otros sitios web.
        </li>
        <li>
          <strong>Google Analytics 4</strong> nos da estadísticas de uso agregadas: páginas
          vistas, qué funciones se usan, qué errores ocurren. Los motivos de las fallas se
          registran como categorías fijas, nunca como texto sin procesar, de modo que nada
          de lo que pegas o escribes se reenvía a Analytics.
        </li>
        <li>
          <strong>Google Fonts</strong> sirve las dos tipografías que usa el sitio.
        </li>
      </ul>
      <p>
        El uso de cookies publicitarias por parte de Google le permite a Google y a sus
        socios mostrarte anuncios basados en tu visita a este sitio y a otros sitios de
        internet. Puedes desactivar la publicidad personalizada en la{" "}
        <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">
          Configuración de anuncios de Google
        </a>
        , o desactivar el uso de cookies de otros proveedores para publicidad personalizada
        en{" "}
        <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
          aboutads.info/choices
        </a>
        . El tratamiento de datos que hace el propio Google se describe en su página de{" "}
        <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
          privacidad y condiciones
        </a>
        .
      </p>
      <p>
        También dependemos de Spotify, Apple (iTunes Search), Deezer, Vercel, Upstash y
        Cloudflare, como se describió arriba. No vendemos ni compartimos información
        personal, y aquí no hay información personal que vender.
      </p>

      <h2>Visitantes del EEE, el Reino Unido y Suiza</h2>
      <p>
        Cuando se requiere una base legal, nos apoyamos en el{" "}
        <strong>interés legítimo</strong> para el tratamiento técnico que hace funcionar el
        juego (consultas de playlists y de fragmentos, límites de uso, registros del
        servidor), y en el <strong>consentimiento</strong> para las cookies de publicidad y
        de analítica, que se recoge mediante el mecanismo de consentimiento de Google donde
        corresponde. Tienes derecho a acceder a tus datos personales, rectificarlos,
        eliminarlos, restringir su tratamiento u oponerte a él, y a presentar una
        reclamación ante tu autoridad de control local. Como no tenemos cuentas, en la
        mayoría de los casos no hay nada registrado que devolver; pero escríbenos y te
        diremos exactamente eso.
      </p>

      <h2>Visitantes de California</h2>
      <p>
        No vendemos información personal ni la compartimos para publicidad conductual entre
        contextos, según definen esos términos la CCPA/CPRA. Para ejercer cualquier derecho
        de la CCPA, contáctanos en la dirección que aparece más abajo.
      </p>

      <h2>Menores</h2>
      <p>
        GuessSong es un juego para público general y no está dirigido a menores de 13 años.
        No recopilamos a sabiendas información personal de menores. Si crees que un menor
        envió información personal a través de una sala de «La playlist de cada uno»,
        avísanos y la eliminaremos; y ten en cuenta que, de todos modos, estas salas vencen
        solas en cuestión de horas.
      </p>

      <h2>Cambios a esta política</h2>
      <p>
        Si esta política cambia de manera sustancial, la fecha al inicio de la página
        cambia con ella. Las notas de versión del sitio, enlazadas en el pie de página,
        registran cuándo.
      </p>

      <h2>Contacto</h2>
      <p>
        Preguntas, solicitudes y reclamos:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Hay más sobre cómo
        escribirnos en la <Link href="/es/contact">página de contacto</Link>.
      </p>

      <div className="article-cta">
        <p>No hay nada en qué registrarse. Pega una playlist y juega.</p>
        <Link href="/" className="cta-primary">
          Empezar un juego →
        </Link>
      </div>
    </ArticleShell>
  );
}
