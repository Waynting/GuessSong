import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "mixed-playlist-mode-guide";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        Um quiz musical comum faz uma pergunta: que música é essa. É uma boa pergunta, mas
        tem um teto — ganha quem conhece mais música, e depois de duas rodadas todo mundo
        na sala sabe quem é essa pessoa.
      </p>
      <p>
        O modo Playlist de cada um (Mixed Playlist Mode) faz uma pergunta diferente. Cada
        um envia a própria playlist, as listas são misturadas num único conjunto, e a
        rodada passa a ser: <strong>de quem é a playlist de onde isso saiu?</strong> Essa
        pergunta não tem especialista. O seu amigo que sabe o nome de qualquer lado B de
        1997 não faz ideia de que a pessoa do outro lado da mesa ouve Enya em silêncio há
        uma década.
      </p>

      <h2>Por que a pergunta é melhor</h2>
      <ul>
        <li>
          <strong>Ninguém consegue estudar para ela.</strong> A resposta não está na
          música, está nas pessoas, e todo mundo na sala tem mais ou menos o mesmo acesso a
          isso.
        </li>
        <li>
          <strong>Toda música é de alguém.</strong> Num quiz normal, uma faixa que ninguém
          conhece é tempo morto. Aqui é a rodada mais interessante da noite, porque alguém
          tem que assumi-la.
        </li>
        <li>
          <strong>Ela produz a revelação.</strong> O momento em que um nome aparece ao lado
          de uma música e a sala se vira para olhar aquela pessoa é o que todo mundo comenta
          depois. A revelação de um título nunca fez isso, nem uma vez.
        </li>
        <li>
          <strong>Funciona com pouca gente.</strong> Quatro pessoas bastam. Um quiz
          convencional precisa de seis ou mais para parecer um evento.
        </li>
      </ul>

      <h2>Duas formas de coletar as playlists</h2>

      <h3>Passar este celular de mão em mão</h3>
      <p>
        O aparelho do anfitrião dá a volta na sala. Cada pessoa digita o nome e cola o link
        da própria playlist, depois passa adiante. Uma confirmação mascarada mostra que uma
        playlist foi adicionada sem revelar o que há nela, para que a pessoa seguinte não
        possa espiar.
      </p>
      <p>
        Melhor para: uma mesa de quatro a seis, todo mundo no mesmo lugar, sem complicação
        com códigos. Não precisa de nada além do aparelho que já está rodando o jogo.
      </p>

      <h3>Sala com QR code</h3>
      <p>
        O anfitrião abre uma sala e recebe um código curto e um QR code. Cada um escaneia
        no próprio celular, envia a própria playlist e aparece na tela do anfitrião
        conforme chega. Ninguém instala nada — é uma página da web.
      </p>
      <p>
        Melhor para: mais de seis pessoas, grupos espalhados pela sala e qualquer um que não
        queira entregar o celular desbloqueado a sete pessoas. Também é bem mais rápido:
        todo mundo envia ao mesmo tempo, e não um depois do outro.
      </p>
      <div className="callout">
        <p className="callout-title">As salas expiram de propósito</p>
        <p>
          Uma sala vive algumas horas e foi feita para ser consumida uma vez, quando o
          anfitrião começa o jogo. Isso é deliberado — nada da noite deve durar mais do que
          a noite. Se você está preparando tudo com bastante antecedência, abra a sala
          quando as pessoas de fato chegarem, não na véspera.
        </p>
      </div>

      <h2>O que acontece com as músicas</h2>
      <p>Depois que as playlists entram, três coisas acontecem antes de o primeiro trecho tocar:</p>
      <ol>
        <li>
          <strong>Amostragem.</strong> Cada playlist contribui com uma parcela do conjunto,
          para que quem enviou 800 faixas não abafe quem enviou 40. Trazer uma playlist
          maior não é vantagem.
        </li>
        <li>
          <strong>Remoção de duplicatas.</strong> Faixas que aparecem em mais de uma
          playlist são reunidas numa só. Isso importa para a justiça do jogo — uma música
          que três pessoas escolheram tornaria “de quem é” impossível de responder — e as
          coincidências são guardadas, porque acabam sendo a parte interessante no final.
        </li>
        <li>
          <strong>Embaralhamento.</strong> O conjunto é sorteado, para que as contribuições
          não cheguem em blocos. Se quatro músicas seguidas são obviamente da mesma pessoa,
          o palpite deixa de ser um palpite.
        </li>
      </ol>

      <h2>Como pontuar</h2>
      <p>
        Os habituais 3 pelo título e 1 pelo álbum continuam valendo, com{" "}
        <strong>2 pontos para quem acertar de quem é a playlist de onde a faixa saiu</strong>.
      </p>
      <p>
        Dois é o peso certo. Menos e ninguém se dá ao trabalho; mais e a música em si vira
        figurante. Ele também tem uma propriedade útil como mecanismo de virada: está
        disponível em todas as rodadas, inclusive naquelas em que ninguém faz ideia de que
        música é, então um jogador que está atrás nos títulos sempre tem como voltar ao
        jogo.{" "}
        <Link href="/pt/guides/music-quiz-scoring-rules">Mais variantes de pontuação aqui.</Link>
      </p>

      <h2>Como conseguir um bom conjunto</h2>
      <ul>
        <li>
          <strong>Peça uma playlist honesta, não uma caprichada.</strong> A instrução que
          funciona é “mande a que você ouve de verdade”. Quem monta uma playlist para o jogo
          envia o que quer ser visto ouvindo, e isso é ao mesmo tempo mais difícil de
          adivinhar e bem menos engraçado.
        </li>
        <li>
          <strong>De cinquenta a cem faixas por pessoa é mais do que suficiente.</strong>{" "}
          Com a amostragem, uma playlist enorme não compra nada.
        </li>
        <li>
          <strong>Só playlists públicas, e não as do próprio Spotify.</strong> Playlists
          editoriais não podem ser lidas por aplicativos de terceiros.{" "}
          <Link href="/pt/guides/spotify-playlist-not-working">Por quê, e o que fazer no lugar.</Link>
        </li>
        <li>
          <strong>Apelidos valem.</strong> O que a pessoa digitar é o que a sala vê.
        </li>
      </ul>

      <h2>Como ler o cartão de gosto</h2>
      <p>
        No final você pode salvar um cartão de gosto (Taste Card) para compartilhar, que
        resume o que o conjunto misturado revelou. Ele traz três coisas que vale a pena
        entender:
      </p>
      <ul>
        <li>
          <strong>Músicas em comum</strong> — as faixas que apareceram
          em mais de uma playlist. É o terreno comum da sala, calculado e não chutado, e
          costuma ser a parte de que as pessoas tiram print.
        </li>
        <li>
          <strong>Gosto mais obscuro</strong> — a pessoa cujas
          contribuições a sala teve mais dificuldade de atribuir. Vale ler como um elogio,
          diga o que disser quem o recebe.
        </li>
        <li>
          <strong>Mais popular</strong> — a maior pontuação média
          de popularidade entre as faixas enviadas. Também um elogio, e ninguém o trata
          como tal.
        </li>
      </ul>
      <p>
        Você também pode copiar no final a lista inteira de faixas misturadas, com cada
        música creditada a quem a trouxe. É uma playlist boa de verdade — é a interseção de
        uma sala de pessoas que gostam umas das outras — e é o principal motivo de os
        grupos jogarem este modo duas vezes.
      </p>

      <h2>Quando não usar</h2>
      <p>
        Ele precisa de um grupo que se conheça pelo menos um pouco. “De quem é essa música”
        não é uma pergunta que se possa fazer na primeira noite de um encontro de trabalho
        fora do escritório em que ninguém se conhece. Nesses casos, comece com uma{" "}
        <Link href="/pt/guides/best-playlists-for-a-guess-the-song-game">playlist de uma época em comum</Link>{" "}
        e guarde este modo para a segunda rodada, quando as pessoas já souberem o nome umas
        das outras.
      </p>
    </GuideShell>
  );
}
