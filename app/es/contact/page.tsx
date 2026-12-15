import type { Metadata } from "next";
import { contentMetadata } from "@/lib/content-locale";
import Link from "next/link";
import { ArticleShell } from "@/components/article-shell";
import { CONTACT_EMAIL, REPORT_PROBLEM_MAILTO } from "@/lib/contact";

export const metadata: Metadata = contentMetadata({
  path: "/contact",
  locale: "es",
  title: "Contacto",
  description:
    "Cómo escribirle a la persona que mantiene GuessSong: errores, playlists que no cargan, reclamos de derechos, solicitudes de privacidad y prensa.",
  cardTitle: "Contacta a GuessSong",
});

const GITHUB_URL = "https://github.com/Waynting/GuessSong";

export default function EsContactPage() {
  return (
    <ArticleShell
      eyebrow="Contacto"
      title="Escríbenos"
      lede="GuessSong lo mantiene una sola persona. El correo le llega directamente: no hay cola de tickets ni un bot de por medio."
      meta={`Correo ${CONTACT_EMAIL} · Normalmente se responde en unos días`}
      locale="es"
      backHref="/"
    >
      <div className="callout">
        <p className="callout-title">Correo</p>
        <p>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> — la dirección para todo
          lo que sigue. Por favor, escribe en inglés o en chino.
        </p>
      </div>

      <h2>Una playlist no carga</h2>
      <p>
        Revisa primero la{" "}
        <Link href="/es/guides/spotify-playlist-not-working">guía de solución de problemas</Link>
        : cubre las cuatro causas que explican casi todos los reportes, y tres de ellas las
        puedes arreglar en diez segundos. Si no es ninguna de esas, envíanos el enlace de
        la playlist y el mensaje exacto que te mostró el sitio.
      </p>

      <h2>Una canción sonó con el audio equivocado</h2>
      <p>
        El juego busca los fragmentos en iTunes y Deezer por título y artista, y de vez en
        cuando gana un cover o una canción con el mismo título. Dinos la canción y la
        playlist y veremos por qué falló la coincidencia. Incluye lo que escuchaste en
        realidad: esa es la parte que identifica la coincidencia equivocada.
      </p>

      <h2>Errores y pedidos de funciones</h2>
      <p>
        Usa{" "}
        <a href={REPORT_PROBLEM_MAILTO}>el enlace para reportar un problema</a>, o abre un
        issue en{" "}
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        . Los issues son públicos y se atienden más rápido, porque la discusión queda junto
        al código. Datos que ayudan: qué dispositivo y navegador, cuántos jugadores, si era
        una sola playlist o «La playlist de cada uno», y qué esperabas que pasara.
      </p>

      <h2>Solicitudes de privacidad</h2>
      <p>
        Las solicitudes de acceso, rectificación, eliminación u oposición van a la misma
        dirección. Conviene saberlo antes de escribir: aquí no hay cuentas, así que en casi
        todos los casos no hay nada registrado sobre ti que podamos devolver o borrar. La{" "}
        <Link href="/es/privacy">Política de privacidad</Link> detalla las pocas
        excepciones y cuánto dura cada una.
      </p>

      <h2>Titulares de derechos y solicitudes de retiro</h2>
      <p>
        GuessSong no aloja, almacena ni distribuye ningún audio. Enlaza a fragmentos de
        vista previa publicados por iTunes y Deezer y los reproduce en el navegador, y lee
        de Spotify los metadatos públicos de las playlists. Si crees que algo en este sitio
        infringe tus derechos, escribe a{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> con:
      </p>
      <ul>
        <li>la identificación de la obra en cuestión;</li>
        <li>la URL exacta de este sitio donde aparece;</li>
        <li>tus datos de contacto y el fundamento de tu reclamo;</li>
        <li>
          una declaración de que eres titular de los derechos o tienes autorización para
          actuar en su nombre.
        </li>
      </ul>
      <p>Actuamos con prontitud ante las solicitudes fundadas.</p>

      <h2>Prensa, y usar GuessSong en algún lugar</h2>
      <p>
        Con gusto respondemos preguntas de periodistas, y con gusto vemos que docentes,
        organizadores de eventos y líderes de equipo usen el juego: no hace falta permiso
        ni hay licencia que pedir. Si lo vas a usar en algo más grande que la sala de una
        casa, lee primero la sección 3 de los <Link href="/es/terms">Términos</Link> sobre
        la ejecución pública; esa parte te corresponde a ti, no a nosotros.
      </p>

      <h2>Contribuir</h2>
      <p>
        Todo el proyecto tiene licencia MIT y está abierto en{" "}
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          github.com/Waynting/GuessSong
        </a>
        . Los pull requests son bienvenidos, y también una estrella si el juego se la ganó.
      </p>

      <div className="article-cta">
        <p>O sáltate el correo y juega una ronda.</p>
        <Link href="/" className="cta-primary">
          Empezar un juego →
        </Link>
      </div>
    </ArticleShell>
  );
}
