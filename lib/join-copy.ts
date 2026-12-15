/**
 * What a player's phone says: the two join pages (`/j/[code]`,
 * `/buzz/[code]`), the buzzer button and the phone's own copy of an order
 * round.
 *
 * These were English literals in the JSX until 2026-12-15, on the pages a
 * guest reaches by scanning a QR — usually their first and only page on the
 * site — while the errors on the same screens were already in the phone's
 * language. One `Record<SiteLocale, JoinCopy>` so a missing translation is a
 * compile error, the `lib/quiz-copy.ts` rule, and in `lib/` because the suite
 * reaches nothing else.
 *
 * The language is the *phone's* (`useErrorLocale`), never the host's game
 * payload: a guest may not share a language with the host. That is also why
 * the phone's order screen reads this table and not `lib/order-copy.ts`,
 * which follows the payload.
 *
 * `en` is byte-identical to what the pages said before. Placeholders are
 * `{name}` and are filled by `fillJoin`.
 *
 * Dependency-free apart from a type: both join pages are in the bundle a
 * scanned QR downloads.
 */

import type { SiteLocale } from "@/lib/error-messages";

export interface JoinCopy {
  /* /j/[code] — a Mixed room's playlist mailbox */
  joinTitle: string;
  joinLead: string;
  nameLabel: string;
  namePlaceholder: string;
  playlistLabel: string;
  submit: string;
  submitting: string;
  doneTitle: string;
  /** `{count}` tracks received: one, and any other number. */
  doneReceivedOne: string;
  doneReceivedMany: string;
  doneClose: string;
  /* /buzz/[code] — the buzzer */
  buzzTitle: string;
  buzzLeadPlaylist: string;
  buzzLeadName: string;
  buzzNameLabel: string;
  submitAndJoin: string;
  joinRoom: string;
  differentName: string;
  tryAgain: string;
  roomLabel: string;
  connecting: string;
  inRoom: string;
  buzzTip: string;
  /* The button itself — `describeBuzzer` in lib/buzzer-round.ts */
  buzzerReconnects: string;
  buzzerFirst: string;
  buzzerShout: string;
  buzzerInLine: string;
  buzzerUpNext: string;
  buzzerSent: string;
  buzzerBuzzedFirst: string;
  buzzerBuzzedFirstQueue: string;
  buzzerWait: string;
  buzzerBuzz: string;
  /* The phone's copy of an order round — components/order-phone.tsx */
  orderHeadRevealed: string;
  orderHeadArrange: string;
  orderCardRank: string;
  orderCardPosition: string;
  orderYours: string;
  orderNotLocked: string;
  orderExact: string;
  orderOldest: string;
  orderMiss: string;
  orderLockedIn: string;
  orderLockAgain: string;
  orderLock: string;
  orderNoteLocked: string;
  orderNoteMoved: string;
  orderLockedCount: string;
}

