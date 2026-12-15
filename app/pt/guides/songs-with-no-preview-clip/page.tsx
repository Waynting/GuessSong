import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "songs-with-no-preview-clip";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        Quarenta e nove músicas de uma playlist tocam normalmente e uma fica muda.
        Parece um bug do que quer que você esteja usando, e de vez em quando é — mas,
        com muito mais frequência, é um fato estrutural sobre de onde vêm os trechos de
        prévia, e vale a pena entender, porque ele diz de quais músicas esperar problema
        antes de você se sentar para jogar.
      </p>
      <p>
        Isto foi escrito por quem construiu um desses jogos. Os detalhes abaixo são
        coisas em que esbarramos e tivemos de consertar, não conselhos genéricos.
      </p>

      <h2>O trecho não vem do Spotify</h2>
      <p>
        Comece por aqui, porque todo o resto decorre disto. A API do Spotify costumava
        entregar um <code>preview_url</code> de trinta segundos para a maioria das
        faixas. No fim de 2024 ela deixou de fazer isso para aplicativos novos, e, com
        as credenciais que um aplicativo pequeno e sem login consegue obter, o campo
        agora volta vazio para praticamente tudo — medimos zero prévias em vinte faixas,
        em quatro mercados diferentes, antes de aceitar que não era um erro de
        configuração.
      </p>
      <p>
        Então um jogo de adivinhação baseado no Spotify lê a <em>lista de faixas</em> no
        Spotify e depois vai buscar o áudio em outro lugar completamente diferente — no
        nosso caso, primeiro na iTunes Search API, depois no Deezer. O que significa que
        a pergunta nunca é “o Spotify tem essa música?”. É <strong>“dá para fazer um
        segundo catálogo concordar que a gravação dele é a mesma gravação?”</strong>, e
        essa é uma pergunta bem mais difícil.{" "}
        <a href="/pt/guides/why-spotify-previews-disappeared">
          O relato completo do que mudou e do que isso quebrou.
        </a>
      </p>

      <h2>Cinco motivos para uma música específica não ter trecho</h2>

      <h3>1. Ela realmente não está no outro catálogo</h3>
      <p>
        Faixas lançadas de forma independente, material de selos pequenos, lançamentos
        regionais, episódios de podcast catalogados como música e uma quantidade
        surpreendente de música muito nova. O catálogo do Spotify e o do iTunes são
        grandes e se sobrepõem, mas não são idênticos. Quanto a este, não há nada a
        fazer.
      </p>

      <h3>2. O título não bate, por causa de um qualificador</h3>
      <p>
        O Spotify guarda <code>Karma Police - Remastered 2011</code>. O iTunes tem a
        mesma gravação como <code>Karma Police</code>, pura e simplesmente. Uma
        comparação exata não casa uma coisa com a outra, então a busca ou falha ou — pior
        — cai numa regra mais frouxa e escolhe outra música do mesmo artista. Esta é uma
        das causas mais comuns, e é invisível de fora: a música está ali, nos dois
        catálogos, com dois nomes.
      </p>
      <p>
        Versões ao vivo, edições de rádio, mixes estendidos, regravações de edições
        deluxe e créditos “(feat.)” que uma plataforma inclui e a outra não fazem todos
        a mesma coisa.
      </p>

      <h3>3. O artista é creditado de outro jeito</h3>
      <p>
        É nos catálogos em alfabetos não latinos que isso pega de verdade. O Spotify
        credita 小幸運 a 田馥甄; o iTunes devolve a faixa como “A Little Happiness”, de
        “Hebe Tien”. Os dois estão certos, nenhum casa com o outro, e qualquer
        comparador rigoroso o bastante para rejeitar respostas erradas vai rejeitar esta
        também. Com colaborações é a mesma história, em escala menor — “The Beatles”
        contra “Beatles”, ou uma plataforma listando três artistas convidados onde a
        outra lista um.
      </p>

      <h3>4. Havia um trecho, e o endereço caducou</h3>
      <p>
        Os trechos de prévia são arquivos numa rede de distribuição de conteúdo, e esses
        endereços mudam de tempos em tempos. Uma música que tocou no mês passado pode
        estar muda hoje sem que nada nela tenha mudado. É por isso que um jogo bem-feito
        guarda o suficiente para localizar o trecho de novo, em vez de só guardar o
        endereço — mas, se você está usando algo que não faz isso, uma resposta antiga
        em cache é uma resposta permanente.
      </p>

      <h3>5. Não há nada errado, e você está sofrendo limitação de requisições</h3>
      <p>
        O que mais importa e o que menos se parece consigo mesmo. As buscas de trecho
        são por faixa, e não por playlist, então um jogo de cinquenta músicas são
        cinquenta requisições separadas a um serviço de terceiros — e aplicativos
        hospedados compartilham seus endereços de saída, de modo que, do ponto de vista
        do catálogo, uma base inteira de usuários parece um único cliente muito
        barulhento.
      </p>
      <p>
        Uma requisição limitada e uma música sem trecho parecem idênticas, a menos que o
        aplicativo tenha o cuidado de distingui-las. Nós publicamos uma versão que não
        tinha: toda falha ficava em cache como “esta música não tem prévia” por uma
        semana, então um minuto de limitação no horário de pico marcava uma fatia do
        catálogo como muda por sete dias. Nunca se reproduziu nos testes, porque o
        endereço de um notebook nunca é o que está sendo limitado.
      </p>

      <div className="callout">
        <p className="callout-title">Como distinguir a causa cinco das outras</p>
        <p>
          Se várias músicas seguidas ficam mudas, é limitação ou um problema de rede,
          não o catálogo. As lacunas de catálogo são espalhadas. Uma sequência de falhas
          consecutivas é quase sempre o aplicativo sendo recusado. Espere uns dois
          minutos e tente de novo.
        </p>
      </div>

      <h2>A falha que é pior do que o silêncio</h2>
      <p>
        Um trecho faltando é óbvio e levemente irritante. A falha que causa estrago de
        verdade é o trecho <em>errado</em> — o áudio toca, todo mundo chuta, e o cartão
        da resposta diz outra coisa.
      </p>
      <p>
        Acontece porque uma busca que não encontra uma correspondência exata vai ficando
        cada vez mais frouxa, e a pergunta mais frouxa — o título sem artista nenhum — é
        respondida pela popularidade. Peça “Hello” ao iTunes sem nenhuma outra restrição
        e você pode receber a cantiga infantil do Pinkfong. Peça “Alone” e recebe Heart.
        Peça “Hello Adele” e o segundo resultado é uma banda tributo cuja faixa tem
        exatamente o título certo, que é precisamente o que uma busca ordenada por
        popularidade traz à tona.
      </p>
      <p>
        A defesa é exigir que qualquer candidato encontrado por uma busca frouxa
        concorde com o original em algo que a busca não forneceu — a duração, ou um
        crédito que cite os mesmos artistas. Um candidato cuja duração está cinquenta
        segundos distante da faixa do Spotify é um cover, e a gravação que você queria é
        aquela cujo relógio bate.
      </p>
      <p>
        Se você está jogando e um trecho claramente não corresponde à resposta, foi isso
        que aconteceu. Pule em vez de discutir, e não dê pontos pela música que
        realmente tocou.
      </p>

      <h2>O que fazer como anfitrião</h2>
      <ol>
        <li>
          <strong>Pule e siga em frente.</strong> Uma faixa muda custa quinze segundos.
          Tentar diagnosticar no meio da festa custa a sala.
        </li>
        <li>
          <strong>Teste a playlist uma vez antes de as pessoas chegarem.</strong> Não
          inteira — comece um jogo, passe por oito ou dez músicas e veja se os silêncios
          estão espalhados ou agrupados. Dois minutos, e isso diz qual playlist usar.
        </li>
        <li>
          <strong>Prefira gravações de estúdio conhecidas.</strong> Não por razões
          musicais: são as gravações com mais chance de existir nos dois catálogos com
          nomes compatíveis. Discografias antigas cheias de remasterizações, álbuns ao
          vivo e lançamentos regionais são onde as lacunas se concentram.{" "}
          <a href="/pt/guides/best-playlists-for-a-guess-the-song-game">
            Mais sobre como escolher uma playlist que toca bem.
          </a>
        </li>
        <li>
          <strong>Tenha uma segunda playlist pronta.</strong> O seguro mais barato que
          existe. Se a primeira se revelar meio muda, você troca em vez de encerrar a
          noite.
        </li>
        <li>
          <strong>Ou jogue sem trechos.</strong> <Link href="/">Ponha em ordem</Link>, na página
          inicial, distribui quatro músicas por rodada para a sala ordenar por ano de
          lançamento e não toca nada — então uma música sem trecho em lugar nenhum não
          lhe custa nada.
        </li>
      </ol>
      <p>
        Se é a playlist inteira que está falhando, e não músicas isoladas, esse é outro
        problema, com quatro causas comuns, três das quais você resolve da página em que
        está:{" "}
        <a href="/pt/guides/spotify-playlist-not-working">
          por que a sua playlist do Spotify não carrega
        </a>
        .
      </p>
    </GuideShell>
  );
}
