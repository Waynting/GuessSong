import type { Metadata } from "next";
import { contentMetadata } from "@/lib/content-locale";
import Link from "next/link";
import { ArticleShell } from "@/components/article-shell";
import { CONTACT_EMAIL } from "@/lib/contact";
import { POLICY_LAST_UPDATED_PT } from "@/lib/legal";

export const metadata: Metadata = contentMetadata({
  path: "/terms",
  locale: "pt",
  title: "Termos de Uso",
  description:
    "Os termos que você aceita ao usar o GuessSong: o que o jogo é, o que não é, como ele se relaciona com Spotify, iTunes e Deezer, e os limites do serviço.",
  cardTitle: "Termos de Uso — GuessSong",
});

export default function PtTermsPage() {
  return (
    <ArticleShell
      locale="pt"
      eyebrow="Jurídico"
      title="Termos de Uso"
      lede="O GuessSong é um jogo de festa gratuito e de código aberto, oferecido como está. Estes são os termos que você aceita ao usá-lo."
      meta={`Última atualização em ${POLICY_LAST_UPDATED_PT} · ${CONTACT_EMAIL}`}
      backHref="/"
    >
      <h2>1. O que é este serviço</h2>
      <p>
        O GuessSong é um jogo de festa gratuito que roda no navegador. Você fornece um
        link de uma playlist pública do Spotify; ele lê a lista de faixas dessa playlist,
        encontra para cada música um trecho curto de prévia disponível publicamente e toca
        esses trechos para que as pessoas na sala adivinhem os títulos. Não há nada para
        instalar, nenhuma conta para criar e nenhuma cobrança.
      </p>
      <p>
        Ao usar o site, você concorda com estes termos. Se não concorda com eles, não use
        o site.
      </p>

      <h2>2. Não somos o Spotify</h2>
      <p>
        <strong>
          O GuessSong é um projeto independente. Não é afiliado, endossado, patrocinado
          nem certificado pela Spotify AB, pela Apple Inc. ou pela Deezer S.A.
        </strong>{" "}
        Spotify, iTunes e Deezer são marcas dos seus respectivos donos e são usadas aqui
        apenas para descrever de onde o jogo lê os dados.
      </p>
      <p>
        O site lê metadados de playlists públicas pela Web API pública do Spotify, e
        trechos de prévia pela iTunes Search API pública e pela API pública do Deezer. Ele
        não baixa, não armazena, não hospeda e não redistribui nenhuma música. Os trechos
        são transmitidos diretamente do provedor que os hospeda, e os termos de cada
        provedor se aplicam a essa reprodução. Não removemos, não contornamos e não
        interferimos em nenhuma medida técnica de proteção.
      </p>

      <h2>3. Uso aceitável</h2>
      <p>Você concorda em não:</p>
      <ul>
        <li>
          usar o site para qualquer finalidade ilegal, ou de qualquer forma que viole os
          direitos de outra pessoa;
        </li>
        <li>
          enviar um link de playlist que você não tem o direito de compartilhar, ou enviar
          conteúdo ilegal, abusivo ou de ódio — inclusive nos nomes de exibição digitados
          numa sala do modo Playlist de cada um, que os outros jogadores vão ver;
        </li>
        <li>
          automatizar, fazer scraping ou de outro modo enviar requisições num volume que
          degrade o serviço para as outras pessoas, ou tentar burlar os limites de
          requisições que existem para evitar exatamente isso;
        </li>
        <li>
          tentar obter acesso não autorizado ao site, à sua infraestrutura ou às salas
          criadas por outros anfitriões, inclusive adivinhando códigos de sala;
        </li>
        <li>
          usar o site para reproduzir, executar ou distribuir música de uma forma que
          exija uma licença que você não tem. Uma noite de jogos particular entre amigos e
          uma execução pública não são a mesma coisa, e só você sabe qual das duas está
          fazendo.
        </li>
      </ul>

      <h2>4. Salas e conteúdo enviado pelos jogadores</h2>
      <p>
        O modo Playlist de cada um permite que outras pessoas enviem links de playlist e
        nomes de exibição para uma sala da qual você é o anfitrião. Esse conteúdo pertence
        a quem o enviou; não reivindicamos a propriedade dele e não o moderamos. As salas
        são temporárias e expiram automaticamente. Se algo inadequado aparecer numa sala,
        o anfitrião pode simplesmente encerrar o jogo — e a sala vai se apagar de qualquer
        forma.
      </p>

      <h2>5. Disponibilidade, e as coisas que quebram</h2>
      <p>
        O serviço é fornecido{" "}
        <strong>&ldquo;como está&rdquo; e &ldquo;conforme disponível&rdquo;</strong>, sem
        garantias de qualquer tipo, expressas ou implícitas, incluindo as de
        comercialização, adequação a uma finalidade específica e não violação.
        Especificamente, e para sermos honestos sobre as falhas que já conhecemos:
      </p>
      <ul>
        <li>
          algumas faixas não têm trecho de prévia em lugar nenhum e serão puladas, de modo
          que uma playlist pode tocar menos músicas do que contém;
        </li>
        <li>
          as playlists editoriais do Spotify não podem ser lidas de forma alguma, e
          playlists privadas ou restritas por região vão falhar;
        </li>
        <li>
          os serviços de que este site depende impõem os seus próprios limites de
          requisições, e quando eles recusam um pedido, o jogo também recusa;
        </li>
        <li>
          podemos alterar, suspender ou descontinuar qualquer parte do serviço a qualquer
          momento, sem aviso.
        </li>
      </ul>
      <p>
        Não garantimos que o serviço será ininterrupto, pontual, seguro ou livre de erros.
      </p>

      <h2>6. Limitação de responsabilidade</h2>
      <p>
        Na máxima extensão permitida por lei, o GuessSong e os seus mantenedores não são
        responsáveis por quaisquer danos indiretos, incidentais, especiais, consequenciais
        ou punitivos, nem por qualquer perda de dados, de lucros ou de reputação,
        decorrentes do seu uso do serviço ou da impossibilidade de usá-lo. Como o serviço
        é fornecido gratuitamente, a nossa responsabilidade total perante você se limita
        ao valor que você pagou por ele, que é nada.
      </p>
      <p>
        Nada nestes termos exclui ou limita a responsabilidade que não pode ser legalmente
        excluída ou limitada, incluindo a responsabilidade por morte ou lesão corporal
        causada por negligência, ou por fraude.
      </p>

      <h2>7. O código e a sua licença</h2>
      <p>
        O código-fonte do GuessSong é publicado sob a licença MIT em{" "}
        <a href="https://github.com/Waynting/GuessSong" target="_blank" rel="noopener noreferrer">
          github.com/Waynting/GuessSong
        </a>
        . Essa licença rege o código. Ela não concede nenhum direito sobre o nome
        GuessSong, sobre a música que o jogo toca ou sobre qualquer serviço de terceiros
        com que o código se comunica — e são estes termos, não a licença, que regem o seu
        uso do site hospedado.
      </p>

      <h2>8. Privacidade e publicidade</h2>
      <p>
        A <Link href="/pt/privacy">Política de Privacidade</Link> faz parte destes termos e
        descreve o que o site guarda e quais terceiros estão envolvidos. Este site exibe
        publicidade veiculada pelo Google AdSense.
      </p>

      <h2>9. Mudanças</h2>
      <p>
        Podemos atualizar estes termos. A data no topo desta página registra quando eles
        mudaram pela última vez, e continuar usando o site depois de uma mudança significa
        que você aceita os termos atualizados.
      </p>

      <h2>10. Contato</h2>
      <p>
        Dúvidas sobre estes termos, ou uma reclamação de direitos sobre qualquer coisa
        neste site: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Respondemos
        sem demora aos pedidos de remoção bem fundamentados — veja na{" "}
        <Link href="/pt/contact">página de contato</Link> o que incluir.
      </p>

      <div className="article-cta">
        <p>Essa é a papelada. O jogo é mais divertido.</p>
        <Link href="/" className="cta-primary">
          Começar um jogo →
        </Link>
      </div>
    </ArticleShell>
  );
}
