/**
 * Player-facing release notes for the footer's "What's new" overlay.
 *
 * Deliberately *not* generated from CHANGELOG.md. That file is written for
 * whoever maintains this code — it talks about Durable Objects, KV round-trips
 * and function names, and its "Known gaps" sections are a maintainer's todo
 * list. This list is for someone who came here to play a party game and wants
 * to know what changed since last time. Both are hand-written, and a release
 * updates both.
 *
 * ## Why every line is bilingual
 *
 * `/zh` exists because the Chinese landing page is written natively rather than
 * translated (see CHANGELOG 0.4.0), and its footer says 回報問題, not "Report a
 * problem". An English-only overlay opening off that footer would undo the one
 * thing that page is for. So each entry carries both languages side by side,
 * as parallel fields rather than two separate lists — a missing translation is
 * then a type error at the callsite instead of a silent English fallback, and
 * a test asserts neither side is empty.
 *
 * Newest first. The overlay trusts that order: it reports `entries[0].version`
 * as the version a reader saw, so a release added out of order would attribute
 * its reads to the wrong version.
 */

// The locale type and the overlay's chrome strings live in lib/changelog-ui.ts
// so the footer button can import them without pulling every release note
// into the page's first load; re-exported here so nothing else has to know.
export type { ChangelogLocale } from "./changelog-ui";
export { CHANGELOG_UI } from "./changelog-ui";
import type { ChangelogLocale } from "./changelog-ui";
import { CHANGELOG_PT } from "./changelog-pt";
import { CHANGELOG_ES } from "./changelog-es";

export type { ChangeKind } from "./changelog-ui";
import type { ChangeKind } from "./changelog-ui";

export interface ChangelogChange {
  kind: ChangeKind;
  /** Plain text — the overlay does not render markdown. */
  text: string;
  /** Traditional Chinese. Written for a Chinese reader, not translated word for word. */
  textZh: string;
}

export interface ChangelogEntry {
  version: string;
  /** ISO date. Formatted by `formatChangelogDate`, never `toLocaleDateString` —
   *  see the note on that function. */
  date: string;
  /** One line on what this release was about. */
  headline: string;
  headlineZh: string;
  changes: ChangelogChange[];
}

/**
 * One release told in a third language: its headline and its changes, in the
 * same order and number as the entry's own `changes`. Portuguese and Spanish
 * live in `lib/changelog-pt.ts` / `lib/changelog-es.ts`, keyed by version.
 */
