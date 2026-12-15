import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "music-quiz-over-video-call";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        Um quiz musical por chamada de vídeo dá errado de um jeito específico e
        previsível, e quase nunca a culpa é do quiz. É do áudio. O anfitrião aperta o
        play, a sala ouve algo que parece um rádio debaixo d’água, e metade dos chutes
        sai errada por motivos que não têm nada a ver com conhecer a música.
      </p>
      <p>
        Duas coisas causam isso, e as duas se resolvem em menos de um minuto quando você
        sabe quais são. Depois vem um terceiro problema — o atraso — que não tem
        conserto nenhum, e que obriga a jogar fora uma regra do jogo presencial.
      </p>

      <h2>Problema um: o processamento de voz está destruindo a música</h2>
      <p>
        Toda plataforma de videochamada aplica, por padrão, um processamento agressivo no
        seu microfone: supressão de ruído, cancelamento de eco, controle automático de
        ganho. Os três existem para tornar uma voz humana inteligível numa sala ruim, e
        os três são francamente hostis à música.
      </p>
      <p>
        A supressão de ruído trata como ruído qualquer som contínuo que não seja fala, o
        que descreve bem um prato de bateria, uma base de sintetizador ou uma linha de
        baixo. O controle automático de ganho abaixa o volume assim que alguém fala. O
        cancelamento de eco remove tudo o que ele acha que já ouviu antes, o que inclui o
        loop em cima do qual a música é construída.
      </p>
      <p>
        Então, se você tocar música no microfone — alto-falante do celular apontado para
        o notebook, ou simplesmente a música tocando na sala —, a plataforma vai
        desmontá-la sistematicamente. A música chega fina, trêmula e sem exatamente as
        partes pelas quais as pessoas reconhecem uma canção.
      </p>

      <div className="callout">
        <p className="callout-title">Nunca encoste o celular no microfone</p>
        <p>
          É a primeira coisa que todo mundo tenta e a pior opção disponível. Empilha
          todos os artefatos de processamento em cima da reverberação da sala e dos
          limites do próprio alto-falante do celular. Se for para levar uma única coisa
          desta página, leve esta.
        </p>
      </div>

      <h2>Problema dois: você está compartilhando vídeo, não áudio</h2>
      <p>
        O compartilhamento de tela não compartilha som a menos que você mande
        explicitamente, e a caixinha é fácil de passar batido porque aparece na janela
        de compartilhamento, e não nas configurações. Como cada plataforma chama isso:
      </p>
      <table>
        <thead>
          <tr>
            <th>Plataforma</th>
            <th>O que ativar</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Zoom</strong></td>
            <td>
              Na janela de compartilhamento: <em>Compartilhar som</em>, e depois escolha{" "}
              <em>Modo de música de alta fidelidade</em> no menu ao lado. Ative também{" "}
              <em>Som original para músicos</em> nas configurações de áudio.
            </td>
          </tr>
          <tr>
            <td><strong>Google Meet</strong></td>
            <td>
              Compartilhe uma <em>guia do Chrome</em>, e não uma janela ou a tela
              inteira, e marque <em>Compartilhar também o áudio da guia</em>. Só o
              compartilhamento de guia leva áudio.
            </td>
          </tr>
          <tr>
            <td><strong>Discord</strong></td>
            <td>
              No computador, o compartilhamento de tela leva o áudio do aplicativo.
              Aumente a taxa de bits do servidor ou do canal, se puder; destas, o
              Discord é a plataforma mais tolerante com música.
            </td>
          </tr>
          <tr>
            <td><strong>Teams</strong></td>
            <td>
              <em>Incluir som do computador</em> na bandeja de compartilhamento. Vem
              desligado por padrão e volta a desligar a cada chamada.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Compartilhar o som do computador em vez do som do microfone também contorna o
        problema um por inteiro: o áudio nunca passa pelo processamento de voz, então
        nada o suprime. Essa é a solução toda, e é por isso que jogos no navegador são
        muito mais fáceis de conduzir numa chamada do que qualquer coisa saindo de uma
        caixa de som na sua sala.
      </p>

      <h2>Problema três: o atraso, que você não consegue consertar</h2>
      <p>
        Cada pessoa na chamada ouve o trecho num momento ligeiramente diferente, e a
        diferença não é pequena — dá de sobra para decidir uma corrida. Quem está no
        wifi de um hotel pode ficar um segundo ou mais atrás de quem está na fibra. Nada
        que você configure muda isso; é a rede.
      </p>
      <p>
        O que significa que <strong>“quem gritar primeiro” não funciona por
        videochamada</strong>. Não é só um pouco injusto: está medindo a qualidade da
        conexão. Qualquer formato competitivo que desempate pela velocidade está
        quebrado aqui.
      </p>
      <p>Três formatos que sobrevivem a isso:</p>
      <ul>
        <li>
          <strong>Rodadas por escrito.</strong> Cada um anota as respostas em particular
          — papel, bloco de notas, uma mensagem privada para o anfitrião — e elas são
          reveladas no fim da rodada. Ninguém está correndo contra ninguém, então a
          latência deixa de importar por completo. É o padrão para jogar à distância, e
          deve ser mesmo.
        </li>
        <li>
          <strong>Times em salas simultâneas.</strong> Toque o trecho para todo mundo e
          depois mande os times para salas separadas por noventa segundos, para
          combinarem uma resposta. Mais lento, e muito mais social — a diversão é a
          discussão, não o chute.
        </li>
        <li>
          <strong>Campainhas num segundo aparelho.</strong> Os jogadores apertam a
          campainha no próprio celular, contra um relógio compartilhado, e não pela
          chamada. Ainda é imperfeito, porque o áudio chegou em momentos diferentes, mas
          fica muito mais próximo do que gritar num microfone.
        </li>
      </ul>
      <p>
        Mais sobre por que a escolha do formato importa mais do que a dificuldade está
        no{" "}
        <a href="/pt/guides/guess-the-song-game-rules">guia de regras e variações</a>.
      </p>

      <h2>Uma lista para conferir antes da chamada</h2>
      <ol>
        <li>
          <strong>Teste com uma pessoa antes de todo mundo chegar.</strong> Cinco
          minutos antes, um amigo, uma música. Todos os problemas desta página ficam
          óbvios em dez segundos de teste de verdade e invisíveis sem ele.
        </li>
        <li>
          <strong>Peça para todo mundo usar fones de ouvido.</strong> Não pelo bem deles
          — pelo seu. Com caixa de som, a música volta para o microfone deles e é
          retransmitida um tempo atrasada, e é isso que transforma um trecho limpo num
          borrão.
        </li>
        <li>
          <strong>Deixe a sala no mudo por padrão.</strong> Os chutes acontecem no chat
          ou no papel. Quinze microfones abertos numa chamada não são um quiz, são ruído
          de fundo.
        </li>
        <li>
          <strong>Use trechos mais longos do que usaria presencialmente.</strong>{" "}
          Acrescente de cinco a dez segundos. Áudio comprimido numa chamada é realmente
          mais difícil de identificar do que o mesmo trecho numa sala, e você está
          compensando o meio, não facilitando o jogo.
        </li>
        <li>
          <strong>Deixe as respostas onde você consiga ver.</strong> Não dá para sentir
          o clima da sala por uma chamada, então você não sabe se o silêncio é gente
          pensando ou se o seu áudio caiu. Estar pronto para seguir em frente rápido é o
          que substitui isso.
        </li>
      </ol>

      <h2>O que fazer quando o áudio falha no meio do jogo</h2>
      <p>
        Vai falhar, uma vez. O jeito de se recuperar é parar na hora, em vez de tocar
        mais três músicas torcendo para se ajeitar: compartilhe de novo, confirme com
        uma pessoa que ela está ouvindo e então repita a música que se perdeu. Uma
        rodada jogada com áudio quebrado é uma rodada em que todo mundo pontua mal sem
        motivo, e ela tira a energia do resto da noite muito mais do que uma pausa de
        dois minutos.
      </p>
      <p>
        Se o que está faltando é o próprio trecho, e não o caminho do áudio que está
        errado — uma música muda, o resto normal —, esse é outro problema, com outra
        solução, explicado em{" "}
        <a href="/pt/guides/songs-with-no-preview-clip">
          por que uma música não tem trecho quando o resto da playlist tem
        </a>
        .
      </p>
    </GuideShell>
  );
}
