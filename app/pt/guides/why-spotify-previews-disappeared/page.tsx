import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "why-spotify-previews-disappeared";

export const metadata: Metadata = guideMetadata(SLUG, "pt");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="pt">
      <p>
        Durante a maior parte da última década, se você quisesse tocar um trechinho de
        uma música num aplicativo web, a resposta era fácil. A API do Spotify devolvia,
        em toda faixa, um campo chamado{" "}
        <code>preview_url</code>: um link para um MP3 de 30 segundos, sem necessidade de
        autenticação para tocar, de uso gratuito. Uma quantidade enorme de pequenas
        ferramentas de música foi construída em cima desse único campo.
      </p>
      <p>
        No fim de 2024 ele parou de vir. Isto é o que medimos quando fomos investigar, e
        o que um jogo de música precisa fazer no lugar.
      </p>

      <h2>O que mudou</h2>
      <p>
        Em novembro de 2024 o Spotify restringiu um grupo de recursos da Web API para{" "}
        <strong>aplicativos recém-registrados</strong>. A lista incluía recomendações,
        dados de características de áudio, consultas de artistas relacionados, acesso às
        playlists editoriais do próprio Spotify — e os endereços de prévia de 30
        segundos.
      </p>
      <p>
        A mudança não foi retroativa para os aplicativos que já existiam, e foi esse
        detalhe que a tornou tão confusa de diagnosticar. As integrações existentes
        continuaram funcionando. A documentação ainda descrevia o campo. Os tutoriais
        ainda o usavam. As respostas nos fóruns ainda o recomendavam. Mas qualquer
        aplicativo registrado depois da data de corte recebia{" "}
        <code>null</code> onde antes ficava o endereço, sem erro e sem explicação — o
        campo continua lá na resposta, só que vazio.
      </p>
      <p>
        Um null silencioso é praticamente o pior jeito de uma dependência quebrar. Não
        há nada para capturar, nada registrado em log, nenhum código de status para
        conferir. A lista de músicas carrega perfeitamente e depois nada toca.
      </p>

      <h2>O que medimos</h2>
      <p>
        Quando esbarramos nisso, a primeira hipótese foi a óbvia: uma lacuna de
        licenciamento, algumas faixas em algumas regiões. A disponibilidade de prévias
        sempre tinha sido irregular, então uma cobertura parcial parecia plausível.
        Verificamos direito antes de construir em cima disso.
      </p>
      <p>
        Pegamos vinte faixas conhecidas, bem populares, e as pedimos pelo fluxo Client
        Credentials — o modo de servidor para servidor que um aplicativo usa quando age
        em nome próprio, e não em nome de um usuário conectado — em quatro códigos de
        mercado diferentes, num aplicativo registrado depois da data de corte.
      </p>
      <div className="callout">
        <p className="callout-title">O resultado</p>
        <p>
          <strong>0 de 20 faixas devolveram um endereço de prévia. Nos quatro mercados.</strong>{" "}
          Não é uma lacuna de cobertura. Não depende da região. O campo simplesmente
          nunca é preenchido para essa classe de aplicativo.
        </p>
      </div>
      <p>
        Esse número resolveu a questão de projeto na hora. Um resultado parcial
        significaria construir uma alternativa para as lacunas. Um zero redondo
        significa que o campo não pode ser fonte de nada — e é por isso que o tipo de
        faixa neste projeto não tem campo{" "}
        <code>previewUrl</code> nenhum. Deixá-lo como opcional seria um convite para
        alguém recorrer a ele mais tarde e redescobrir o null do jeito difícil.
      </p>

      <h2>De onde vêm os trechos agora</h2>
      <p>
        A solução de contorno em que o ecossistema convergiu é procurar a música em
        outro lugar completamente diferente, pelo nome.
      </p>
      <p>
        Dois catálogos públicos ainda publicam prévias de 30 segundos sem autenticação:{" "}
        <strong>a iTunes Search API</strong> e <strong>o Deezer</strong>. Com o título e
        o artista da faixa vindos do Spotify, você busca em um e, se falhar, no outro.
        Funciona. Também é consideravelmente mais frágil do que ler um campo, de três
        maneiras específicas.
      </p>

      <h3>O volume é por faixa, não por playlist</h3>
      <p>
        Ao Spotify se pergunta sobre uma playlist uma vez. Ao iTunes e ao Deezer é
        preciso perguntar sobre cada música. Um jogo de 50 músicas sem nada em cache são
        50 buscas separadas, e cada uma pode precisar de várias consultas até algo casar
        — a diferença entre uma requisição externa e umas duzentas. Os dois serviços
        limitam a frequência de requisições, então qualquer aplicativo que faça isso em
        escala precisa de cache agressivo só para ficar abaixo dos tetos deles.
      </p>

      <h3>Casar pelo nome é realmente difícil</h3>
      <p>
        Esta é a parte interessante. Buscar num catálogo por título e artista parece
        trivial e é cheio de armadilhas:
      </p>
      <ul>
        <li>
          <strong>Títulos comuns devolvem a música mais popular com aquele nome.</strong>{" "}
          Peça “Hello” ao iTunes sem artista e você pode receber uma versão de cantiga
          infantil. Peça “Alone” e recebe Heart. Se um jogo aceitasse isso, tocaria uma
          música e revelaria outra — um bug que, para o jogador, parece simplesmente o
          jogo estar errado.
        </li>
        <li>
          <strong>A mesma gravação é creditada de formas diferentes em catálogos diferentes.</strong>{" "}
          Os artistas de alfabetos não latinos são onde isso mais dói. Uma faixa que o
          Spotify lista sob a artista 田馥甄 pode aparecer no iTunes como “Hebe Tien”,
          com o título traduzido também. Uma comparação rigorosa do nome do artista
          rejeita o resultado correto e não encontra nada para um catálogo inteiro de
          música.
        </li>
        <li>
          <strong>Remasterizações, versões ao vivo, edições de rádio e covers de karaokê</strong>{" "}
          casam de perto com o título e são todos a gravação errada.
        </li>
      </ul>
      <p>
        A abordagem que se sustenta é fazer perguntas progressivamente mais frouxas e
        elevar o padrão de prova à medida que a pergunta afrouxa. Uma consulta que
        inclui o artista pode confiar no resultado, porque o catálogo já usou esse
        sinal. Uma consulta que dispensa o artista — o último recurso, em que o catálogo
        está ordenando puramente por popularidade — precisa verificar o candidato de
        outra forma, por um crédito que bata ou por uma duração que bata, antes de
        aceitá-lo.
      </p>

      <h3>“Não existe prévia” e “não conseguimos verificar” são respostas diferentes</h3>
      <p>
        O problema mais sutil, e o mais fácil de errar, é o que fazer com uma falha.
      </p>
      <p>
        Se um catálogo responde de forma limpa e não tem nada, isso é um fato duradouro
        sobre a gravação: não existe trecho, e amanhã também não vai existir. Vale a
        pena lembrar por muito tempo.
      </p>
      <p>
        Se a requisição foi limitada, expirou ou nunca chegou, isso é um fato sobre{" "}
        <em>quem pediu</em>, e é verdade por mais ou menos um minuto. Tratar o segundo
        caso como o primeiro é como um momento de movimento marca uma fatia do catálogo
        como permanentemente muda — um bug que nunca se reproduz nos testes, porque a
        máquina do próprio desenvolvedor nunca é a que está sendo limitada.
      </p>
      <p>
        Há armadilhas também na leitura das falhas. O iTunes sinaliza a limitação com um{" "}
        <code>403</code>, em vez do <code>429</code> que seria de esperar, e o Deezer
        pode devolver um erro de cota dentro do corpo de uma resposta{" "}
        <code>200</code>, de resto bem-sucedida. Ler só o código de status classifica os
        dois como “nenhum resultado encontrado”.
      </p>

      <h2>O que isso significa quando você está jogando</h2>
      <ul>
        <li>
          <strong>Algumas faixas não têm trecho em lugar nenhum e serão puladas.</strong>{" "}
          Isso não é um bug, e não há configuração que resolva.
        </li>
        <li>
          <strong>A música mais conhecida tem cobertura quase total.</strong>{" "}
          Lançamentos conhecidos estão em todos os catálogos. Independentes obscuros,
          lançamentos regionais e faixas muito novas são onde ficam as lacunas.{" "}
          <Link href="/pt/guides/best-playlists-for-a-guess-the-song-game">
            Escolher uma playlist com isso em mente
          </Link>{" "}
          não custa nada e elimina quase todas elas.
        </li>
        <li>
          <strong>Os endereços dos trechos caducam.</strong> Os arquivos ficam em redes
          de distribuição de conteúdo que os trocam de lugar, então um link que
          funcionava há seis meses pode não funcionar hoje. Um trecho que não começa
          costuma ser isso, e localizá-lo de novo resolve.
        </li>
        <li>
          <strong>De vez em quando o trecho é a gravação errada.</strong> Um cover, uma
          versão ao vivo ou outra música com o mesmo título. Dado o problema de
          correspondência descrito acima, essa é a taxa de erro residual, e não um
          descuido — se você topar com uma,{" "}
          <Link href="/pt/contact">conte para nós qual música</Link>, porque cada relato
          é um caso concreto para consertar.
        </li>
      </ul>

      <h2>A questão mais ampla</h2>
      <p>
        Toda uma categoria de pequenas ferramentas de música foi construída em cima de
        um campo conveniente na API de uma única empresa, e esse campo foi embora com
        uma nota na documentação e nenhuma mensagem de erro. O que o substituiu não é
        uma busca, mas um problema de busca, um problema de correspondência, um problema
        de cache e um problema de classificação de falhas.
      </p>
      <p>
        Tudo o que está acima pode ser visto no código-fonte deste projeto, que é
        público. Se você está construindo algo parecido, provavelmente é uma leitura
        mais rápida do que redescobrir o <code>403</code>.
      </p>
    </GuideShell>
  );
}
