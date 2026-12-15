import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "spotify-playlist-not-working";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        Uma playlist que não carrega é o problema mais comum num jogo baseado no
        Spotify, e quase sempre acontece no pior momento possível — oito pessoas se
        sentando, o anfitrião colando um link, nada acontecendo.
      </p>
      <p>
        A boa notícia é que as causas são poucas e dá para distingui-las. Na nossa
        experiência, quatro delas respondem por quase tudo, e três se resolvem em menos
        de um minuto. Percorra esta lista na ordem.
      </p>

      <h2>1. É uma das playlists do próprio Spotify</h2>
      <p>
        Esta é, de longe, a maior causa, e surpreende todo mundo, porque essas playlists
        são as mais visíveis do aplicativo.
      </p>
      <p>
        As playlists com curadoria do próprio Spotify — Today’s Top Hits, Descobertas da
        Semana, RapCaviar, All Out 2000s, todas as playlists “This Is”, a maioria dos
        mixes de clima e de gênero da página de navegação —{" "}
        <strong>não podem ser lidas de jeito nenhum por aplicativos de terceiros</strong>.
        No fim de 2024 o Spotify restringiu o acesso ao seu catálogo editorial para
        aplicativos recém-registrados, e os pedidos por essas playlists agora voltam
        como “não encontrada”, embora a playlist evidentemente exista e você esteja
        olhando para ela.
      </p>
      <div className="callout">
        <p className="callout-title">Como reconhecer uma em dois segundos</p>
        <p>
          Olhe o id da playlist no link. Se ele começa com <code>37i9</code>, é uma
          playlist editorial do Spotify e nenhum aplicativo de terceiros consegue
          carregá-la:
          <br />
          <code>open.spotify.com/playlist/<strong>37i9</strong>dQZF1DXcBWIGoYBM5M</code>
        </p>
      </div>
      <p>
        <strong>A solução, que leva uns trinta segundos:</strong> abra a playlist no
        Spotify, selecione todas as faixas, adicione-as a uma playlist nova, sua, torne
        essa playlist pública e use o link dela. Uma cópia que pertence a uma conta de
        usuário comum é lida sem problema. As faixas são idênticas.
      </p>
      <p>
        É também uma boa desculpa para enxugá-la. Uma playlist de paradas copiada
        costuma ficar melhor para um quiz depois que você apaga as dez músicas que
        ninguém na sua sala vai conhecer —{" "}
        <Link href="/pt/guides/best-playlists-for-a-guess-the-song-game">mais sobre isso aqui</Link>.
      </p>

      <h2>2. A playlist é privada, ou apenas colaborativa</h2>
      <p>
        Uma playlist precisa ser pública para que um aplicativo que não está conectado
        como você consiga vê-la. Isso pega as pessoas de surpresa porque uma playlist
        privada ainda gera um link de compartilhamento perfeitamente normal — o link
        funciona para você, porque você está conectado como dono, e falha para todas as
        outras pessoas e para todo o resto.
      </p>
      <p>
        <strong>A solução:</strong> no Spotify, abra a playlist, use o menu de três
        pontos e escolha a opção de torná-la pública. No celular o texto varia um pouco
        conforme a versão, mas está sempre nesse menu. Depois copie o link de novo — e
        espere alguns segundos, já que a mudança nem sempre é instantânea.
      </p>
      <p>
        Note que “colaborativa” não é o mesmo que “pública”. Uma playlist colaborativa
        que não seja também pública continua não podendo ser lida.
      </p>

      <h2>3. É o tipo errado de link</h2>
      <p>
        O Spotify tem vários pontos de compartilhamento, e nem todos produzem um
        endereço de playlist. Os que falham:
      </p>
      <ul>
        <li>
          <strong>Um link de faixa.</strong> <code>/track/…</code> é uma música só, não
          um <code>/playlist/…</code> — confira esse segmento do caminho. O GuessSong
          diz isso, em vez de dizer apenas que o link está errado. Adicione a música a
          uma playlist sua e use essa, ou cole a página do artista, que toca as dez mais
          populares dele.
        </li>
        <li>
          <strong>Uma pasta.</strong> As pastas agrupam playlists no aplicativo para
          computador e não são playlists. Não há nada para compartilhar.
        </li>
        <li>
          <strong>Um link cortado.</strong> O id de uma playlist tem exatamente 22
          letras e dígitos. Se o fim do link se perdeu quando ele foi copiado de uma
          conversa, o que sobrou já não é uma playlist.
        </li>
      </ul>
      <p>
        <strong>Como é um link que funciona:</strong>
        <br />
        <code>https://open.spotify.com/playlist/3cEYpjA9oz9GiPac4AsH4n</code>
      </p>
      <p>
        Tudo o que vem depois de um <code>?</code> são parâmetros de rastreamento e pode
        ficar ou sair; não faz diferença. Também não faz diferença um segmento de idioma
        no meio (<code>open.spotify.com/intl-ja/playlist/…</code>), que o player da web
        acrescenta fora dos Estados Unidos.
      </p>
      <p>
        Quatro formatos que parecem errados e não são, pelo menos aqui:
      </p>
      <ul>
        <li>
          <strong>Um link de artista.</strong> <code>/artist/…</code> toca as dez
          músicas mais populares do artista onde você está — um jogo curto, ou uma
          rodada do jogo de ordenar, se os anos delas forem bem espalhados. Antes era
          recusado; desde novembro de 2026, carrega.
        </li>
        <li>
          <strong>Um link de álbum.</strong> <code>/album/…</code> toca como uma
          playlist: cole e o jogo é montado com as faixas do álbum. (Antes era recusado
          — se disseram para você copiar as músicas para uma playlist, isso não é mais
          necessário.) A única coisa que ele não consegue é o jogo Ponha em ordem, já
          que todas as faixas têm o mesmo ano de lançamento do álbum.
        </li>
        <li>
          <strong>Um URI do Spotify.</strong> <code>spotify:playlist:…</code> é o
          formato interno do aplicativo para computador, e não um endereço da web. O
          GuessSong lê; muitas outras ferramentas não, então, se alguma recusar, use o
          link da web.
        </li>
        <li>
          <strong>Um endereço curto <code>spotify.link</code>.</strong> Alguns menus de
          compartilhamento do celular entregam um redirecionamento em vez do endereço
          real. O GuessSong segue o redirecionamento por você. Se ele disser que não
          conseguiu abrir o link curto, é uma falha passageira do nosso lado, e não um
          link ruim — tente de novo, ou abra o link curto num navegador e copie o
          endereço em que ele for parar.
        </li>
      </ul>

      <h2>4. Limitação de requisições — e como distingui-la</h2>
      <p>
        Esta é de outra natureza em relação às três primeiras, e confundi-la com elas é
        o que mais faz perder tempo.
      </p>
      <p>
        O Spotify limita a frequência com que um aplicativo pode chamar sua API, e o
        limite vale para{" "}
        <strong>o aplicativo como um todo, não para você</strong>. Então, se muita gente
        está começando jogos no mesmo momento, uma playlist perfeitamente boa pode ser
        recusada por um tempo. O seu link não é o problema, e colá-lo de novo não vai
        ajudar.
      </p>
      <p>
        Um aplicativo bem-feito avisa explicitamente da diferença, em vez de mostrar um
        erro genérico — ouvir que é para conferir se a playlist é pública quando ela
        sempre foi pública é como um anfitrião acaba passando dez minutos mexendo em
        configurações que nunca estiveram erradas. Se você vir uma mensagem dizendo que
        o serviço está ocupado ou indicando um tempo de espera, é isto.
      </p>
      <p>
        <strong>A solução:</strong> espere um ou dois minutos e tente de novo. Nada do
        seu lado precisa mudar. Playlists que já foram carregadas recentemente costumam
        continuar funcionando o tempo todo, então, se você tem uma playlist reserva que
        usou mais cedo, ela provavelmente ainda vai começar.
      </p>

      <h2>Causas mais raras que vale conhecer</h2>
      <ul>
        <li>
          <strong>A playlist está vazia, ou tem menos faixas do que o jogo precisa.</strong>{" "}
          Arquivos locais numa playlist não contam — não estão nos servidores do Spotify
          e são invisíveis para qualquer API.
        </li>
        <li>
          <strong>Restrições regionais.</strong> Uma playlist feita só de faixas
          indisponíveis no mercado que o aplicativo consulta pode voltar parecendo
          vazia.
        </li>
        <li>
          <strong>Playlists muito grandes são lidas por amostragem.</strong> Playlists
          na casa dos milhares costumam ser lidas só até um teto — algumas centenas de
          faixas, tiradas de vários pontos da lista. Para um jogo que toca 30 músicas
          isso não muda nada, mas é por isso que uma playlist de 4.000 faixas não leva
          um minuto para carregar.
        </li>
        <li>
          <strong>A playlist foi apagada, ou o dono a tornou privada depois de compartilhar.</strong>{" "}
          O link sobrevive; a playlist, não.
        </li>
      </ul>

      <h2>Um problema diferente: carregou, mas há músicas sem áudio</h2>
      <p>
        Se a playlist carregou normalmente e o jogo roda, mas algumas faixas ficam mudas
        ou são puladas, nada do que está acima se aplica. Esse é o problema dos trechos
        de prévia, e a causa não tem relação: o Spotify parou de fornecer endereços de
        prévia de 30 segundos a aplicativos novos, então os jogos agora buscam os
        trechos em outro lugar, e a cobertura não é total.
      </p>
      <p>
        <Link href="/pt/guides/why-spotify-previews-disappeared">
          O que realmente aconteceu, e o que medimos
        </Link>{" "}
        é a história completa. A versão curta: escolha faixas conhecidas e a taxa de
        acerto é muito alta.
      </p>

      <h2>Consulta rápida</h2>
      <table>
        <thead>
          <tr>
            <th>Sintoma</th>
            <th>Causa mais provável</th>
            <th>Solução</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Não encontrada, mas a playlist claramente existe</td>
            <td>Playlist editorial (<code>37i9…</code>)</td>
            <td>Copie as faixas para uma playlist pública sua</td>
          </tr>
          <tr>
            <td>Não encontrada, e a playlist é sua</td>
            <td>Privada</td>
            <td>Torne-a pública e copie o link de novo</td>
          </tr>
          <tr>
            <td>Rejeitada na hora como inválida</td>
            <td>Link de faixa, ou um link cortado</td>
            <td>Use um endereço <code>/playlist/</code>, <code>/album/</code> ou <code>/artist/</code></td>
          </tr>
          <tr>
            <td>Funcionou mais cedo, falha agora</td>
            <td>Limitação de requisições</td>
            <td>Espere um minuto; não mude nada</td>
          </tr>
          <tr>
            <td>Carrega, mas as faixas ficam mudas</td>
            <td>Não há trecho de prévia disponível</td>
            <td>Prefira faixas conhecidas</td>
          </tr>
        </tbody>
      </table>
    </GuideShell>
  );
}
