import type { Metadata } from "next";
import { contentMetadata } from "@/lib/content-locale";
import Link from "next/link";
import { ArticleShell } from "@/components/article-shell";
import { CONTACT_EMAIL } from "@/lib/contact";
import { POLICY_LAST_UPDATED_ES } from "@/lib/legal";

export const metadata: Metadata = contentMetadata({
  path: "/terms",
  locale: "es",
  title: "Términos de uso",
  description:
    "Los términos que aceptas al usar GuessSong: qué es el juego, qué no es, cómo se relaciona con Spotify, iTunes y Deezer, y los límites del servicio.",
  cardTitle: "Términos de uso — GuessSong",
});

export default function EsTermsPage() {
  return (
    <ArticleShell
      eyebrow="Legal"
      title="Términos de uso"
      lede="GuessSong es un juego de fiesta gratuito y de código abierto que se ofrece tal cual. Estos son los términos que aceptas al usarlo."
      meta={`Última actualización: ${POLICY_LAST_UPDATED_ES} · ${CONTACT_EMAIL}`}
      locale="es"
      backHref="/"
    >
      <h2>1. Qué es este servicio</h2>
      <p>
        GuessSong es un juego de fiesta gratuito que funciona en el navegador. Le das el
        enlace de una playlist pública de Spotify; lee la lista de canciones de esa
        playlist, encuentra un fragmento corto de vista previa disponible públicamente para
        cada canción y reproduce esos fragmentos para que las personas en la sala adivinen
        los títulos. No hay nada que instalar, ninguna cuenta que crear y ningún cobro.
      </p>
      <p>
        Al usar el sitio aceptas estos términos. Si no estás de acuerdo con ellos, no uses
        el sitio.
      </p>

      <h2>2. No somos Spotify</h2>
      <p>
        <strong>
          GuessSong es un proyecto independiente. No está afiliado a Spotify AB, Apple
          Inc. ni Deezer S.A., ni cuenta con su respaldo, patrocinio o certificación.
        </strong>{" "}
        Spotify, iTunes y Deezer son marcas de sus respectivos titulares y se usan aquí
        únicamente para describir de dónde lee el juego.
      </p>
      <p>
        El sitio lee los metadatos públicos de las playlists a través de la Web API pública
        de Spotify, y los fragmentos de vista previa a través de la iTunes Search API
        pública y de la API pública de Deezer. No descarga, almacena, aloja ni redistribuye
        ninguna música. Los fragmentos se transmiten directamente desde el proveedor que
        los aloja, y a esa reproducción se le aplican los términos de cada proveedor. No
        eliminamos, eludimos ni interferimos con ninguna medida de protección técnica.
      </p>

      <h2>3. Uso aceptable</h2>
      <p>Aceptas no:</p>
      <ul>
        <li>
          usar el sitio con ningún fin ilícito, ni de ninguna manera que infrinja los
          derechos de otra persona;
        </li>
        <li>
          enviar un enlace de playlist que no tengas derecho a compartir, ni enviar
          contenido ilícito, abusivo o de odio, incluso en los nombres visibles que se
          escriben en una sala de «La playlist de cada uno», que los demás jugadores verán;
        </li>
        <li>
          automatizar solicitudes, extraer datos de forma automatizada o enviar solicitudes
          de cualquier otro modo en un volumen que degrade el servicio para otras personas,
          ni intentar eludir los límites de uso que existen para evitar justamente eso;
        </li>
        <li>
          intentar obtener acceso no autorizado al sitio, a su infraestructura o a las
          salas creadas por otros anfitriones, incluso adivinando códigos de sala;
        </li>
        <li>
          usar el sitio para reproducir, ejecutar o distribuir música de una manera que
          requiera una licencia que no tienes. Una noche de juegos privada entre amigos y
          una ejecución pública no son lo mismo, y solo tú sabes cuál de las dos estás
          organizando.
        </li>
      </ul>

      <h2>4. Salas y contenido enviado por los jugadores</h2>
      <p>
        «La playlist de cada uno» permite que otras personas envíen enlaces de playlists y
        nombres visibles a una sala que tú organizas. Ese contenido pertenece a quien lo
        envió; no reclamamos su propiedad y no lo moderamos. Las salas son temporales y
        vencen automáticamente. Si aparece algo inapropiado en una sala, el anfitrión puede
        simplemente detener el juego; y la sala se borrará sola de todos modos.
      </p>

      <h2>5. Disponibilidad, y las cosas que fallan</h2>
      <p>
        El servicio se ofrece{" "}
        <strong>&ldquo;tal cual&rdquo; y &ldquo;según disponibilidad&rdquo;</strong>, sin
        garantías de ningún tipo, expresas o implícitas, incluidas las de comerciabilidad,
        idoneidad para un fin determinado y no infracción. En concreto, y para ser honestos
        sobre las fallas que ya conocemos:
      </p>
      <ul>
        <li>
          algunas canciones no tienen fragmento de vista previa en ningún lado y se
          saltarán, así que una playlist puede reproducir menos canciones de las que
          contiene;
        </li>
        <li>
          las playlists editoriales de Spotify no se pueden leer en absoluto, y las
          playlists privadas o restringidas por región fallarán;
        </li>
        <li>
          los servicios externos de los que depende este sitio imponen sus propios límites
          de uso, y cuando rechazan una solicitud, el juego también lo hará;
        </li>
        <li>
          podemos cambiar, suspender o discontinuar cualquier parte del servicio en
          cualquier momento, sin previo aviso.
        </li>
      </ul>
      <p>
        No garantizamos que el servicio sea ininterrumpido, oportuno, seguro ni libre de
        errores.
      </p>

      <h2>6. Limitación de responsabilidad</h2>
      <p>
        En la máxima medida que permita la ley, GuessSong y quienes lo mantienen no son
        responsables de ningún daño indirecto, incidental, especial, consecuente o
        punitivo, ni de ninguna pérdida de datos, ganancias o reputación comercial, que
        surja de tu uso del servicio o de la imposibilidad de usarlo. Como el servicio se
        ofrece sin costo, nuestra responsabilidad total acumulada frente a ti se limita al
        monto que hayas pagado por él, que es nada.
      </p>
      <p>
        Nada en estos términos excluye ni limita la responsabilidad que legalmente no puede
        excluirse ni limitarse, incluida la responsabilidad por muerte o lesiones
        personales causadas por negligencia, o por fraude.
      </p>

      <h2>7. El código y su licencia</h2>
      <p>
        El código fuente de GuessSong se publica bajo la licencia MIT en{" "}
        <a href="https://github.com/Waynting/GuessSong" target="_blank" rel="noopener noreferrer">
          github.com/Waynting/GuessSong
        </a>
        . Esa licencia rige el código. No otorga ningún derecho sobre el nombre GuessSong,
        sobre la música que reproduce el juego ni sobre ningún servicio de terceros con el
        que se comunica el código; y son estos términos, no la licencia, los que rigen tu
        uso del sitio alojado.
      </p>

      <h2>8. Privacidad y publicidad</h2>
      <p>
        La <Link href="/es/privacy">Política de privacidad</Link> forma parte de estos
        términos y describe qué guarda el sitio y qué terceros participan. Este sitio
        incluye publicidad servida por Google AdSense.
      </p>

      <h2>9. Cambios</h2>
      <p>
        Podemos actualizar estos términos. La fecha al inicio de esta página registra
        cuándo cambiaron por última vez, y seguir usando el sitio después de un cambio
        significa que aceptas los términos actualizados.
      </p>

      <h2>10. Contacto</h2>
      <p>
        Preguntas sobre estos términos, o un reclamo de derechos sobre cualquier cosa de
        este sitio: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Respondemos
        con prontitud a las solicitudes de retiro fundadas; consulta la{" "}
        <Link href="/es/contact">página de contacto</Link> para saber qué incluir.
      </p>

      <div className="article-cta">
        <p>Hasta aquí el papeleo. El juego es más divertido.</p>
        <Link href="/" className="cta-primary">
          Empezar un juego →
        </Link>
      </div>
    </ArticleShell>
  );
}
