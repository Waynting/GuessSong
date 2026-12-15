import type { GuideText } from "@/lib/guides";

/** Every guide's title, nav title, description and lede in `pt`, by slug. */
export const GUIDES_PT: Record<string, GuideText> = {
  "how-to-host-a-music-quiz-night": {
    title: "Como organizar uma noite de quiz de música de que as pessoas gostem de verdade",
    navTitle: "Como organizar uma noite de quiz de música",
    description:
      "Como organizar um quiz de música entre amigos: a duração de uma rodada, onde sentar cada um, a pessoa que sabe todas e cinco erros que derrubam a noite.",
    lede: "A maioria dos quizzes de música dá errado por motivos que não têm nada a ver com a música. Veja o que realmente decide se a sala continua no jogo.",
  },
  "best-playlists-for-a-guess-the-song-game": {
    title: "Como escolher uma playlist que rende um bom jogo de adivinhar",
    navTitle: "Como escolher uma playlist boa de jogar",
    description:
      "Nem toda playlist funciona como quiz. Como escolher por época, variedade e reconhecimento — e por que a sua playlist favorita costuma ser a pior para jogar.",
    lede: "Uma ótima playlist e uma ótima playlist de quiz são coisas diferentes. A diferença dá para medir, e você pode conferir antes de alguém se sentar.",
  },
  "clip-length-and-difficulty": {
    title: "Cinco segundos ou trinta? Como a duração do trecho muda o jogo",
    navTitle: "Duração do trecho e dificuldade",
    description:
      "A duração do trecho regula a dificuldade ao adivinhar a música: o que cada ajuste faz com a sala, por que as intros são as mais difíceis e como escolher a sua.",
    lede: "É o único ajuste que muda o jogo, e não o conteúdo, e é o que a maioria dos anfitriões deixa no padrão.",
  },
  "music-quiz-scoring-rules": {
    title: "Pontuação num quiz de música: regras que mantêm a disputa apertada",
    navTitle: "Regras de pontuação que mantêm a disputa",
    description:
      "Por que 3 pontos pelo título e 1 pelo álbum, o que um líder disparado faz com a sala e cinco variantes de pontuação — viradas, roubos, apostas — para testar.",
    lede: "Pontuar não é contabilidade. É o mecanismo que decide se o último terço da noite vale a pena ser jogado.",
  },
  "mixed-playlist-mode-guide": {
    title: "Playlist de cada um: quando todo mundo traz a própria música",
    navTitle: "Playlist de cada um: como funciona",
    description:
      "Uma rodada em que cada jogador traz a própria playlist: duas formas de juntá-las, por que adivinhar de quem é a música supera o título, e o cartão de gosto.",
    lede: "A melhor pergunta que um jogo de música pode fazer não é “que música é essa”. É “quem nesta sala colocou isso numa playlist”.",
  },
  "spotify-playlist-not-working": {
    title: "Por que a sua playlist do Spotify não carrega, e como resolver",
    navTitle: "A playlist não carrega",
    description:
      "Quatro causas explicam quase toda playlist do Spotify que não carrega num jogo: editorial, privada, link do tipo errado ou limite de requisições. Saiba distinguir.",
    lede: "Quase toda playlist que falha é uma de quatro coisas, e três delas você resolve sem sair da página.",
  },
  "why-spotify-previews-disappeared": {
    title: "Os trechos de prévia do Spotify sumiram. Veja o que medimos",
    navTitle: "Para onde foram os trechos de prévia",
    description:
      "No fim de 2024 o Spotify parou de dar a apps novos as URLs de prévia de 30 segundos. O que medimos, o que quebrou e como um jogo de música acha os trechos hoje.",
    lede: "Zero prévias em vinte faixas, em quatro mercados. Foi isso que uma categoria inteira de apps de música contornou sem alarde.",
  },
  "party-games-for-small-groups": {
    title: "Jogos de festa para grupos pequenos em que ninguém fica de fora",
    navTitle: "Jogos de festa para grupos pequenos",
    description:
      "Jogos para quatro a doze pessoas, escolhidos para ninguém ficar de fora de rodada alguma — e o que fazer com um grupo pequeno demais, barulhento ou de estranhos.",
    lede: "Com quatro a doze pessoas, o problema não é o tédio. É a eliminação — quem sai primeiro fica quarenta minutos sem ter o que fazer.",
  },
  "guess-the-song-game-rules": {
    title: "Adivinhe a música: as regras e nove variantes que vale a pena conhecer",
    navTitle: "Adivinhe a música: regras e variantes",
    description:
      "As regras básicas de um jogo de adivinhar a música, escritas direito, nove variantes que mudam uma coisa cada e quatro regras da casa que evitam discussões.",
    lede: "Toda discussão numa noite de quiz é, no fundo, sobre uma de três perguntas: quem pode responder, quando, e o que conta como resposta.",
  },
  "music-quiz-round-ideas": {
    title: "Doze rodadas de quiz de música que não são “Qual é a música?”",
    navTitle: "Ideias de rodadas para quiz de música",
    description:
      "Doze rodadas de quiz de música que só pedem uma playlist e um anfitrião: o que cada uma testa, quem ela deixa ganhar e onde ela entra na ordem da noite.",
    lede: "Um quiz feito só de rodadas de “qual é a música” é uma rodada jogada oito vezes. Funciona por uns vinte e cinco minutos.",
  },
  "music-quiz-over-video-call": {
    title: "Como fazer um quiz de música pelo Zoom, Meet ou Discord",
    navTitle: "Quiz de música por chamada de vídeo",
    description:
      "Por que a música soa quebrada numa chamada de vídeo, o ajuste a ligar em cada app e a regra presencial que o atraso de áudio torna sem sentido online.",
    lede: "Um quiz de música a distância falha de um jeito específico e previsível, e quase nunca é culpa do quiz. É o áudio.",
  },
  "music-quiz-for-large-groups": {
    title: "Como fazer um quiz de música para vinte pessoas ou mais",
    navTitle: "Quiz de música para grupos grandes",
    description:
      "Um quiz feito para oito não chega a trinta só com mais cadeiras. As três coisas que quebram com o tamanho, por que times resolvem todas e que rodadas sobrevivem.",
    lede: "Com vinte e cinco pessoas, os mesmos seis jogadores confiantes levam tudo e o resto vira plateia. Isso é estrutural, não uma questão de se esforçar mais.",
  },
  "songs-with-no-preview-clip": {
    title: "Por que uma música fica sem trecho quando o resto da playlist tem",
    navTitle: "Quando uma música não tem trecho",
    description:
      "Cinco motivos para uma faixa ficar muda num jogo com Spotify — remasterizações, créditos, URLs trocadas, falhas de catálogo, limites — e como saber qual.",
    lede: "Quarenta e nove músicas tocam e uma fica muda. Parece um bug, e em geral é um fato estrutural sobre a origem dos trechos de prévia.",
  },
  "music-quiz-licensing-and-previews": {
    title: "Licenciamento de música e noites de quiz: o que realmente se aplica",
    navTitle: "Licenciamento e noites de quiz",
    description:
      "Três perguntas que costumam virar uma só: é execução pública, quem já tem a licença, e o que um trecho de prévia de 30 segundos permite e o que não permite.",
    lede: "Quem faz um quiz na sala de casa não precisa desta página. Quem faz num bar, numa escola ou num salão alugado provavelmente precisa.",
  },
};
