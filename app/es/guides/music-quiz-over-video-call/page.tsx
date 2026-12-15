import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "music-quiz-over-video-call";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        Un quiz musical por videollamada falla de una manera específica y predecible, y
        casi nunca es culpa del quiz. Es el audio. El anfitrión le da a reproducir, la
        sala escucha algo que suena como una radio bajo el agua, y la mitad de las
        respuestas son incorrectas por razones que no tienen nada que ver con conocer la
        canción.
      </p>
      <p>
        Lo causan dos cosas, y las dos se arreglan en menos de un minuto una vez que sabes
        cuáles son. Después hay un tercer problema — el retraso — que no se arregla de
        ninguna forma, y que obliga a tirar a la basura una regla del juego presencial.
      </p>

      <h2>Problema uno: el procesamiento de voz está destruyendo la música</h2>
      <p>
        Todas las plataformas de videollamadas aplican por defecto un procesamiento
        agresivo a tu micrófono: supresión de ruido, cancelación de eco, control
        automático de ganancia. Los tres existen para que una voz humana se entienda en
        una sala mala, y los tres son abiertamente hostiles a la música.
      </p>
      <p>
        La supresión de ruido trata como ruido cualquier sonido sostenido que no sea voz,
        lo cual describe bastante bien un platillo, un colchón de sintetizador o una línea
        de bajo. El control automático de ganancia baja el volumen en cuanto alguien
        habla. La cancelación de eco elimina lo que cree haber escuchado antes, y eso
        incluye el loop sobre el que está construida la canción.
      </p>
      <p>
        Así que si pones música hacia tu micrófono — el altavoz del celular apuntando a
        una laptop, o simplemente la canción sonando en la habitación — la plataforma la
        va a desarmar sistemáticamente. La música llega delgada, temblorosa y sin
        exactamente las partes por las que la gente reconoce las canciones.
      </p>

      <div className="callout">
        <p className="callout-title">Nunca acerques un celular al micrófono</p>
        <p>
          Es lo primero que todos intentan y la peor opción disponible. Apila todos los
          artefactos del procesamiento encima de la reverberación de la habitación y de
          los límites del propio altavoz del celular. Si te vas a quedar con una sola
          cosa de esta página, que sea esta.
        </p>
      </div>

      <h2>Problema dos: estás compartiendo video, no audio</h2>
      <p>
        Compartir pantalla no comparte el sonido a menos que se lo pidas explícitamente, y
        la casilla es fácil de pasar por alto porque aparece en el diálogo de compartir y
        no en los ajustes. Cómo la llama cada plataforma:
      </p>
      <table>
        <thead>
          <tr>
            <th>Plataforma</th>
            <th>Qué activar</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Zoom</strong></td>
            <td>
              En la ventana de compartir: <em>Compartir sonido</em>, y luego elige{" "}
              <em>Modo de música de alta fidelidad</em> en su menú desplegable. Activa
              también <em>Sonido original para músicos</em> en los ajustes de audio.
            </td>
          </tr>
          <tr>
            <td><strong>Google Meet</strong></td>
            <td>
              Comparte una <em>pestaña de Chrome</em> en lugar de una ventana o la
              pantalla completa, y marca <em>Compartir también el audio de la pestaña</em>.
              Solo compartir una pestaña lleva audio.
            </td>
          </tr>
          <tr>
            <td><strong>Discord</strong></td>
            <td>
              En computadora, compartir pantalla lleva el audio de la aplicación. Sube la
              tasa de bits del servidor o del canal si puedes; de todas estas, Discord es
              la más tolerante con la música.
            </td>
          </tr>
          <tr>
            <td><strong>Teams</strong></td>
            <td>
              <em>Incluir sonido del equipo</em> en la bandeja de compartir. Viene apagado
              por defecto y se restablece entre llamadas.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Compartir el sonido de la computadora en vez del sonido del micrófono también
        esquiva por completo el problema uno: el audio nunca pasa por la cadena de
        procesamiento de voz, así que nada lo suprime. Este es el arreglo completo, y es
        la razón por la que los juegos que corren en el navegador son mucho más fáciles de
        llevar por una llamada que cualquier cosa que suene por un altavoz en tu
        habitación.
      </p>

      <h2>Problema tres: el retraso, que no puedes arreglar</h2>
      <p>
        Cada persona en la llamada escucha el fragmento en un momento ligeramente
        distinto, y la diferencia no es pequeña: alcanza de sobra para decidir una
        carrera. Alguien con el wifi de un hotel puede ir un segundo o más por detrás de
        alguien con fibra. Nada de lo que configures cambia esto; es la red.
      </p>
      <p>
        Lo que significa que{" "}
        <strong>el primero que grita no funciona por videollamada</strong>. No es un poco
        injusto: está midiendo la calidad de la conexión. Cualquier formato competitivo
        que resuelva los empates por velocidad está roto aquí.
      </p>
      <p>Tres formatos que lo sobreviven:</p>
      <ul>
        <li>
          <strong>Rondas por escrito.</strong> Cada quien escribe sus respuestas en
          privado — papel, la app de notas, un mensaje privado al anfitrión — y se revelan
          al final de la ronda. Nadie compite en velocidad con nadie, así que la latencia
          deja de importar por completo. Es la opción por defecto para jugar a distancia,
          y debe serlo.
        </li>
        <li>
          <strong>Equipos en salas para grupos pequeños.</strong> Pon el fragmento para
          todos y luego manda a los equipos a sus salas durante noventa segundos para que
          acuerden una respuesta. Más lento, y mucho más social: el entretenimiento es la
          discusión, no la adivinanza.
        </li>
        <li>
          <strong>Timbres en un segundo dispositivo.</strong> Los jugadores tocan el
          timbre en su propio celular contra un reloj compartido, en lugar de hacerlo por
          la llamada. Sigue siendo imperfecto, porque el audio llegó en momentos
          distintos, pero queda mucho más parejo que gritarle a un micrófono.
        </li>
      </ul>
      <p>
        Más sobre por qué la elección del formato importa más que la dificultad en{" "}
        <a href="/es/guides/guess-the-song-game-rules">la guía de reglas y variantes</a>.
      </p>

      <h2>Una lista de verificación antes de la llamada</h2>
      <ol>
        <li>
          <strong>Haz una prueba con una persona antes de que lleguen todos.</strong>{" "}
          Cinco minutos antes, un amigo, una canción. Todos los problemas de esta página
          son evidentes a los diez segundos de una prueba real, e invisibles sin ella.
        </li>
        <li>
          <strong>Pídeles a todos que usen audífonos.</strong> No por su bien: por el
          tuyo. Con altavoces, la canción vuelve a entrar por sus micrófonos y se
          retransmite un instante tarde, que es lo que convierte un fragmento limpio en
          un borrón.
        </li>
        <li>
          <strong>Silencia a la sala por defecto.</strong> Se adivina en el chat o en
          papel. Quince micrófonos abiertos en una llamada no son un quiz, son ruido de
          fondo.
        </li>
        <li>
          <strong>Usa fragmentos más largos que en persona.</strong> Súmales de cinco a
          diez segundos. El audio comprimido de una llamada es de verdad más difícil de
          identificar que el mismo fragmento en una habitación; estás compensando el
          medio, no haciéndolo más fácil.
        </li>
        <li>
          <strong>Ten las respuestas donde puedas verlas.</strong> Por una llamada no
          puedes leer a la sala, así que no puedes saber si el silencio significa que
          están pensando o que se te cayó el audio. Estar listo para avanzar rápido es lo
          que lo sustituye.
        </li>
      </ol>

      <h2>Qué hacer cuando el audio falla a mitad del juego</h2>
      <p>
        Va a fallar, una vez. La forma de recuperarse es parar de inmediato en lugar de
        poner tres canciones más esperando que se acomode: vuelve a compartir, confirma
        con una persona que lo escucha, y repite la canción que perdiste. Una ronda jugada
        con el audio roto es una ronda en la que a todos les va mal sin razón, y le quita
        energía al resto de la noche mucho más que una pausa de dos minutos.
      </p>
      <p>
        Si lo que falta es el fragmento en sí y no es que la ruta del audio esté mal — una
        canción en silencio, las demás bien — ese es otro problema con otro arreglo, que
        se explica en{" "}
        <a href="/es/guides/songs-with-no-preview-clip">
          por qué una canción no tiene fragmento cuando el resto de la playlist sí
        </a>
        .
      </p>
    </GuideShell>
  );
}
