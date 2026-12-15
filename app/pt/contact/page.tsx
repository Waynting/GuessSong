import type { Metadata } from "next";
import { contentMetadata } from "@/lib/content-locale";
import Link from "next/link";
import { ArticleShell } from "@/components/article-shell";
import { CONTACT_EMAIL, REPORT_PROBLEM_MAILTO } from "@/lib/contact";

export const metadata: Metadata = contentMetadata({
  path: "/contact",
  locale: "pt",
  title: "Contato",
  description:
    "Como falar com a pessoa que mantém o GuessSong — relatos de bugs, playlists que não carregam, reclamações de direitos, pedidos de privacidade e imprensa.",
  cardTitle: "Fale com o GuessSong",
});

const GITHUB_URL = "https://github.com/Waynting/GuessSong";

export default function PtContactPage() {
  return (
    <ArticleShell
      locale="pt"
      eyebrow="Contato"
      title="Fale com a gente"
      lede="O GuessSong é mantido por uma pessoa só. O e-mail chega direto a ela — não há fila de chamados nem robô no meio do caminho."
      meta={`E-mail ${CONTACT_EMAIL} · Resposta em geral em poucos dias`}
      backHref="/"
    >
      <div className="callout">
        <p className="callout-title">E-mail</p>
        <p>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> — o endereço para
          tudo o que vem abaixo. Escreva em inglês ou chinês, por favor.
        </p>
      </div>

      <h2>Uma playlist não carrega</h2>
      <p>
        Veja primeiro o{" "}
        <Link href="/pt/guides/spotify-playlist-not-working">guia de solução de problemas</Link>{" "}
        — ele cobre as quatro causas por trás de quase todos os relatos, e três delas você
        resolve em dez segundos. Se não for nenhuma delas, mande o link da playlist e a
        mensagem exata que o site mostrou.
      </p>

      <h2>Uma música tocou o áudio errado</h2>
      <p>
        O jogo procura os trechos no iTunes e no Deezer pelo título e pelo artista, e de
        vez em quando uma versão cover ou uma música de mesmo título leva a melhor. Diga
        qual é a música e qual é a playlist, e vamos ver por que a correspondência deu
        errado. Inclua o que você de fato ouviu — é essa a parte que identifica a
        correspondência errada.
      </p>

      <h2>Bugs e pedidos de recursos</h2>
      <p>
        Use{" "}
        <a href={REPORT_PROBLEM_MAILTO}>o link para relatar um problema</a>, ou abra uma issue no{" "}
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        . As issues são públicas e são vistas mais rápido, porque a discussão fica junto do
        código. Ajuda incluir: qual aparelho e navegador, quantos jogadores, se era uma
        playlist só ou o modo Playlist de cada um, e o que você esperava que acontecesse.
      </p>

      <h2>Pedidos de privacidade</h2>
      <p>
        Pedidos de acesso, correção, exclusão ou oposição vão para o mesmo endereço. Vale
        saber antes de escrever: aqui não há contas, então em quase todos os casos não há
        nada registrado sobre você para devolver ou apagar. A{" "}
        <Link href="/pt/privacy">Política de Privacidade</Link> expõe as poucas exceções e
        quanto tempo cada uma dura.
      </p>

      <h2>Titulares de direitos e pedidos de remoção</h2>
      <p>
        O GuessSong não hospeda, não armazena e não distribui nenhum áudio. Ele aponta para
        trechos de prévia publicados pelo iTunes e pelo Deezer e os toca no navegador, e lê
        metadados de playlists públicas do Spotify. Se você acredita que algo neste site
        viola os seus direitos, escreva para{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> com:
      </p>
      <ul>
        <li>a identificação da obra em questão;</li>
        <li>a URL exata deste site em que ela aparece;</li>
        <li>os seus dados de contato e o fundamento da sua reclamação;</li>
        <li>
          uma declaração de que você é o titular dos direitos ou está autorizado a agir em
          nome dele.
        </li>
      </ul>
      <p>Atendemos sem demora aos pedidos bem fundamentados.</p>

      <h2>Imprensa, e usar o GuessSong em algum lugar</h2>
      <p>
        Respondemos com gosto a perguntas de quem escreve, e professores, organizadores de
        eventos e líderes de equipe podem usar o jogo à vontade — não é preciso permissão
        nem pedir licença nenhuma. Se você vai usá-lo em algo maior que uma sala de estar,
        leia antes a seção 3 dos <Link href="/pt/terms">Termos</Link>, sobre execução
        pública; essa parte é responsabilidade sua, não nossa.
      </p>

      <h2>Contribuir</h2>
      <p>
        O projeto inteiro tem licença MIT e está aberto em{" "}
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          github.com/Waynting/GuessSong
        </a>
        . Pull requests são bem-vindos, e uma estrela também, se o jogo mereceu.
      </p>

      <div className="article-cta">
        <p>Ou deixe o e-mail para lá e jogue uma rodada.</p>
        <Link href="/" className="cta-primary">
          Começar um jogo →
        </Link>
      </div>
    </ArticleShell>
  );
}
