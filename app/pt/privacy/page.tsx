import type { Metadata } from "next";
import { contentMetadata } from "@/lib/content-locale";
import Link from "next/link";
import { ArticleShell } from "@/components/article-shell";
import { CONTACT_EMAIL } from "@/lib/contact";
import { POLICY_LAST_UPDATED_PT } from "@/lib/legal";

export const metadata: Metadata = contentMetadata({
  path: "/privacy",
  locale: "pt",
  title: "Política de Privacidade",
  description:
    "O que o GuessSong guarda, o que não guarda e quais terceiros estão envolvidos. O GuessSong não tem contas nem login: o estado do jogo fica no seu próprio navegador.",
  cardTitle: "Política de Privacidade — GuessSong",
});

export default function PtPrivacyPage() {
  return (
    <ArticleShell
      locale="pt"
      eyebrow="Jurídico"
      title="Política de Privacidade"
      lede="O GuessSong não tem contas, login nem perfis de usuário. Esta página descreve exatamente o que chega a ser guardado, por quanto tempo e quem mais está envolvido."
      meta={`Última atualização em ${POLICY_LAST_UPDATED_PT} · Operado por GuessSong · ${CONTACT_EMAIL}`}
      backHref="/"
    >
      <div className="callout">
        <p className="callout-title">A versão curta</p>
        <p>
          Nunca perguntamos quem você é. O seu jogo — playlist, nomes dos jogadores,
          pontuação — fica no seu próprio navegador e some quando você fecha a aba. Para
          você não precisar digitar tudo de novo na próxima vez, a página de configuração
          guarda o link da sua última playlist e os nomes dos jogadores nesse mesmo
          aparelho, onde &ldquo;Começar do zero&rdquo; os apaga; eles não são enviados a
          nós. As únicas coisas que chegam a um servidor são um link de playlist (para ler
          a lista de faixas), o título e o artista de uma música (para achar um trecho de
          áudio) e, se você usar o modo Playlist de cada um, uma sala que se apaga sozinha
          em poucas horas. O Google AdSense e o Google Analytics rodam neste site e
          definem os seus próprios cookies.
        </p>
      </div>

      <h2>Quem somos</h2>
      <p>
        O GuessSong (&ldquo;nós&rdquo;, &ldquo;o site&rdquo;) é um jogo de festa gratuito e
        de código aberto publicado em <code>www.guessong.app</code>. O código-fonte é
        público em{" "}
        <a href="https://github.com/Waynting/GuessSong" target="_blank" rel="noopener noreferrer">
          github.com/Waynting/GuessSong
        </a>
        , de modo que cada afirmação desta página pode ser conferida no código que a
        cumpre. Para qualquer dúvida sobre privacidade, escreva para{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>

      <h2>Não temos contas</h2>
      <p>
        Não há cadastro, login, senha nem etapa de autorização do Spotify. Não sabemos o
        seu nome, o seu endereço de e-mail nem a sua identidade no Spotify, porque o site
        nunca pede essas coisas e não tem onde guardá-las. Não existe banco de dados de
        usuários.
      </p>

      <h2>O que fica no seu navegador</h2>
      <p>
        Um jogo em andamento fica no <strong>armazenamento de sessão</strong> (session
        storage) do seu aparelho — um espaço por aba que o navegador limpa quando você
        fecha a aba. Ele contém as faixas tiradas da playlist que você colou, os nomes dos
        jogadores que você digitou, a duração do trecho que você escolheu e a pontuação
        até o momento. Nada disso é transmitido a nós.
      </p>
      <p>
        O site também usa o <strong>armazenamento local</strong> (local storage) para
        pequenas preferências, como saber se você já viu as notas da versão atual. Limpar
        os dados do navegador para este site remove os dois.
      </p>
      <p>
        A página de configuração guarda mais uma coisa no armazenamento local, para que
        um anfitrião que volta não comece com o formulário vazio:{" "}
        <strong>a última configuração</strong>. São os nomes dos jogadores que você
        digitou, o link e o nome da última playlist que você jogou e de até cinco
        recentes, e os seus ajustes — duração do trecho, número de músicas e modo de jogo.
        Ela é gravada nesse aparelho quando um jogo começa e lida ali quando você abre a
        página de configuração de novo. Não é enviada a nós, e não temos como vê-la; um
        link de playlist só chega ao nosso servidor quando você aperta Começar o jogo com
        ele, como descrito abaixo. Os nomes e as playlists que outras pessoas trazem no
        modo Playlist de cada um não são guardados dessa forma.{" "}
        <strong>Começar do zero</strong>, acima do formulário, apaga tudo isso, e vale
        apertar num aparelho que você divide com outras pessoas.
      </p>

      <h2>O que chega aos nossos servidores</h2>
      <h3>Consultas de playlist</h3>
      <p>
        Quando você cola um link de playlist do Spotify, esse link é enviado ao nosso
        servidor, que pede à Web API pública do Spotify o nome e a lista de faixas da
        playlist. Usamos o fluxo <em>Client Credentials</em> do Spotify, que autentica{" "}
        <em>este aplicativo</em>, e não você: o Spotify nunca fica sabendo quem está
        pedindo, e nós nunca ganhamos acesso à sua conta do Spotify, à sua biblioteca ou
        ao seu histórico de reprodução. A lista de faixas resultante fica em cache do
        nosso lado por algumas horas, indexada pelo id da playlist, para que uma playlist
        popular não seja buscada repetidas vezes.
      </p>

      <h3>Consultas de trechos de áudio</h3>
      <p>
        O Spotify deixou de fornecer trechos de prévia para a maioria das faixas no fim de
        2024, então, para cada música, o site envia o{" "}
        <strong>título da música e o nome do artista</strong> à iTunes Search API e, se
        ela não encontrar nada, ao Deezer, para localizar uma prévia de 30 segundos. Só o
        título e o artista são enviados. O resultado fica em cache pelo id da faixa,
        inclusive os resultados de &ldquo;não existe prévia&rdquo;.
      </p>

      <h3>Salas do modo Playlist de cada um</h3>
      <p>
        Se você cria uma sala para que outras pessoas enviem playlists dos seus celulares,
        guardamos — num armazenamento temporário de chave-valor — o código da sala, os
        nomes de exibição que os jogadores digitam e as listas de faixas tiradas das
        playlists que eles enviam. Esse registro traz um prazo de validade desde o momento
        em que é criado e é apagado automaticamente quando o prazo vence; ele também foi
        pensado para ser consumido uma única vez, quando o anfitrião começa o jogo. Digite
        um apelido em vez do seu nome civil se preferir não aparecer nele.
      </p>

      <h3>Salas de campainha</h3>
      <p>
        O Modo Campainha roda em Cloudflare Durable Objects e mantém, só enquanto a sala
        existe, os nomes dos jogadores que estão nela e quem apertou primeiro. Nada
        sobrevive à sala.
      </p>

      <h3>Limite de requisições e prevenção de abuso</h3>
      <p>
        Para impedir que um único visitante esgote as cotas compartilhadas que temos com o
        Spotify e o iTunes, o nosso servidor conta as requisições por{" "}
        <strong>endereço IP</strong> numa janela fixa e curta. O que fica guardado é um
        contador associado a uma chave derivada do endereço, mantido pela duração dessa
        janela (minutos) e depois descartado. Não montamos perfis a partir dele e não o
        usamos para identificar ninguém.
      </p>

      <h3>Logs do servidor</h3>
      <p>
        O nosso provedor de hospedagem, a Vercel, registra logs de requisição padrão (data
        e hora, caminho, status da resposta, endereço IP, user agent) como parte da
        operação do serviço. Eles são retidos pela Vercel conforme a política dela e são
        usados apenas para depuração e segurança.
      </p>

      <h2>Contar, não rastrear</h2>
      <p>
        Mantemos um pequeno conjunto de contadores agregados — quantos jogos foram
        iniciados, quantas pessoas chegaram por um link compartilhado — como simples
        números por dia. São totais sem nenhum identificador associado e não podem ser
        ligados a uma pessoa ou a um aparelho.
      </p>

      <h2>Terceiros, cookies e publicidade</h2>
      <p>
        Três serviços do Google rodam neste site, e cada um define os seus próprios cookies
        ou identificadores semelhantes conforme a sua própria política:
      </p>
      <ul>
        <li>
          O <strong>Google AdSense</strong> veicula a publicidade deste site. O Google e
          os seus parceiros podem usar cookies para veicular anúncios com base nas suas
          visitas anteriores a este e a outros sites.
        </li>
        <li>
          O <strong>Google Analytics 4</strong> nos dá estatísticas agregadas de uso —
          visualizações de página, quais recursos são usados, quais erros ocorrem. Os
          motivos de falha são registrados como categorias fixas, nunca como texto bruto,
          de modo que nada do que você cola ou digita é repassado ao Analytics.
        </li>
        <li>
          O <strong>Google Fonts</strong> fornece as duas fontes tipográficas que o site
          usa.
        </li>
      </ul>
      <p>
        O uso de cookies de publicidade pelo Google permite que ele e os seus parceiros
        veiculem anúncios para você com base na sua visita a este site e a outros sites na
        internet. Você pode desativar a publicidade personalizada nas{" "}
        <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer">
          Configurações de anúncios do Google
        </a>
        , ou desativar o uso de cookies por fornecedores terceiros para publicidade
        personalizada em{" "}
        <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
          aboutads.info/choices
        </a>
        . O tratamento de dados pelo próprio Google está descrito na página de{" "}
        <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
          privacidade e termos
        </a>{" "}
        dele.
      </p>
      <p>
        Também dependemos do Spotify, da Apple (iTunes Search), do Deezer, da Vercel, da
        Upstash e da Cloudflare, como descrito acima. Não vendemos nem compartilhamos
        informações pessoais, e não há aqui informação pessoal para vender.
      </p>

      <h2>Visitantes no EEE, no Reino Unido e na Suíça</h2>
      <p>
        Onde uma base legal é exigida, apoiamo-nos em{" "}
        <strong>interesses legítimos</strong> para o tratamento técnico que faz o jogo
        funcionar (consultas de playlist e de trechos, limite de requisições, logs do
        servidor) e em <strong>consentimento</strong> para os cookies de publicidade e de
        análise, coletado pelo mecanismo de consentimento do Google onde ele se aplica.
        Você tem o direito de acessar, corrigir, apagar, restringir ou se opor ao
        tratamento dos seus dados pessoais, e de reclamar à autoridade de supervisão do
        seu país. Como não mantemos contas, na maioria dos casos não temos nada registrado
        para devolver — mas escreva para nós e diremos exatamente isso.
      </p>

      <h2>Visitantes na Califórnia</h2>
      <p>
        Não vendemos informações pessoais e não as compartilhamos para publicidade
        comportamental entre contextos, nos sentidos que a CCPA/CPRA dá a esses termos.
        Para exercer qualquer direito previsto na CCPA, fale conosco pelo endereço abaixo.
      </p>

      <h2>Crianças</h2>
      <p>
        O GuessSong é um jogo para o público em geral e não é dirigido a crianças com
        menos de 13 anos. Não coletamos conscientemente informações pessoais de crianças.
        Se você acredita que uma criança enviou informações pessoais por uma sala do modo
        Playlist de cada um, avise-nos e nós as removeremos — e note que essas salas
        expiram sozinhas em poucas horas de qualquer forma.
      </p>

      <h2>Mudanças nesta política</h2>
      <p>
        Se esta política mudar de forma relevante, a data no topo da página muda junto. As
        notas de versão do site, com link no rodapé, registram quando.
      </p>

      <h2>Contato</h2>
      <p>
        Dúvidas, pedidos e reclamações:{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Há mais sobre como falar
        conosco na <Link href="/pt/contact">página de contato</Link>.
      </p>

      <div className="article-cta">
        <p>Nada de cadastro. Cole uma playlist e jogue.</p>
        <Link href="/" className="cta-primary">
          Começar um jogo →
        </Link>
      </div>
    </ArticleShell>
  );
}
