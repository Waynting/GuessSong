import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "music-quiz-licensing-and-previews";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        Quase ninguém que faz um quiz musical na sala de casa precisa pensar em
        licenciamento. Quase todo mundo que faz um num bar, numa sala de aula, num
        escritório ou num clube já tem a pergunta respondida por outra pessoa. Os casos
        incômodos ficam entre esses dois, e o que ajuda é saber em qual você está antes de
        planejar uma noite em torno disso.
      </p>

      <div className="callout">
        <p className="callout-title">Isto é orientação, não aconselhamento jurídico</p>
        <p>
          Licenciamento de música é lei nacional mais contrato privado, e os dois variam de
          país para país e mudam com o tempo. O que vem a seguir é um mapa das perguntas e
          de quem as responde, para você saber o que perguntar. Para qualquer coisa que
          envolva dinheiro ou um local, pergunte ao local e à entidade de gestão coletiva
          competente no seu país.
        </p>
      </div>

      <h2>As três perguntas separadas</h2>
      <p>
        As pessoas juntam as três numa só e depois se confundem, porque as respostas
        apontam em direções diferentes.
      </p>
      <ol>
        <li>
          <strong>Isto é uma execução pública?</strong> Tocar música gravada para uma
          reunião que não seja a sua família ou o seu círculo social próximo é, em geral,
          tratado como execução pública na maioria das jurisdições, e a execução pública é
          licenciada.
        </li>
        <li>
          <strong>Quem tem essa licença?</strong> Quase sempre o local, não você. Bares,
          restaurantes, hotéis, escolas, academias e a maioria dos locais de trabalho têm
          licenças gerais das entidades de gestão coletiva justamente para que as pessoas
          lá dentro não precisem pensar nisso.
        </li>
        <li>
          <strong>Os termos do serviço que você está usando permitem?</strong> Uma pergunta
          à parte, regida por um contrato e não pela lei de direitos autorais, e a que as
          pessoas quase nunca verificam.
        </li>
      </ol>
      <p>
        A terceira pergunta é a que justifica ler o resto desta página, porque é onde a
        resposta é menos intuitiva.
      </p>

      <h2>Onde entram as entidades de gestão coletiva</h2>
      <p>
        A música gravada em geral carrega dois direitos que precisam ser liberados para a
        execução pública: a composição e a gravação. Na maioria dos países, uma ou duas
        organizações arrecadam por eles em nome dos titulares dos direitos e vendem
        licenças gerais que cobrem todo o uso de catálogo de um local.
      </p>
      <table>
        <thead>
          <tr>
            <th>Onde</th>
            <th>A quem perguntar</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Reino Unido</strong></td>
            <td>PPL PRS (uma licença conjunta que cobre os dois direitos)</td>
          </tr>
          <tr>
            <td><strong>Estados Unidos</strong></td>
            <td>ASCAP, BMI, SESAC, GMR — composições; as gravações variam conforme o uso</td>
          </tr>
          <tr>
            <td><strong>Outros lugares</strong></td>
            <td>
              Quase todo país tem um equivalente. Pesquise o nome do seu país mais
              “entidade de gestão coletiva de direitos autorais”.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Na prática, funciona assim: <strong>se você é convidado num local licenciado, a
        licença é deles e você está coberto por ela.</strong> Se você é o local — está
        fazendo uma noite de quiz num espaço que você administra, ou cobrando entrada — a
        pergunta é sua, e você deveria estar falando diretamente com a entidade em vez de
        ler uma página como esta.
      </p>

      <h2>Reuniões privadas</h2>
      <p>
        Um quiz em casa para os amigos é o caso que todo mundo realmente tem, e é o que não
        gera controvérsia: tocar música numa reunião social privada na sua própria casa não
        é o alvo do licenciamento de execução pública. Ninguém vem atrás da sua sala de
        estar.
      </p>
      <p>
        As fronteiras ficam mais difusas à medida que a reunião fica menos privada — uma
        festa grande num salão alugado, um evento beneficente, um evento público divulgado
        para desconhecidos. O teste útil não é o número de pessoas, é se o grupo é de fato
        um círculo social privado. Se você está divulgando, cobrando ou fazendo o evento
        num espaço que reservou, trate-o como público e pergunte ao local que licença ele
        tem.
      </p>

      <h2>O que uma prévia de trinta segundos realmente é</h2>
      <p>
        Esta é a parte específica de como esses aplicativos funcionam, e em que a suposição
        comum está errada nos dois sentidos.
      </p>
      <p>
        Os serviços de música publicam trechos promocionais curtos por meio das suas APIs
        públicas de busca — a Apple e o Deezer fazem isso, e o Spotify fazia. Eles existem
        para você ouvir uma amostra de algo antes de decidir escutar, e os termos das APIs
        normalmente permitem usá-los para essa finalidade <em>promocional</em>, muitas
        vezes com condições: atribuição, links de volta para a loja, nada de baixar ou
        redistribuir o arquivo, nada de construir algo que substitua o próprio serviço.
      </p>
      <p>
        Duas coisas decorrem disso, e são as que interessam:
      </p>
      <ul>
        <li>
          <strong>Um trecho de prévia não é uma licença para executar a música em público.</strong>{" "}
          Os termos da API e o direito de execução são perguntas sem relação entre si. Usar
          um trecho obtido legalmente num local licenciado não tem problema; usar um num
          evento público sem licença não passa a ser permitido porque o trecho veio de uma
          API oficial.
        </li>
        <li>
          <strong>Um trecho curto tampouco é automaticamente uso justo (fair use ou fair dealing).</strong>{" "}
          “Menos de trinta segundos pode” é folclore. Não existe uma duração abaixo da qual
          o uso seja automaticamente permitido, em nenhuma jurisdição importante. Trechos
          curtos costumam não dar problema na prática por motivos que nada têm a ver com um
          número mágico.
        </li>
      </ul>
      <p>
        O motivo de os jogos serem construídos sobre APIs de prévias, e não sobre faixas
        completas, é mais prosaico do que qualquer um desses: prévias são o que um serviço
        de fato entrega a um aplicativo sem login de usuário e sem acordo comercial.{" "}
        <a href="/pt/guides/why-spotify-previews-disappeared">
          O que aconteceu quando um deles parou.
        </a>
      </p>

      <h2>Três situações, três respostas</h2>
      <table>
        <thead>
          <tr>
            <th>Você está</th>
            <th>O que fazer</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Em casa com amigos</strong></td>
            <td>Nada. Jogue.</td>
          </tr>
          <tr>
            <td><strong>Num bar, escritório, escola ou academia</strong></td>
            <td>
              Pergunte a quem administra o espaço se ele tem licença de música. É quase
              certo que tem, e é uma conversa de trinta segundos.
            </td>
          </tr>
          <tr>
            <td><strong>Organizando um evento público ou com ingresso</strong></td>
            <td>
              Procure a entidade de gestão coletiva do seu país antes de planejar a noite.
              Este é o caso em que errar tem um custo.
            </td>
          </tr>
        </tbody>
      </table>

      <h2>Duas coisas que não são o mesmo que licenciamento</h2>
      <p>
        <strong>Termos de uso dos serviços de streaming.</strong> As assinaturas para o
        consumidor em geral são apenas para uso pessoal, o que é uma restrição contratual
        entre você e o serviço. De empresas que tocam música normalmente se espera que usem
        um serviço comercial de música ambiente. Isso é separado do licenciamento de
        execução, e os dois podem valer ao mesmo tempo.
      </p>
      <p>
        <strong>Gravar ou transmitir o seu quiz.</strong> Uma noite de quiz publicada numa
        plataforma de vídeo é mais um uso diferente, com as suas próprias regras, e é onde a
        identificação automática de conteúdo vai encontrar você, independentemente de
        qualquer coisa nesta página. Se você está gravando, parta do princípio de que a
        música ali é um problema e planeje em torno disso.
      </p>
      <p>
        Com a questão da papelada resolvida, o resto é só fazer uma boa noite —{" "}
        <a href="/pt/guides/how-to-host-a-music-quiz-night">como organizar uma noite de quiz musical</a>{" "}
        cobre a mecânica, e, se o seu quiz for remoto e não numa sala,{" "}
        <a href="/pt/guides/music-quiz-over-video-call">
          o guia de chamadas de vídeo
        </a>{" "}
        trata de um conjunto de problemas completamente diferente.
      </p>
    </GuideShell>
  );
}
