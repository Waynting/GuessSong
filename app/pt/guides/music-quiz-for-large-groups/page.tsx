import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "music-quiz-for-large-groups";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        Um quiz musical que funciona lindamente para oito pessoas não passa a servir para
        trinta só porque você trouxe mais vinte e duas cadeiras. Ele quebra — sempre, nos
        mesmos três lugares — e as quebras são estruturais, não uma questão de o anfitrião
        se esforçar mais.
      </p>
      <p>
        A boa notícia é que as três têm a mesma solução, e não é a primeira em que a
        maioria dos anfitriões pensa.
      </p>

      <h2>O que realmente quebra</h2>
      <p>
        <strong>Ninguém consegue ouvir quem respondeu.</strong> Com oito pessoas, dá para
        distinguir uma voz das outras. Com vinte e cinco, quatro pessoas gritam o mesmo
        título em meio segundo e o anfitrião fica chutando a ordem. Cada ponto dado vira
        uma pequena injustiça, e depois da quarta a sala para de levar o placar a sério.
      </p>
      <p>
        <strong>A maioria das pessoas nunca chega a responder.</strong> Esse é o que mata.
        Numa sala grande, as mesmas cinco ou seis pessoas confiantes levam quase tudo, e as
        outras vinte passam a noite como plateia. Elas não estão entediadas com a música —
        estão entediadas porque não têm por onde entrar no jogo.
      </p>
      <p>
        <strong>O placar vira burocracia.</strong> Vinte e cinco pontuações individuais são
        uma planilha, não uma festa. Ler tudo em voz alta leva noventa segundos e ninguém
        consegue guardar a própria posição de cabeça, então ninguém sabe se está indo bem,
        e toda a moldura competitiva para de funcionar sem alarde.
      </p>

      <h2>A solução são os times, e não há comparação</h2>
      <p>
        Os anfitriões costumam tentar resolver o primeiro problema — campainhas, mãos
        levantadas, uma regra rígida de um de cada vez. Ajuda um pouco e não faz nada pelos
        outros dois.
      </p>
      <p>
        Os times resolvem os três de uma vez. Reduzem vinte e cinco vozes respondendo a
        cinco, o que torna o trabalho do anfitrião possível de novo. Dão aos vinte quietos
        um lugar para contribuir em que o que está em jogo é uma conversa com três pessoas,
        e não uma declaração para a sala inteira. E cinco pontuações são um placar que cabe
        na cabeça de uma pessoa.
      </p>
      <p>Os tamanhos que funcionam:</p>
      <ul>
        <li>
          <strong>13–20 pessoas: times de três ou quatro.</strong> De quatro a cinco times.
          Pequenos o bastante para que todo mundo no time fale.
        </li>
        <li>
          <strong>20–35 pessoas: times de quatro ou cinco.</strong> De cinco a sete times.
          Passando de sete times, você volta a ter um placar que ninguém consegue
          acompanhar.
        </li>
        <li>
          <strong>35+: times de cinco ou seis, e rodadas mais curtas.</strong> E também um
          segundo anfitrião, só para vigiar uma metade da sala.
        </li>
      </ul>
      <p>
        <strong>Nunca passe de seis por time.</strong> Com sete, os dois mais quietos param
        de falar até dentro do próprio time, o que reproduz o problema original um nível
        abaixo.
      </p>

      <div className="callout">
        <p className="callout-title">Divida as pessoas, não deixe que elas se escolham</p>
        <p>
          Times que se formam sozinhos são times de amigos que chegaram juntos, o que
          concentra o conhecimento musical e anula o propósito. Conte em voz alta pela sala
          — um, dois, três, quatro, um, dois — e deixe a arbitrariedade fazer o trabalho.
          É também o jeito mais rápido de fazer conversar uma sala de pessoas que se
          conhecem pela metade.
        </p>
      </div>

      <h2>Um porta-voz por time</h2>
      <p>
        Cada time escolhe uma pessoa que pode dizer a resposta em voz alta. Todos os outros
        falam com a própria mesa. Essa é a regra que deixa uma sala grande quieta o
        bastante para o jogo andar, e ela tem um segundo efeito que vale a pena conhecer:
        transforma a pessoa mais barulhenta de cada time de vantagem em função, o que é um
        uso muito melhor dela.
      </p>
      <p>
        Troque o porta-voz a cada poucas rodadas. Senão você reconstruiu o problema
        original na escala dos times — cinco pessoas confiantes jogando, vinte ouvindo.
      </p>

      <h2>O que muda na pontuação numa sala grande</h2>
      <p>
        A estrutura padrão — três pontos pelo título, um pelo álbum — continua
        funcionando, mas dois ajustes pesam mais em escala do que numa mesa de oito. O
        raciocínio por trás dos números básicos está em{" "}
        <a href="/pt/guides/music-quiz-scoring-rules">como pontuar um quiz musical</a>.
      </p>
      <ul>
        <li>
          <strong>Anuncie o placar a cada rodada, rapidamente.</strong> Cinco totais de
          time, dez segundos. Não uma leitura completa da classificação — só o bastante
          para cada mesa saber se ainda está na disputa. Uma sala que não sabe o placar é
          uma sala que já não está jogando.
        </li>
        <li>
          <strong>Mantenha as diferenças pequenas e as rodadas numerosas.</strong> Salas
          grandes precisam de momentos de pontuação mais frequentes, não maiores. Doze
          rodadas pequenas seguram uma multidão muito melhor do que quatro grandes, porque
          o recomeço vem com frequência suficiente para que uma fase ruim não acabe com a
          noite de ninguém.
        </li>
      </ul>

      <h2>Dois problemas de logística que só existem em escala</h2>
      <p>
        <strong>Todo mundo precisa ouvir a mesma coisa ao mesmo tempo.</strong> O
        alto-falante de um notebook não cobre trinta pessoas. Se você não consegue levar o
        áudio até o fundo da sala, o fundo da sala não está jogando — e vai ser educado em
        vez de avisar você. Teste do lugar mais distante antes de começar, não de onde você
        está.
      </p>
      <p>
        <strong>A visão do anfitrião importa mais do que você imagina.</strong> O anfitrião
        é o juiz, então todo time precisa conseguir ver quem está recebendo os pontos. Uma
        sala comprida com o anfitrião numa ponta produz, na outra ponta, uma mesa que parou
        de acreditar na pontuação lá pela terceira rodada.
      </p>

      <h2>Rodadas que aguentam a escala, e rodadas que não aguentam</h2>
      <p>
        Tudo o que é decidido pela velocidade piora à medida que a sala cresce, porque mais
        gente correndo significa mais empates e mais decisões contestadas. Tudo o que é
        escrito melhora, porque elimina a corrida por completo.
      </p>
      <table>
        <thead>
          <tr>
            <th>Rodada</th>
            <th>Com 25+ pessoas</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Respostas escritas</strong></td>
            <td>O melhor formato disponível. Todo time joga todas as músicas; nenhum empate para arbitrar.</td>
          </tr>
          <tr>
            <td><strong>Complete a letra</strong></td>
            <td>Excelente. Uma mesa inteira pode resolver junta, em voz alta.</td>
          </tr>
          <tr>
            <td><strong>De quem é a playlist?</strong></td>
            <td>
              Forte, mas use menos músicas por pessoa, ou o conjunto fica difícil de manejar —{" "}
              <a href="/pt/guides/mixed-playlist-mode-guide">veja o guia</a>.
            </td>
          </tr>
          <tr>
            <td><strong>O primeiro a gritar</strong></td>
            <td>Use com moderação, e só com porta-vozes. Do contrário, caos.</td>
          </tr>
          <tr>
            <td><strong>Rodada relâmpago</strong></td>
            <td>Só como final, só por escrito. Gritos ao vivo neste tamanho são impossíveis de julgar.</td>
          </tr>
        </tbody>
      </table>
      <p>
        Doze formatos de rodada, e o que cada um faz com uma sala, estão no{" "}
        <a href="/pt/guides/music-quiz-round-ideas">guia de ideias de rodadas</a>. Se o seu
        grupo está na outra ponta da escala, as falhas se invertem por completo —{" "}
        <a href="/pt/guides/party-games-for-small-groups">
          grupos pequenos têm um problema de eliminação, não de participação
        </a>
        .
      </p>

      <h2>A única coisa que vale preparar de sobra</h2>
      <p>
        Tenha mais músicas prontas do que precisa, e saiba quais você cortaria. Uma sala
        grande anda mais rápido do que uma pequena — os times respondem em paralelo, então
        o mesmo número de músicas leva menos tempo — e um anfitrião que fica sem material
        numa festa de trinta não consegue improvisar discretamente como faria numa mesa de
        oito. Prepare-se para uma noite trinta por cento mais curta do que você planejou, e
        guarde a rodada coringa na manga para quando não for.
      </p>
    </GuideShell>
  );
}
