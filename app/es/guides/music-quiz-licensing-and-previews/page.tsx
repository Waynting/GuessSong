import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "music-quiz-licensing-and-previews";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        Casi nadie que organiza un quiz musical en la sala de su casa necesita pensar en
        licencias. Casi todos los que organizan uno en un bar, un salón de clases, una
        oficina o un club ya tienen la pregunta resuelta por alguien más. Los casos
        incómodos están entre esos dos, y lo útil es saber en cuál estás antes de planear
        una noche alrededor de eso.
      </p>

      <div className="callout">
        <p className="callout-title">Esto es orientación, no asesoría legal</p>
        <p>
          Las licencias de música son ley nacional más contrato privado, y ambos varían
          según el país y cambian con el tiempo. Lo que sigue es un mapa de las preguntas
          y de quién las responde, para que sepas qué preguntar. Para cualquier cosa que
          involucre dinero o un local, pregúntale al local y a la sociedad de gestión
          colectiva que corresponda en tu país.
        </p>
      </div>

      <h2>Las tres preguntas distintas</h2>
      <p>
        La gente las junta en una sola y luego se confunde, porque las respuestas apuntan
        en direcciones distintas.
      </p>
      <ol>
        <li>
          <strong>¿Es esto una ejecución pública?</strong> Poner música grabada ante una
          reunión que no es tu hogar ni tu círculo social cercano se considera en general
          una ejecución pública en la mayoría de las jurisdicciones, y la ejecución
          pública requiere licencia.
        </li>
        <li>
          <strong>¿Quién tiene esa licencia?</strong> Casi siempre el local, no tú. Bares,
          restaurantes, hoteles, escuelas, gimnasios y la mayoría de los lugares de
          trabajo tienen licencias generales de las sociedades de gestión colectiva
          justamente para que quienes están adentro no tengan que pensar en esto.
        </li>
        <li>
          <strong>¿Lo permiten los términos del servicio que estás usando?</strong> Una
          pregunta aparte, regida por un contrato y no por la ley de derechos de autor, y
          la que la gente casi nunca revisa.
        </li>
      </ol>
      <p>
        La tercera pregunta es por la que vale la pena leer el resto de esta página,
        porque es donde la respuesta es menos intuitiva.
      </p>

      <h2>Dónde entran las sociedades de gestión colectiva</h2>
      <p>
        La música grabada lleva en general dos derechos que hay que cubrir para la
        ejecución pública: el de la composición y el de la grabación. En la mayoría de los
        países, una o dos organizaciones cobran por ellos en nombre de los titulares de
        derechos y venden licencias generales que cubren todo el uso de catálogo de un
        local.
      </p>
      <table>
        <thead>
          <tr>
            <th>Dónde</th>
            <th>A quién preguntar</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Reino Unido</strong></td>
            <td>PPL PRS (una licencia conjunta que cubre ambos derechos)</td>
          </tr>
          <tr>
            <td><strong>Estados Unidos</strong></td>
            <td>ASCAP, BMI, SESAC, GMR: composiciones; las grabaciones dependen del uso</td>
          </tr>
          <tr>
            <td><strong>Otros países</strong></td>
            <td>
              Casi todos los países tienen un equivalente. Busca el nombre de tu país más
              “sociedad de gestión colectiva”.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        En la práctica, esto queda así: <strong>si eres un invitado en un local con
        licencia, la licencia es de ellos y te cubre.</strong> Si el local eres tú —estás
        organizando una noche de quiz en un espacio que administras, o cobrando la
        entrada—, la pregunta es tuya y deberías estar hablando directamente con la
        sociedad en lugar de leer una página como esta.
      </p>

      <h2>Reuniones privadas</h2>
      <p>
        Un quiz en casa para los amigos es el caso que en realidad tiene todo el mundo, y
        es el que no genera controversia: poner música en una reunión social privada en tu
        propia casa no es a lo que apuntan las licencias de ejecución pública. Nadie va a
        venir por tu sala.
      </p>
      <p>
        Los bordes se vuelven más borrosos a medida que la reunión es menos privada: una
        fiesta grande en un salón alquilado, un evento benéfico, un evento público
        anunciado a desconocidos. La prueba útil no es la cantidad de asistentes, sino si
        el grupo es de verdad un círculo social privado. Si lo estás anunciando, cobrando
        por él o haciéndolo en un espacio que reservaste, trátalo como público y pregúntale
        al local qué licencias tiene.
      </p>

      <h2>Qué es en realidad un preview de treinta segundos</h2>
      <p>
        Esta es la parte específica de cómo funcionan estas aplicaciones, y donde la
        suposición habitual se equivoca en las dos direcciones.
      </p>
      <p>
        Los servicios de música publican fragmentos promocionales cortos a través de sus
        API públicas de búsqueda; Apple y Deezer lo hacen, y Spotify lo hacía. Existen
        para que puedas escuchar una muestra de algo antes de decidir si lo escuchas, y
        los términos de las API suelen permitir usarlos con ese fin{" "}
        <em>promocional</em>, a menudo con condiciones: atribución, enlaces de vuelta a la
        tienda, no descargar ni redistribuir el archivo, no construir algo que sustituya
        al servicio mismo.
      </p>
      <p>
        De ahí se siguen dos cosas, y son las útiles:
      </p>
      <ul>
        <li>
          <strong>Un preview no es una licencia para ejecutar la canción en público.</strong>{" "}
          Los términos de la API y el derecho de ejecución son preguntas que no tienen
          relación. Usar un fragmento obtenido legalmente en un local con licencia está
          bien; usarlo en un evento público sin licencia no pasa a estar bien porque el
          fragmento haya salido de una API oficial.
        </li>
        <li>
          <strong>Un fragmento corto tampoco es automáticamente uso justo ni una excepción legal.</strong>{" "}
          “Menos de treinta segundos está permitido” es folclor. No existe una duración por
          debajo de la cual el uso quede permitido automáticamente, en ninguna
          jurisdicción importante. En la práctica, los fragmentos cortos suelen estar bien
          por razones que no tienen nada que ver con un número mágico.
        </li>
      </ul>
      <p>
        La razón por la que los juegos se construyen sobre API de previews y no sobre
        canciones completas es más mundana que cualquiera de las dos: los previews son lo
        que un servicio de verdad le entrega a una aplicación sin que haya un inicio de
        sesión del usuario ni un acuerdo comercial.{" "}
        <a href="/es/guides/why-spotify-previews-disappeared">
          Lo que pasó cuando uno de ellos dejó de hacerlo.
        </a>
      </p>

      <h2>Tres situaciones, tres respuestas</h2>
      <table>
        <thead>
          <tr>
            <th>Estás</th>
            <th>Qué hacer</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>En casa con amigos</strong></td>
            <td>Nada. Juega.</td>
          </tr>
          <tr>
            <td><strong>En un bar, una oficina, una escuela o un gimnasio</strong></td>
            <td>
              Pregúntale a quien administre el espacio si tiene una licencia de música.
              Casi seguro que sí, y es una conversación de treinta segundos.
            </td>
          </tr>
          <tr>
            <td><strong>Organizando un evento público o con entrada paga</strong></td>
            <td>
              Contacta a la sociedad de gestión colectiva de tu país antes de planear la
              noche. Este es el caso en el que equivocarse tiene un costo.
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Dos cosas que no son lo mismo que las licencias</h2>
      <p>
        <strong>Los términos de uso de los servicios de streaming.</strong> Las
        suscripciones para consumidores son en general solo para uso personal, lo cual es
        una restricción contractual entre tú y el servicio. De los negocios que ponen
        música se espera normalmente que usen un servicio comercial de música ambiental.
        Esto es independiente de las licencias de ejecución, y las dos cosas pueden
        aplicar a la vez.
      </p>
      <p>
        <strong>Grabar o transmitir tu quiz.</strong> Una noche de quiz publicada en una
        plataforma de video es otro uso distinto, con sus propias reglas, y es donde la
        detección automática de contenido te va a encontrar sin importar nada de lo que
        dice esta página. Si vas a grabar, da por hecho que la música que aparece es un
        problema y planea en función de eso.
      </p>
      <p>
        Con la cuestión del papeleo resuelta, lo demás es simplemente organizar una buena
        noche:{" "}
        <a href="/es/guides/how-to-host-a-music-quiz-night">cómo organizar una noche de quiz musical</a>{" "}
        cubre la mecánica y, si tu quiz es a distancia y no en una sala,{" "}
        <a href="/es/guides/music-quiz-over-video-call">
          la guía para videollamadas
        </a>{" "}
        se ocupa de un conjunto de problemas completamente distinto.
      </p>
    </GuideShell>
  );
}
