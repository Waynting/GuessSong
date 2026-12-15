import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "music-quiz-round-ideas";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        Um quiz musical feito só de rodadas de “qual é a música” é a mesma rodada jogada
        oito vezes. Funciona por uns vinte e cinco minutos. Depois disso a sala já
        aprendeu tudo o que o formato tinha para ensinar, as mesmas duas pessoas estão
        ganhando, e a noite segue por educação.
      </p>
      <p>
        O que resolve não são músicas mais difíceis. São rodadas que fazem uma pergunta
        diferente, de modo que ser bom em uma não garanta ser bom na seguinte. Aqui vão
        doze que só precisam de uma playlist e de um anfitrião, organizadas pelo que
        fazem com a sala, e não por tema.
      </p>

      <h2>Rodadas que mudam o que está sendo testado</h2>

      <h3>1. Só as introduções</h3>
      <p>
        Dois ou três segundos, nada mais. Não é uma versão mais difícil da rodada normal
        — é outra habilidade. Trechos muito curtos premiam o detalhe de produção: um som
        de bateria, um timbre de sintetizador, o reverb exato de uma caixa. Quem ganha
        muitas vezes não é quem mais conhece música, e é exatamente por isso que vale
        colocá-la no meio de uma noite em que alguém está disparando na frente.
      </p>

      <h3>2. Complete a letra</h3>
      <p>
        Corte o trecho no meio do verso e deixe a sala completar. Lembrar a letra e
        lembrar o título moram em partes diferentes da memória das pessoas, e a
        distância entre as duas é grande. Conte com pelo menos uma pessoa que não
        pontuou a noite inteira ganhando esta com folga.
      </p>

      <h3>3. Década às cegas</h3>
      <p>
        Ninguém diz nome nenhum. Cada um anota o ano em que acha que a música saiu, e o
        palpite mais próximo leva os pontos. O motivo para fazer é prático: ela torna
        jogável a música que ninguém conhece. Uma playlist que estaria morta numa rodada
        de nomes rende uma rodada de palpites perfeitamente boa, e assim você finalmente
        pode usar as favoritas obscuras de alguém sem deixar o resto da mesa a ver
        navios.
      </p>
      <p>
        O GuessSong já traz uma versão disso que não precisa de áudio nenhum:{" "}
        <Link href="/">escolha “Ponha em ordem” na página inicial</Link> e cada rodada distribui
        quatro músicas da playlist para a sala ordenar por ano de lançamento, da mais
        antiga para a mais nova. O anfitrião revela os anos e dá os pontos.
      </p>

      <h3>4. Resumo em uma palavra</h3>
      <p>
        O anfitrião descreve a música em exatamente uma palavra, antes de qualquer som
        tocar. A sala chuta. Se ninguém acertar, toque o trecho. É uma rodada de
        aquecimento, não de pontuação, e é disparado o melhor jeito de abrir a noite com
        um grupo que não se conhece, porque a risada vem da palavra do anfitrião, e não
        da ignorância de ninguém.
      </p>

      <h3>5. A versão cover</h3>
      <p>
        Toque um cover e peça o artista original. Duas coisas fazem isso funcionar:
        covers costumam ser reconhecíveis para quem não conhece o original, e a resposta
        premia um tipo de conhecimento completamente diferente. Cuidado na busca — muito
        do que está catalogado como cover nos serviços de streaming é uma gravação
        imitando o original feita por uma banda tributo, e essa não é a mesma rodada.
      </p>

      <h2>Rodadas que mudam quem pode ganhar</h2>

      <h3>6. De quem é a playlist?</h3>
      <p>
        Cada um manda a própria música, tudo é embaralhado num único monte, e a pergunta
        não é qual é a música, mas qual pessoa da sala a colocou ali. A melhor rodada
        desta lista, e a única em que saber menos de música quase não custa nada. O
        raciocínio por trás dela, e o que fazer com os resultados, está no{" "}
        <a href="/pt/guides/mixed-playlist-mode-guide">
          guia do modo Playlist de cada um (Mixed Playlist Mode)
        </a>
        .
      </p>

      <h3>7. Rodada com handicap</h3>
      <p>
        Quem está na liderança responde por último. Recebe o mesmo trecho e a mesma
        pergunta, mas só depois de todos os outros terem tentado. Brutalmente eficaz,
        levemente humilhante e muito mais bem recebida do que qualquer alternativa
        educada — a sala gosta bem mais de ver o líder se contorcer do que de um ajuste
        de pontuação que ninguém consegue acompanhar.
      </p>

      <h3>8. Duplas</h3>
      <p>
        Dividam-se em duplas por uma rodada, desequilibradas de propósito: quem mais
        conhece música com quem menos conhece. A resposta só vale se a dupla concordar.
        É uma rodada de conversa disfarçada de rodada de quiz, e é o jeito mais rápido
        de fazer um grupo que chegou separado começar a conversar.
      </p>

      <h3>9. Roubada</h3>
      <p>
        Se ninguém acertar a música dentro do trecho, ela vai para quem está em último
        lugar, que ganha uma tentativa livre com um trecho mais longo. Não custa nada,
        leva dez segundos e dá ao fundo da tabela um motivo para continuar prestando
        atenção na segunda metade.
      </p>

      <h2>Rodadas que mudam o ritmo</h2>

      <h3>10. Rodada relâmpago</h3>
      <p>
        De seis a dez músicas em sequência. Trechos curtos, sem pontos de álbum, sem
        discussão, próxima música assim que alguém acertar ou cinco segundos passarem.
        Use como final. O objetivo não é a dificuldade — é que os últimos dez minutos da
        noite não pareçam os quarenta do meio.
      </p>

      <h3>11. Rodada para cantar junto</h3>
      <p>
        Trechos de trinta segundos, tudo óbvio, pontuação quase um detalhe. Lá pelos
        vinte segundos a sala para de competir e começa a cantar, e isso é uma vantagem
        se você usar de propósito. Coloque uma no meio, quando a energia cair, e outra
        no fim, se o grupo for mais de festa do que de quiz.{" "}
        <a href="/pt/guides/clip-length-and-difficulty">
          Por que a duração do trecho muda a atividade, e não só a dificuldade.
        </a>
      </p>

      <h3>12. O coringa</h3>
      <p>
        Uma música, anunciada com antecedência, valendo o triplo. Antes de ela tocar, os
        jogadores declaram se estão dentro — e uma resposta errada no coringa custa
        pontos. É a única rodada desta lista em que alguém pode perder terreno, e é
        exatamente por isso que funciona como encerramento: uma noite que estava
        decidida há vinte minutos volta a ficar em aberto.
      </p>

      <div className="callout">
        <p className="callout-title">Uma ordem de rodadas que funciona</p>
        <p>
          Resumo em uma palavra para abrir, três rodadas normais, complete a letra, de
          quem é a playlist, uma para cantar junto quando a energia cair, só as
          introduções, depois uma rodada relâmpago e o coringa. Cerca de noventa minutos
          para oito a doze pessoas, e o desenho da coisa — fácil, competitivo, social,
          difícil, rápido — importa mais do que qualquer rodada isolada.
        </p>
      </div>

      <h2>Duas regras para montar a noite</h2>
      <p>
        <strong>Nunca faça duas rodadas do mesmo tipo em seguida.</strong> Duas rodadas
        difíceis seguidas soam para a sala como “esse jogo piorou”, mesmo que cada uma,
        sozinha, tivesse ido bem. Alterne o que está sendo testado e o mesmo material
        parece variado.
      </p>
      <p>
        <strong>Anuncie a rodada antes da música, sempre.</strong> Uma rodada cujas
        regras chegam depois do primeiro trecho já custou a alguém a resposta que estava
        prestes a dar, e essa é a única coisa de que uma sala realmente guarda rancor.
        Vinte segundos de explicação não são tempo morto — são o momento em que cada um
        decide o quanto vai se esforçar.
      </p>
      <p>
        O resto da mecânica — onde as pessoas se sentam, o que fazer com quem sabe tudo,
        quanto tempo a coisa toda deve durar — está em{" "}
        <a href="/pt/guides/how-to-host-a-music-quiz-night">
          como organizar uma noite de quiz musical
        </a>
        . Se o seu grupo tem mais de umas quinze pessoas, leia antes{" "}
        <a href="/pt/guides/music-quiz-for-large-groups">o guia para grupos grandes</a>,
        porque várias destas rodadas precisam ser adaptadas para sobreviver a uma
        multidão.
      </p>
    </GuideShell>
  );
}
