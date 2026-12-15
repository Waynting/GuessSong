import type { Metadata } from "next";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "best-playlists-for-a-guess-the-song-game";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        A playlist que você colocaria para tocar numa festa e a playlist que rende um bom
        jogo de adivinhação costumam ser playlists diferentes. Uma playlist de festa pede
        fluidez — tons que combinam, andamento que cresce, nenhuma transição brusca. Uma
        playlist de quiz pede o contrário: músicas que não têm nada a ver umas com as
        outras, chegando numa ordem que ninguém consegue prever.
      </p>
      <p>
        Veja como saber, antes de o jogo começar, se a que você escolheu vai funcionar.
      </p>

      <h2>A única propriedade que realmente importa</h2>
      <p>
        Uma música é boa num quiz se <strong>a maior parte da sala consegue dizer o nome
        dela e uma parte não consegue</strong>. Só isso. As duas metades sustentam a regra.
      </p>
      <p>
        Se ninguém sabe o nome, a rodada é tempo morto: quinze segundos de música, caras de
        interrogação, uma revelação a que ninguém reage. Se <em>todo mundo</em> sabe, é uma
        corrida e não um quiz, e corridas premiam quem fala mais rápido, não quem sabe
        mais.
      </p>
      <p>
        Na prática, procure uma playlist em que você mesmo reconheça algo como{" "}
        <strong>70 a 80 por cento</strong> das faixas. Abaixo disso, você escolheu algo
        obscuro demais para a sala. Acima de 90, você escolheu uma lista de maiores
        sucessos, o que funciona por cinco minutos e cansa em trinta.
      </p>

      <h2>Mire no que o grupo tem em comum, não no seu gosto</h2>
      <p>
        O erro que quase todo anfitrião de primeira viagem comete é escolher uma playlist
        que ele adora. O seu gosto é uma coisa estreita e específica que levou anos para se
        formar. Numa sala de oito pessoas, é uma playlist com a qual sete delas vão perder.
      </p>
      <p>
        O que você quer é a <em>interseção</em> — a música que esse grupo em particular
        tem em comum. Duas formas confiáveis de encontrá-la:
      </p>
      <ul>
        <li>
          <strong>Idade, não gênero.</strong> Um grupo que foi adolescente mais ou menos na
          mesma época compartilha muito mais do que um grupo em que todos dizem gostar de
          indie. “De 2008 a 2014” é um filtro melhor do que qualquer rótulo de gênero.
        </li>
        <li>
          <strong>Onde a música estava, não o que ela era.</strong> Músicas das quais não
          dava para escapar — no rádio, em comerciais, num filme que todo mundo viu —
          rendem muito mais do que músicas adoradas pela crítica. Onipresença é o que você
          está testando.
        </li>
      </ul>

      <h2>Formatos de playlist que funcionam sempre</h2>
      <h3>Uma década, muitos gêneros</h3>
      <p>
        Um recorte largo de uma única década é o formato mais robusto que existe. Todo
        mundo na sala tem onde se apoiar em algum ponto dele, e a troca de gêneros impede
        que músicas seguidas se confundam. “Anos 90” ganha de “rock dos anos 90” sempre.
      </p>

      <h3>Músicas com os cinco primeiros segundos inconfundíveis</h3>
      <p>
        Uma playlist feita de faixas com aberturas inconfundíveis — um riff específico, uma
        levada de bateria, um sintetizador reconhecível na hora — aguenta trechos bem mais
        curtos, e é nos trechos curtos que o jogo fica emocionante. Se você está montando
        uma playlist à mão, esse é o critério de seleção que mais vale a pena.
      </p>

      <h3>Trilhas sonoras</h3>
      <p>
        Trilhas de filmes e séries são discretamente excelentes. Atravessam gerações,
        trazem uma camada extra de reconhecimento (quem não sabe o nome da música sabe
        dizer a cena) e geram a discussão que faz uma boa rodada.
      </p>

      <h3>Uma playlist das paradas locais</h3>
      <p>
        Se a sala é toda do mesmo país, uma playlist das paradas nacionais é uma escolha
        forte que as listas internacionais não igualam. Ela também contorna um problema
        mais sutil: músicas populares num mercado estão muito mais bem representadas nos
        catálogos de prévias de onde esses jogos tiram os trechos.
      </p>

      <h2>Formatos que decepcionam</h2>
      <ul>
        <li>
          <strong>Mixes algorítmicos feitos para você.</strong> Qualquer coisa gerada a
          partir do que uma pessoa ouve é, por construção, uma lista de coisas que só essa
          pessoa conhece bem.
        </li>
        <li>
          <strong>Playlists de um artista só.</strong> As faixas menos conhecidas são
          invisíveis para todos menos os fãs, e depois de oito músicas do mesmo artista
          cada trecho soa igual ao anterior.
        </li>
        <li>
          <strong>Ambient, lo-fi, música clássica, standards de jazz.</strong> Música
          maravilhosa, formato impossível de adivinhar. A maior parte nem tem um título
          amplamente conhecido, para começo de conversa.
        </li>
        <li>
          <strong>Lançamentos muito recentes.</strong> Uma música precisa de seis meses de
          saturação antes que se possa esperar que uma sala saiba o nome dela.
        </li>
        <li>
          <strong>Álbuns ao vivo e remixes.</strong> A introdução é a parte que as pessoas
          reconhecem, e versões ao vivo e remixes a trocam por outra coisa.
        </li>
      </ul>

      <h2>As restrições técnicas, em resumo</h2>
      <p>
        Duas delas decidem se uma playlist funciona antes mesmo de o gosto entrar na
        conversa:
      </p>
      <ul>
        <li>
          <strong>Ela precisa ser pública, e precisa ser sua ou de alguém — não do
          Spotify.</strong> As playlists editoriais do próprio Spotify (as que ele mesmo
          organiza, com ids que começam com <code>37i9</code>) não podem ser lidas por
          aplicativos de terceiros de jeito nenhum. Esse é o motivo mais comum de uma
          playlist não carregar. Copie as faixas para uma playlist sua e funciona.{" "}
          <a href="/pt/guides/spotify-playlist-not-working">Solução de problemas completa aqui.</a>
        </li>
        <li>
          <strong>Faixas populares têm mais chance de ter um trecho que toca.</strong> Jogos
          como este buscam prévias de 30 segundos em catálogos públicos de música, e a
          cobertura é mais rala para lançamentos obscuros, independentes regionais e
          qualquer coisa com um título incomum. Uma playlist de músicas conhecidas é uma
          playlist em que quase toda faixa toca.{" "}
          <a href="/pt/guides/why-spotify-previews-disappeared">O porquê disso</a> é uma
          história à parte.
        </li>
      </ul>

      <h2>Tamanho: menos faixas do que você imagina</h2>
      <p>
        Você não precisa de uma playlist grande. Um jogo toca de 20 a 50 músicas,
        sorteadas ao acaso, então uma playlist de 60 faixas e uma de 600 rendem uma noite
        igualmente variada — só que a pequena é uma que você de fato olhou, e a grande
        está cheia de músicas que você esqueceu que estavam lá.
      </p>
      <p>
        <strong>Entre 50 e 150 faixas</strong> é o ponto ideal. O bastante para o sorteio
        parecer imprevisível, pouco o bastante para você passar os olhos pela lista antes
        e apagar as quatro músicas que vão matar o clima da sala.
      </p>

      <h2>Uma conferida de dois minutos antes de começar</h2>
      <ol>
        <li>Abra a playlist e passe os olhos pelos títulos. Você reconhece mais ou menos três em cada quatro?</li>
        <li>Há mais de três músicas de um mesmo artista? Corte.</li>
        <li>As faixas se espalham por pelo menos duas décadas, ou por uma década e vários gêneros?</li>
        <li>Ela é pública, e foi você quem fez — ou alguém que você conhece?</li>
        <li>
          A pessoa menos confiante em música na sala acertaria pelo menos algumas? Se não,
          abra o leque. É essa pessoa que decide se o jogo é divertido.
        </li>
      </ol>

      <h2>Ou deixe a sala montar</h2>
      <p>
        A playlist mais confiável para um grupo específico é a que o próprio grupo fez. Se
        cada um envia a sua e as listas são misturadas, o resultado fica, por definição,
        centrado no que a sala tem em comum, e vem com uma pergunta melhor — não “que
        música é essa”, mas{" "}
        <a href="/pt/guides/mixed-playlist-mode-guide">“de quem é essa música”</a>.
      </p>
    </GuideShell>
  );
}
