import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "music-quiz-for-large-groups";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        Un quiz musical que funciona de maravilla para ocho personas no escala a treinta
        con solo agregar veintidós sillas. Se rompe —siempre, y en los mismos tres
        lugares—, y las roturas son estructurales, no cuestión de que el anfitrión se
        esfuerce más.
      </p>
      <p>
        La buena noticia es que las tres tienen la misma solución, y no es la primera que
        se les ocurre a la mayoría de los anfitriones.
      </p>

      <h2>Qué se rompe en realidad</h2>
      <p>
        <strong>Nadie alcanza a oír quién respondió.</strong> Con ocho personas, una voz se
        distingue de las demás. Con veinticinco, cuatro personas gritan el mismo título en
        medio segundo y el anfitrión adivina el orden. Cada punto otorgado se vuelve una
        pequeña injusticia, y después de la cuarta la sala deja de tomarse el marcador en
        serio.
      </p>
      <p>
        <strong>La mayoría de la gente no responde nunca.</strong> Este es el que mata. En
        una sala grande, las mismas cinco o seis personas seguras de sí mismas se llevan
        casi todo, y las otras veinte pasan la noche como público. No están aburridas de la
        música: están aburridas porque no tienen por dónde entrar al juego.
      </p>
      <p>
        <strong>El marcador se vuelve un trámite.</strong> Veinticinco puntajes
        individuales son una hoja de cálculo, no una fiesta. Leerlo en voz alta toma
        noventa segundos y nadie puede retener su propia posición en la cabeza, así que
        nadie sabe si le está yendo bien, y todo el marco competitivo deja de funcionar sin
        hacer ruido.
      </p>

      <h2>La solución son los equipos, y por mucho</h2>
      <p>
        Los anfitriones suelen intentar arreglar el primer problema: timbres, manos
        levantadas, una regla estricta de uno a la vez. Ayuda un poco y no hace nada por
        los otros dos.
      </p>
      <p>
        Los equipos arreglan los tres a la vez. Reducen veinticinco voces que responden a
        cinco, lo que vuelve a hacer posible el trabajo del anfitrión. Les dan a los veinte
        callados un lugar donde aportar en el que lo que está en juego es una conversación
        con tres personas y no una declaración ante toda la sala. Y cinco puntajes son un
        marcador que una persona puede retener en la cabeza.
      </p>
      <p>Los tamaños que funcionan:</p>
      <ul>
        <li>
          <strong>13–20 personas: equipos de tres o cuatro.</strong> De cuatro a cinco
          equipos. Lo bastante pequeños para que todos en el equipo hablen.
        </li>
        <li>
          <strong>20–35 personas: equipos de cuatro o cinco.</strong> De cinco a siete
          equipos. Con más de siete equipos vuelves a un marcador que nadie puede seguir.
        </li>
        <li>
          <strong>35 o más: equipos de cinco o seis, y rondas más cortas.</strong> Además,
          un segundo anfitrión, solo para vigilar una mitad de la sala.
        </li>
      </ul>
      <p>
        <strong>Nunca pases de seis por equipo.</strong> Con siete, los dos más callados
        dejan de hablar incluso dentro de su propio equipo, lo que reproduce el problema
        original un nivel más abajo.
      </p>

      <div className="callout">
        <p className="callout-title">Reparte a la gente, no dejes que se elijan entre sí</p>
        <p>
          Los equipos que se forman solos son equipos de amigos que llegaron juntos, lo
          que concentra el conocimiento musical y arruina el propósito. Numera a la gente
          alrededor de la sala —uno, dos, tres, cuatro, uno, dos— y deja que la
          arbitrariedad haga el trabajo. También es la forma más rápida de poner a hablar a
          una sala de personas que se conocen a medias.
        </p>
      </div>

      <h2>Una voz designada por equipo</h2>
      <p>
        Cada equipo elige a una persona que tiene permitido decir la respuesta en voz
        alta. Todos los demás hablan con su propia mesa. Esta es la regla que deja una
        sala grande lo bastante tranquila como para poder llevarla, y tiene un segundo
        efecto que vale la pena conocer: convierte a la persona más ruidosa de cada equipo
        de una ventaja en un trabajo, que es una forma mucho mejor de aprovecharla.
      </p>
      <p>
        Rota la voz designada cada pocas rondas. Si no, reconstruiste el problema original
        a escala de equipos: cinco personas seguras jugando y veinte escuchando.
      </p>

      <h2>Cambios de puntaje para una sala grande</h2>
      <p>
        La estructura estándar —tres puntos por el título, uno por el álbum— sigue
        funcionando, pero hay dos ajustes que importan más a gran escala que en una mesa
        de ocho. El razonamiento detrás de los números base está en{" "}
        <a href="/es/guides/music-quiz-scoring-rules">cómo puntuar un quiz musical</a>.
      </p>
      <ul>
        <li>
          <strong>Anuncia el marcador en cada ronda, brevemente.</strong> Cinco totales de
          equipo, diez segundos. No una lectura completa de la tabla: solo lo suficiente
          para que cada mesa sepa si sigue en la pelea. Una sala que no sabe cómo va el
          marcador es una sala que ya no está jugando.
        </li>
        <li>
          <strong>Mantén las diferencias pequeñas y las rondas numerosas.</strong> Las
          salas grandes necesitan momentos de puntuación más frecuentes, no más grandes.
          Doce rondas pequeñas retienen a una multitud mucho mejor que cuatro grandes,
          porque el reinicio llega tan seguido que una mala racha no le arruina la noche a
          nadie.
        </li>
      </ul>

      <h2>Dos problemas de logística que solo existen a gran escala</h2>
      <p>
        <strong>Todos tienen que oír lo mismo al mismo tiempo.</strong> La bocina de una
        laptop no cubre a treinta personas. Si no logras que el audio llegue al fondo de
        la sala, el fondo de la sala no está jugando, y van a ser amables al respecto en
        lugar de decírtelo. Prueba desde el asiento más lejano antes de empezar, no desde
        donde estás parado.
      </p>
      <p>
        <strong>Que todos vean al anfitrión importa más de lo que crees.</strong> El
        anfitrión es el juez, así que cada equipo tiene que poder ver a quién se le dan
        los puntos. Una sala alargada con el anfitrión en un extremo produce una mesa del
        otro extremo que para la tercera ronda ya dejó de creer en el puntaje.
      </p>

      <h2>Rondas que escalan y rondas que no</h2>
      <p>
        Todo lo que se decide por velocidad empeora a medida que crece la sala, porque más
        gente corriendo significa más empates y más decisiones discutidas. Todo lo que se
        hace por escrito mejora, porque elimina la carrera por completo.
      </p>
      <table>
        <thead>
          <tr>
            <th>Ronda</th>
            <th>Con 25 personas o más</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Respuestas por escrito</strong></td>
            <td>El mejor formato disponible. Todos los equipos juegan todas las canciones; no hay empates que arbitrar.</td>
          </tr>
          <tr>
            <td><strong>Termina la letra</strong></td>
            <td>Excelente. Toda una mesa puede resolverlo junta, en voz alta.</td>
          </tr>
          <tr>
            <td><strong>¿De quién es la playlist?</strong></td>
            <td>
              Buena, pero toma menos canciones por persona o el conjunto se vuelve
              inmanejable;{" "}
              <a href="/es/guides/mixed-playlist-mode-guide">consulta la guía</a>.
            </td>
          </tr>
          <tr>
            <td><strong>El primero en gritar</strong></td>
            <td>Úsala con moderación, y solo con voces designadas. Si no, es un caos.</td>
          </tr>
          <tr>
            <td><strong>Ronda relámpago</strong></td>
            <td>Solo como cierre, solo por escrito. Con este tamaño, los gritos en vivo son imposibles de juzgar.</td>
          </tr>
        </tbody>
      </table>
      <p>
        Hay doce formatos de ronda, y lo que cada uno le hace a una sala, en{" "}
        <a href="/es/guides/music-quiz-round-ideas">la guía de ideas para rondas</a>. Si tu
        grupo está en el otro extremo de la escala, las fallas se invierten por completo:{" "}
        <a href="/es/guides/party-games-for-small-groups">
          los grupos pequeños tienen un problema de eliminación y no uno de participación
        </a>
        .
      </p>

      <h2>Lo único que vale la pena preparar de más</h2>
      <p>
        Ten listas más canciones de las que necesitas, y ten claro cuáles quitarías. Una
        sala grande avanza más rápido que una pequeña —los equipos responden en paralelo,
        así que la misma cantidad de canciones toma menos tiempo—, y un anfitrión que se
        queda sin material en una fiesta de treinta no puede improvisar discretamente como
        podría en una mesa de ocho. Prepárate para una noche un treinta por ciento más
        corta de lo que planeaste, y guárdate la ronda comodín bajo la manga para cuando
        no lo sea.
      </p>
    </GuideShell>
  );
}
