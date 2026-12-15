import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "clip-length-and-difficulty";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        A maioria das configurações de um jogo de adivinhação muda o conteúdo: quais
        músicas, quantas, quem está jogando. A duração do trecho muda o <em>jogo</em>. A
        mesma playlist a cinco segundos e a trinta são duas noites diferentes, e a
        distância entre elas é bem maior do que os números sugerem.
      </p>

      <h2>O que realmente acontece nesses segundos</h2>
      <p>
        Reconhecer uma música não é gradual. É um limiar: você não faz ideia, não faz
        ideia, e de repente sabe — em geral de uma vez só, e em geral um ou dois tempos
        antes de conseguir dizer o título. As pesquisas sobre isso mostram, de forma
        consistente, que ouvintes identificam gravações conhecidas a partir de fragmentos
        notavelmente curtos, muitas vezes bem abaixo de um segundo, quando o fragmento
        calha de conter a parte certa da música.
      </p>
      <p>
        Essa última oração é o jogo inteiro. A duração do trecho não mede bem o quanto você
        conhece a música. Ela mede <strong>se o trecho contém o momento que a
        identifica</strong>, e se esse momento chega cedo o bastante para você chegar lá
        antes do resto da sala.
      </p>
      <p>
        É por isso que a mesma pessoa consegue dizer o nome de uma música em três segundos
        e errar por completo uma que conhece melhor — a segunda simplesmente abre com oito
        compassos de pad ambiente.
      </p>

      <h2>Por que a introdução é a parte difícil</h2>
      <p>
        Os trechos normalmente começam no início da prévia ou perto dele, o que significa
        que o jogo está testando introduções, e introduções são a parte menos
        característica da maioria das gravações. A voz ainda não entrou. O gancho ainda não
        chegou. Muitas músicas abrem com os mesmos quatro acordes, no mesmo andamento, com
        o mesmo som de bateria.
      </p>
      <p>Isso tem duas consequências práticas:</p>
      <ul>
        <li>
          <strong>Trechos muito curtos premiam um tipo específico de conhecimento</strong>{" "}
          — detalhes de produção, sons de bateria, o timbre exato de um sintetizador — e
          não a familiaridade ampla. Quem ganha a cinco segundos não é necessariamente quem
          conhece mais música.
        </li>
        <li>
          <strong>Acrescentar segundos não muda a dificuldade de forma linear.</strong>{" "}
          Passar de cinco para dez segundos é uma mudança enorme, porque dez segundos
          costumam alcançar o primeiro verso cantado. Passar de vinte para trinta quase não
          muda nada: se vinte segundos não resolveram, trinta também não vão resolver.
        </li>
      </ul>

      <h2>Como é cada configuração na prática</h2>
      <table>
        <thead>
          <tr>
            <th>Duração</th>
            <th>A sala</th>
            <th>Use quando</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>5s</strong></td>
            <td>Silêncio, depois uma pessoa gritando. Intervalos longos entre os pontos.</td>
            <td>Desempates, rodadas finais, grupos que já jogaram bastante.</td>
          </tr>
          <tr>
            <td><strong>10s</strong></td>
            <td>Duas ou três pessoas chegam lá ao mesmo tempo. Barulhento, competitivo, rápido.</td>
            <td>O padrão para um grupo que conhece a época da playlist.</td>
          </tr>
          <tr>
            <td><strong>15s</strong></td>
            <td>Quase todo mundo chega lá; a questão é quem chega primeiro.</td>
            <td>Grupos com níveis de confiança variados. A escolha mais segura para um primeiro jogo.</td>
          </tr>
          <tr>
            <td><strong>20–30s</strong></td>
            <td>As pessoas começam a cantar junto. Menos quiz, mais festa.</td>
            <td>Grupos grandes, jogo de fundo, bebida, famílias.</td>
          </tr>
        </tbody>
      </table>

      <h2>Trechos mais longos não são só mais fáceis — são outra atividade</h2>
      <p>
        Essa é a parte que os anfitriões subestimam. Por volta dos vinte segundos, uma sala
        para de competir e começa a cantar. O trecho dura mais do que o palpite, então,
        depois que a resposta fica óbvia, sobram quinze segundos sem nada para fazer além
        de curtir a música.
      </p>
      <p>
        Isso não é um fracasso. Para uma reunião de família, uma festa grande e barulhenta
        ou um grupo em que nem todos se conhecem ainda, muitas vezes é o melhor resultado —
        a música faz o trabalho social e a pontuação é um pretexto. Mas escolha isso de
        propósito. Um anfitrião que quer um quiz tenso e põe 30 segundos escolheu um
        karaokê coletivo sem querer.
      </p>

      <h2>Ajuste a duração à playlist, não só às pessoas</h2>
      <p>
        Uma playlist de músicas com aberturas inconfundíveis — um riff marcante, um
        sintetizador que se reconhece na hora — aguenta lindamente trechos de cinco e dez
        segundos. Uma playlist de músicas que entram devagar precisa de quinze ou mais
        antes de haver algo em que se agarrar.
      </p>
      <p>
        Se você não tem certeza de qual é a sua, olhe as primeiras faixas e pergunte se
        você as reconheceria só pelo primeiro compasso. Se a resposta for sim apenas uma ou
        duas vezes, não use trechos curtos.{" "}
        <a href="/pt/guides/best-playlists-for-a-guess-the-song-game">
          Mais sobre como montar uma playlist que aguenta trechos curtos.
        </a>
      </p>

      <h2>Mude no meio do jogo</h2>
      <p>
        O melhor uso dessa configuração não é escolhê-la uma vez. É mexer nela.
      </p>
      <ul>
        <li>
          <strong>Comece longo, termine curto.</strong> Abra com 15 ou 20 segundos para que
          todo mundo pontue alguma coisa logo, depois baixe para 10 quando a sala estiver
          aquecida e para 5 nas últimas. A noite passa a sensação de estar apertando, um
          formato muito melhor do que uma dificuldade plana.
        </li>
        <li>
          <strong>Aumente quando a sala ficar quieta.</strong> Duas ou três músicas seguidas
          sem palpite significam que a configuração está errada, não que os jogadores são
          ruins. Acrescente cinco segundos sem comentar e siga em frente.
        </li>
        <li>
          <strong>Diminua quando uma pessoa estiver disparando na frente.</strong> Contraria
          a intuição, mas funciona: com trechos muito curtos, os resultados ficam mais
          aleatórios, e o acaso favorece quem está atrás. É um handicap mais justo do que
          qualquer regra que você pudesse impor a uma pessoa.
        </li>
      </ul>

      <h2>Uma regra prática</h2>
      <p>
        Escolha a duração em que o <strong>terceiro melhor</strong> jogador da sala acerta
        mais ou menos metade. Não o melhor jogador — ajustar por ele torna o jogo
        impossível de ganhar para todos os outros. Não o menos confiante — ajustar por ele
        torna o jogo trivial. O terceiro melhor está perto o bastante do meio para que o
        jogo continue vivo para a sala inteira, que é a única coisa para a qual as
        configurações de dificuldade servem.
      </p>
    </GuideShell>
  );
}
