import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "party-games-for-small-groups";

export const metadata: Metadata = guideMetadata(SLUG, "es");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="es">
      <p>
        Los juegos de fiesta están pensados casi siempre para uno de dos tamaños: dos o
        tres personas en una mesa, o una multitud. El incómodo punto medio — de cuatro a
        doce, una sola habitación, todos se escuchan entre sí — tiene un modo de falla
        específico en el que la mayoría de los juegos cae de lleno.
      </p>
      <p>
        No es el aburrimiento. Es la <strong>eliminación</strong>. A la persona que quedó
        fuera en los primeros cinco minutos le esperan treinta y cinco minutos de mirar.
        En una fiesta de cuarenta no pasa nada, porque puede irse a platicar con alguien
        más. En una fiesta de ocho, es la cuarta parte de la sala y no tiene adónde ir.
      </p>
      <p>
        Así que la propiedad que hay que buscar en este tamaño es simple:{" "}
        <em>¿pueden seguir todos dentro en todas las rondas?</em> Aquí van juegos que
        pasan la prueba, y para qué sirve de verdad cada uno.
      </p>

      <h2>Adivinar canciones</h2>
      <p>
        <strong>
          Ideal para: 4–12 · Necesita: un altavoz · Preparación: más o menos un minuto
        </strong>
      </p>
      <p>
        Pon un fragmento corto, todos gritan el título, la respuesta correcta más rápida
        anota. Pasa la prueba por estructura: todos los jugadores están en juego en cada
        fragmento, y ir atrás no reduce tus posibilidades en la canción siguiente.
      </p>
      <p>
        Lo que lo hace inusualmente bueno en este tamaño es que no exige leer, escribir ni
        respetar turnos, así que la conversación nunca se detiene. La gente habla encima,
        discute si esa era la misma canción que la anterior, y canta. Es uno de los pocos
        juegos que mejoran en lugar de derrumbarse cuando la gente no está del todo
        concentrada.
      </p>
      <p>
        La variante que vale la pena conocer: en vez de que todos adivinen sobre la misma
        playlist, que cada quien aporte la suya, mézclenlas, y adivinen{" "}
        <Link href="/es/guides/mixed-playlist-mode-guide">de qué playlist salió cada canción</Link>.
        Esa versión funciona con apenas cuatro personas y mejora mientras menos se
        parezcan los gustos del grupo.
      </p>
      <p>
        <strong>Punto débil:</strong> una persona que se sabe todas las canciones puede
        aplanarlo. Tiene arreglo:{" "}
        <Link href="/es/guides/music-quiz-scoring-rules">la guía de puntaje explica cinco maneras</Link>.
      </p>

      <h2>Dos verdades y una mentira</h2>
      <p>
        <strong>Ideal para: 5–10 · Necesita: nada · Preparación: ninguna</strong>
      </p>
      <p>
        Cada quien dice tres cosas sobre sí mismo; la sala vota cuál es inventada. La
        razón por la que perdura es que cumple doble función: es un juego y es la forma
        más rápida de que un grupo que se conoce a medias aprenda algo de verdad.
      </p>
      <p>
        <strong>Punto débil:</strong> es por turnos, así que con diez personas cada
        jugador está activo dos minutos y pasivo dieciocho. Que sea una sola ronda.
      </p>

      <h2>Fishbowl (la pecera)</h2>
      <p>
        <strong>Ideal para: 6–12 · Necesita: papel, un tazón · Preparación: cinco minutos</strong>
      </p>
      <p>
        Cada quien escribe varios nombres o frases en papelitos. Tres rondas con los
        mismos papelitos: descríbelos libremente, luego con una sola palabra, luego con
        mímica. La gracia es que para la tercera ronda todos se acuerdan de los papelitos,
        así que la restricción se vuelve más graciosa a medida que la información se
        vuelve más fácil.
      </p>
      <p>
        El juego mejor armado de esta lista: de verdad por equipos, sin eliminación, y el
        formato en escalada hace que llegue a su punto más alto en lugar de apagarse.
      </p>
      <p>
        <strong>Punto débil:</strong> la preparación es real, y necesita equipos parejos.
      </p>

      <h2>Hombre Lobo (Werewolf) y sus parientes</h2>
      <p>
        <strong>Ideal para: 7–12 · Necesita: un moderador · Preparación: diez minutos</strong>
      </p>
      <p>
        Soberbio cuando funciona, y es el ejemplo más claro de la falla de la que trata
        esta página: elimina jugadores por diseño, y los primeros eliminados quedan fuera
        todo el juego. Por debajo de unos ocho jugadores, además, deja de funcionar como
        juego de deducción.
      </p>
      <p>
        Juégalo cuando el grupo está en la parte alta de este rango de tamaño, ya lo ha
        jugado antes, y alguien de verdad está dispuesto a moderar en vez de jugar. Si no,
        es una preparación larga para un juego del que algunos se quedan fuera.
      </p>

      <h2>Juegos de dibujar</h2>
      <p>
        <strong>Ideal para: 4–12 · Necesita: papel o celulares · Preparación: mínima</strong>
      </p>
      <p>
        La cadena de escribir una frase, dibujarla, adivinarla, dibujar eso. Todos están
        activos al mismo tiempo, la habilidad artística es irrelevante y hasta puede
        decirse que estorba, y el resultado es lo que importa: la revelación del final es
        lo que la gente fotografía.
      </p>
      <p>
        <strong>Punto débil:</strong> se queda callado. Casi todo el tiempo cada quien
        está mirando hacia abajo, a su propio papel o celular, así que es una mala
        elección si la sala todavía no entró en calor.
      </p>

      <h2>Cómo elegir entre ellos</h2>
      <table>
        <thead>
          <tr>
            <th>Si el grupo es…</th>
            <th>Jueguen</th>
            <th>Porque</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Desconocidos, recién llegados</td>
            <td>Dos verdades, luego música</td>
            <td>Primero los nombres, después la competencia</td>
          </tr>
          <tr>
            <td>Viejos amigos</td>
            <td>Música con la playlist de cada uno, Fishbowl</td>
            <td>Los dos premian la historia compartida</td>
          </tr>
          <tr>
            <td>Ruidoso y medio distraído</td>
            <td>Adivinar canciones</td>
            <td>El único que sobrevive a la falta de atención</td>
          </tr>
          <tr>
            <td>De edades muy variadas</td>
            <td>Adivinar canciones, dibujar</td>
            <td>Sin velocidad de lectura, sin barreras culturales</td>
          </tr>
          <tr>
            <td>Solo cuatro personas</td>
            <td>Adivinar canciones</td>
            <td>Casi todos los demás necesitan seis o más</td>
          </tr>
          <tr>
            <td>Doce, y con ganas de un proyecto</td>
            <td>Fishbowl u Hombre Lobo</td>
            <td>Los dos necesitan esa cantidad para funcionar</td>
          </tr>
        </tbody>
      </table>

      <h2>Tres reglas que valen para todos</h2>
      <ol>
        <li>
          <strong>Empieza antes de que hayan llegado todos.</strong> Esperar a los
          últimos dos cuesta más energía que empezar sin ellos. Es más fácil sumarse a un
          juego que ya está andando que a uno que se está explicando.
        </li>
        <li>
          <strong>Para cuando la gente todavía quiere más.</strong> La regla más valiosa
          de todo este tema. Terminar una ronda antes es lo que hace que un grupo pida
          jugar de nuevo; terminar una ronda después es lo que hace que lo recuerden como
          largo.
        </li>
        <li>
          <strong>Que decida exactamente una persona.</strong> No un comité. Los grupos
          de este tamaño son famosos por lo mal que eligen un juego: veinte minutos de
          “a mí me da igual, ¿tú qué quieres hacer?” matan más noches que cualquier juego
          malo. Elige uno, anúncialo, empiézalo.
        </li>
      </ol>

      <h2>La opción de dos minutos</h2>
      <p>
        Si quieres un juego que no necesite equipo, explicación ni un tamaño mínimo de
        grupo, pon una playlist que todos conozcan a medias, reproduce diez segundos de
        una canción al azar, y deja que la sala grite. Es lo que menos preparación pide en
        esta página y funciona desde cuatro personas hasta veinte.
      </p>
      <p>
        <Link href="/es/guides/how-to-host-a-music-quiz-night">
          Cómo llevarlo para que aguante una noche entera
        </Link>{" "}
        es la versión larga.
      </p>
    </GuideShell>
  );
}