export const JOIN_COPY: Record<SiteLocale, JoinCopy> = {
  en: {
    joinTitle: "Join Room {code}",
    joinLead: "Add your Spotify playlist — no one else will see it until the game starts.",
    nameLabel: "Your Name",
    namePlaceholder: "Player name",
    playlistLabel: "Your Spotify Playlist",
    submit: "Submit Playlist",
    submitting: "Submitting...",
    doneTitle: "✓ You're in!",
    doneReceivedOne: "Received {count} track from your playlist.",
    doneReceivedMany: "Received {count} tracks from your playlist.",
    doneClose: "You can close this page — the host starts the game once everyone's in.",
    buzzTitle: "Join {code}",
    buzzLeadPlaylist: "Add your playlist and grab a buzzer — one step, and no one else sees your playlist.",
    buzzLeadName: "Enter your name — the host's screen shows who buzzed first.",
    buzzNameLabel: "Your name",
    submitAndJoin: "Submit & Join",
    joinRoom: "Join Room",
    differentName: "Try a different name",
    tryAgain: "Try again",
    roomLabel: "Room {code}",
    connecting: "Connecting…",
    inRoom: "{count} in room",
    buzzTip: "Buzz the moment the clip starts, then shout the answer.",
    buzzerReconnects: "Come back to this screen and it reconnects",
    buzzerFirst: "You buzzed first",
    buzzerShout: "Shout the answer",
    buzzerInLine: "#{order} in line",
    buzzerUpNext: "{name} was first — you are up if they miss",
    buzzerSent: "Sent…",
    buzzerBuzzedFirst: "buzzed first",
    buzzerBuzzedFirstQueue: "buzzed first — you can still queue",
    buzzerWait: "Wait for the clip",
    buzzerBuzz: "BUZZ",
    orderHeadRevealed: "Oldest to newest — the real order",
    orderHeadArrange: "Oldest on top · drag into order",
    orderCardRank: "{title}, rank {n}",
    orderCardPosition: "{title}, position {n} of {total}. Arrow keys move it.",
    orderYours: "yours #{n}",
    orderNotLocked: "You didn't lock in this round",
    orderExact: "Every card right — +{points} pts",
    orderOldest: "Oldest song right — +{points} pt",
    orderMiss: "Not this time",
    orderLockedIn: "Locked in ✓",
    orderLockAgain: "Lock in again",
    orderLock: "Lock in",
    orderNoteLocked: "You can still move a card and lock in again until the years go up.",
    orderNoteMoved: "You moved a card since you locked in — lock in again to keep this order.",
    orderLockedCount: "{count} locked in so far.",
  },
  zh: {
    joinTitle: "加入房間 {code}",
    joinLead: "加入你的歌單，遊戲開始前別人都看不到。",
    nameLabel: "你的名字",
    namePlaceholder: "玩家名稱",
    playlistLabel: "你的歌單連結",
    submit: "送出歌單",
    submitting: "送出中…",
    doneTitle: "✓ 加入成功！",
    doneReceivedOne: "已收到你歌單裡的 {count} 首歌。",
    doneReceivedMany: "已收到你歌單裡的 {count} 首歌。",
    doneClose: "可以關掉這個頁面了，大家都加入後主持人就會開始遊戲。",
    buzzTitle: "加入 {code}",
    buzzLeadPlaylist: "加入歌單、拿到搶答鈕，一步完成，別人看不到你的歌單。",
    buzzLeadName: "輸入名字，主持人的畫面會顯示誰最先搶答。",
    buzzNameLabel: "你的名字",
    submitAndJoin: "送出並加入",
    joinRoom: "加入房間",
    differentName: "換一個名字",
    tryAgain: "再試一次",
    roomLabel: "房間 {code}",
    connecting: "連線中…",
    inRoom: "{count} 人在房間",
    buzzTip: "片段一開始就搶答，然後大聲喊出答案。",
    buzzerReconnects: "回到這個畫面就會重新連線",
    buzzerFirst: "你最先搶到",
    buzzerShout: "大聲喊出答案",
    buzzerInLine: "排第 {order} 位",
    buzzerUpNext: "{name} 最先搶到，答錯就換你",
    buzzerSent: "已送出…",
    buzzerBuzzedFirst: "最先搶到",
    buzzerBuzzedFirstQueue: "最先搶到，你還可以排隊",
    buzzerWait: "等片段開始",
    buzzerBuzz: "搶答",
    orderHeadRevealed: "由舊到新，這是正確順序",
    orderHeadArrange: "最舊的放最上面 · 拖曳排序",
    orderCardRank: "{title}，第 {n} 名",
    orderCardPosition: "{title}，第 {n} 張，共 {total} 張。用方向鍵移動。",
    orderYours: "你排第 {n}",
    orderNotLocked: "這回合你沒有鎖定答案",
    orderExact: "全部排對，+{points} 分",
    orderOldest: "最舊的那首對了，+{points} 分",
    orderMiss: "這次沒中",
    orderLockedIn: "已鎖定 ✓",
    orderLockAgain: "重新鎖定",
    orderLock: "鎖定答案",
    orderNoteLocked: "年份公布前，你還可以移動卡片再鎖定一次。",
    orderNoteMoved: "鎖定後你又移動了卡片，要再鎖定一次才會保留這個順序。",
    orderLockedCount: "目前有 {count} 人鎖定。",
  },
  pt: {
    joinTitle: "Entrar na sala {code}",
    joinLead: "Adicione sua playlist do Spotify — ninguém mais vê até o jogo começar.",
    nameLabel: "Seu nome",
    namePlaceholder: "Nome do jogador",
    playlistLabel: "Sua playlist do Spotify",
    submit: "Enviar playlist",
    submitting: "Enviando...",
    doneTitle: "✓ Você entrou!",
    doneReceivedOne: "Recebemos {count} música da sua playlist.",
    doneReceivedMany: "Recebemos {count} músicas da sua playlist.",
    doneClose: "Pode fechar esta página — o anfitrião começa o jogo quando todos entrarem.",
    buzzTitle: "Entrar em {code}",
    buzzLeadPlaylist: "Adicione sua playlist e pegue um botão — um passo só, e ninguém mais vê sua playlist.",
    buzzLeadName: "Digite seu nome — a tela do anfitrião mostra quem apertou primeiro.",
    buzzNameLabel: "Seu nome",
    submitAndJoin: "Enviar e entrar",
    joinRoom: "Entrar na sala",
    differentName: "Tentar outro nome",
    tryAgain: "Tentar de novo",
    roomLabel: "Sala {code}",
    connecting: "Conectando…",
    inRoom: "{count} na sala",
    buzzTip: "Aperte assim que o trecho começar e grite a resposta.",
    buzzerReconnects: "Volte para esta tela e ela reconecta",
    buzzerFirst: "Você apertou primeiro",
    buzzerShout: "Grite a resposta",
    buzzerInLine: "#{order} na fila",
    buzzerUpNext: "{name} foi primeiro — é sua vez se errar",
    buzzerSent: "Enviado…",
    buzzerBuzzedFirst: "apertou primeiro",
    buzzerBuzzedFirstQueue: "apertou primeiro — você ainda pode entrar na fila",
    buzzerWait: "Espere o trecho",
    buzzerBuzz: "APERTE",
    orderHeadRevealed: "Da mais antiga à mais nova — a ordem real",
    orderHeadArrange: "Mais antiga em cima · arraste para ordenar",
    orderCardRank: "{title}, posição {n}",
    orderCardPosition: "{title}, posição {n} de {total}. As setas movem a carta.",
    orderYours: "você: #{n}",
    orderNotLocked: "Você não confirmou nesta rodada",
    orderExact: "Todas as cartas certas — +{points} pts",
    orderOldest: "A mais antiga certa — +{points} pt",
    orderMiss: "Não foi desta vez",
    orderLockedIn: "Confirmado ✓",
    orderLockAgain: "Confirmar de novo",
    orderLock: "Confirmar",
    orderNoteLocked: "Você ainda pode mover uma carta e confirmar de novo até os anos aparecerem.",
    orderNoteMoved: "Você moveu uma carta depois de confirmar — confirme de novo para manter esta ordem.",
    orderLockedCount: "Confirmados até agora: {count}.",
  },
  es: {
    joinTitle: "Entrar a la sala {code}",
    joinLead: "Agrega tu playlist de Spotify: nadie más la ve hasta que empiece el juego.",
    nameLabel: "Tu nombre",
    namePlaceholder: "Nombre del jugador",
    playlistLabel: "Tu playlist de Spotify",
    submit: "Enviar playlist",
    submitting: "Enviando...",
    doneTitle: "✓ ¡Ya estás dentro!",
    doneReceivedOne: "Recibimos {count} canción de tu playlist.",
    doneReceivedMany: "Recibimos {count} canciones de tu playlist.",
    doneClose: "Puedes cerrar esta página: el anfitrión empieza el juego cuando todos hayan entrado.",
    buzzTitle: "Entrar a {code}",
    buzzLeadPlaylist: "Agrega tu playlist y toma un timbre: un solo paso, y nadie más ve tu playlist.",
    buzzLeadName: "Escribe tu nombre: la pantalla del anfitrión muestra quién tocó primero.",
    buzzNameLabel: "Tu nombre",
    submitAndJoin: "Enviar y entrar",
    joinRoom: "Entrar a la sala",
    differentName: "Probar otro nombre",
    tryAgain: "Intentar de nuevo",
    roomLabel: "Sala {code}",
    connecting: "Conectando…",
    inRoom: "{count} en la sala",
    buzzTip: "Toca en cuanto empiece el fragmento y grita la respuesta.",
    buzzerReconnects: "Vuelve a esta pantalla y se reconecta",
    buzzerFirst: "Tocaste primero",
    buzzerShout: "Grita la respuesta",
    buzzerInLine: "#{order} en la fila",
    buzzerUpNext: "{name} fue primero: te toca si falla",
    buzzerSent: "Enviado…",
    buzzerBuzzedFirst: "tocó primero",
    buzzerBuzzedFirstQueue: "tocó primero: todavía puedes ponerte en la fila",
    buzzerWait: "Espera el fragmento",
    buzzerBuzz: "TOCA",
    orderHeadRevealed: "De la más antigua a la más nueva: el orden real",
    orderHeadArrange: "La más antigua arriba · arrastra para ordenar",
    orderCardRank: "{title}, puesto {n}",
    orderCardPosition: "{title}, posición {n} de {total}. Las flechas mueven la carta.",
    orderYours: "tú: #{n}",
    orderNotLocked: "No confirmaste en esta ronda",
    orderExact: "Todas las cartas bien: +{points} pts",
    orderOldest: "La más antigua bien: +{points} pt",
    orderMiss: "Esta vez no",
    orderLockedIn: "Confirmado ✓",
    orderLockAgain: "Confirmar de nuevo",
    orderLock: "Confirmar",
    orderNoteLocked: "Todavía puedes mover una carta y confirmar de nuevo hasta que salgan los años.",
    orderNoteMoved: "Moviste una carta después de confirmar: confirma de nuevo para conservar este orden.",
    orderLockedCount: "Confirmados hasta ahora: {count}.",
  },
};

/** Fills `{name}` placeholders. A placeholder with no value is left as written. */
export function fillJoin(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : whole
  );
}

/** "Received 1 track…" / "Received 12 tracks…", in the phone's language. */
export function tracksReceived(copy: JoinCopy, count: number): string {
  return fillJoin(count === 1 ? copy.doneReceivedOne : copy.doneReceivedMany, { count });
}
