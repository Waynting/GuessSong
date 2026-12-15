import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "party-games-for-small-groups";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        Jogos de festa são quase todos pensados para um de dois tamanhos: duas ou três
        pessoas numa mesa, ou uma multidão. O meio-termo incômodo — de quatro a doze,
        uma sala só, todo mundo se ouve — tem um jeito específico de dar errado, e a
        maioria dos jogos cai direto nele.
      </p>
      <p>
        Não é o tédio. É a <strong>eliminação</strong>. Quem sai nos primeiros cinco
        minutos tem agora trinta e cinco minutos assistindo. Numa festa de quarenta
        pessoas, tudo bem, porque dá para ir conversar com outra pessoa. Numa festa de
        oito, quem saiu é um quarto da sala, e não há para onde ir.
      </p>
      <p>
        Então a propriedade a procurar neste tamanho é simples: <em>todo mundo consegue
        ficar em todas as rodadas?</em> Aqui vão jogos que passam no teste, e no que
        cada um é realmente bom.
      </p>

      <h2>Adivinhar músicas</h2>
      <p>
        <strong>Ideal para: 4–12 · Precisa de: uma caixa de som · Preparo: cerca de um minuto</strong>
      </p>
      <p>
        Toque um trecho curto, todo mundo grita o título, a resposta certa mais rápida
        pontua. Passa no teste pela própria estrutura — todo jogador está em jogo em
        todo trecho, e estar atrás não diminui suas chances na próxima música.
      </p>
      <p>
        O que o torna especialmente bom neste tamanho é que não exige leitura, escrita
        nem ordem de vez, então a conversa nunca para. As pessoas falam por cima,
        discutem se aquela era a mesma música da anterior e cantam junto. É um dos
        poucos jogos que melhoram, em vez de desmoronar, quando as pessoas não estão
        totalmente concentradas.
      </p>
      <p>
        A variação que vale conhecer: em vez de todo mundo adivinhar a mesma playlist,
        cada um manda a sua, vocês juntam tudo e adivinham{" "}
        <Link href="/pt/guides/mixed-playlist-mode-guide">de quem é a playlist de onde veio cada música</Link>.
        Essa versão funciona com apenas quatro pessoas e fica melhor quanto menos
        parecido for o gosto do grupo.
      </p>
      <p>
        <strong>Ponto fraco:</strong> uma pessoa que conhece todas as músicas pode
        achatar o jogo. Tem solução —{" "}
        <Link href="/pt/guides/music-quiz-scoring-rules">o guia de pontuação mostra cinco jeitos</Link>.
      </p>

      <h2>Duas Verdades e uma Mentira</h2>
      <p>
        <strong>Ideal para: 5–10 · Precisa de: nada · Preparo: nenhum</strong>
      </p>
      <p>
        Cada um conta três coisas sobre si; a sala vota em qual é inventada. O motivo de
        ele durar tanto é que faz duas coisas de uma vez — é um jogo e é o jeito mais
        rápido de um grupo que se conhece pela metade aprender alguma coisa de verdade.
      </p>
      <p>
        <strong>Ponto fraco:</strong> é por turnos, então com dez pessoas cada jogador
        fica ativo por dois minutos e passivo por dezoito. Limite a uma rodada.
      </p>

      <h2>Fishbowl</h2>
      <p>
        <strong>Ideal para: 6–12 · Precisa de: papel, uma tigela · Preparo: cinco minutos</strong>
      </p>
      <p>
        Cada um escreve vários nomes ou frases em papeizinhos. Três rodadas com os
        mesmos papéis: descrever livremente, depois com uma palavra só, depois por
        mímica. A graça é que na terceira rodada todo mundo já lembra dos papéis, então
        a restrição fica mais engraçada à medida que a informação fica mais fácil.
      </p>
      <p>
        O jogo mais bem estruturado desta lista — de equipe de verdade, sem eliminação,
        e o formato em escalada faz com que ele chegue ao auge em vez de murchar.
      </p>
      <p>
        <strong>Ponto fraco:</strong> o preparo é de verdade, e ele precisa de uma
        divisão igual em times.
      </p>

      <h2>Lobisomem e seus parentes</h2>
      <p>
        <strong>Ideal para: 7–12 · Precisa de: um moderador · Preparo: dez minutos</strong>
      </p>
      <p>
        Excelente quando funciona, e é o exemplo mais claro da falha de que esta página
        trata: elimina jogadores por definição, e quem é eliminado primeiro fica
        eliminado o jogo inteiro. Abaixo de uns oito jogadores, ele também deixa de
        funcionar como jogo de dedução.
      </p>
      <p>
        Jogue quando o grupo estiver no topo desta faixa de tamanho, já tiver jogado
        antes e alguém estiver realmente disposto a moderar em vez de jogar. Caso
        contrário, é um preparo longo para um jogo do qual algumas pessoas acabam
        saindo.
      </p>

      <h2>Jogos de desenho</h2>
      <p>
        <strong>Ideal para: 4–12 · Precisa de: papel ou celulares · Preparo: mínimo</strong>
      </p>
      <p>
        A corrente de escrever uma frase, desenhá-la, adivinhá-la, desenhar o palpite.
        Todo mundo está ativo ao mesmo tempo, talento artístico é irrelevante e
        possivelmente uma desvantagem, e o resultado é o que importa — a revelação no
        final é o que as pessoas fotografam.
      </p>
      <p>
        <strong>Ponto fraco:</strong> fica tudo em silêncio. Cada um passa a maior parte
        do tempo olhando para o próprio papel ou celular, então é uma escolha ruim se a
        sala ainda não esquentou.
      </p>

      <h2>Como escolher entre eles</h2>
      <table>
        <thead>
          <tr>
            <th>Se o grupo é…</th>
            <th>Jogue</th>
            <th>Porque</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>De desconhecidos, recém-chegados</td>
            <td>Duas Verdades, depois música</td>
            <td>Primeiro os nomes, depois a competição</td>
          </tr>
          <tr>
            <td>De velhos amigos</td>
            <td>Música com a playlist de cada um, Fishbowl</td>
            <td>Os dois premiam a história em comum</td>
          </tr>
          <tr>
            <td>Barulhento e meio distraído</td>
            <td>Adivinhar músicas</td>
            <td>O único que sobrevive à desatenção</td>
          </tr>
          <tr>
            <td>De idades bem variadas</td>
            <td>Adivinhar músicas, desenho</td>
            <td>Sem velocidade de leitura, sem barreira cultural</td>
          </tr>
          <tr>
            <td>De apenas quatro pessoas</td>
            <td>Adivinhar músicas</td>
            <td>A maioria dos outros precisa de seis ou mais</td>
          </tr>
          <tr>
            <td>De doze, e topa algo trabalhoso</td>
            <td>Fishbowl ou Lobisomem</td>
            <td>Os dois precisam desse número para funcionar</td>
          </tr>
        </tbody>
      </table>

      <h2>Três regras que valem para todos</h2>
      <ol>
        <li>
          <strong>Comece antes de todo mundo chegar.</strong> Esperar as duas últimas
          pessoas custa mais energia do que começar sem elas. É mais fácil entrar num
          jogo que já está rolando do que num jogo que está sendo explicado.
        </li>
        <li>
          <strong>Pare enquanto as pessoas ainda querem mais.</strong> A regra mais
          valiosa de todo este assunto. Terminar uma rodada antes é o que faz um grupo
          pedir para jogar de novo; terminar uma rodada depois é o que faz o grupo
          lembrar do jogo como comprido.
        </li>
        <li>
          <strong>Tenha exatamente uma pessoa decidindo.</strong> Não um comitê. Grupos
          deste tamanho são notoriamente ruins em escolher um jogo — vinte minutos de
          “tanto faz, o que vocês querem fazer?” acabam com mais noites do que qualquer
          jogo ruim já acabou. Escolha um, anuncie, comece.
        </li>
      </ol>

      <h2>O padrão de dois minutos</h2>
      <p>
        Se você quer um jogo que não precisa de equipamento, de explicação nem de número
        mínimo de pessoas, ponha uma playlist que todo mundo conhece mais ou menos,
        toque dez segundos de uma faixa aleatória e deixe a sala gritar. É a coisa de
        menor preparo desta página, e funciona de quatro a vinte pessoas.
      </p>
      <p>
        <Link href="/pt/guides/how-to-host-a-music-quiz-night">
          Como conduzir isso para que aguente uma noite inteira
        </Link>{" "}
        é a versão mais longa.
      </p>
    </GuideShell>
  );
}
