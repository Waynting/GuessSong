import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "how-to-host-a-music-quiz-night";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        A música é a parte fácil. Escolha qualquer playlist decente e as músicas vão dar
        conta. O que decide se uma noite de quiz funciona é um conjunto de decisões bem
        mais sem graça — quanto dura uma rodada, quem controla o botão de pausa, o que
        acontece quando uma pessoa acaba sabendo tudo — e essas costumam ser mal tomadas
        por omissão, porque a maioria dos anfitriões está pensando nas músicas.
      </p>
      <p>
        Isto é o que aprendemos vendo essas noites acontecerem, e o que fazer diferente.
      </p>

      <h2>Decida a duração antes de alguém chegar</h2>
      <p>
        Um quiz musical não é o entretenimento de uma noite inteira. É uma{" "}
        <strong>abertura de quarenta minutos</strong> de que as pessoas se lembram com
        carinho, ou uma maratona de noventa minutos de que elas se lembram como a parte que
        veio antes da parte boa da noite. A diferença está quase toda na duração.
      </p>
      <p>
        Um formato que funciona para um grupo de seis a dez:
      </p>
      <ul>
        <li>
          <strong>20 músicas</strong> na primeira vez com esse grupo. Uns 25 minutos,
          contando a conversa.
        </li>
        <li>
          <strong>30 músicas</strong> se eles já jogaram antes e pediram de novo.
        </li>
        <li>
          <strong>50 músicas</strong> só se você estiver fazendo rodadas de verdade, com
          intervalos entre elas, e outra pessoa estiver cuidando das bebidas.
        </li>
      </ul>
      <p>
        Na dúvida, faça mais curto. Uma sala que queria mais três músicas vai jogar de novo
        no mês que vem. Uma sala que recebeu oito a mais do que queria não vai.
      </p>

      <h2>Uma tela, um anfitrião, e o anfitrião não joga</h2>
      <p>
        A escolha estrutural mais forte que você pode fazer é ter um anfitrião que julga em
        vez de competir. Isso elimina toda discussão sobre quem falou primeiro, garante que
        alguém esteja sempre olhando para a sala e não para o placar, e permite fazer o que
        de fato torna um quiz bom: ajustar a dificuldade ao vivo.
      </p>
      <p>
        Os anfitriões resistem porque isso soa como não poder jogar. Na prática, o
        anfitrião tem o melhor lugar. Você vê o momento exato em que o reconhecimento passa
        pelo rosto de alguém, três segundos antes de a pessoa conseguir dizer o nome do que
        está ouvindo, e é você quem decide se deixa tocar.
      </p>
      <div className="callout">
        <p className="callout-title">Se o anfitrião quiser jogar</p>
        <p>
          Faça rodízio. Conduza as dez primeiras músicas, entregue o aparelho a quem
          estiver em último no placar e deixe essa pessoa conduzir as dez seguintes. Isso
          resolve dois problemas de uma vez: o anfitrião ganha a sua vez, e quem está indo
          pior ganha uma folga de ir pior.
        </p>
      </div>

      <h2>Respostas faladas ganham das escritas neste tamanho</h2>
      <p>
        Quizzes de bar usam folhas de resposta porque quarenta pessoas não conseguem gritar
        para um só anfitrião. Oito conseguem. Abaixo de uns doze jogadores, respostas
        gritadas são simplesmente melhores:
      </p>
      <ul>
        <li>
          <strong>Sem tempo morto.</strong> Rodadas escritas têm uma pausa para a correção a
          cada dez músicas, em que nada acontece e a sala confere o celular.
        </li>
        <li>
          <strong>Os quase-acertos são a graça.</strong> Alguém berrando o nome da banda
          errada com total confiança é boa parte do que as pessoas lembram. Uma folha engole
          isso.
        </li>
        <li>
          <strong>Sem discussão de ortografia.</strong> Ninguém precisa julgar se “Chilli
          Peppers” vale.
        </li>
      </ul>
      <p>
        O custo é que quem fala rápido domina. É um custo real, e é na seção de pontuação,
        mais abaixo, que você o corrige.
      </p>

      <h2>A pessoa que sabe tudo</h2>
      <p>
        Todo grupo tem uma. Lá pela sexta música, o resto da sala já entendeu que não tem
        como ganhar e para de tentar, e essa é a verdadeira falha — não que alguém esteja
        ganhando, mas que outras seis pessoas tenham parado de jogar sem dizer nada.
      </p>
      <p>Três soluções, da que menos parece castigo à que mais parece:</p>
      <ol>
        <li>
          <strong>Dê um trabalho a ela.</strong> Peça que ela seja coanfitriã na segunda
          metade. Conhecimento é mais divertido de exibir como comentário do que como
          pontuação.
        </li>
        <li>
          <strong>Mude a pergunta.</strong> Passe para uma rodada em que cada um envia a
          própria playlist e a pergunta vira “de quem é essa música”. Conhecimento musical
          enciclopédico não ajuda a adivinhar que o seu colega de trabalho ama a Enya em
          segredo.
        </li>
        <li>
          <strong>Ponha o handicap no formato, não na pessoa.</strong> Uma rodada de virada
          em que os pontos valem em dobro para todos abaixo do líder é justa, pública e não
          aponta o dedo para ninguém. Há mais dessas no{" "}
          <a href="/pt/guides/music-quiz-scoring-rules">guia de pontuação</a>.
        </li>
      </ol>
      <p>
        O que não funciona é um handicap particular. As pessoas percebem, e ele soa como
        pena.
      </p>

      <h2>Som: a falha para a qual ninguém se prepara</h2>
      <p>
        Os trechos de prévia são masterizados em volumes absurdamente diferentes, e o
        alto-falante de um notebook numa sala com dez pessoas conversando não dá conta.
        Dois minutos de preparação resolvem uma noite inteira de “dá para aumentar?”:
      </p>
      <ul>
        <li>
          Use uma caixa de som de verdade. Qualquer caixa Bluetooth ganha de qualquer
          notebook. Pareie <em>antes</em> de as pessoas chegarem — parear na frente de uma
          plateia é o jeito mais comum de uma noite de quiz começar mal.
        </li>
        <li>
          Ajuste o volume pela música mais alta que você encontrar, não pela primeira.
          Depois não mexa mais.
        </li>
        <li>
          Se estiver no Bluetooth, conte com uma fração de segundo de atraso quando um
          trecho começa. Inclua isso no seu tempo em vez de brigar com ele.
        </li>
        <li>
          Acomode as pessoas de modo que ninguém fique atrás da caixa de som. Parece óbvio;
          dá errado o tempo todo.
        </li>
      </ul>

      <h2>Arrume a sala para que todos vejam o anfitrião</h2>
      <p>
        O rosto do anfitrião é a interface. As pessoas precisam ver se a resposta delas foi
        registrada, e precisam ver o momento em que a resposta é revelada. Um semicírculo
        aproximado de frente para o anfitrião, com a caixa de som atrás ou ao lado dele,
        funciona. Uma mesa comprida em que quatro pessoas ficam olhando para a nuca de
        alguém não funciona.
      </p>

      <h2>Cinco erros que derrubam uma boa noite</h2>
      <ol>
        <li>
          <strong>Explicar as regras por quatro minutos.</strong> Explique só a primeira
          rodada, em duas frases, e comece. Regra aprendida jogando fica; regra explicada
          de antemão não fica.
        </li>
        <li>
          <strong>Deixar uma música tocar demais.</strong> Se ninguém acertou em quinze
          segundos, ninguém vai acertar. Revele, reaja, siga em frente. A revelação é
          entretenimento rápido; o silêncio não é.
        </li>
        <li>
          <strong>Anunciar o placar depois de cada música.</strong> A cada três ou quatro
          já basta. Atualizar o placar o tempo todo dá cara de burocracia.
        </li>
        <li>
          <strong>Escolher uma playlist que só você conhece.</strong> O seu gosto não é uma
          configuração de dificuldade, é uma exclusão. Veja{" "}
          <a href="/pt/guides/best-playlists-for-a-guess-the-song-game">como escolher uma playlist</a>.
        </li>
        <li>
          <strong>Não saber como termina.</strong> Diga o número de músicas em voz alta no
          começo. Um jogo com linha de chegada à vista tem uma última rodada pela qual as
          pessoas se esforçam; um sem ela simplesmente para quando alguém se cansa.
        </li>
      </ol>

      <h2>Um roteiro que funciona</h2>
      <table>
        <thead>
          <tr>
            <th>Etapa</th>
            <th>Músicas</th>
            <th>Duração do trecho</th>
            <th>Para que serve</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Aquecimento</td>
            <td>5</td>
            <td>15–30s</td>
            <td>Todo mundo pontua alguma coisa. Ninguém está perdendo ainda.</td>
          </tr>
          <tr>
            <td>Principal</td>
            <td>10–15</td>
            <td>10s</td>
            <td>O jogo de verdade. Rápido, competitivo.</td>
          </tr>
          <tr>
            <td>Virada</td>
            <td>5</td>
            <td>10s</td>
            <td>Pontos em dobro abaixo do líder. Reabre a noite.</td>
          </tr>
          <tr>
            <td>Final</td>
            <td>3–5</td>
            <td>5s</td>
            <td>Curto e implacável. Termina num pico, não num apagar das luzes.</td>
          </tr>
        </tbody>
      </table>
      <p>
        O formato importa mais do que os números: comece generoso, aperte no meio, reabra o
        placar, termine rápido. Uma noite que vai ficando mais difícil dá a sensação de
        estar crescendo. Uma noite numa dificuldade só parece uma lista.
      </p>

      <h2>Tenha um plano para uma música sem áudio</h2>
      <p>
        Algumas faixas não têm trecho de prévia disponível em lugar nenhum — uma limitação
        real de como as prévias de música funcionam, explicada{" "}
        <a href="/pt/guides/why-spotify-previews-disappeared">neste texto sobre o que aconteceu com as prévias do Spotify</a>.
        Não pare para investigar o problema na frente da sala. Pule, diga “essa está
        quebrada, próxima”, e mantenha o ritmo. A sala não vai se importar, a não ser que
        você a faça se importar.
      </p>
    </GuideShell>
  );
}
