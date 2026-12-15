import type { ContentLocale } from "@/lib/content-locale";
import type { GuideCategory } from "@/lib/guides";

/**
 * Everything around a guide that is not the guide: the index page's own
 * words, the category names, and the shell every article renders inside.
 * One table, four languages, so a missing line is a compile error — and
 * `categories` is keyed by `GuideCategory`, so a new category with no name
 * or blurb in some language is one too.
 */
export interface GuidesCopy {
  index: {
    title: string;
    description: string;
    cardTitle: string;
    cardDescription: string;
    listName: string;
    back: string;
    eyebrow: string;
    h1: string;
    lede: string;
    minRead: (minutes: number) => string;
    cta: string;
    start: string;
  };
  categories: Record<GuideCategory, { name: string; blurb: string }>;
  shell: {
    back: string;
    meta: (date: string, minutes: number) => string;
    cta: string;
    start: string;
    quizLead: string;
    quizLink: string;
    quizTail: string;
    readNext: string;
  };
}

export const GUIDES_COPY: Record<ContentLocale, GuidesCopy> = {
  en: {
    index: {
      title: "Guides — Music Quiz Hosting, Playlists and Troubleshooting",
      description:
        "How to host a music quiz night, pick a playlist that plays well, choose a clip length, score a close game, and fix a Spotify playlist that will not load.",
      cardTitle: "Music Quiz Guides — Hosting, Playlists and Troubleshooting",
      cardDescription:
        "Everything we have learned about running a music guessing game — hosting, playlists, scoring, and the technical bits that break.",
      listName: "GuessSong Guides",
      back: "← GuessSong",
      eyebrow: "Guides",
      h1: "How to run a music guessing game",
      lede: "Everything we have worked out about making one of these evenings good — how to pick a playlist, how long a clip should be, how to score it so the last round still matters, and why Spotify keeps refusing your link.",
      minRead: (minutes) => `${minutes} MIN READ`,
      cta: "All of this applies to any music quiz. If you want one that runs off a Spotify playlist with no login and nothing to install, that is what GuessSong is.",
      start: "Start a game →",
    },
    categories: {
      Playing: { name: "Playing", blurb: "The game itself — playlists, difficulty, scoring, and the modes worth knowing." },
      Hosting: { name: "Hosting", blurb: "Running the evening: length, seating, sound, and the mistakes that flatten a good night." },
      Troubleshooting: { name: "Troubleshooting", blurb: "When something does not work, and why. Mostly Spotify's fault, honestly." },
    },
    shell: {
      back: "← All guides",
      meta: (date, minutes) => `${date} · ${minutes} min read`,
      cta: "GuessSong turns any public Spotify playlist into this game. No login, no app, no sign-up.",
      start: "Start a game →",
      quizLead: "Not in the same room? ",
      quizLink: "Send a taste quiz instead",
      quizTail: " — friends guess which songs are really in your playlist.",
      readNext: "Read next",
    },
  },
  zh: {
    index: {
      title: "遊戲指南 — 怎麼辦猜歌之夜、挑歌單、排除問題",
      description:
        "怎麼主持一場猜歌之夜、挑一份好玩的歌單、決定片段長度、把分數算得有懸念，以及 Spotify 歌單載入不了時怎麼辦。",
      cardTitle: "猜歌遊戲指南 — 主持、歌單與疑難排解",
      cardDescription: "我們辦猜歌遊戲學到的所有事：主持、歌單、計分，還有那些會壞掉的技術細節。",
      listName: "GuessSong 遊戲指南",
      back: "← GuessSong",
      eyebrow: "遊戲指南",
      h1: "怎麼辦一場猜歌遊戲",
      lede: "把這種夜晚辦好的所有心得：怎麼挑歌單、片段該放多長、分數怎麼算才能讓最後一輪還有懸念，以及 Spotify 為什麼老是不收你的連結。",
      minRead: (minutes) => `閱讀約 ${minutes} 分鐘`,
      cta: "這些原則適用於任何音樂問答。如果你想要一個直接用 Spotify 歌單、不用登入也不用安裝的版本，那就是 GuessSong。",
      start: "開始遊戲 →",
    },
    categories: {
      Playing: { name: "玩法", blurb: "遊戲本身：歌單、難度、計分，以及值得認識的模式。" },
      Hosting: { name: "主持", blurb: "把整晚帶好：長度、座位、音響，還有會讓氣氛冷掉的那些錯誤。" },
      Troubleshooting: { name: "疑難排解", blurb: "東西壞掉的時候，以及為什麼。老實說，多半是 Spotify 的問題。" },
    },
    shell: {
      back: "← 所有指南",
      meta: (date, minutes) => `${date} · 閱讀約 ${minutes} 分鐘`,
      cta: "GuessSong 可以把任何公開的 Spotify 歌單變成這個遊戲。不用登入、不用下載、不用註冊。",
      start: "開始遊戲 →",
      quizLead: "大家不在同一個地方？",
      quizLink: "改傳一份品味鑒定",
      quizTail: "，讓朋友猜哪些歌真的在你的歌單裡。",
      readNext: "延伸閱讀",
    },
  },
  pt: {
    index: {
      title: "Guias — como organizar um quiz musical, escolher playlists e resolver problemas",
      description:
        "Como organizar uma noite de quiz musical, escolher uma playlist que funcione bem, definir a duração do trecho, pontuar um jogo disputado e consertar uma playlist do Spotify que não carrega.",
      cardTitle: "Guias de quiz musical — organização, playlists e solução de problemas",
      cardDescription:
        "Tudo o que aprendemos fazendo jogos de adivinhar músicas: como organizar, playlists, pontuação e as partes técnicas que quebram.",
      listName: "Guias do GuessSong",
      back: "← GuessSong",
      eyebrow: "Guias",
      h1: "Como fazer um jogo de adivinhar músicas",
      lede: "Tudo o que descobrimos sobre como fazer uma noite dessas dar certo: como escolher a playlist, quanto tempo o trecho deve durar, como pontuar para a última rodada ainda valer, e por que o Spotify vive recusando o seu link.",
      minRead: (minutes) => `${minutes} MIN DE LEITURA`,
      cta: "Tudo isso vale para qualquer quiz musical. Se você quer um que funcione com uma playlist do Spotify, sem login e sem instalar nada, o GuessSong é isso.",
      start: "Começar um jogo →",
    },
    categories: {
      Playing: { name: "Jogando", blurb: "O jogo em si: playlists, dificuldade, pontuação e os modos que vale a pena conhecer." },
      Hosting: { name: "Organizando", blurb: "Conduzir a noite: duração, lugares, som e os erros que derrubam uma boa festa." },
      Troubleshooting: { name: "Solução de problemas", blurb: "Quando algo não funciona, e por quê. Quase sempre é culpa do Spotify, sinceramente." },
    },
    shell: {
      back: "← Todos os guias",
      meta: (date, minutes) => `${date} · ${minutes} min de leitura`,
      cta: "O GuessSong transforma qualquer playlist pública do Spotify neste jogo. Sem login, sem app, sem cadastro.",
      start: "Começar um jogo →",
      quizLead: "Não estão no mesmo lugar? ",
      quizLink: "Mande um quiz de gosto",
      quizTail: " — seus amigos adivinham quais músicas estão mesmo na sua playlist.",
      readNext: "Leia também",
    },
  },
  es: {
    index: {
      title: "Guías — cómo organizar un quiz musical, elegir playlists y resolver problemas",
      description:
        "Cómo organizar una noche de quiz musical, elegir una playlist que funcione bien, decidir la duración del fragmento, puntuar un juego parejo y arreglar una playlist de Spotify que no carga.",
      cardTitle: "Guías de quiz musical — organización, playlists y solución de problemas",
      cardDescription:
        "Todo lo que aprendimos haciendo juegos de adivinar canciones: cómo organizarlos, playlists, puntuación y las partes técnicas que se rompen.",
      listName: "Guías de GuessSong",
      back: "← GuessSong",
      eyebrow: "Guías",
      h1: "Cómo armar un juego de adivinar canciones",
      lede: "Todo lo que hemos descubierto para que una de estas noches salga bien: cómo elegir la playlist, cuánto debe durar un fragmento, cómo puntuar para que la última ronda todavía importe, y por qué Spotify sigue rechazando tu enlace.",
      minRead: (minutes) => `${minutes} MIN DE LECTURA`,
      cta: "Todo esto aplica a cualquier quiz musical. Si quieres uno que funcione con una playlist de Spotify, sin iniciar sesión y sin instalar nada, eso es GuessSong.",
      start: "Empezar un juego →",
    },
    categories: {
      Playing: { name: "Jugar", blurb: "El juego en sí: playlists, dificultad, puntuación y los modos que vale la pena conocer." },
      Hosting: { name: "Organizar", blurb: "Llevar la noche: duración, lugares, sonido y los errores que apagan una buena fiesta." },
      Troubleshooting: { name: "Solución de problemas", blurb: "Cuando algo no funciona, y por qué. Casi siempre es culpa de Spotify, la verdad." },
    },
    shell: {
      back: "← Todas las guías",
      meta: (date, minutes) => `${date} · ${minutes} min de lectura`,
      cta: "GuessSong convierte cualquier playlist pública de Spotify en este juego. Sin iniciar sesión, sin app, sin registro.",
      start: "Empezar un juego →",
      quizLead: "¿No están en el mismo lugar? ",
      quizLink: "Manda un quiz de gusto",
      quizTail: ": tus amigos adivinan qué canciones están de verdad en tu playlist.",
      readNext: "Sigue leyendo",
    },
  },
};
