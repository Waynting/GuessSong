import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "music-quiz-scoring-rules";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        Pontuação parece contabilidade. Não é. O sistema de pontuação é o que decide se
        as pessoas ainda estão jogando no último terço da noite, e quase todo quiz
        musical que morre, morre porque alguém abriu dez pontos de vantagem na música
        doze e cinco pessoas pararam de tentar, sem alarde.
      </p>
      <p>
        Aqui está o que os números estão fazendo, e cinco variações que resolvem o
        problema específico que você tem.
      </p>

      <h2>Por que três pontos pelo título e um pelo álbum</h2>
      <p>
        O padrão no GuessSong é <strong>3 pontos por dizer o nome da música e mais 1 por
        dizer o álbum de onde ela veio</strong>, cada um concedido no máximo uma vez por
        rodada. Essa proporção cumpre três funções.
      </p>
      <ul>
        <li>
          <strong>A resposta principal continua sendo a principal.</strong> Em 3:1, vale
          a pena correr atrás do bônus, mas ele nunca substitui a habilidade principal.
          Uma divisão 1:1 transformaria o jogo num concurso de curiosidades sobre álbuns
          com música de acompanhamento.
        </li>
        <li>
          <strong>Dá à sala uma segunda pergunta.</strong> O instante depois que alguém
          grita o título normalmente é morto. Um bônus em jogo mantém outras seis
          pessoas atentas por mais alguns segundos, e é outro tipo de conhecimento,
          então costuma ser outra pessoa que acerta.
        </li>
        <li>
          <strong>Cria um degrau de recuperação que não é uma rodada inteira.</strong>{" "}
          Quem está quatro pontos atrás pode fechar a diferença em três ou quatro
          músicas juntando bônus. É o bastante para manter a pessoa no jogo sem nunca
          lhe dar um atalho.
        </li>
      </ul>
      <p>
        A regra de um prêmio por tipo importa tanto quanto os números. Sem ela, um
        anfitrião generoso infla sem querer uma única rodada para oito ou nove pontos, e
        essa rodada decide a noite.
      </p>

      <h2>O problema do líder disparado</h2>
      <p>
        Este é o jeito como a coisa falha. Tem uma assinatura reconhecível: a sala fica
        mais quieta, duas pessoas continuam gritando, e o resto passou a conversar entre
        si.
      </p>
      <p>
        O ponto importante é que <strong>o problema não é alguém estar ganhando. É os
        outros terem calculado, corretamente, que não têm como.</strong> Ninguém se
        incomoda de perder um jogo apertado. O que mata uma noite de quiz é um jogo que
        está matematicamente encerrado há vinte minutos e continua sendo jogado.
      </p>
      <p>
        Então a solução não é frear o líder. É manter a conta em aberto.
      </p>

      <h2>Cinco variações que mantêm o jogo apertado</h2>

      <h3>1. A rodada da virada</h3>
      <p>
        Num bloco de cinco músicas perto do fim, <strong>todo mundo abaixo do líder
        atual pontua em dobro</strong>. Anuncie em voz alta, antes de o bloco começar.
      </p>
      <p>
        É a melhor das cinco, porque é pública, mecânica e impessoal. Não é um favor
        para ninguém e não aponta o dedo para o líder — só reabre o placar exatamente no
        ponto da noite em que ele costuma ter fechado. Um líder com oito pontos de
        vantagem deixa de estar seguro, então ele também continua jogando para valer.
      </p>

      <h3>2. A roubada</h3>
      <p>
        Se ninguém disser o nome da música antes de o trecho acabar, o anfitrião toca
        mais uma vez e{" "}
        <strong>só o jogador que está em último lugar pode responder</strong>, valendo o
        dobro.
      </p>
      <p>
        Transforma as rodadas mortas — aquelas em que o trecho termina em silêncio — nos
        momentos mais interessantes da noite. Não custa nada, porque essas rodadas já
        estavam perdidas.
      </p>

      <h3>3. Apostas, antes do trecho</h3>
      <p>
        Uma vez a cada cinco músicas, os jogadores se comprometem em particular com uma
        aposta de 1, 2 ou 3 pontos antes de ouvir qualquer coisa. Acertou, ganha a
        aposta; errou, perde.
      </p>
      <p>
        Acrescenta uma decisão que não tem nada a ver com conhecimento musical, e é
        justamente por isso que redistribui pontos. Use de vez em quando — em toda
        rodada, o jogo viraria aritmética.
      </p>

      <h3>4. Times, sorteados depois do primeiro bloco</h3>
      <p>
        Joguem dez músicas individualmente, depois dividam-se em duplas, o mais forte
        com o mais fraco, e joguem o resto em times. Dois efeitos: os jogadores mais
        fortes deixam de competir entre si, e o jogador menos confiante passa a ter
        alguém confirmando seus chutes em voz alta, o que normalmente era tudo de que
        ele precisava.
      </p>
      <p>
        Esta é a solução para um grupo em que uma ou duas pessoas estão realmente muito
        à frente do resto.
      </p>

      <h3>5. Mude o que está sendo pontuado</h3>
      <p>
        A solução mais completa é parar de fazer a pergunta em que o especialista é bom.
        Numa rodada montada com as playlists de cada um, a pergunta que vale pontos
        passa a ser{" "}
        <strong>de quem é a playlist de onde isso veio</strong> — e conhecer todas as
        músicas já gravadas não ajuda a adivinhar que o seu colega quietinho ouve
        power ballads. Veja{" "}
        <a href="/pt/guides/mixed-playlist-mode-guide">
          o modo Playlist de cada um (Mixed Playlist Mode)
        </a>
        , em que esse palpite vale 2 pontos além dos 3 e 1 de sempre.
      </p>

      <h2>Regras que vale combinar antes da primeira música</h2>
      <ul>
        <li>
          <strong>Resposta errada não custa nada.</strong> Penalidades fazem as pessoas
          pararem de chutar, e uma sala que parou de chutar é uma sala que parou de
          jogar. A exceção é a aposta declarada, que o jogador escolheu.
        </li>
        <li>
          <strong>Só o artista não é a música.</strong> Senão metade da sala grita o
          nome da banda a cada trecho. Se quiser premiar, faça valer 1 ponto, como o
          álbum.
        </li>
        <li>
          <strong>Perto o bastante é o bastante.</strong> Um artigo faltando, um acento,
          uma tradução aproximada do título — tudo vale. Julgar a redação exata é o
          jeito mais rápido de fazer uma festa parecer uma prova.
        </li>
        <li>
          <strong>A palavra do anfitrião é final, e o anfitrião diz isso no começo.</strong>{" "}
          Uma frase logo de saída evita todas as discussões depois. Em gritos
          simultâneos, leva quem o anfitrião ouviu primeiro; isso é um julgamento, não
          uma medição, e todo mundo deve saber disso antes de começar.
        </li>
      </ul>

      <h2>De quanto em quanto tempo ler o placar</h2>
      <p>
        A cada três ou quatro músicas. Não a cada música — isso transforma o jogo em
        burocracia e faz da diferença de pontos a coisa mais visível da sala. Também não
        nunca: as pessoas precisam saber se os últimos cinco minutos mudaram alguma
        coisa.
      </p>
      <p>
        Um refinamento que vale o esforço: ao ler, leia de baixo <em>para cima</em>, e
        leia as diferenças em vez dos totais. “Três pontos entre o quarto e o primeiro”
        é um jogo em aberto. “Sam tem 22” é um resultado.
      </p>

      <h2>Como encerrar</h2>
      <p>
        Diga o número de músicas no começo e pare ali, mesmo que o jogo esteja apertado
        — principalmente se estiver apertado. Um quiz que termina enquanto as pessoas
        ainda querem mais uma rodada é um quiz que será jogado de novo. Desempate por
        morte súbita é o único bom motivo para acrescentar músicas: mesmas regras,
        trechos de cinco segundos, a primeira resposta certa leva.
      </p>
    </GuideShell>
  );
}
