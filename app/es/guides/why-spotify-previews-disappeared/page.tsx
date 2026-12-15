import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "why-spotify-previews-disappeared";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        Durante casi toda la última década, si querías reproducir un pedacito de una
        canción en una app web, la respuesta era fácil. La API de Spotify devolvía en cada
        canción un campo llamado <code>preview_url</code>: un enlace a un MP3 de 30
        segundos, sin autenticación para reproducirlo, de uso gratuito. Una cantidad
        enorme de pequeñas herramientas musicales se construyó sobre ese único campo.
      </p>
      <p>
        A finales de 2024 dejó de llegar. Esto es lo que medimos cuando fuimos a
        investigar, y lo que un juego musical tiene que hacer en su lugar.
      </p>

      <h2>Qué cambió</h2>
      <p>
        En noviembre de 2024 Spotify restringió un grupo de funciones de la Web API para
        las <strong>aplicaciones recién registradas</strong>. La lista incluía las
        recomendaciones, los datos de características de audio, las consultas de artistas
        relacionados, el acceso a las playlists editoriales del propio Spotify… y las
        URLs de vista previa de 30 segundos.
      </p>
      <p>
        El cambio no fue retroactivo para las aplicaciones que ya existían, y ese es el
        detalle que lo hizo tan confuso de diagnosticar. Las integraciones existentes
        siguieron funcionando. La documentación seguía describiendo el campo. Los
        tutoriales seguían usándolo. Las respuestas en los foros seguían recomendándolo.
        Pero cualquier aplicación registrada después de la fecha de corte recibía{" "}
        <code>null</code> donde antes estaba la URL, sin error y sin explicación: el campo
        sigue ahí en la respuesta, simplemente está vacío.
      </p>
      <p>
        Un null silencioso es más o menos la peor forma en que puede romperse una
        dependencia. No hay nada que atrapar, nada en los registros, ningún código de
        estado que revisar. La lista de canciones carga perfectamente y después no suena
        nada.
      </p>

      <h2>Qué medimos</h2>
      <p>
        Cuando nos topamos con esto, la primera hipótesis fue la obvia: un hueco de
        licencias, algunas canciones en algunas regiones. La disponibilidad de vistas
        previas siempre había sido irregular, así que una cobertura parcial parecía
        plausible. Lo comprobamos bien antes de construir alrededor de eso.
      </p>
      <p>
        Tomamos veinte canciones conocidas y populares y las pedimos mediante el flujo
        Client Credentials — el modo de servidor a servidor que usa una app cuando actúa
        por sí misma y no en nombre de un usuario con sesión iniciada — con cuatro
        códigos de mercado distintos, en una aplicación registrada después de la fecha de
        corte.
      </p>
      <div className="callout">
        <p className="callout-title">El resultado</p>
        <p>
          <strong>
            0 de 20 canciones devolvieron una URL de vista previa. En los cuatro mercados.
          </strong>{" "}
          No es un hueco de cobertura. No depende de la región. El campo simplemente
          nunca se llena para esta clase de aplicación.
        </p>
      </div>
      <p>
        Ese número resolvió de inmediato la cuestión de diseño. Un resultado parcial
        habría significado construir un respaldo para los huecos. Un cero limpio significa
        que el campo no puede ser una fuente en absoluto, y por eso el tipo de canción de
        este proyecto no lleva ningún campo <code>previewUrl</code>. Dejarlo como opcional
        habría invitado a alguien a echarle mano más adelante y redescubrir el null por
        las malas.
      </p>

      <h2>De dónde vienen ahora los fragmentos</h2>
      <p>
        La solución alternativa en la que coincidió el ecosistema es buscar la canción en
        un lugar completamente distinto, por nombre.
      </p>
      <p>
        Dos catálogos públicos todavía publican vistas previas de 30 segundos sin
        autenticación: <strong>la iTunes Search API</strong> y <strong>Deezer</strong>.
        Con el título y el artista de una canción tomados de Spotify, buscas en uno y, si
        eso falla, en el otro. Funciona. También es bastante más frágil que leer un campo,
        de tres maneras concretas.
      </p>

      <h3>El volumen es por canción, no por playlist</h3>
      <p>
        A Spotify se le pregunta por una playlist una sola vez. A iTunes y a Deezer hay
        que preguntarles por cada canción. Un juego de 50 canciones sin nada en caché son
        50 búsquedas separadas, y cada una puede necesitar varias consultas antes de que
        algo coincida: la diferencia entre una solicitud externa y un par de cientos. Los
        dos servicios limitan las solicitudes, así que cualquier app que haga esto a
        escala necesita una caché agresiva solo para mantenerse por debajo de sus topes.
      </p>

      <h3>Emparejar por nombre es de verdad difícil</h3>
      <p>
        Esta es la parte interesante. Buscar en un catálogo por título y artista suena
        trivial y está lleno de trampas:
      </p>
      <ul>
        <li>
          <strong>
            Los títulos comunes devuelven la canción más popular con ese nombre.
          </strong>{" "}
          Pídele a iTunes “Hello” sin artista y te puede salir una versión de canción
          infantil. Pide “Alone” y te sale Heart. Si un juego aceptara eso, pondría una
          canción y revelaría otra: un error que, para el jugador, se ve como que el
          juego simplemente está equivocado.
        </li>
        <li>
          <strong>
            La misma grabación aparece acreditada de forma distinta en catálogos
            distintos.
          </strong>{" "}
          Los artistas en alfabetos no latinos son aquí el punto más delicado. Una
          canción que Spotify lista bajo la artista 田馥甄 puede aparecer en iTunes como
          “Hebe Tien”, con el título también traducido. Una comparación estricta del
          nombre del artista rechaza el resultado correcto y no encuentra nada para todo
          un catálogo de música.
        </li>
        <li>
          <strong>
            Las remasterizaciones, las versiones en vivo, las ediciones para radio y los
            covers de karaoke
          </strong>{" "}
          coinciden de cerca con el título y son todos la grabación equivocada.
        </li>
      </ul>
      <p>
        El enfoque que aguanta es hacer preguntas cada vez más laxas, y subir el nivel de
        prueba a medida que la pregunta se afloja. Una consulta que incluye al artista
        puede confiar en el resultado, porque el catálogo ya usó esa señal. Una consulta
        que deja fuera al artista — el último recurso, donde el catálogo ordena puramente
        por popularidad — tiene que verificar al candidato de alguna otra forma, con un
        crédito que coincida o una duración que coincida, antes de aceptarlo.
      </p>

      <h3>“No existe vista previa” y “no pudimos comprobarlo” son respuestas distintas</h3>
      <p>
        El problema más sutil, y el que más probabilidades tiene de resolverse mal, es
        qué hacer con una falla.
      </p>
      <p>
        Si un catálogo responde limpiamente y no tiene nada, ese es un hecho duradero
        sobre la grabación: no existe fragmento, y mañana tampoco va a existir. Vale la
        pena recordarlo por mucho tiempo.
      </p>
      <p>
        Si la solicitud fue limitada, se agotó el tiempo de espera o nunca llegó, ese es
        un hecho sobre <em>quien hace la solicitud</em>, y es cierto durante más o menos
        un minuto. Tratar lo segundo como lo primero es la manera en que un momento de
        mucho tráfico deja una porción del catálogo marcada como silenciosa para siempre;
        un error que nunca se reproduce en las pruebas, porque la máquina de un
        desarrollador nunca es la que están limitando.
      </p>
      <p>
        También hay trampas al leer las fallas. iTunes señala la limitación con un{" "}
        <code>403</code> en lugar del <code>429</code> que esperarías, y Deezer puede
        devolver un error de cuota dentro del cuerpo de una respuesta <code>200</code>{" "}
        que por lo demás es exitosa. Leer solo el código de estado clasifica las dos
        cosas como “no se encontró ningún resultado”.
      </p>

      <h2>Qué significa esto cuando estás jugando</h2>
      <ul>
        <li>
          <strong>
            Algunas canciones no tienen fragmento en ningún lado y se van a saltar.
          </strong>{" "}
          No es un error y no hay ningún ajuste que lo arregle.
        </li>
        <li>
          <strong>La música popular tiene cobertura casi total.</strong> Los
          lanzamientos conocidos están en todos los catálogos. Los independientes poco
          conocidos, los lanzamientos regionales y las canciones muy nuevas son donde
          están los huecos.{" "}
          <Link href="/es/guides/best-playlists-for-a-guess-the-song-game">
            Elegir una playlist con esto en mente
          </Link>{" "}
          no cuesta nada y elimina casi todo el problema.
        </li>
        <li>
          <strong>Las URLs de los fragmentos caducan.</strong> Los archivos están en
          redes de distribución de contenido que los rotan, así que un enlace que
          funcionaba hace seis meses puede no funcionar hoy. Un fragmento que no arranca
          suele ser esto, y volver a resolverlo lo arregla.
        </li>
        <li>
          <strong>De vez en cuando un fragmento es la grabación equivocada.</strong> Un
          cover, una versión en vivo, u otra canción con el mismo título. Dado el
          problema de emparejamiento de arriba, esta es la tasa de error residual y no un
          descuido; si te topas con uno,{" "}
          <Link href="/es/contact">dinos qué canción</Link>, porque cada reporte es un caso
          concreto que arreglar.
        </li>
      </ul>

      <h2>La idea de fondo</h2>
      <p>
        Toda una categoría de pequeñas herramientas musicales se construyó sobre un campo
        conveniente en la API de una sola empresa, y ese campo desapareció con una nota
        en la documentación y sin mensaje de error. Lo que lo reemplazó no es una
        consulta, sino un problema de búsqueda, un problema de emparejamiento, un
        problema de caché y un problema de clasificación de fallas.
      </p>
      <p>
        Todo lo anterior se puede ver en el código fuente de este proyecto, que es
        público. Si estás construyendo algo parecido, probablemente sea una lectura más
        rápida que redescubrir el <code>403</code>.
      </p>
    </GuideShell>
  );
}