export interface ChangelogTranslation {
  headline: string;
  changes: string[];
}

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "1.28.0",
    date: "2026-12-09",
    headline: "Type an artist's name instead of a link.",
    headlineZh: "不用貼連結了，直接打歌手名字也行。",
    changes: [
      {
        kind: "new",
        text: "No playlist link handy? Type an artist's name in the box, like Beyoncé or Bad Bunny, and press Start to play their ten most popular songs. The name has to be spelled the way Spotify lists the artist; if we can't find an exact match, we say so and you can paste a link instead.",
        textZh: "手邊沒有歌單連結？在框裡直接打歌手名字，例如 Beyoncé 或 Bad Bunny，按開始就會玩他最熱門的十首歌。名字要跟 Spotify 上的寫法一樣；找不到完全相同的歌手時會告訴你，你也可以改貼連結。",
      },
    ],
  },
  {
    version: "1.27.2",
    date: "2026-12-07",
    headline: "Explicit songs play the version in your playlist.",
    headlineZh: "含露骨歌詞的歌，現在會播你歌單裡的那個版本。",
    changes: [
      {
        kind: "fixed",
        text: "If your playlist had the explicit version of a song, the clip was always the clean radio edit, with words cut out. GuessSong now finds the explicit recording when Spotify says that is the one you added, and songs already played are fixed the next time they come up.",
        textZh: "如果歌單裡放的是含露骨歌詞的原版，試聽一直播成消音的電台版，有些字被剪掉。現在只要 Spotify 標示你加的是原版，GuessSong 就會找原版來播，之前播過的歌下次出現時也會更正。",
      },
    ],
  },
  {
    version: "1.27.1",
    date: "2026-12-06",
    headline: "The song you hear now matches the answer.",
    headlineZh: "播放的歌和答案終於對得上了。",
    changes: [
      {
        kind: "fixed",
        text: "Some rounds played a different song by the same artist, so you could guess right and still be told the wrong name. The clip is now checked against the song's title, and songs already played on GuessSong are checked again too.",
        textZh: "有些回合會播到同一位歌手的另一首歌，明明猜對了，答案卻顯示別的歌名。現在每段試聽都會比對歌名，之前播過的歌也會重新檢查一次。",
      },
    ],
  },
  {
    version: "1.27.0",
    date: "2026-12-02",
    headline: "Clearer answers when you paste Liked Songs or a profile, and a second list for the order game.",
    headlineZh: "貼上「已按讚的歌曲」或個人檔案時說明更清楚，排序遊戲多了第二份歌單。",
    changes: [
      {
        kind: "better",
        text: "Pasting your Liked Songs link now tells you why it can't be played (it needs your Spotify login, and GuessSong has none) and what to do instead: put the songs in a playlist and paste that.",
        textZh: "貼上「已按讚的歌曲」的連結時，現在會說明為什麼不能玩（它需要登入你的 Spotify，而 GuessSong 不用登入），以及該怎麼做：把歌加進一個歌單，再貼上那個歌單。",
      },
      {
        kind: "better",
        text: "Pasting a Spotify profile link now says so, and points you to one of your own public playlists.",
        textZh: "貼上 Spotify 個人檔案的連結時，現在會直接告訴你，並請你改貼自己的公開歌單。",
      },
      {
        kind: "new",
        text: "\"Put them in order\" has a second ready-made list: \"One anthem a year\", from The Beach Boys to Sabrina Carpenter.",
        textZh: "排序遊戲多了第二份現成歌單：「One anthem a year」，從 The Beach Boys 到 Sabrina Carpenter，一年一首代表作。",
      },
    ],
  },
  {
    version: "1.26.0",
    date: "2026-12-01",
    headline: "A try-again button that waits for Spotify, and Taste Quizzes that start on lyric questions.",
    headlineZh: "「再試一次」會先等 Spotify 更新，品味鑒定預設改出歌詞題。",
    changes: [
      {
        kind: "better",
        text: "When a playlist is refused as private, the \"I made it public — try again\" button now counts down a few seconds before you can press it. Spotify needs that long to notice the change, and a press before then could not get a real answer.",
        textZh: "歌單被判定為私人時，「我設成公開了，再試一次」按鈕現在會先倒數幾秒才能按。Spotify 需要這點時間才會更新，太早按其實問不到新的結果。",
      },
      {
        kind: "better",
        text: "Making a Taste Quiz now starts on lyric questions: one line of a song, and your friends pick which of two songs it comes from. The original \"which song is in the playlist\" quiz is one tap away.",
        textZh: "建立品味鑒定時，現在預設是歌詞題：給一句歌詞，朋友從兩首歌裡選出是哪一首。原本的「哪首歌在歌單裡」題型點一下就能換回來。",
      },
      {
        kind: "new",
        text: "Playing alone and would rather hear the songs? There is a link under \"Just me\" to tell us. That game is not built yet; every tap is counted and decides whether it gets made.",
        textZh: "一個人玩、但比較想聽歌來猜？「只有我」底下多了一條連結可以告訴我們。這個玩法還沒做，每一次點擊都會被記下來，用來決定要不要做。",
      },
    ],
  },
  {
    version: "1.25.0",
    date: "2026-11-26",
    headline: "A daily challenge, a game for one that starts in a tap, and the site in Portuguese.",
    headlineZh: "每日挑戰上線、一個人也能一鍵開始，還多了葡萄牙文版。",
    changes: [
      {
        kind: "new",
        text: "Daily challenge: five songs, the same for everyone each day. Put them in order from oldest to newest, then share your grid of squares. It shows no song names, so it spoils nothing.",
        textZh: "每日挑戰：每天五首歌，全世界都一樣。把它們從最舊排到最新，再把你的方格成績分享出去。方格不會顯示歌名，不怕爆雷。",
      },
      {
        kind: "new",
        text: "Playing alone? Pick \"Just me\" and press Start. With no link pasted, the game plays our own list of hits from every decade.",
        textZh: "一個人玩？選「只有我」直接按開始就行。沒貼連結的話，會用我們準備的各年代金曲歌單。",
      },
      {
        kind: "new",
        text: "The setup page, the order game and every error message are now in Brazilian Portuguese for phones set to Portuguese.",
        textZh: "手機語言是葡萄牙文的話，設定頁、排序遊戲和所有錯誤訊息現在都會顯示巴西葡萄牙文。",
      },
      {
        kind: "new",
        text: "\"Read a lyric instead\" in the guess game: when a song has no clip, or you just want a change, the host can read one line of it aloud for the room to guess.",
        textZh: "猜歌遊戲多了「改唸一句歌詞」：歌曲沒有試聽片段、或只是想換個玩法時，主持人可以唸出一句歌詞讓大家猜。",
      },
      {
        kind: "new",
        text: "The Taste Quiz can ask lyric questions: one line of a song, and your friends pick which of two songs from your playlist it comes from.",
        textZh: "品味鑒定可以出歌詞題了：給一句歌詞，朋友要從你歌單裡的兩首歌選出是哪一首。",
      },
      {
        kind: "new",
        text: "After a game alone you get a day streak, your best score on that playlist, and in the order game a \"music age\": the year your ears live in.",
        textZh: "一個人玩完之後，會看到連續天數、這份歌單的個人最佳成績；排序遊戲還會算出你的「音樂年齡」，看看你的耳朵活在哪一年。",
      },
      {
        kind: "new",
        text: "Rooms of four or more can split into two teams from the setup page.",
        textZh: "四個人以上可以在設定頁直接分成兩隊。",
      },
      {
        kind: "better",
        text: "On the first round of the order game, a line under the button says you can reveal the years even if you are not sure. A guess still counts.",
        textZh: "排序遊戲的第一回合，按鈕下方會提醒：不確定也可以直接揭曉年份，用猜的也算分。",
      },
      {
        kind: "better",
        text: "When the site runs out of its daily Spotify allowance, the notice now says first that it is not about you or your link.",
        textZh: "網站當天的 Spotify 額度用完時，通知會先講清楚：這跟你、跟你的連結都沒有關係。",
      },
      {
        kind: "fixed",
        text: "Phones that translate pages automatically no longer crash when you press Start.",
        textZh: "手機開著自動翻譯網頁時，按開始不會再當掉了。",
      },
      {
        kind: "fixed",
        text: "A Share button that did nothing in some in-app browsers now copies your result so you can paste it.",
        textZh: "在某些 App 內建瀏覽器裡，分享按鈕按了沒反應；現在會改成複製成績，讓你自己貼上。",
      },
      {
        kind: "fixed",
        text: "Lyric quizzes with many questions were sometimes built as title questions because the lyrics could not be fetched in time. They now wait and get their lines.",
        textZh: "題數多的歌詞測驗，以前有時會因為來不及抓歌詞而被改成歌名題；現在會等一下，把歌詞抓齊。",
      },
    ],
  },
  {
    version: "1.24.0",
    date: "2026-11-10",
    headline: "Artist links play: paste an artist's page and the game is their ten biggest songs.",
    headlineZh: "歌手連結可以玩了：貼上歌手頁面，就用他們最紅的十首歌來玩。",
    changes: [
      {
        kind: "new",
        text: "Paste a Spotify artist link and the game is built from the artist's ten most popular songs where you are. Works on every form, including Mixed Playlist Mode and the Taste Quiz.",
        textZh: "貼 Spotify 歌手連結也可以玩了：遊戲會用這位歌手在你所在地區最紅的十首歌。每個表單都收，混合歌單模式和品味鑒定也可以。",
      },
      {
        kind: "better",
        text: "Under the playlist field, an artist link gets a note saying it plays their top 10 songs, and the message for a link that is none of playlist, album or artist says so.",
        textZh: "歌單欄位下面，貼歌手連結時會提示「會玩他們最熱門的 10 首歌」；不是歌單、專輯或歌手的連結，訊息也會寫明。",
      },
    ],
  },
  {
    version: "1.23.0",
    date: "2026-11-10",
    headline: "Playing alone gets its own playlist and a first round that shows you the move; wrong links say what they are.",
    headlineZh: "一個人玩有了自己的歌單，第一回合會直接示範怎麼動；貼錯連結時會告訴你那是什麼。",
    changes: [
      {
        kind: "new",
        text: "Just me offers a playlist made for putting songs in order — Hits from every decade, 1960s to now — right beside the playlists you played before.",
        textZh: "「只有我」會提供一個專門為排順序準備的歌單：Hits from every decade，從 1960 年代到現在的名曲，就放在你玩過的歌單旁邊。",
      },
      {
        kind: "better",
        text: "The order game's first round shows you the move: every card has a grip, the bottom card lifts toward the top until you drag one, and the Reveal button waits with a green outline until you have. Reveal without moving anything and it tells you what you skipped.",
        textZh: "排順序的第一回合會示範怎麼玩：每張卡片都有拖曳把手，最下面那張會往上抬一下，直到你動了卡片為止；揭曉按鈕也會先只顯示綠色外框，等你拖過才變實心。什麼都沒動就揭曉，它會告訴你漏了什麼。",
      },
      {
        kind: "better",
        text: "The cards in a round are dealt with their years further apart when the playlist allows, so 2019 against 2021 against 2022 comes up less often.",
        textZh: "同一回合的卡片會盡量發得年份差遠一點（歌單允許的話），2019、2021、2022 擠在一起的情況會少很多。",
      },
      {
        kind: "better",
        text: "The Just me tile says what you get: four songs, oldest to newest, no sound, scored for you.",
        textZh: "「只有我」的說明寫清楚了：四首歌照年份排、沒有聲音、自動計分。",
      },
      {
        kind: "better",
        text: "Paste a Spotify link that isn't a playlist or album — your profile, Liked Songs, a podcast — and the message says so and what to paste instead, rather than calling it not a Spotify link.",
        textZh: "貼了不是歌單或專輯的 Spotify 連結（個人頁面、已按讚的歌曲、Podcast），訊息會直接說明並告訴你該貼什麼，而不是說它不像 Spotify 連結。",
      },
      {
        kind: "better",
        text: "Taste Quiz: when a playlist only had enough different songs for a shorter quiz than you picked, the panel says so.",
        textZh: "品味鑒定：歌單的不同歌曲不夠出你選的題數時，面板會直接說明做成了幾題、為什麼。",
      },
      {
        kind: "new",
        text: "For a group, the buzzer is offered right under the names — Everyone has a phone? Buzz in from them — and a desktop Game Over with two or more players shows the Mixed Playlist link beside the QR code.",
        textZh: "一群人玩的時候，名字欄下面會直接提供搶答模式（每個人都有手機？用手機搶答），電腦上的結算畫面在兩人以上時也會在 QR code 旁邊顯示混合歌單的連結。",
      },
      {
        kind: "better",
        text: "The setup page is shorter: the hint about Mixed Playlist Mode that used to appear under three names is gone, because the Everyone's playlists tile already does that job.",
        textZh: "設定頁變短了：輸入三個名字後出現的混合歌單提示拿掉了，「每個人的歌單」那個選項已經做了同樣的事。",
      },
    ],
  },
  {
    version: "1.22.0",
    date: "2026-10-26",
    headline: "Album links play, the order game works on everyone's phone, and the setup page asks who's playing.",
    headlineZh: "專輯連結可以玩了、排順序可以在每個人的手機上玩，設定頁也會先問誰要玩。",
    changes: [
      {
        kind: "new",
        text: "Paste an album link instead of a playlist and it plays like one.",
        textZh: "貼專輯連結也可以玩了，用起來跟歌單一樣。",
      },
      {
        kind: "new",
        text: "The setup page starts with \"Who's playing?\": Just me goes straight to putting songs in order, which you can play on your own; A group is the guessing game; Everyone's playlists is Mixed Playlist Mode.",
        textZh: "設定頁一開始會問「誰要玩？」：選「只有我」會直接進排順序，一個人也能玩；「一群人」是猜歌；「每個人的歌單」是混合歌單模式。",
      },
      {
        kind: "new",
        text: "Put them in order: drag the cards into place before the reveal, and the reveal shows how many you got right. Playing alone, it keeps score for you.",
        textZh: "排順序：揭曉前可以直接拖動卡片排好，揭曉時會標出排對了幾張。一個人玩的時候會自動幫你計分。",
      },
      {
        kind: "new",
        text: "With Play on phones turned on, everyone arranges the cards on their own phone and locks in their answer, and everyone who gets it right scores.",
        textZh: "打開「用手機玩」，每個人都能在自己的手機上排卡片、鎖定答案，排對的人都會得分。",
      },
      {
        kind: "better",
        text: "Taste Quiz: you can send your quiz to friends right from your own preview of it.",
        textZh: "品味鑒定：在你自己預覽測驗的畫面上，就能直接把測驗傳給朋友。",
      },
      {
        kind: "fixed",
        text: "If Spotify says your playlist is private, there's an \"I made it public — try again\" button, and the page checks once more by itself half a minute later, because Spotify can take a moment to notice a playlist was made public.",
        textZh: "Spotify 回報歌單是私人的時候，會出現「我已經設成公開，再試一次」的按鈕；半分鐘後頁面也會自己再檢查一次，因為 Spotify 有時要過一下才會發現歌單已經公開。",
      },
      {
        kind: "better",
        text: "When Spotify is busy, a playlist someone played in the last week still loads.",
        textZh: "Spotify 忙不過來的時候，一週內有人玩過的歌單還是載得進來。",
      },
    ],
  },
  {
    version: "1.21.0",
    date: "2026-10-10",
    headline: "A new way to play: put four songs in order of release year, no audio needed.",
    headlineZh: "新玩法：把四首歌依發行年份排出先後順序，完全不用播音樂。",
    changes: [
      {
        kind: "new",
        text: "Put them in order is a second way to play any playlist. Each round shows four songs — title, artist, cover — and the room has to put them in order from oldest to newest. The host reveals the years, gives 3 points to whoever called the whole order and 1 for naming the oldest song. Nothing is played, so it works in a loud bar, on a bad connection, or when a clip won't load. Pick it under How to play on the setup page.",
        textZh: "「排順序」是任何歌單的第二種玩法。每回合顯示四首歌的歌名、歌手和封面，大家要把它們從最舊排到最新。主持人揭曉年份後，整個順序都說對的人得 3 分，說中最舊那首的得 1 分。全程不播音樂，所以在吵雜的酒吧、網路不好的地方，或片段載不出來的時候都能玩。在設定頁的「怎麼玩」選它。",
      },
      {
        kind: "new",
        text: "It works with Mixed Playlist Mode too: everyone brings a playlist, and the reveal says whose playlist each song came from.",
        textZh: "混合歌單模式也能玩：每個人帶一份歌單，揭曉時會顯示每首歌來自誰的歌單。",
      },
      {
        kind: "better",
        text: "The setup page remembers which way you played last time, alongside the playlist and the names.",
        textZh: "設定頁現在會連同歌單和名字一起記住你上次玩的是哪種玩法。",
      },
    ],
  },
  {
    version: "1.20.1",
    date: "2026-10-09",
    headline: "Groundwork for a new way to play: every song now carries its release year.",
    headlineZh: "為新玩法打底：每首歌現在都帶著發行年份。",
    changes: [
      {
        kind: "better",
        text: "When a playlist is loaded, each song now remembers the year its album came out. Nothing changes on screen yet; a mode that asks you to put songs in order is coming in the next release, and it needs this to be in place a day ahead.",
        textZh: "載入歌單時，每首歌現在都會記下專輯的發行年份。畫面上暫時沒有變化；下一版會推出「排出歌曲先後順序」的玩法，需要先把這個準備好一天。",
      },
    ],
  },
  {
    version: "1.20.0",
    date: "2026-10-03",
    headline: "Taste Quiz: one page to watch every quiz you've made, no login needed.",
    headlineZh: "品味鑒定：一頁看完你做過的所有測驗，不用登入。",
    changes: [
      {
        kind: "new",
        text: "My quizzes lists every quiz made on this device: how many friends answered, who is on top, when the last answer came in, and how long the link has left. It says how many new answers arrived since you last looked. Find it under the Create button on the quiz page, or from any results page.",
        textZh: "「我的測驗」會列出這台裝置做過的每一份測驗：幾位朋友作答、誰排第一、最近一次作答是什麼時候、連結還剩幾天，也會告訴你上次看完之後又多了幾個人。入口在品味鑒定頁的建立按鈕下方，或任何一份結果頁上。",
      },
      {
        kind: "better",
        text: "The quiz page now explains how the quiz works and answers the common questions, in your phone's language, so it's easier to find from a search and easier to show a friend.",
        textZh: "品味鑒定頁現在會說明怎麼玩，也回答了常見問題，並且依你手機的語言顯示。更容易從搜尋找到，也更方便傳給朋友看。",
      },
      {
        kind: "better",
        text: "Links to the guides, the policy pages and the How to play page now show their own title and picture when you paste them into a chat, instead of the home page's.",
        textZh: "把遊戲指南、隱私權與條款頁、玩法說明頁的連結貼到聊天室時，現在會顯示各自的標題和圖片，不會再全部顯示成首頁。",
      },
      {
        kind: "better",
        text: "The two suggested playlists under the setup form now live on GuessSong's own Spotify account, so they won't disappear if someone else deletes theirs.",
        textZh: "設定頁下方的兩份推薦歌單，現在放在 GuessSong 自己的 Spotify 帳號上，不會因為別人刪掉歌單而失效。",
      },
    ],
  },
  {
    version: "1.19.2",
    date: "2026-10-03",
    headline: "Buzzer Mode: the music stops when someone buzzes, even after a dropped connection.",
    headlineZh: "搶答模式：有人搶答時音樂一定會停，連線斷過也一樣。",
    changes: [
      {
        kind: "fixed",
        text: "If the host's screen lost its connection for a moment just as someone buzzed, their name still came up but the song kept playing. Now the music stops as soon as the host's screen reconnects.",
        textZh: "主持人的畫面如果剛好在有人搶答時短暫斷線，搶到的人名雖然會出現，歌卻繼續播。現在主持人畫面一重新連上，音樂就會停下來。",
      },
    ],
  },
  {
    version: "1.19.1",
    date: "2026-10-01",
    headline: "A small tidy-up on the setup page.",
    headlineZh: "設定頁的小整理。",
    changes: [
      {
        kind: "fixed",
        text: "On phones, the links under the Start button no longer leave a stray dot at the end of a line.",
        textZh: "手機上，Start 按鈕下方的連結換行時，行尾不會再多出一個孤單的小點。",
      },
    ],
  },
  {
    version: "1.19.0",
    date: "2026-10-01",
    headline: "Got three or more players? The setup page now points you to Mixed mode.",
    headlineZh: "三個人以上一起玩？設定頁現在會提醒你可以用混合歌單模式。",
    changes: [
      {
        kind: "new",
        text: "Once you type a third player's name, a hint under the player list suggests Mixed mode, where everyone brings their own playlist and you also guess whose song it was. One tap switches to it.",
        textZh: "輸入第三位玩家的名字後，玩家列表下方會出現提示，建議改用混合歌單模式：每個人各帶一份歌單，還能猜這首歌是誰的。點一下就能切換。",
      },
    ],
  },
  {
    version: "1.18.0",
    date: "2026-10-01",
    headline:
      "No playlist to hand? Pick one of ours. Plus steadier Buzzer Mode and a final scoreboard that fits small phones.",
    headlineZh:
      "手邊沒有歌單？直接選我們準備的。搶答模式更穩定，小螢幕手機也看得到完整排行榜。",
    changes: [
      {
        kind: "new",
        text: "If you have no playlist ready, or the one you pasted won't load, the setup page now offers two to start with: party hits from 2010 to today, and old-school reggaetón.",
        textZh: "如果手邊沒有歌單，或貼上的歌單載入不了，設定頁現在會提供兩個現成的：2010 年至今的派對金曲，以及經典老派雷鬼頓。",
      },
      {
        kind: "fixed",
        text: "In Buzzer Mode, if the host's connection dropped for a moment, phones could stay on \"Wait for the clip\" for a whole song. The round now opens on every phone once the host is back.",
        textZh: "搶答模式中，主持人的網路短暫斷線時，手機可能整首歌都停在「等待片段」。現在主持人一連回來，每支手機就會開放搶答。",
      },
      {
        kind: "fixed",
        text: "A buzzer that was pressed last round could stay dead after a phone woke from sleep. It now resets every round, and an expired room says so instead of retrying forever.",
        textZh: "手機休眠醒來後，上一輪按過的搶答鍵可能整輪按不動。現在每一輪都會重設；房間過期時也會直接說明，不會一直重試。",
      },
      {
        kind: "fixed",
        text: "On small phones, the final scoreboard could shrink to nothing below first place. It now keeps a few rows visible and the screen scrolls.",
        textZh: "小螢幕手機上，最終排行榜第一名以下可能被擠到看不見。現在會保留幾列，畫面也可以往下捲。",
      },
      {
        kind: "fixed",
        text: "Mixed mode's taste card no longer blames a player for songs that had no audio and were skipped, and ending the game right after a reveal keeps that round's points in the summary.",
        textZh: "混合歌單的品味卡不會再把沒聲音、被跳過的歌算在某位玩家頭上；揭曉後直接結束遊戲，那一輪的分數也會留在總結裡。",
      },
      {
        kind: "fixed",
        text: "In the taste quiz, a hint the browser refused to play could be replayed for free, and a song with two tags in its title (like a feature and a remix) could show up as its own wrong answer. Both are fixed.",
        textZh: "品味測驗中，被瀏覽器擋下的提示可以免費重播；歌名同時帶兩個標註（例如合唱和 Remix）的歌，可能被當成自己的錯誤選項。兩個都修好了。",
      },
    ],
  },
  {
    version: "1.17.1",
    date: "2026-10-01",
    headline:
      "Fairer song picks from big playlists, and points that always land on the right player.",
    headlineZh:
      "大歌單抽歌更平均，分數也一定會加到對的人身上。",
    changes: [
      {
        kind: "fixed",
        text: "Songs from a big playlist were picked unevenly: the first songs came up far more often than the last ones. Every song now has the same chance.",
        textZh: "從大歌單抽歌原本不平均，前面的歌出現的機會比後面多很多。現在每首歌被抽到的機會都一樣。",
      },
      {
        kind: "fixed",
        text: "In Buzzer Mode, a player whose phone name differed from the scoreboard only in capitals (\"amy\" and \"Amy\") could buzz first and get nothing for Correct. The points now go to them.",
        textZh: "搶答模式中，如果手機上的名字和計分板只差大小寫（例如 amy 和 Amy），搶到也按了「答對」卻拿不到分。現在分數會正確加上去。",
      },
      {
        kind: "fixed",
        text: "Two players with the same name used to share every point. The setup page now asks you to tell them apart before the game starts.",
        textZh: "兩位玩家同名時，原本會一起被加分。現在開始前會請你幫其中一位換個名字。",
      },
      {
        kind: "fixed",
        text: "In a Mixed room, two phones joining under the same name at the same moment could make the winner's playlist quietly disappear from the game. It now stays in.",
        textZh: "混合歌單房間裡，兩支手機同時用同一個名字加入時，搶到名字的那位的歌單可能會從遊戲裡消失。現在不會了。",
      },
    ],
  },
  {
    version: "1.17.0",
    date: "2026-10-01",
    headline:
      "Spotify short links work again, and sending a taste quiz takes one tap from any device.",
    headlineZh:
      "Spotify 短連結可以用了，品味測驗也能一鍵傳出去。",
    changes: [
      {
        kind: "fixed",
        text: "Pasting a spotify.link short link (the kind the Spotify app's Share button gives you) used to fail every time and ask for the full link. It now opens the playlist.",
        textZh: "以前貼上 spotify.link 短連結（Spotify App 按「分享」拿到的那種）每次都會失敗，要你改貼完整連結。現在會直接打開歌單。",
      },
      {
        kind: "new",
        text: "On a computer, the taste quiz now has LINE, Threads, X, Facebook and WhatsApp buttons next to Send, so you can post the link without copying it first. Phones keep their own share sheet.",
        textZh: "在電腦上，品味測驗的「傳給朋友」旁邊多了 LINE、Threads、X、Facebook、WhatsApp 按鈕，不用先複製就能直接貼出去。手機還是用原本的分享選單。",
      },
      {
        kind: "better",
        text: "Friends who finish your quiz get a Copy link button beside Share my score, and the quiz maker's Copy link now looks like a button.",
        textZh: "朋友做完測驗後，「分享我的分數」旁邊多了「複製連結」；出題者那邊的「複製連結」也改成看得出是按鈕的樣子。",
      },
    ],
  },
  {
    version: "1.16.0",
    date: "2026-09-30",
    headline:
      "The setup page remembers your last game, a silent clip no longer pretends to play, and a pasted link that won't work now says what to paste instead.",
    headlineZh:
      "設定頁會記得你上一場的設定、沒聲音的片段不會再假裝在播，貼了不能用的連結也會告訴你該改貼什麼。",
    changes: [
      {
        kind: "new",
        text: "The setup page remembers your last game on this device — the playlist, the players' names, clip length and number of songs — so Play Again no longer means typing everything back in. Your last five playlists sit under the link box as one-tap chips. \"Start fresh\" clears it all. None of it leaves your device.",
        textZh: "設定頁會在這台裝置上記住你上一場的設定：歌單、玩家名字、片段長度和歌曲數，按「再玩一次」不用再全部重打。最近用過的五個歌單會列在連結欄下面，點一下就填好。按「重新開始」可以全部清掉。這些資料都只存在你的裝置上。",
      },
      {
        kind: "fixed",
        text: "When a phone's browser held the sound back, the game used to show \"Listening…\" and count down over silence. Now it goes back to the Play button and asks you to tap again, which works.",
        textZh: "以前手機瀏覽器擋下聲音時，遊戲還是會顯示「正在聽…」，對著一片安靜倒數。現在會回到播放鍵，請你再點一次，再點就會有聲音。",
      },
      {
        kind: "better",
        text: "Songs that have no clip anywhere are now skipped automatically, as the FAQ always said they were, and a small line tells you how many. When a clip can't be fetched because of us rather than the song, you get a Try again button.",
        textZh: "完全找不到片段的歌現在會自動跳過（常見問題裡一直是這樣寫的），畫面上會有一小行告訴你跳過了幾首。如果是我們這邊暫時抓不到片段、不是歌本身沒有，會多一個「再試一次」按鈕。",
      },
      {
        kind: "better",
        text: "Paste an album, a single song or an artist page and you are told which it is and what to paste instead. Short spotify.link links now work, and links copied from Spotify outside the US can be submitted when joining a room.",
        textZh: "貼了專輯、單曲或歌手頁面的連結，會直接告訴你那是什麼、該改貼什麼。spotify.link 短網址現在可以用了；在美國以外複製的 Spotify 連結，加入房間時也送得出去了。",
      },
      {
        kind: "better",
        text: "A refused playlist link now comes with the fix and a link to the help guide, and the warning for Spotify's own playlists says plainly that they can't be loaded and how to get around it.",
        textZh: "歌單連結被拒絕時，現在會附上解決方法和說明文章的連結；Spotify 官方歌單的提醒也直接講清楚：這種歌單讀不到，以及怎麼繞過去。",
      },
      {
        kind: "better",
        text: "On a phone, the Game Over screen offers \"Next game: everyone brings their own playlist\" instead of a QR code nobody could scan off the phone in your hand.",
        textZh: "在手機上，遊戲結束畫面改成提供「下一場：每個人帶自己的歌單」，取代那個沒人能從你手上的手機掃到的 QR code。",
      },
      {
        kind: "new",
        text: "Your Taste Quiz link no longer disappears when you come back to the quiz page, and you can preview your own quiz — your score isn't saved or shown to anyone. Copying the link now copies a sentence with it, and the quiz page is in Chinese on Chinese-language devices.",
        textZh: "回到測驗頁時，你的品味測驗連結不會再消失；你也可以先預覽自己的測驗，分數不會被存下來，也不會出現在排行榜上。複製連結時會連同一句說明一起複製；中文裝置上，建立測驗的頁面也改成中文了。",
      },
    ],
  },
  {
    version: "1.15.0",
    date: "2026-09-22",
    headline:
      "Quizzes start at ten questions, the score card has a cleaner footer, and the app now counts a few more things about itself.",
    headlineZh:
      "品味測驗預設改成十題、分數卡的底部更乾淨，app 也多數了幾件關於自己的事。",
    changes: [
      {
        kind: "better",
        text: "A Taste Quiz now starts at ten questions instead of twenty. Ten is what a friend in a group chat actually finishes — twenty-question quizzes were being finished a quarter as often. Twenty, thirty and fifty are still one tap away.",
        textZh: "品味測驗的預設題數從二十題改成十題。群組裡的朋友真的會做完的是十題——二十題的測驗，做完的人只有四分之一。想要二十、三十、五十題，還是一鍵就能選。",
      },
      {
        kind: "better",
        text: "The score card you save at the end of a game no longer carries a QR code in its corner. It prints the site's address instead, so the card is all scores and names. Nobody scanned one in the eleven weeks it was there.",
        textZh: "遊戲結束時存下來的分數卡，角落不再有 QR code，改成直接寫上網址，整張卡就只有分數和名字。它在那裡的十一週裡，沒有人掃過。",
      },
      {
        kind: "new",
        text: "Behind the scenes, the app now counts a few more things about itself — how games end, whether a quiz link actually gets sent, and why a playlist link was refused — so the next changes are made from numbers rather than guesses.",
        textZh: "幕後，app 多數了幾件關於自己的事——遊戲是怎麼結束的、測驗連結有沒有真的送出去、歌單連結是為什麼被拒絕——這樣下一次的改動是看數字決定，不是用猜的。",
      },
    ],
  },
  {
    version: "1.14.0",
    date: "2026-09-22",
    headline:
      "Buzzer Mode no longer crashes on older phones or in private browsing, and a phone that drops out of a room gets its seat back.",
    headlineZh:
      "搶答器模式在舊手機和無痕模式下不會再當掉；手機斷線後重新進來，位子還在。",
    changes: [
      {
        kind: "fixed",
        text: "On phones that have not had a browser update since 2022, and in browsers set to block all site data, switching Buzzer Mode on ended in \"The game stopped\" every time — on the setup page, on the game, and for players scanning in. The one thing the buzzer needed from the browser is now asked for in a way every browser can answer.",
        textZh: "2022 年以後沒更新過瀏覽器的手機，以及封鎖所有網站資料的瀏覽器，一開搶答器模式就會跳出「遊戲中斷了」——設定頁、遊戲頁、掃碼進來的玩家都一樣。現在搶答器向瀏覽器要的那個東西，改成每種瀏覽器都答得出來的方式。",
      },
      {
        kind: "new",
        text: "If your phone drops out of a buzzer room — a reload, a lost connection, a browser that forgets — rejoining with the same name puts you back in your seat, with your place in the queue and your score. The phone that had the seat first always wins it back, and only the host can take the host's seat.",
        textZh: "手機從搶答房間掉出去——重新整理、斷線、瀏覽器什麼都不記——用同一個名字回來就會回到原本的位子，排隊順序和分數都還在。先來的那支手機永遠拿得回位子；主持人的位子只有主持人拿得走。",
      },
      {
        kind: "fixed",
        text: "The host's screen used to say \"Connecting…\" forever when the room had actually refused it. It now says what happened, in words meant for the host — and a player who can't reach the room gets a Try again instead of being told the room has ended.",
        textZh: "房間其實已經拒絕了，主持人的畫面卻一直顯示「連線中…」。現在會用主持人看得懂的話說清楚發生什麼事；連不上房間的玩家也會看到「再試一次」，而不是被告知房間已經結束。",
      },
      {
        kind: "better",
        text: "On a shared-playlist room, a phone that reloads before kickoff no longer gets stuck on the form it already filled in — it carries on to the buzzer.",
        textZh: "在混合歌單的房間裡，開賽前重新整理的手機不會再卡在已經填過的表單上，會直接進到搶答器。",
      },
    ],
  },
  {
    version: "1.13.0",
    date: "2026-09-19",
    headline:
      "Hosting from a phone works properly now: the whole round fits on one screen, the screen stays on, and nothing zooms or gets cut off.",
    headlineZh:
      "用手機主持終於順了：一整回合放得進一個畫面、螢幕不會自己暗掉、也不會再放大或被切掉。",
    changes: [
      {
        kind: "new",
        text: "On a phone the game page is laid out like a remote control. The album art shrinks when the answer is shown so the song, the players and Next Track are all on screen without scrolling, and the scoreboard is one row you can swipe sideways instead of a list that showed two names.",
        textZh: "在手機上，遊戲頁面改成像遙控器一樣的排法。揭曉答案時專輯封面會縮小，歌名、玩家和「下一首」都放得進畫面、不用捲動；計分板也從只看得到兩個人的清單，改成一排可以左右滑的名牌。",
      },
      {
        kind: "new",
        text: "On phones that allow it, the screen stays on for the whole game, final scores included. Before, a phone left alone through a long guess would lock and pause the clip.",
        textZh: "在允許的手機上，整場遊戲螢幕都會保持亮著，最後的計分畫面也一樣。以前大家猜太久沒碰手機，螢幕一鎖，音樂就停了。",
      },
      {
        kind: "fixed",
        text: "On phones the right edge of the game was cut off: End Game was half a button and the scores on the scoreboard were off screen. The playlist name now shortens to fit instead of pushing everything wider than the screen.",
        textZh: "手機上遊戲畫面的右邊會被切掉：「結束遊戲」只剩半顆按鈕、計分板的分數整個看不到。現在歌單名稱太長會自動縮短，不會再把畫面撐到比螢幕還寬。",
      },
      {
        kind: "fixed",
        text: "Tapping the playlist link or a player name on an iPhone no longer zooms the page in and leaves it there.",
        textZh: "在 iPhone 上點歌單網址或玩家名字的欄位，頁面不會再自己放大、然後卡在放大的狀態。",
      },
      {
        kind: "fixed",
        text: "Long-pressing the blurred album cover on an iPhone used to pop up a sharp preview of it — the answer, in a sheet, mid-guess. It no longer does.",
        textZh: "在 iPhone 上長按模糊的專輯封面，會跳出一張清楚的預覽——等於在大家還在猜的時候把答案端出來。現在不會了。",
      },
      {
        kind: "better",
        text: "Buttons respond to a tap the moment your finger lands, and pulling down on the game page no longer reloads it — a reload restarts the game from round one.",
        textZh: "按鈕在手指碰到的那一刻就有反應；在遊戲頁面往下拉也不會再重新整理——重新整理會讓遊戲從第一回合重來。",
      },
    ],
  },
  {
    version: "1.12.2",
    date: "2026-09-19",
    headline:
      "Buzzer Mode works on older phones again: scanning the QR and tapping Join no longer ends on \"The game stopped\".",
    headlineZh:
      "搶答器模式在舊手機上又能用了：掃了 QR code、按下加入，不會再跳出「遊戲中斷了」。",
    changes: [
      {
        kind: "fixed",
        text: "On phones that have not had a browser update since early 2024 — an iPhone 8 or X, an older Samsung, a link opened inside LINE on an older Android — tapping Join Room crashed the page, while the host's screen kept saying nobody had scanned. The address the phone used to reach the room was written in a form those browsers refuse; it is now written in the form every browser accepts.",
        textZh: "2024 年初以後沒更新過瀏覽器的手機——iPhone 8、iPhone X、比較舊的三星、在舊版 Android 的 LINE 裡打開的連結——按下加入房間就會整頁當掉，主持人的畫面卻一直顯示還沒有人掃碼。手機連進房間用的網址，寫法是這些瀏覽器不接受的；現在改成每一種瀏覽器都接受的寫法。",
      },
    ],
  },
  {
    version: "1.12.1",
    date: "2026-09-16",
    headline:
      "The Taste Quiz no longer calls a song from your playlist the wrong answer, and Mixed Playlist Mode keeps every Chinese, Japanese and Korean song in the pool.",
    headlineZh:
      "品味鑒定不會再把你歌單裡的歌當成錯誤答案；混合歌單模式也不會再弄丟中文、日文、韓文歌了。",
    changes: [
      {
        kind: "fixed",
        text: "A song that is in your playlist could be shown as the wrong answer whenever Spotify spells it differently from our list: Simplified Chinese for a mainland artist (演员 next to 演員), an English title for K-pop (Spring Day is 봄날), a full-width bracket, an extra space. The quiz now reads all of those as the same song.",
        textZh: "只要 Spotify 的寫法跟我們的名單不一樣，歌單裡的歌就有可能被當成錯誤選項：大陸歌手的簡體字（演员和演員）、K-pop 的英文歌名（Spring Day 就是 봄날）、全形括號、多一個空格。現在這些都會被認出是同一首歌。",
      },
      {
        kind: "fixed",
        text: "Mixed Playlist Mode was merging every Chinese, Japanese or Korean song by one artist into a single song, so a Jay Chou playlist came out as one Jay Chou track. Every song counts now.",
        textZh: "混合歌單模式之前會把同一位歌手的中日韓歌曲全部合併成一首，一份周杰倫歌單最後只剩一首周杰倫。現在每一首都算數。",
      },
      {
        kind: "better",
        text: "A K-pop question shows its decoy in the same language as the real song: 봄날 beside a Korean title, Spring Day beside an English one. And an artist credited two ways on Spotify (周興哲 and 周兴哲) counts as one, so the quiz can still pick the harder same-artist decoy.",
        textZh: "K-pop 的題目，誘答選項會用跟正確答案一樣的語言：韓文歌名旁邊是 봄날，英文歌名旁邊是 Spring Day。Spotify 上有兩種寫法的歌手（周興哲和周兴哲）也會被當成同一位，題目還是能挑出最難分的同歌手選項。",
      },
    ],
  },
  {
    version: "1.12.0",
    date: "2026-09-15",
    headline:
      "A simpler start: paste a playlist, add players, press Start. The other modes and the settings step aside, and the Taste Quiz has its own page.",
    headlineZh:
      "更簡單的開場：貼上歌單、加玩家、按開始。其他模式和設定都退到一旁，品味鑒定也有了自己的頁面。",
    changes: [
      {
        kind: "new",
        text: "The Taste Quiz lives at guessong.app/quiz now — its own page instead of a third button on the party form. Old links still get you there.",
        textZh: "品味鑒定現在在 guessong.app/quiz，有自己的頁面，不再是派對表單上的第三個按鈕。舊連結還是會帶你過去。",
      },
      {
        kind: "better",
        text: "The home page asks three things: playlist, players, Start. Clip length, song count and Buzzer Mode sit behind one line that shows what they are set to, and Mixed mode is a link under Start.",
        textZh: "首頁只問三件事：歌單、玩家、開始。片段長度、歌曲數和搶答模式收在一行裡，看得到目前的設定；混合歌單模式變成開始按鈕下面的一個連結。",
      },
      {
        kind: "better",
        text: "During a round, Reveal Answer is the one big button; pause, replay and the album-art hint sit smaller under it. The three No one buttons are gone: if nobody got it, just press Next Track. Quit is gone too — End Game takes you to the scores.",
        textZh: "一回合裡，「揭曉答案」是唯一的大按鈕；暫停、重播和專輯封面提示縮小放在下面。三個「沒人答對」按鈕拿掉了：沒人猜到就直接按下一首。「離開」也拿掉了，「結束遊戲」會帶你到計分板。",
      },
      {
        kind: "better",
        text: "Every page loads lighter: these release notes only download when you open them, and buttons and links are easier to tap on a phone.",
        textZh: "每一頁都變輕了：這份更新內容只有在你打開時才下載，按鈕和連結在手機上也更好按。",
      },
      {
        kind: "fixed",
        text: "On a quiz link that has expired, Make your own quiz now goes to the quiz page rather than the party game.",
        textZh: "在已經過期的測驗連結上，「自己做一份品味鑒定」現在會到測驗頁面，而不是派對模式。",
      },
    ],
  },
  {
    version: "1.11.0",
    date: "2026-09-14",
    headline:
      "Taste Quiz: every question tells you right or wrong as you tap it, and the link's preview in the chat is about your quiz, not the party game.",
    headlineZh:
      "品味鑒定：每題按下去就知道對錯，貼進群組的連結預覽也會顯示你的測驗，不再是派對模式的罐頭卡片。",
    changes: [
      {
        kind: "new",
        text: "Tap a song and you're told right there whether it's the one — the right song lights up green, a wrong pick goes red — then the next question slides in. The score comes at the end; the answer list under it is gone, since you've already seen every answer.",
        textZh: "按下一首歌，當場就告訴你對不對：對的那首會亮綠色，選錯會變紅色，然後才進下一題。分數在最後看；結果頁下面那份解答收掉了，因為每一題你都已經看過答案。",
      },
      {
        kind: "fixed",
        text: "Pasted into Facebook, Messenger or X, the quiz link now unfurls as your quiz — whose taste, how many questions, with its own picture — instead of the home page's card. It used to show \"Guess the Song — Free Music Guessing Party Game\" with your name nowhere.",
        textZh: "把連結貼到 Facebook、Messenger 或 X，預覽現在會顯示你的測驗：是誰的品味、幾題、還有專屬的圖片，而不是首頁的卡片。之前它會顯示「Guess the Song — 免費猜歌派對遊戲」，你的名字完全不在上面。",
      },
      {
        kind: "better",
        text: "A question you've already answered stays answered: going back shows it with its verdict, and a reload mid-quiz puts you back on the same question with the verdicts you've seen.",
        textZh: "答過的題目就是答過了：往回看會連同對錯一起顯示，中途重新整理也會回到同一題，之前看過的對錯都還在。",
      },
    ],
  },
  {
    version: "1.10.0",
    date: "2026-09-14",
    headline:
      "Taste Quiz, a week in: the link opens on the quiz, your progress survives a reload, and a taken name is refused before you start.",
    headlineZh:
      "品味鑒定上線一週後的修正：連結會直接打開測驗、答到一半重新整理不會歸零、名字已經有人用會在開始前就告訴你。",
    changes: [
      {
        kind: "fixed",
        text: "\"Make one for your friends\" now lands on the Taste Quiz form, not on the party game at the top of the page.",
        textZh: "「幫你的朋友做一份」現在會直接落在品味鑒定的表單上，不再是頁面最上面的派對模式。",
      },
      {
        kind: "fixed",
        text: "If someone on the board already has your name you're told before you start, not after twenty questions. Finished earlier on this phone? Your result comes back with one tap instead of a second row on the board.",
        textZh: "排行榜上已經有人用了你的名字，會在開始前就說，不用答完二十題才知道。之前在這支手機做完過？一鍵就能再看到你的結果，不會在榜上多出一行。",
      },
      {
        kind: "fixed",
        text: "Reloading mid-quiz, or swiping back on your phone, no longer throws your answers away. Back goes to the previous question; your progress is where you left it.",
        textZh: "答到一半重新整理、或在手機上往回滑，答案不會不見了。返回會回到上一題，進度就停在你離開的地方。",
      },
      {
        kind: "fixed",
        text: "The two songs no longer give the answer away by how the singer's name is spelled — a decoy is credited the way your playlist credits that artist.",
        textZh: "兩首歌不會再因為歌手名字的寫法而洩題：假選項的歌手會照你歌單裡的寫法來標。",
      },
      {
        kind: "better",
        text: "Pasted into a group chat, the quiz link now unfurls with a picture, like the home page does.",
        textZh: "把連結貼進群組，預覽現在會帶圖，跟首頁一樣。",
      },
      {
        kind: "better",
        text: "A new verdict between \"getting there\" and \"total stranger\": land between half and six in ten and it's a coin flip, not a stranger. Stranger now means worse than guessing.",
        textZh: "「有點懂」和「完全陌生人」之間多了一級：對一半到六成，是用猜的，不是陌生人。陌生人現在是比亂猜還差。",
      },
      {
        kind: "better",
        text: "The results page refreshes on a tap and only crowns \"everyone knew\" when everyone actually did. Share and copy say so when they fail. Making a second quiz no longer hides the link you just made, and the Chinese home page and the about page now mention the quiz.",
        textZh: "結果頁可以手動重新整理，「大家都會」只在真的每個人都答對時才會出現。分享和複製失敗時會告訴你。再做一份不會把剛做好的連結收掉，中文首頁和「怎麼玩」也都提到了品味鑒定。",
      },
    ],
  },
  {
    version: "1.9.0",
    date: "2026-09-14",
    headline:
      "Taste Quiz — turn your playlist into a link. Friends open it on their own phone, guess which songs are really yours, and land on a board of who knows you best.",
    headlineZh:
      "新功能「品味鑒定」：把你的歌單變成一條連結。朋友用自己的手機打開，猜哪些歌真的在你的歌單裡，最後看誰最懂你。",
    changes: [
      {
        kind: "new",
        text: "A third mode on the setup page. Paste a playlist, pick anywhere from 10 to 50 questions, add your name if you like, and you get a link and a QR code. Nothing to install, nobody has to be in the room.",
        textZh: "首頁多了第三個模式。貼上歌單、題數 10 到 50 隨你選、想的話加上名字，就會拿到一條連結和 QR code。不用安裝、也不用大家在同一個地方。",
      },
      {
        kind: "new",
        text: "Every question is a duel: two songs fill the screen, one is really in the playlist, tap the one you believe. If you're stuck, a rationed hint plays the song that's really in there. Hints count against you in a tie, so guessing stays the game.",
        textZh: "每一題都是二選一：兩首歌佔滿整個畫面，只有一首真的在歌單裡，點你相信的那一首。卡住的話有限量的提示可以聽一段。同分時用過提示的排後面，所以還是要先猜。",
      },
      {
        kind: "new",
        text: "A leaderboard on the link itself. The first fifty to finish go on the board under the name they typed, once each. The link lasts a week.",
        textZh: "連結本身就有排行榜。最先作答完的五十個人用打的名字上榜，一人一次。連結保留一週。",
      },
      {
        kind: "new",
        text: "A results page for whoever made the quiz: how many took it, the full ranking, and for each question how many people got it. Only visible on the device that made the quiz, since it shows the answers.",
        textZh: "出題的人有自己的結果頁：幾個人作答、完整排行榜、每一題有多少人答對。因為會顯示答案，只有建立測驗的那台裝置看得到。",
      },
      {
        kind: "better",
        text: "The quiz page reads in the language your phone is set to, and the link's preview in a group chat carries the owner's name in their language.",
        textZh: "測驗頁面會用你手機的語言顯示，貼到群組時的連結預覽也會用出題者的語言顯示他的名字。",
      },
    ],
  },
  {
    version: "1.8.0",
    date: "2026-08-30",
    headline:
      "Six new guides — quiz round ideas, running one for a big group, playing over a video call, and what to do when a single song has no clip.",
    headlineZh:
      "新增六篇指南：各種猜歌回合的玩法、人多的時候怎麼帶、用視訊通話怎麼玩，還有某一首歌播不出聲音時該怎麼辦。",
    changes: [
      {
        kind: "new",
        text: "Twelve music quiz round formats, sorted by what each one does to a room — which ones let a quieter player win, and where each belongs in a running order.",
        textZh: "十二種猜歌回合的玩法，照「會讓現場氣氛怎麼變」來分類：哪一種能讓比較安靜的人有機會贏，還有整晚的順序怎麼排。",
      },
      {
        kind: "new",
        text: "A guide to running a quiz for twenty people or more: the three things that break at that size, and why teams fix all of them at once.",
        textZh: "一篇專門講二十人以上怎麼玩的指南：人一多會壞掉的三件事，以及為什麼分組一次就能解決全部。",
      },
      {
        kind: "new",
        text: "How to run one over Zoom, Meet or Discord — the exact audio setting to turn on for each, and the one rule you have to drop because everyone hears the clip at a different moment.",
        textZh: "怎麼用 Zoom、Meet 或 Discord 玩：每個平台要打開哪個聲音設定，還有一條一定要放棄的規則，因為每個人聽到片段的時間都不一樣。",
      },
      {
        kind: "new",
        text: "Why one song can be silent when the rest of the playlist plays fine, and how to tell a genuine catalogue gap from us being temporarily rate limited.",
        textZh: "為什麼歌單其他歌都正常，卻只有一首沒有聲音；以及怎麼分辨是那首歌真的找不到片段，還是我們暫時被對方限流了。",
      },
      {
        kind: "new",
        text: "The rules of guess the song written out properly, with nine variants and the four house rules worth agreeing before you start.",
        textZh: "把猜歌遊戲的規則好好寫了一遍，附九種變化玩法，還有開場前值得先講好的四條自訂規則。",
      },
      {
        kind: "new",
        text: "A plain-language look at music licensing for quiz nights: when it applies, who normally already holds the licence, and what a thirty-second preview clip does and does not cover.",
        textZh: "用白話講猜歌之夜的音樂授權：什麼情況下才需要、通常是場地方早就處理好了，以及三十秒試聽片段涵蓋與不涵蓋的範圍。",
      },
    ],
  },
  {
    version: "1.7.5",
    date: "2026-08-25",
    headline:
      "Fixed the clip playing a different song from the one on the answer card \u2014 both the late-arriving kind and the wrong-recording kind.",
    headlineZh:
      "修好了播出來的音樂跟答案卡上的歌對不起來的問題，包含「慢一步才播出來」和「一開始就抓錯錄音」兩種狀況。",
    changes: [
      {
        kind: "fixed",
        text: "If you got tired of waiting on \u201cFinding audio\u2026\u201d and pressed Skip Track or Reveal Answer, the clip that was still loading could start playing on the next song, or on top of the answer you had just revealed. It is now dropped instead.",
        textZh: "如果你等「Finding audio…」等到不耐煩，按了跳過或直接公布答案，那首還在載入的音樂有可能會接著在下一首播出來，或是蓋在你剛公布的答案上。現在它會直接被丟掉，不會再亂播。",
      },
      {
        kind: "fixed",
        text: "Songs with very common titles could play a tribute band or karaoke version instead of the real recording, which then contradicted the answer card. The check that matches the artist no longer counts a name like \u201cHello Adele Tribute\u201d as Adele.",
        textZh: "歌名很菜市場的歌，以前有可能播出致敬樂團或卡拉 OK 版本，而不是原本那個錄音，跟答案卡對不起來。現在比對歌手的方式改過了，像「Hello Adele Tribute」這種名字不會再被當成 Adele。",
      },
      {
        kind: "fixed",
        text: "Remastered and live-tagged tracks could end up playing a different song from the same album. The title is now matched with those tags taken off, so the remaster finds its own recording.",
        textZh: "標了 Remastered 或 Live 的歌，以前有可能播成同一張專輯裡的另一首。現在比對歌名的時候會先把這些標籤拿掉，重製版就能找回自己那個錄音。",
      },
    ],
  },
  {
    version: "1.7.4",
    date: "2026-08-24",
    headline:
      "Fixed the error screen that could replace a whole game, and the site now warns you before the day's playlist allowance runs out rather than after.",
    headlineZh:
      "修好了會讓整場遊戲變成錯誤畫面的問題，另外網站現在會在當天歌單額度快用完之前先提醒你，而不是等到用完才說。",
    changes: [
      {
        kind: "fixed",
        text: "Pressing Start could end on \u201cApplication error: a client-side exception has occurred\u201d, with nothing to click and nothing to read. It is gone, and if anything else ever breaks that way you now get a real message and a Start over button instead of a blank page.",
        textZh: "以前按下開始有可能整頁變成「Application error」的錯誤訊息，沒有東西可以點、也看不懂發生什麼事。這個問題已經修好了，而且之後就算真的出錯，你會看到一段看得懂的說明和一個「重新開始」按鈕，不會再是一片空白。",
      },
      {
        kind: "fixed",
        text: "If your browser blocks websites from saving data, the game used to tell you the playlist could not be loaded \u2014 so you would swap playlists all evening and never get anywhere. It now says it is your browser, and what to change.",
        textZh: "如果你的瀏覽器不讓網站儲存資料，以前遊戲會說歌單載入失敗，害你整晚一直換歌單卻怎麼樣都開不了。現在它會直接告訴你是瀏覽器設定的問題，也會說要改哪裡。",
      },
      {
        kind: "new",
        text: "Everyone here shares one Spotify allowance, and it can run out on a busy day. When it gets close, you now see a heads-up while the site still works, so you can load your playlist before it matters. Playlists that have already been played are never affected.",
        textZh: "這裡的每個人共用同一份 Spotify 額度，忙碌的一天有可能會用完。現在快用完的時候，你會在網站還正常運作的時候先看到提醒，可以趁還有額度的時候先把歌單載入。已經玩過的歌單完全不受影響。",
      },
    ],
  },
  {
    version: "1.7.3",
    date: "2026-08-23",
    headline:
      "When the site cannot load new playlists, the notice now tells you why, says sorry, and points you at the source if you would rather not wait.",
    headlineZh:
      "當網站載入不了新歌單的時候，公告現在會告訴你原因、跟你說聲抱歉，如果你不想等，也會告訴你可以去哪裡自己架一站。",
    changes: [
      {
        kind: "better",
        text: "The notice says that GuessSong is free, and that Spotify's rules leave no way to buy a bigger allowance. It used to say only that the allowance was gone, which reads either as nobody looking after the site or as something money would fix. Neither is true, and it says sorry for it.",
        textZh: "公告會說明 GuessSong 是免費的，而且 Spotify 的規則沒有留給我們加購額度的辦法。以前它只說額度用完了 —— 那讀起來要嘛像是沒人在管這個網站，要嘛像是花錢就能解決，兩個都不是真的。現在它也會為此道歉。",
      },
      {
        kind: "new",
        text: "The notice now has a link to the source code. GuessSong is open source, so anyone who would rather not share one allowance with everybody else can run their own copy on their own Spotify account.",
        textZh: "公告上現在有一個原始碼的連結。GuessSong 是開源的，所以不想跟其他人共用同一份額度的人，可以用自己的 Spotify 帳號架一站自己跑。",
      },
      {
        kind: "fixed",
        text: "On a small phone the notice can be scrolled. The message got longer, and the page behind it is locked while it is open, so the last line used to be out of reach.",
        textZh: "在螢幕比較小的手機上，公告現在可以捲動。訊息變長了，而公告開著的時候後面的頁面是鎖住的，所以以前最後一行會看不到。",
      },
    ],
  },
  {
    version: "1.7.2",
    date: "2026-08-23",
    headline:
      "When Spotify has cut the site off, you now find out before you paste a playlist instead of after you press Start.",
    headlineZh:
      "當 Spotify 把整個網站擋下來的時候，現在你在貼上歌單之前就會知道，而不是按下開始以後才發現。",
    changes: [
      {
        kind: "new",
        text: "A notice on the way in when new playlists are not loading. Spotify limits this whole site as one, so when its daily allowance runs out nobody can load anything new — and until now the only way to discover that was to paste a link, press Start, and be refused.",
        textZh: "當新歌單載入不了的時候，一進站就會看到公告。Spotify 是把整個網站當成一個來限制的，所以它的每日額度用完時，任何人都載不了新歌單 —— 而在此之前，唯一發現的方法是貼上連結、按下開始，然後被拒絕。",
      },
      {
        kind: "better",
        text: "The notice takes itself down. It reads the same signal the game does, so the moment Spotify starts answering again it is gone, without anybody having to remember to remove it.",
        textZh: "這個公告會自己消失。它讀的是遊戲本身在讀的同一個訊號，所以 Spotify 一恢復回應它就不見了，不需要任何人記得回來把它拿掉。",
      },
      {
        kind: "better",
        text: "Players joining a mixed-playlist room see it too, since their submission goes through the same place. A room that quietly collected nothing was the worst version of this.",
        textZh: "加入混合歌單房間的玩家也看得到，因為他們送出的歌單走的是同一條路。房間安安靜靜什麼都沒收到，是這件事最糟的版本。",
      },
      {
        kind: "new",
        text: "The site now paces how many new playlists it loads from Spotify across the day, instead of using the allowance up as fast as it arrives. On a busy day that means a handful of hosts are asked to wait at the edges — which is the trade for not having Spotify shut every new playlist out for thirteen hours at a time, which is what happened this week.",
        textZh: "網站現在會把向 Spotify 載入新歌單的數量分配到一整天，而不是有多少就用多快。忙碌的日子裡，這代表少數幾位主持人會在邊緣被請稍等 —— 這是為了不要再被 Spotify 一次擋掉十三個小時所做的取捨，而那正是這週發生的事。",
      },
      {
        kind: "better",
        text: "Playlists you have already loaded keep working through all of this. Whatever is happening with Spotify, a party that has started is not interrupted by it.",
        textZh: "在這整個過程中，你已經載入過的歌單都還是能用。不管 Spotify 那邊發生什麼事，已經開始的派對不會被打斷。",
      },
    ],
  },
  {
    version: "1.7.1",
    date: "2026-08-23",
    headline:
      "Spotify cut the whole site off for a day, so loading a playlist now costs half as much and the message you get when it happens is honest.",
    headlineZh:
      "Spotify 一度把整個網站擋了一整天，所以現在載入歌單的成本少了一半，真的被擋的時候訊息也不再騙人。",
    changes: [
      {
        kind: "fixed",
        text: "Loading a playlist asks Spotify for half as much. Every game used to send two requests where one would do, which is a large part of why the shared allowance ran out in the first place.",
        textZh: "載入歌單時跟 Spotify 要的東西少了一半。以前每一場遊戲都送出兩個請求，其實一個就夠了 —— 那正是共用額度會被用完的一大原因。",
      },
      {
        kind: "better",
        text: "A playlist you used last night loads instantly tonight. They used to be forgotten after six hours, which is just short enough to miss the gap between two parties.",
        textZh: "昨晚用過的歌單，今晚一秒就開得起來。以前只記住六個小時，而六個小時剛好差一點，接不上兩場派對之間的間隔。",
      },
      {
        kind: "fixed",
        text: "When Spotify does refuse everyone, you are told what actually happened instead of a countdown. The old message promised a wait of a few minutes even when the real answer was the next day, so you would come back and be told the same thing again.",
        textZh: "當 Spotify 真的把所有人擋下來時，你看到的是實話，而不是一個倒數。以前的訊息說再等幾分鐘就好，就算實際上要等到隔天 —— 於是你回來以後，只會再被告知一次同樣的幾分鐘。",
      },
      {
        kind: "better",
        text: "Playlists already loaded keep working while that is going on, so a party in the middle of a game is not interrupted by someone else starting one.",
        textZh: "在那期間，已經載入過的歌單照常能玩 —— 玩到一半的派對不會因為別人剛好要開一場而被打斷。",
      },
    ],
  },
  {
    version: "1.7.0",
    date: "2026-08-21",
    headline:
      "There is now a guides section, and every page carries a proper footer with a privacy policy and terms.",
    headlineZh: "新增了遊戲指南專區，每一頁的頁尾也都有了完整的隱私權政策與服務條款。",
    changes: [
      {
        kind: "new",
        text: "Guides. Eight longer pieces on running one of these evenings: how to host a music quiz night, how to pick a playlist that actually plays well, what clip length does to a room, how to score a game so the last round still matters, and what to do when a Spotify playlist refuses to load. Linked from the footer of every page.",
        textZh: "遊戲指南。八篇比較長的文章，講的是怎麼把一場猜歌之夜辦好：怎麼主持、怎麼挑一個真的適合猜的歌單、片段長度會怎麼改變整個房間的氣氛、分數要怎麼算最後一輪才還有意義，以及歌單讀不出來的時候該怎麼辦。每一頁的頁尾都能進去。",
      },
      {
        kind: "new",
        text: "A privacy policy, terms of use and a contact page — the privacy policy and terms in both English and Chinese. The privacy policy says exactly what is stored and for how long, which for a game with no accounts is a shorter list than you might expect.",
        textZh: "新增隱私權政策、服務條款和聯絡頁面，其中隱私權政策與服務條款都有中英文版本。隱私權政策明確寫出什麼東西會被存下來、存多久 —— 對一個沒有帳號的遊戲來說，這份清單比你想的短。",
      },
      {
        kind: "better",
        text: "One footer everywhere. The homepage, the how-to-play page and the Chinese page used to each have their own; now they share one, so the links to the policies, the guides and the release notes are in the same place on every page.",
        textZh: "頁尾全站統一。首頁、玩法說明頁和中文頁以前各有各的頁尾，現在共用同一個 —— 政策、指南和更新說明的連結，在每一頁都在同一個位置。",
      },
    ],
  },
  {
    version: "1.6.0",
    date: "2026-08-15",
    headline:
      "Mixed Playlist games now hand the merged playlist back at the end, and tell you how the guessing actually went.",
    headlineZh: "混合歌單模式現在會在結束時把合併好的歌單交還給你，並告訴你這一場猜得如何。",
    changes: [
      {
        kind: "new",
        text: "Copy the Mix. At the end of a Mixed Playlist game there is a button that copies the whole merged tracklist, with each song credited to whoever brought it, ready to paste into your group chat. Anyone who submitted a playlist is named even if none of their songs made the cut — they turned up, so they are on the list.",
        textZh: "「複製這份混音」。混合歌單模式結束時多了一個按鈕，會把合併後的完整曲目複製起來，每首歌都標著是誰帶來的，可以直接貼到群組裡。有交歌單但一首都沒被抽到的人也會列在名單上 —— 人有來，名字就在。",
      },
      {
        kind: "new",
        text: "A line under the final scores saying how many songs nobody could name and how many were traced back to the right playlist. Two parties can end on the same scoreboard having had completely different evenings, and this is the part the scoreboard cannot show.",
        textZh: "最終比分下面多了一行，寫著有幾首歌全場都叫不出名字、有幾首被猜對了出處。兩場派對可能以一樣的比分收場，過程卻完全不同，而那正是比分表看不出來的部分。",
      },
      {
        kind: "fixed",
        text: "The taste card no longer prints an empty AWARDS heading when a group shares no songs and no awards can be worked out — which is exactly what happens when everyone's music comes from somewhere different.",
        textZh: "當一群人完全沒有重疊的歌、算不出任何獎項時，品味卡不會再印出一個空的 AWARDS 標題 —— 而那正好是每個人的音樂各來自一方時會發生的情況。",
      },
      {
        kind: "fixed",
        text: "\"Most obscure taste\" used to go to whoever submitted their playlist first whenever nobody guessed anyone's songs correctly. It now goes to whoever brought the most songs that nobody could place.",
        textZh: "以前只要全場都沒人猜對任何人的歌，「最冷門品味」就會頒給最早交歌單的那個人。現在會頒給帶了最多首、而且沒人認得出來的那一位。",
      },
    ],
  },
  {
    version: "1.5.0",
    date: "2026-08-13",
    headline:
      "You can now pick any number of songs, and the sample playlists on the home page are gone.",
    headlineZh: "現在可以自己決定要玩幾首歌，首頁的範例歌單則已移除。",
    changes: [
      {
        kind: "new",
        text: "Number of Songs has a box you can type into. The buttons are still there for 10, 20, 30, 50 or the whole playlist, but if you want a 7-song round before dinner, type 7. Anything up to 500 works, and a shorter playlist simply plays every track it has.",
        textZh:
          "「歌曲數量」多了一個可以自己輸入的欄位。10、20、30、50 和整份歌單的按鈕都還在，但如果你想在晚餐前玩個 7 首，直接輸入 7 就好。最多可以到 500 首；歌單比你輸入的數字短的話，就把它整份播完。",
      },
      {
        kind: "better",
        text: "The three sample playlists on the home page have been removed, along with the solo round they started. GuessSong is a game for a room full of people, and the home page now says only that: paste a playlist, add names, play.",
        textZh:
          "首頁上的三份範例歌單已經移除，連同它們開啟的單人模式一起。GuessSong 是給一屋子人一起玩的遊戲，首頁現在只講這件事：貼上歌單、加入名字、開始玩。",
      },
    ],
  },
  {
    version: "1.4.0",
    date: "2026-08-13",
    headline:
      "Rooms are steadier when a crowd scans at once, and the whole app leans much less on its storage.",
    headlineZh:
      "一群人同時掃碼時房間更穩，整個 app 對儲存空間的用量也降了一大截。",
    changes: [
      {
        kind: "fixed",
        text: "When several people submitted a playlist at the same instant — which is what happens when everyone scans the QR code together — one of them could quietly go missing from the room. Two people can no longer end up sharing one name either.",
        textZh:
          "好幾個人同一瞬間送出歌單時——大家一起掃 QR code 就是這樣——其中一個人可能會悄悄從房間裡消失。現在也不會再有兩個人共用同一個名字。",
      },
      {
        kind: "better",
        text: "Last month the site went down because our storage hit its monthly limit. We went through everything that touches it: the room screen now checks less often once nobody new is arriving, and the parts that fetch song clips stopped asking the same question over and over. Same game, a fraction of the usage.",
        textZh:
          "上個月網站掛掉，是因為儲存空間用完了當月額度。我們把所有會用到它的地方重新檢查過一遍：沒有新人加入時，房間畫面就不再一直查詢；抓歌曲片段的部分也不會再重複問同一個問題。玩法完全一樣，用量只剩一小部分。",
      },
      {
        kind: "better",
        text: "The room list still updates just as fast while people are joining — it only slows down after a stretch where nobody new has arrived, and speeds straight back up the moment someone does.",
        textZh:
          "有人陸續加入的時候，房間名單更新速度跟以前一模一樣；只有在一段時間都沒有新人時才會放慢，而且一有人加入就立刻恢復。",
      },
    ],
  },
  {
    version: "1.3.2",
    date: "2026-08-13",
    headline:
      "Playlists load again, and a mixed game now plays the full number of songs you picked.",
    headlineZh:
      "歌單恢復正常，混合歌單也會照你選的首數播好播滿。",
    changes: [
      {
        kind: "fixed",
        text: "For a while no playlist would load at all, and the message blamed your link. The link was fine — our storage had hit its monthly limit and the whole site went down with it. The game now keeps working when that happens.",
        textZh:
          "有一陣子不管貼什麼歌單都讀不進來，畫面還叫你檢查連結。連結沒問題，是我們的儲存空間用完了當月額度，整個網站跟著掛掉。現在就算再發生一次，遊戲也照常玩得下去。",
      },
      {
        kind: "fixed",
        text: "Mixed Playlist games were quietly shorter than the number you asked for, and the more taste two players shared the shorter it got — two people who like the same music could pick 8 songs each and get 12 instead of 16. Now it fills up to the full amount.",
        textZh:
          "混合歌單以前會偷偷變短，而且兩個人口味越接近就越短——都選每人 8 首，最後可能只播到 12 首而不是 16 首。現在會補滿到你選的數量。",
      },
      {
        kind: "better",
        text: "Once a room has expired or the game has started, the app stops checking on it. Before, a forgotten tab kept asking about that room all day.",
        textZh:
          "房間過期或遊戲開始之後，就不再繼續查詢它的狀態。之前忘了關的分頁會整天一直問下去。",
      },
    ],
  },
  {
    version: "1.3.1",
    date: "2026-08-10",
    headline:
      "When a playlist will not open, the game says so straight away instead of making you wait for the same answer twice.",
    headlineZh:
      "遇到打不開的歌單，現在會馬上告訴你，不用再等一次一樣的答案。",
    changes: [
      {
        kind: "better",
        text: "Tapping Start again on a playlist we cannot open now answers instantly. Before, every tap went off and came back with the same message.",
        textZh:
          "歌單打不開時再按一次「開始遊戲」，會立刻顯示原因。以前每按一次都要重新問一遍，再回來給你同樣的訊息。",
      },
      {
        kind: "better",
        text: "The app icons and the preview image on shared links are now made ahead of time, so pages and shared links open faster.",
        textZh:
          "App 圖示和分享連結的預覽圖改成事先做好，開啟頁面或點開分享連結都更快。",
      },
    ],
  },
  {
    version: "1.3.0",
    date: "2026-08-09",
    headline:
      "If you played on someone else's phone, you can now find your way back — the game finally tells you what it is called.",
    headlineZh:
      "在別人的房間玩過之後，現在找得到回來的路了 —— 這個遊戲總算會告訴你它叫什麼名字。",
    changes: [
      {
        kind: "new",
        text: "The Game Over screen now shows a QR code. Everyone in the room already has their phone out from buzzing, so anyone who wants to run the next party can just point it at the screen.",
        textZh:
          "遊戲結束的畫面現在會顯示一個 QR code。大家搶答完手機本來就還在手上，誰想主辦下一場，對著螢幕掃一下就好。",
      },
      {
        kind: "new",
        text: "Saved result cards carry a QR code too. Until now a card you sent to a group chat said the name of the game and nothing else, so anyone it reached had to already know where to find us.",
        textZh:
          "存下來的成績卡也帶著 QR code 了。以前傳到群組裡的卡片只寫了遊戲名字，收到的人得本來就知道去哪裡找我們才行。",
      },
      {
        kind: "better",
        text: "The buzzer and playlist pages on your phone now say what this is and link back to it. They used to be a dead end: you buzzed, the game ended, and the page never mentioned the name at all.",
        textZh:
          "手機上的搶答頁和交歌單頁，現在會說明這是什麼並附上連結。以前那是死路：你按完搶答鈕、遊戲結束，那個頁面從頭到尾沒提過名字。",
      },
    ],
  },
  {
    version: "1.2.0",
    date: "2026-08-09",
    headline:
      "The clip you hear is now the recording on the answer card — not a cover, and not some other song that happened to share the title.",
    headlineZh:
      "現在放出來的片段，就是答案卡上的那個版本 —— 不是翻唱，也不是剛好同名的另一首歌。",
    changes: [
      {
        kind: "fixed",
        text: "Sometimes the clip that played was the wrong recording. We looked songs up by title and took whatever came back first, so a cover version, or an unrelated song with the same name, could win — asking for Adele's Hello could get you a children's version of it. Worse, we remembered that answer for a year. We now check the artist and the exact length of the track before playing anything, and if neither lines up we say there is no audio rather than play you something wrong.",
        textZh:
          "有時候放出來的片段根本是別的版本。以前我們用歌名去找，回來第一個就拿來用，所以翻唱版、或是剛好同名的另一首歌都可能被選中 —— 想聽 Adele 的 Hello，放出來的可能是兒歌版。更糟的是，這個錯誤答案會被記住一年。現在我們會先確認歌手，還會比對歌曲的精確長度，兩個都對不上就寧可顯示沒有音檔，也不放錯的給你。",
      },
      {
        kind: "better",
        text: "Chinese, Japanese and Korean songs are matched far more reliably. The music services we get clips from usually list them under an English name, so checking the artist alone never worked for them — the length of a recording, though, is the same number in every language, and that is what we now compare.",
        textZh:
          "中文、日文、韓文歌的比對準確度大幅提升。我們取得片段的音樂服務通常會用英文名稱收錄這些歌，所以光比對歌手名字對它們從來沒用過 —— 但一首錄音的長度，在哪個語言裡都是同一個數字，現在我們比的是這個。",
      },
    ],
  },
  {
    version: "1.1.0",
    date: "2026-08-03",
    headline:
      "Fewer songs turn up silent, and the ones that do play start faster. Plus the messages you get when something goes wrong are finally in your own language.",
    headlineZh:
      "更少歌變成沒聲音，會響的也響得更快。另外，出狀況時跳出來的訊息，終於是用你看得懂的語言寫的了。",
    changes: [
      {
        kind: "fixed",
        text: "Songs that showed up as \"no audio\" often had audio all along. When lots of people were playing at once, the service we get clips from would tell us to slow down — and we wrote that down as \"this song has no clip\" and stopped asking for a week. Now we tell the two apart, and a song is only written off when it really has nothing.",
        textZh:
          "以前顯示「沒有音檔」的歌，很多其實是有的。同時上線的人一多，提供試聽片段的服務就會要我們慢一點，而我們把那句話記成了「這首歌沒有試聽」，然後整整一週不再問。現在這兩件事分得清楚了，只有真的找不到才會被放棄。",
      },
      {
        kind: "better",
        text: "The clips for a whole game are now fetched the moment you land on the game screen, instead of one at a time as you play. The first Play is quicker, and a bad moment on the internet no longer lands on you mid-round.",
        textZh:
          "整場遊戲的試聽片段，現在一進遊戲畫面就一次抓齊，不再是玩到哪抓到哪。第一次按播放更快，網路不順的時候也不會剛好卡在你正在出題的那一輪。",
      },
      {
        kind: "better",
        text: "If a clip goes quiet because its link expired, the game fetches a fresh one and carries on instead of skipping the round.",
        textZh:
          "如果某首歌的試聽連結過期而沒聲音，遊戲會自己去換一條新的接著播，而不是整輪跳過。",
      },
      {
        kind: "fixed",
        text: "Playlists that refused to load at busy times. Spotify limits how much the whole site can ask for, not how much you can, so one person's playlist could fail because of everyone else's. We now remember playlists we have already seen, and when we do get told to wait, we say so instead of telling you your link is wrong.",
        textZh:
          "尖峰時段歌單讀不出來的問題。Spotify 限制的是整個網站的總用量，不是你個人的，所以你的歌單可能因為別人而失敗。現在看過的歌單會被記住，真的被要求等待時也會照實說，而不是叫你去檢查自己的連結。",
      },
      {
        kind: "better",
        text: "Every error message now appears in Chinese or English depending on the phone reading it — so a guest scanning someone else's QR code can read what went wrong, whichever language the host uses.",
        textZh:
          "所有錯誤訊息現在會依照每台手機自己的語言顯示中文或英文，所以掃別人 QR code 加入的朋友，不管主持人用哪種語言，都看得懂發生了什麼事。",
      },
      {
        kind: "better",
        text: "Very long playlists now draw their songs randomly from the whole list instead of always taking the first few hundred, so the same playlist gives you a different game each time.",
        textZh:
          "很長的歌單現在會從整份清單裡隨機抽歌，不再每次都拿最前面那幾百首，所以同一份歌單每次玩到的歌都不一樣。",
      },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-07-30",
    headline:
      "GuessSong 1.0. The party game, Buzzer Mode, Mixed Playlist Mode and the Chinese site are all finished — this release names that rather than adding to it.",
    headlineZh:
      "GuessSong 1.0 正式版。派對遊戲、搶答模式、混合歌單模式、中文版都完成了，這一版是為它們正式定名，而不是又加了什麼。",
    changes: [
      {
        kind: "new",
        text: "This panel. Every release from now on gets a plain-language note here, in English and Chinese, from the footer of any page.",
        textZh:
          "你正在看的這個視窗。從這一版開始，每次更新都會在這裡留下一段人話說明，中英文都有，任何頁面的頁尾都打得開。",
      },
      {
        kind: "better",
        text: "The QR code flow is now measured end to end. A code people scan but fail to get through shows up as something to fix, instead of quietly looking like nobody scanned it.",
        textZh:
          "掃 QR code 加入房間的每一步現在都量得到了。以前有人掃了卻卡在表單上，數字看起來跟沒人掃一模一樣；現在卡住會被看見，才修得到。",
      },
    ],
  },
  {
    version: "0.4.0",
    date: "2026-07-29",
    headline: "Easier to find, and now readable in Chinese.",
    headlineZh: "更好找，而且看得懂中文了。",
    changes: [
      {
        kind: "new",
        text: "A Traditional Chinese version of the site at /zh — written natively rather than machine-translated.",
        textZh: "/zh 的繁體中文版本，是直接用中文寫的，不是機器翻譯過來的。",
      },
      {
        kind: "better",
        text: "The homepage now explains how the game actually works, and answers the six questions people ask most, instead of being a form and one paragraph.",
        textZh:
          "首頁現在會好好說明遊戲怎麼玩，也回答了大家最常問的六個問題，不再只是一個輸入框加一段話。",
      },
    ],
  },
  {
    version: "0.3.0",
    date: "2026-07-29",
    headline: "Everyone gets a buzzer.",
    headlineZh: "每個人都有一顆搶答鈕。",
    changes: [
      {
        kind: "new",
        text: "Buzzer Mode — every player buzzes in from their own phone, so the host can stop refereeing “who said it first” and actually play. The host buzzes with the space bar.",
        textZh:
          "搶答模式：每個人用自己的手機搶答，主持人不用再當裁判判「誰先講的」，可以真的一起玩。主持人按空白鍵搶答。",
      },
      {
        kind: "new",
        text: "One QR code for everything. Buzzer Mode and Mixed Playlist Mode used to hand out two different codes on two different pages; players now scan once and get both.",
        textZh:
          "一個 QR code 就搞定。以前搶答模式和混合歌單模式會給兩組不同的房間代碼、兩個不同的頁面，現在掃一次兩個都有。",
      },
      {
        kind: "new",
        text: "The host can add their own playlist in Mixed Playlist Mode. They are holding the screen everyone else is scanning, so they could never scan it themselves.",
        textZh:
          "主持人在混合歌單模式裡也能加自己的歌單了。他們拿的正是大家要掃的那塊螢幕，本來根本掃不到自己。",
      },
      {
        kind: "better",
        text: "Buzzing in pauses the clip so the room can hear the answer, and Resume, Stop and Replay stay available until you reveal it.",
        textZh:
          "有人搶答時音樂會自動暫停，大家才聽得到答案；在公布答案之前，繼續播、停止、重播都還按得到。",
      },
      {
        kind: "better",
        text: "A wrong answer passes the question down to whoever buzzed next, instead of ending the round.",
        textZh: "答錯不會直接結束這一題，而是把機會往下傳給下一個搶到的人。",
      },
      {
        kind: "better",
        text: "The room code now appears after the settings, not before them — it is the last step, when it is genuinely time to gather people.",
        textZh:
          "房間代碼現在排在所有設定之後才出現。它是最後一步，等真的要把人叫過來的時候才需要。",
      },
      {
        kind: "fixed",
        text: "Correct and Wrong did nothing at all once the answer had been revealed.",
        textZh: "公布答案之後，「答對」和「答錯」按了完全沒反應。",
      },
    ],
  },
  {
    version: "0.2.0",
    date: "2026-07-12",
    headline: "Play with everyone's music, not just the host's.",
    headlineZh: "放大家的歌，不只是主持人的歌。",
    changes: [
      {
        kind: "new",
        text: "Mixed Playlist Mode — everyone adds their own playlist, GuessSong merges them into one round and drops the duplicates. Pass the host's phone around, or let people scan a QR code from their own.",
        textZh:
          "混合歌單模式：每個人加自己的歌單，GuessSong 會合成一份並去掉重複的歌。可以把主持人的手機傳一輪，也可以讓大家用自己的手機掃 QR code。",
      },
      {
        kind: "new",
        text: "A bonus point for guessing whose playlist a track came from.",
        textZh: "猜中這首歌是誰的歌單裡的，可以多拿分。",
      },
      {
        kind: "new",
        text: "A shareable Taste Card at the end of a mixed game: the tracks you all had, most obscure taste, and most mainstream.",
        textZh:
          "混合歌單玩完會產生一張可以分享的音樂品味卡：大家都有的歌、品味最冷門的人、最主流的人。",
      },
      {
        kind: "fixed",
        text: "Two players submitting a playlist at the same moment could quietly overwrite each other.",
        textZh: "兩個人同時送出歌單時，其中一份會被默默蓋掉。",
      },
    ],
  },
];

