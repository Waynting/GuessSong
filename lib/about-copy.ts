import type { ContentLocale } from "@/lib/content-locale";

/**
 * Every word on the "how to play" page, in the four content languages.
 *
 * The page was English only and its text sat in the JSX; `/zh/about`,
 * `/pt/about` and `/es/about` render the same component from this table
 * (2026-12-15), so a section added in one language and not the others is a
 * compile error rather than a page that quietly says less. `en` is what the
 * page said before, byte for byte — the HowTo schema is built from `steps`,
 * and `/about` ranks on these sentences.
 */
interface Card {
  title: string;
  desc: string;
}

export interface AboutCopy {
  meta: { title: string; description: string; cardDescription: string };
  howTo: { name: string; description: string; supply: string; tool: string };
  kicker: string;
  h1: string;
  intro: string;
  play: string;
  how: { eyebrow: string; title: string };
  steps: [Card, Card, Card, Card];
  mixed: {
    eyebrow: string;
    title: string;
    body: string;
    collect: [Card, Card];
    tasteTitle: string;
    tasteBody: string;
  };
  order: { eyebrow: string; title: string; body: string; link: string };
  quiz: { eyebrow: string; title: string; body: string; link: string };
  scoring: {
    eyebrow: string;
    title: string;
    body: string;
    rows: [{ label: string; text: string }, { label: string; text: string }, { label: string; text: string }];
  };
  features: { eyebrow: string; title: string; cards: [Card, Card, Card, Card] };
  guides: { eyebrow: string; title: string; body: string };
  star: { title: string; body: string; button: string };
}

