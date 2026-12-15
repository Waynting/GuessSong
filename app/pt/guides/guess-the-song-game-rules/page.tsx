import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "guess-the-song-game-rules";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        “Adivinhe a música” não é um jogo só. É uma família de jogos que têm em comum um
        trecho de música e discordam em todo o resto — quem pode responder, quando pode
        responder e o que conta como ter respondido. A maioria das discussões numa noite de
        quiz não é sobre música. É sobre uma dessas três perguntas, feita pela primeira vez
        no meio de uma rodada.
      </p>
      <p>
        Então aqui vai o jogo básico descrito direito, depois as nove variantes que vale a
        pena conhecer, depois as quatro regras da casa que acabam com as discussões antes
        de elas começarem.
      </p>

      <h2>O jogo básico</h2>
      <p>
        Uma pessoa é o anfitrião e não joga. Todos os outros se sentam onde conseguem
        ouvir. O anfitrião toca um trecho curto de uma música aleatória — de cinco a
        trinta segundos, definidos de antemão — e a sala grita o título. A primeira
        resposta certa leva os pontos. O anfitrião é o juiz, e a decisão do juiz é final.
      </p>
      <p>É só isso mesmo. A pontuação a que a maioria dos grupos acaba chegando:</p>
      <ul>
        <li>
          <strong>3 pontos pelo título.</strong> Esse é o jogo. Tem que valer o bastante
          para que nada mais consiga ultrapassá-lo.
        </li>
        <li>
          <strong>1 ponto pelo álbum.</strong> Um bônus para quem conhece o disco e não só
          o single. É dado além dos pontos do título, a quem disser primeiro — não
          necessariamente a mesma pessoa.
        </li>
        <li>
          <strong>Nada pelo artista.</strong> Contraria a intuição, e é o acréscimo mais
          comum às regras da casa. Vale a pena resistir: o artista costuma ser mais fácil
          do que o título, então pagar por ele premia o palpite que as pessoas iam dar de
          qualquer jeito e atrasa a rodada enquanto todo mundo lista nomes.
        </li>
      </ul>
      <p>
        Mais sobre o porquê desses números em particular, e o que acontece com uma sala
        quando eles estão errados, em{" "}
        <a href="/pt/guides/music-quiz-scoring-rules">como pontuar um quiz musical</a>.
      </p>

      <h2>Por que gritar é melhor do que digitar</h2>
      <p>
        Quase toda versão digital deste jogo pede que os jogadores digitem a resposta. É o
        desenho óbvio e é pior do que gritar, por três motivos que só aparecem quando há
        gente de verdade jogando.
      </p>
      <p>
        Digitar transforma um jogo social em catorze pessoas olhando para o próprio
        celular. O corretor automático converte quase-acertos em respostas erradas e
        respostas certas em disparates. E a comparação exata de texto não consegue perceber
        que “Bohemian Rhapsody”, “bohemian rapsody” e “aquela do Bohemian Rhapsody” são a
        mesma resposta, então o jogo ou rejeita quem sabia ou aceita quem não sabia.
      </p>
      <p>
        Um anfitrião humano resolve as três coisas na hora e de graça. O custo é que você
        precisa de um anfitrião, e é por isso que o jogo básico tem um.
      </p>

      <h2>Nove variantes</h2>
      <p>
        Cada uma muda exatamente uma das três perguntas — quem responde, quando, ou o que
        conta. Misturar duas de uma vez costuma dar confusão, então introduza uma de cada
        vez.
      </p>

      <h3>1. Campainhas</h3>
      <p>
        Em vez de gritar, os jogadores apertam a campainha, e a primeira a tocar ganha a
        palavra. Resolve o problema crônico do jogo básico: numa sala barulhenta, a voz
        mais alta ganha os empates, e ter a voz mais alta é um traço de personalidade, não
        uma habilidade. Custa a você o caos sobreposto que faz gritar ser divertido. Melhor
        para grupos competitivos e para qualquer jogo em que o resultado é para ser levado
        a sério.
      </p>

      <h3>2. Rodadas escritas</h3>
      <p>
        Todo mundo escreve a resposta e todas são reveladas no fim da rodada. Ninguém fica
        de fora por ser lento, então uma sala com conhecimentos muito desiguais continua
        envolvida. É também a única variante que funciona de forma confiável numa{" "}
        <a href="/pt/guides/music-quiz-over-video-call">chamada de vídeo</a>, em que o
        atraso do áudio tira o sentido de “o primeiro a responder”. Mais lenta, e bem menos
        barulhenta.
      </p>

      <h3>3. Times</h3>
      <p>
        De duas a cinco pessoas por time, uma delas escolhida para gritar. Reduz à metade o
        número de unidades que respondem, que é o que torna viável uma sala grande — veja{" "}
        <a href="/pt/guides/music-quiz-for-large-groups">como fazer um quiz para vinte
        pessoas ou mais</a>. Também resolve discretamente o problema da confiança: gente
        que jamais gritaria sozinha conta de bom grado para o próprio time.
      </p>

      <h3>4. Complete a letra</h3>
      <p>
        O anfitrião para o trecho no meio de um verso e a sala completa. Testa um tipo de
        conhecimento completamente diferente de lembrar títulos — quem é ruim com nomes
        costuma ser excelente nisso — então é a melhor rodada para acrescentar se um
        jogador vive ganhando tudo.
      </p>

      <h3>5. Rodada relâmpago</h3>
      <p>
        Trechos muito curtos, sem pontos de álbum, sem discussão, próxima música no
        instante em que alguém acerta ou passam cinco segundos. Faça seis ou oito dessas em
        sequência como final. A questão não é a dificuldade, é o ritmo: faz o fim da noite
        parecer diferente do meio.
      </p>

      <h3>6. De quem é a playlist?</h3>
      <p>
        Cada jogador envia as próprias músicas, tudo é embaralhado junto, e a pergunta
        passa a ser “quem nesta sala pôs isso numa playlist”. A melhor variante da família,
        porque a resposta é sobre as pessoas da sala e não sobre música pop, então conhecer
        menos música não custa quase nada.{" "}
        <a href="/pt/guides/mixed-playlist-mode-guide">Como conduzir, e como ler os
        resultados.</a>
      </p>

      <h3>7. Cantarolar e a cappella</h3>
      <p>
        Sem gravação nenhuma: um jogador cantarola ou canta uma música e os outros
        adivinham. Não exige nada, funciona no carro, e é a única variante desta lista que
        sobrevive a um celular sem bateria. Também é muito mais difícil do que parece — a
        maioria das pessoas não consegue cantarolar uma música que conhece perfeitamente
        bem.
      </p>

      <h3>8. Associação de músicas</h3>
      <p>
        O anfitrião diz uma palavra e os jogadores se revezam cantando um verso que a
        contenha. Sem repetir, sem hesitar; o último que continuar de pé ganha. Mal chega a
        ser um quiz, está mais para um jogo de festa, e é especialmente bom com um grupo em
        que algumas pessoas não sabem nada de música atual — todo mundo tem algumas
        centenas de versos de música guardados.
      </p>

      <h3>9. Década às cegas</h3>
      <p>
        Ninguém diz o nome da música. Todos escrevem o ano, ou a década, e o palpite mais
        próximo pontua. Transforma música desconhecida numa rodada jogável, o que significa
        que você finalmente pode usar a playlist que ninguém na sala conhece. No GuessSong,
        o mais parecido é o <Link href="/">Ponha em ordem</Link>: quatro músicas por vez,
        ordenadas por ano de lançamento, sem tocar nenhum trecho.
      </p>

      <div className="callout">
        <p className="callout-title">Acrescentar uma variante no meio do jogo</p>
        <p>
          Anuncie antes do trecho, não depois. Uma regra introduzida depois que uma música
          tocou é uma regra que muda quem ganhou aquela música, e a sala vai perceber mesmo
          que ninguém diga nada.
        </p>
      </div>

      <h2>As quatro regras da casa que vale a pena decidir antes</h2>
      <p>
        Estas são as verdadeiras fontes de toda discussão. Decidi-las leva trinta segundos
        no começo e poupa você de ter a mesma conversa quatro vezes.
      </p>
      <ol>
        <li>
          <strong>Títulos parciais.</strong> “Bohemian” vale por “Bohemian Rhapsody”? A
          regra que funciona é que um título parcial conta se não puder ser nenhuma outra
          música, e o anfitrião decide na hora. A maioria dos grupos é bem mais generosa do
          que espera ser, e o jogo fica melhor assim.
        </li>
        <li>
          <strong>Celulares.</strong> Ou todo mundo pode pesquisar, ou ninguém pode. A
          posição intermediária — tecnicamente proibido, discretamente tolerado — é a pior,
          porque castiga os honestos. A maioria dos grupos proíbe; um grupo com uma grande
          diferença de conhecimento às vezes joga com eles liberados para todos.
        </li>
        <li>
          <strong>Gritar por cima do trecho.</strong> Decida se a música para na primeira
          resposta ou toca até o fim. Parar é mais rápido e mais competitivo. Deixar tocar
          significa que quem estava dois segundos atrás ainda consegue curtir a música, o
          que numa festa importa mais do que parece.
        </li>
        <li>
          <strong>O anfitrião.</strong> Uma pessoa, a noite toda, sem jogar — ou um rodízio
          a cada dez músicas, para todo mundo jogar. O rodízio é mais justo e mais lento.
          Seja qual for a escolha, diga no começo, porque um anfitrião que esperava o
          rodízio e não o teve vai passar a noite se sentindo o empregado da festa.
        </li>
      </ol>

      <h2>O que as regras não consertam</h2>
      <p>
        Um jogo em que uma pessoa ganha todas as rodadas não é um problema de regras, e
        nenhuma variante de pontuação vai salvá-lo. É quase sempre um problema de playlist
        — a música é da época de uma pessoa, ou do gênero de uma pessoa, e todos os outros
        estão chutando.{" "}
        <a href="/pt/guides/best-playlists-for-a-guess-the-song-game">
          Escolher uma playlist que distribua o conhecimento
        </a>{" "}
        faz mais por um jogo equilibrado do que todas as regras desta página juntas.
      </p>
      <p>
        A segunda falha mais comum é uma configuração de dificuldade que ninguém ajustou.{" "}
        <a href="/pt/guides/clip-length-and-difficulty">
          A duração do trecho é o botão para isso
        </a>
        , e ela existe para ser mexida ao longo da noite, não escolhida uma vez só.
      </p>
    </GuideShell>
  );
}