/** The newest release. Used as the `version` on the `changelog_opened` event. */
export const LATEST_VERSION = CHANGELOG[0].version;

/**
 * Portuguese and Spanish, by version (2026-12-15). English and Chinese stay
 * on the entries themselves; these two are separate files so a release is one
 * block per language rather than four strings per line. `tests/changelog.test.ts`
 * pins that every version is in both, with as many changes as the entry.
 */
export const CHANGELOG_TRANSLATIONS: Record<"pt" | "es", Record<string, ChangelogTranslation>> = {
  pt: CHANGELOG_PT,
  es: CHANGELOG_ES,
};

/**
 * Pick a change's text for a locale. Keeps the ternary out of the JSX. A
 * line missing from a translation reads in English rather than not at all.
 */
export function changeText(entry: ChangelogEntry, index: number, locale: ChangelogLocale): string {
  const change = entry.changes[index];
  if (locale === "zh") return change.textZh;
  if (locale === "en") return change.text;
  return CHANGELOG_TRANSLATIONS[locale][entry.version]?.changes[index] ?? change.text;
}

export function entryHeadline(entry: ChangelogEntry, locale: ChangelogLocale): string {
  if (locale === "zh") return entry.headlineZh;
  if (locale === "en") return entry.headline;
  return CHANGELOG_TRANSLATIONS[locale][entry.version]?.headline ?? entry.headline;
}

/**
 * Format an ISO date without going through `toLocaleDateString`.
 *
 * The locale-aware formatters resolve against the *runtime's* locale and time
 * zone, which differ between the Node process that prerenders these pages and
 * the browser that hydrates them — React reports that as a hydration mismatch.
 * A fixed table has no such gap.
 */
export function formatChangelogDate(iso: string, locale: ChangelogLocale = "en"): string {
  const [year, month, day] = iso.split("-");
  if (locale === "zh") {
    return `${year} 年 ${Number(month)} 月 ${Number(day)} 日`;
  }
  if (locale === "pt" || locale === "es") {
    const names =
      locale === "pt"
        ? ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."]
        : ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];
    return `${Number(day)} ${names[Number(month) - 1]} ${year}`;
  }
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}