export const ABOUT_COPY: Record<ContentLocale, AboutCopy> = {
  en: {
    meta: {
      title: "How to Play the Guess the Song Game",
      description:
        "How to play guess the song with friends: paste a public Spotify playlist, play short clips, name the track. Mixed Playlist Mode and a Taste Quiz too. Free, no login.",
      cardDescription:
        "Paste a Spotify playlist, play short clips, guess the song. Mixed Playlist Mode and a Taste Quiz link too. Free, open source, no login required.",
    },
    howTo: {
      name: "How to play the guess the song game",
      description: "Turn any public Spotify playlist into a guess the song party game in four steps.",
      supply: "A public Spotify playlist link",
      tool: "Any device with a browser and speakers",
    },
    kicker: "OPEN SOURCE PARTY GAME",
    h1: "How to Play the Guess the Song Game",
    intro:
      "Turn any Spotify playlist into a guess the song party game. Play a short clip, let everyone name the track, and crown the music champion of the room.",
    play: "Play Now →",
    how: { eyebrow: "How it works", title: "From playlist to party in 30 seconds" },
    steps: [
      {
        title: "Paste a playlist",
        desc: "Grab the share link of any public Spotify playlist and drop it in. No Spotify login, no account — the game reads the track list for you.",
      },
      {
        title: "Add your players",
        desc: "Type in everyone's name. GuessSong is a local party game: one screen, one host, everyone shouting answers at it.",
      },
      {
        title: "Play the clip",
        desc: "The host hits play and a short clip (5–30 seconds, you choose) blasts out. No titles, no covers — just the music.",
      },
      {
        title: "Guess & score",
        desc: "Everyone guesses out loud. The host taps whoever got it first — the scoreboard keeps track until a winner emerges.",
      },
    ],
    mixed: {
      eyebrow: "New · Multiplayer",
      title: "Mixed Playlist Mode 🔀",
      body: "Everyone brings their own playlist and GuessSong merges them into one pool. The extra question each round: whose playlist did that song come from?",
      collect: [
        {
          title: "Pass This Phone",
          desc: "Each player takes the host's phone, adds their name and playlist link, and passes it on. Nobody sees anyone else's tracks.",
        },
        {
          title: "QR Code Room",
          desc: "The host opens a room and shows a QR code. Players scan it on their own phone, submit a playlist, and appear on the host's screen live.",
        },
      ],
      tasteTitle: "Save a Taste Card",
      tasteBody:
        "When the game ends, download a shareable Taste Card: the “Shared Bangers” every playlist had in common, plus two awards — Most Obscure Taste (whose picks were hardest for the room to guess) and Most Mainstream (highest average Spotify popularity).",
    },
    order: {
      eyebrow: "New · No audio",
      title: "Put them in order 📅",
      body: "A second way to play any playlist. Each round shows four songs — title, artist, cover — and the room puts them in order of release year, oldest first. The host reveals the years: 3 points for the whole order, 1 for naming the oldest song. Nothing is played, so it works in a loud bar or on a bad connection, and it works with Mixed Playlist Mode too.",
      link: "Pick “Put them in order” on the setup page →",
    },
    quiz: {
      eyebrow: "New · Send a link",
      title: "Taste Quiz 🎧",
      body: "Not a party — a link. Friends open it on their own phone, guess which of two songs is really in your playlist, and land on a leaderboard of who knows your taste best.",
      link: "Make a Taste Quiz →",
    },
    scoring: {
      eyebrow: "Scoring",
      title: "The host is the judge",
      body: "No typing, no autocorrect arguments. Players shout their guesses, and the host taps the fastest correct answer on the scoreboard.",
      rows: [
        { label: "Song title.", text: "First player to name the track takes the big points." },
        { label: "Album name.", text: "A bonus for the true fans who know where the track lives." },
        {
          label: "Whose playlist?",
          text: "Mixed Playlist mode only — guess which player contributed the track for a bonus.",
        },
      ],
    },
    features: {
      eyebrow: "Why GuessSong",
      title: "Built for game night, not for sign-ups",
      cards: [
        { title: "Free, no login", desc: "No Spotify account, no sign-up, nothing to install. Open the page and play." },
        {
          title: "Any public playlist",
          desc: "Your road-trip mix, K-pop hits, 80s classics — if it's a public Spotify playlist, it works.",
        },
        {
          title: "You are the judge",
          desc: "Everyone guesses out loud and the host awards the points, so it works in any language.",
        },
        {
          title: "Phones optional",
          desc: "Mix everyone's playlists through a QR code, or give every player a buzzer on their own phone.",
        },
      ],
    },
    guides: {
      eyebrow: "Guides",
      title: "Go deeper",
      body: "This page covers the rules. These cover the evening — what to put on, how hard to set it, how to score it so the last round still matters, and what to do when a playlist refuses to load.",
    },
    star: {
      title: "Enjoying GuessSong?",
      body: "GuessSong is free and open source. If it made your game night better, a star on GitHub is the best way to say thanks — and it helps more people find the game.",
      button: "Star on GitHub",
    },
  },

  zh: {
    meta: {
      title: "猜歌遊戲怎麼玩",
      description:
        "和朋友玩猜歌的方法：貼上一份公開的 Spotify 歌單、播一小段、說出歌名。還有每人帶一份歌單的混合模式和品味鑒定。免費，不用登入。",
      cardDescription: "貼上 Spotify 歌單、播一小段、猜歌名。還有混合歌單模式和品味鑒定連結。免費、開源、不用登入。",
    },
    howTo: {
      name: "猜歌遊戲怎麼玩",
      description: "四個步驟，把任何公開的 Spotify 歌單變成派對猜歌遊戲。",
      supply: "一個公開的 Spotify 歌單連結",
      tool: "任何有瀏覽器和喇叭的裝置",
    },
    kicker: "開源派對遊戲",
    h1: "猜歌遊戲怎麼玩",
    intro: "把任何 Spotify 歌單變成派對上的猜歌遊戲。播一小段，大家搶著說出歌名，選出全場的音樂王。",
    play: "馬上開始 →",
    how: { eyebrow: "怎麼運作", title: "從歌單到開玩，只要 30 秒" },
    steps: [
      {
        title: "貼上歌單",
        desc: "複製任何公開 Spotify 歌單的分享連結，貼進來就好。不用登入 Spotify、不用帳號，遊戲會幫你讀出曲目。",
      },
      {
        title: "加入玩家",
        desc: "把每個人的名字打進去。GuessSong 是面對面玩的派對遊戲：一個螢幕、一位主持人，所有人對著它喊答案。",
      },
      {
        title: "播放片段",
        desc: "主持人按下播放，一小段音樂就會放出來（5 到 30 秒，長度你決定）。沒有歌名、沒有封面，只有音樂。",
      },
      {
        title: "猜歌、計分",
        desc: "大家直接喊出答案，主持人點選最先答對的人，計分板會一路記到分出勝負。",
      },
    ],
    mixed: {
      eyebrow: "新功能 · 多人",
      title: "每個人的歌單 🔀",
      body: "每個人帶自己的歌單來，GuessSong 會把它們混成一個歌池。每一輪多一個問題：這首歌是誰的歌單裡的？",
      collect: [
        {
          title: "傳這支手機",
          desc: "每位玩家輪流拿主持人的手機，輸入名字和歌單連結，再傳給下一位。誰也看不到別人的歌。",
        },
        {
          title: "QR Code 房間",
          desc: "主持人開一個房間、秀出 QR Code。玩家用自己的手機掃描、送出歌單，名字就會即時出現在主持人的畫面上。",
        },
      ],
      tasteTitle: "存一張品味卡",
      tasteBody:
        "遊戲結束後可以下載一張能分享的品味卡：所有歌單都有的「共同愛歌」，外加兩個獎項——最冷門品味（誰的歌大家最猜不出來）和最主流品味（Spotify 平均熱門度最高）。",
    },
    order: {
      eyebrow: "新功能 · 不放音樂",
      title: "排順序 📅",
      body: "同一份歌單的第二種玩法。每一輪出現四首歌——歌名、歌手、封面——大家把它們照發行年份排好，最舊的在最上面。主持人揭曉年份：整個順序都對得 3 分，只說對最舊的那首得 1 分。完全不放音樂，所以在吵雜的酒吧或網路不好的地方也能玩，也能搭配「每個人的歌單」。",
      link: "在設定頁選「排順序」→",
    },
    quiz: {
      eyebrow: "新功能 · 傳一個連結",
      title: "品味鑒定 🎧",
      body: "這不是派對，是一個連結。朋友用自己的手機打開，從兩首歌裡猜哪一首真的在你的歌單裡，最後排出誰最懂你的品味。",
      link: "建立品味鑒定 →",
    },
    scoring: {
      eyebrow: "計分",
      title: "主持人就是裁判",
      body: "不用打字，也不用為了錯字吵架。玩家喊出答案，主持人在計分板上點最快答對的人。",
      rows: [
        { label: "歌名。", text: "最先說出歌名的人拿走大分。" },
        { label: "專輯名。", text: "給真正的歌迷的加分：知道這首歌收在哪張專輯。" },
        { label: "誰的歌單？", text: "只有「每個人的歌單」模式才有——猜出這首歌是誰帶來的，再加分。" },
      ],
    },
    features: {
      eyebrow: "為什麼是 GuessSong",
      title: "為了遊戲之夜而做，不是為了要你註冊",
      cards: [
        { title: "免費，不用登入", desc: "不用 Spotify 帳號、不用註冊、不用安裝任何東西。打開網頁就能玩。" },
        { title: "任何公開歌單", desc: "公路旅行歌單、K-pop 熱門、八〇年代經典——只要是公開的 Spotify 歌單都可以。" },
        { title: "你就是裁判", desc: "大家用喊的、主持人給分，所以任何語言的歌都能玩。" },
        { title: "手機可用可不用", desc: "用 QR Code 把大家的歌單混在一起，或是讓每個人在自己的手機上搶答。" },
      ],
    },
    guides: {
      eyebrow: "遊戲指南",
      title: "想知道更多",
      body: "這一頁講規則，下面這些講的是整個晚上——放什麼歌、難度怎麼調、分數怎麼算才能讓最後一輪還有懸念，以及歌單載入不了的時候怎麼辦。",
    },
    star: {
      title: "喜歡 GuessSong 嗎？",
      body: "GuessSong 免費而且開源。如果它讓你的遊戲之夜更好玩，在 GitHub 上給一顆星是最好的感謝，也能讓更多人找到這個遊戲。",
      button: "在 GitHub 給一顆星",
    },
  },

  pt: {
    meta: {
      title: "Como jogar o jogo de adivinhar a música",
      description:
        "Como jogar adivinhe a música com os amigos: cole uma playlist pública do Spotify, toque trechos curtos e diga o nome da música. Tem modo com a playlist de cada um e Quiz de Gosto. Grátis, sem login.",
      cardDescription:
        "Cole uma playlist do Spotify, toque trechos curtos, adivinhe a música. Modo com a playlist de cada um e link de Quiz de Gosto também. Grátis, código aberto, sem login.",
    },
    howTo: {
      name: "Como jogar o jogo de adivinhar a música",
      description: "Transforme qualquer playlist pública do Spotify em um jogo de festa de adivinhar músicas em quatro passos.",
      supply: "O link de uma playlist pública do Spotify",
      tool: "Qualquer aparelho com navegador e caixa de som",
    },
    kicker: "JOGO DE FESTA DE CÓDIGO ABERTO",
    h1: "Como jogar o jogo de adivinhar a música",
    intro:
      "Transforme qualquer playlist do Spotify em um jogo de festa de adivinhar músicas. Toque um trecho curto, deixe todo mundo tentar dizer o nome e coroe o campeão musical da sala.",
    play: "Jogar agora →",
    how: { eyebrow: "Como funciona", title: "Da playlist à festa em 30 segundos" },
    steps: [
      {
        title: "Cole uma playlist",
        desc: "Pegue o link de compartilhamento de qualquer playlist pública do Spotify e cole aqui. Sem login do Spotify, sem conta — o jogo lê a lista de músicas para você.",
      },
      {
        title: "Adicione os jogadores",
        desc: "Digite o nome de todo mundo. O GuessSong é um jogo de festa presencial: uma tela, um anfitrião e todo mundo gritando as respostas.",
      },
      {
        title: "Toque o trecho",
        desc: "O anfitrião aperta o play e um trecho curto (de 5 a 30 segundos, você escolhe) começa a tocar. Sem título, sem capa — só a música.",
      },
      {
        title: "Adivinhe e pontue",
        desc: "Todo mundo responde em voz alta. O anfitrião toca em quem acertou primeiro — o placar vai marcando até sair um vencedor.",
      },
    ],
    mixed: {
      eyebrow: "Novo · Multijogador",
      title: "Playlist de cada um 🔀",
      body: "Cada pessoa traz a própria playlist e o GuessSong junta todas em uma só. A pergunta extra de cada rodada: de quem é a playlist de onde veio essa música?",
      collect: [
        {
          title: "Passar este celular",
          desc: "Cada jogador pega o celular do anfitrião, coloca o nome e o link da playlist e passa adiante. Ninguém vê as músicas dos outros.",
        },
        {
          title: "Sala com QR code",
          desc: "O anfitrião abre uma sala e mostra um QR code. Os jogadores escaneiam com o próprio celular, enviam uma playlist e aparecem na tela do anfitrião na hora.",
        },
      ],
      tasteTitle: "Salve um Cartão de Gosto",
      tasteBody:
        "Quando o jogo termina, baixe um Cartão de Gosto para compartilhar: as “músicas em comum” que todas as playlists tinham, mais dois prêmios — Gosto Mais Obscuro (as escolhas mais difíceis para a sala adivinhar) e Mais Popular (a maior popularidade média no Spotify).",
    },
    order: {
      eyebrow: "Novo · Sem áudio",
      title: "Ponha em ordem 📅",
      body: "Um segundo jeito de jogar qualquer playlist. Cada rodada mostra quatro músicas — título, artista, capa — e a sala as coloca em ordem de ano de lançamento, da mais antiga para a mais nova. O anfitrião revela os anos: 3 pontos pela ordem inteira, 1 por acertar a mais antiga. Nada é tocado, então funciona em um bar barulhento ou com conexão ruim, e funciona com a playlist de cada um também.",
      link: "Escolha “Ponha em ordem” na tela inicial →",
    },
    quiz: {
      eyebrow: "Novo · Mande um link",
      title: "Quiz de Gosto 🎧",
      body: "Não é uma festa — é um link. Seus amigos abrem no próprio celular, adivinham qual de duas músicas está mesmo na sua playlist e entram em um ranking de quem conhece melhor o seu gosto.",
      link: "Criar um Quiz de Gosto →",
    },
    scoring: {
      eyebrow: "Pontuação",
      title: "O anfitrião é o juiz",
      body: "Sem digitar, sem briga com o corretor. Os jogadores gritam os palpites, e o anfitrião toca no placar em quem acertou mais rápido.",
      rows: [
        { label: "Nome da música.", text: "Quem disser o nome primeiro leva os pontos grandes." },
        { label: "Nome do álbum.", text: "Um bônus para os fãs de verdade, que sabem de que álbum a música é." },
        {
          label: "De quem é a playlist?",
          text: "Só no modo com a playlist de cada um — adivinhe qual jogador trouxe a música e ganhe um bônus.",
        },
      ],
    },
    features: {
      eyebrow: "Por que o GuessSong",
      title: "Feito para a noite de jogos, não para cadastros",
      cards: [
        { title: "Grátis, sem login", desc: "Sem conta do Spotify, sem cadastro, nada para instalar. Abra a página e jogue." },
        {
          title: "Qualquer playlist pública",
          desc: "Sua playlist de viagem, sucessos de K-pop, clássicos dos anos 80 — se é uma playlist pública do Spotify, funciona.",
        },
        {
          title: "Você é o juiz",
          desc: "Todo mundo responde em voz alta e o anfitrião dá os pontos, então funciona em qualquer idioma.",
        },
        {
          title: "Celulares são opcionais",
          desc: "Junte as playlists de todo mundo com um QR code, ou dê a cada jogador uma campainha no próprio celular.",
        },
      ],
    },
    guides: {
      eyebrow: "Guias",
      title: "Vá mais fundo",
      body: "Esta página cobre as regras. Estes cobrem a noite — o que tocar, que dificuldade escolher, como pontuar para a última rodada ainda valer, e o que fazer quando uma playlist se recusa a carregar.",
    },
    star: {
      title: "Curtindo o GuessSong?",
      body: "O GuessSong é gratuito e de código aberto. Se ele deixou sua noite de jogos melhor, uma estrela no GitHub é o melhor jeito de agradecer — e ajuda mais gente a encontrar o jogo.",
      button: "Dar uma estrela no GitHub",
    },
  },

  es: {
    meta: {
      title: "Cómo se juega a adivinar la canción",
      description:
        "Cómo jugar a adivinar la canción con amigos: pega una playlist pública de Spotify, pon fragmentos cortos y di el nombre de la canción. También hay modo con la playlist de cada uno y Quiz de Gusto. Gratis, sin iniciar sesión.",
      cardDescription:
        "Pega una playlist de Spotify, pon fragmentos cortos, adivina la canción. También modo con la playlist de cada uno y enlace de Quiz de Gusto. Gratis, código abierto, sin iniciar sesión.",
    },
    howTo: {
      name: "Cómo se juega a adivinar la canción",
      description: "Convierte cualquier playlist pública de Spotify en un juego de fiesta de adivinar canciones en cuatro pasos.",
      supply: "El enlace de una playlist pública de Spotify",
      tool: "Cualquier dispositivo con navegador y bocinas",
    },
    kicker: "JUEGO DE FIESTA DE CÓDIGO ABIERTO",
    h1: "Cómo se juega a adivinar la canción",
    intro:
      "Convierte cualquier playlist de Spotify en un juego de fiesta de adivinar canciones. Pon un fragmento corto, deja que todos intenten nombrarla y corona al campeón musical de la sala.",
    play: "Jugar ahora →",
    how: { eyebrow: "Cómo funciona", title: "De la playlist a la fiesta en 30 segundos" },
    steps: [
      {
        title: "Pega una playlist",
        desc: "Copia el enlace para compartir de cualquier playlist pública de Spotify y pégalo. Sin iniciar sesión en Spotify, sin cuenta: el juego lee la lista de canciones por ti.",
      },
      {
        title: "Agrega a los jugadores",
        desc: "Escribe el nombre de todos. GuessSong es un juego de fiesta presencial: una pantalla, un anfitrión y todos gritándole las respuestas.",
      },
      {
        title: "Pon el fragmento",
        desc: "El anfitrión le da play y suena un fragmento corto (de 5 a 30 segundos, tú eliges). Sin títulos, sin portadas: solo la música.",
      },
      {
        title: "Adivina y anota",
        desc: "Todos adivinan en voz alta. El anfitrión toca a quien acertó primero, y el marcador lleva la cuenta hasta que haya un ganador.",
      },
    ],
    mixed: {
      eyebrow: "Nuevo · Multijugador",
      title: "La playlist de cada uno 🔀",
      body: "Cada quien trae su propia playlist y GuessSong las mezcla en una sola. La pregunta extra de cada ronda: ¿de la playlist de quién salió esa canción?",
      collect: [
        {
          title: "Pasar este celular",
          desc: "Cada jugador toma el celular del anfitrión, pone su nombre y el enlace de su playlist, y lo pasa. Nadie ve las canciones de los demás.",
        },
        {
          title: "Sala con código QR",
          desc: "El anfitrión abre una sala y muestra un código QR. Los jugadores lo escanean con su propio celular, envían una playlist y aparecen al instante en la pantalla del anfitrión.",
        },
      ],
      tasteTitle: "Guarda una tarjeta de gusto",
      tasteBody:
        "Cuando termina el juego, descarga una tarjeta de gusto para compartir: las «canciones en común» que tenían todas las playlists, más dos premios: Gusto más raro (las canciones que a la sala más le costó adivinar) y Más popular (la popularidad promedio más alta en Spotify).",
    },
    order: {
      eyebrow: "Nuevo · Sin audio",
      title: "Ponlas en orden 📅",
      body: "Una segunda forma de jugar cualquier playlist. Cada ronda muestra cuatro canciones —título, artista, portada— y la sala las ordena por año de lanzamiento, de la más antigua a la más nueva. El anfitrión revela los años: 3 puntos por el orden completo, 1 por acertar la más antigua. No suena nada, así que funciona en un bar ruidoso o con mala conexión, y también con la playlist de cada uno.",
      link: "Elige «Ponlas en orden» en la pantalla de inicio →",
    },
    quiz: {
      eyebrow: "Nuevo · Manda un enlace",
      title: "Quiz de Gusto 🎧",
      body: "No es una fiesta: es un enlace. Tus amigos lo abren en su propio celular, adivinan cuál de dos canciones está de verdad en tu playlist y entran a una tabla de quién conoce mejor tu gusto.",
      link: "Crear un Quiz de Gusto →",
    },
    scoring: {
      eyebrow: "Puntuación",
      title: "El anfitrión es el juez",
      body: "Sin escribir, sin peleas con el autocorrector. Los jugadores gritan sus respuestas, y el anfitrión toca en el marcador a quien acertó más rápido.",
      rows: [
        { label: "Título de la canción.", text: "El primero en nombrarla se lleva los puntos grandes." },
        { label: "Nombre del álbum.", text: "Un extra para los fans de verdad, que saben de qué álbum es la canción." },
        {
          label: "¿De quién es la playlist?",
          text: "Solo en el modo con la playlist de cada uno: adivina qué jugador trajo la canción y gana un extra.",
        },
      ],
    },
    features: {
      eyebrow: "Por qué GuessSong",
      title: "Hecho para la noche de juegos, no para registrarte",
      cards: [
        { title: "Gratis, sin iniciar sesión", desc: "Sin cuenta de Spotify, sin registro, nada que instalar. Abre la página y juega." },
        {
          title: "Cualquier playlist pública",
          desc: "Tu playlist de viaje, éxitos de K-pop, clásicos de los 80: si es una playlist pública de Spotify, funciona.",
        },
        {
          title: "Tú eres el juez",
          desc: "Todos adivinan en voz alta y el anfitrión da los puntos, así que funciona en cualquier idioma.",
        },
        {
          title: "Los celulares son opcionales",
          desc: "Mezcla las playlists de todos con un código QR, o dale a cada jugador un timbre en su propio celular.",
        },
      ],
    },
    guides: {
      eyebrow: "Guías",
      title: "Para ir más a fondo",
      body: "Esta página cubre las reglas. Estas cubren la noche: qué poner, qué tan difícil hacerlo, cómo puntuar para que la última ronda todavía importe, y qué hacer cuando una playlist no quiere cargar.",
    },
    star: {
      title: "¿Te gusta GuessSong?",
      body: "GuessSong es gratis y de código abierto. Si mejoró tu noche de juegos, una estrella en GitHub es la mejor forma de dar las gracias, y ayuda a que más gente encuentre el juego.",
      button: "Dar una estrella en GitHub",
    },
  },
};
