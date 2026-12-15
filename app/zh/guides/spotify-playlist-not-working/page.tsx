import type { Metadata } from "next";
import Link from "next/link";
import { GuideShell, guideMetadata } from "@/app/guides/guide-shell";

const SLUG = "spotify-playlist-not-working";

export const metadata: Metadata = guideMetadata(SLUG, "zh");

export default function Page() {
  return (
    <GuideShell slug={SLUG} locale="zh">
      <p>
        歌單載不進來，是以 Spotify 為基礎的遊戲最常出的狀況，而且幾乎都挑最糟的時機：八個人剛坐下，主持人貼上連結，然後什麼都沒發生。
      </p>
      <p>
        好消息是，原因不多，而且分得出來。依我們的經驗，四個原因就涵蓋了幾乎所有情況，其中三個一分鐘內就能解決。照這份清單的順序一個一個看。
      </p>

      <h2>1. 那是 Spotify 自己的歌單</h2>
      <p>
        這是最大宗的原因，而且每個人都會很意外，因為這些歌單正是 App 裡最顯眼的那些。
      </p>
      <p>
        Spotify 自己編的歌單，像是 Today&rsquo;s Top Hits、Discover Weekly、RapCaviar、All Out 2000s、每一份「This Is」歌單、瀏覽頁上大部分的心情和曲風合輯，
        <strong>第三方應用程式完全讀不到</strong>
        。2024 年底，Spotify 限制了新註冊的應用程式存取它的編輯歌單，現在對這些歌單發出請求，得到的回應是「找不到」，即使那份歌單明明存在，而且你正看著它。
      </p>
      <div className="callout">
        <p className="callout-title">兩秒鐘認出來的方法</p>
        <p>
          看連結裡的歌單 ID。如果開頭是 <code>37i9</code>，那就是 Spotify 的編輯歌單，沒有任何第三方 App 載得了：
          <br />
          <code>open.spotify.com/playlist/<strong>37i9</strong>dQZF1DXcBWIGoYBM5M</code>
        </p>
      </div>
      <p>
        <strong>解法大約只要三十秒：</strong>在 Spotify 裡打開那份歌單，全選所有歌曲，加到一份你自己新建的歌單，把那份歌單設為公開，然後改用它的連結。一般使用者帳號擁有的副本完全讀得到，歌曲一模一樣。
      </p>
      <p>
        這也是順手修剪一下的好藉口。複製來的排行榜歌單，把你們那群人沒人會認得的十首刪掉之後，通常更適合拿來猜歌，
        <Link href="/zh/guides/best-playlists-for-a-guess-the-song-game">這裡有更多說明</Link>
        。
      </p>

      <h2>2. 歌單是私人的，或只開了協作</h2>
      <p>
        歌單必須是公開的，一個沒有用你的身分登入的 App 才看得到。很多人栽在這裡，因為私人歌單一樣會產生一個看起來完全正常的分享連結：這個連結你自己打得開，因為你是以擁有者的身分登入的，但對其他所有人、所有程式都行不通。
      </p>
      <p>
        <strong>解法：</strong>在 Spotify 裡打開歌單，點三個點的選單，選擇設為公開的那個選項。手機版的用字會隨版本略有不同，但一定在那個選單裡。然後重新複製連結，並且等個幾秒，因為這個變更不一定立刻生效。
      </p>
      <p>
        注意，「協作」不等於「公開」。一份協作歌單如果沒有同時設為公開，還是讀不到。
      </p>

      <h2>3. 連結的種類不對</h2>
      <p>
        Spotify 有好幾個可以分享的地方，產生的不一定都是歌單網址。行不通的有這些：
      </p>
      <ul>
        <li>
          <strong>單曲連結。</strong><code>/track/…</code> 是一首歌，不是 <code>/playlist/…</code>，看一下路徑那一段就知道。GuessSong 會直接告訴你這一點，而不是只說連結有誤。把那首歌加進一份你自己的歌單再用，或是改貼歌手的頁面，會播他們最熱門的十首。
        </li>
        <li>
          <strong>資料夾。</strong>資料夾是桌面版 App 用來整理歌單的，本身不是歌單。沒有東西可以分享。
        </li>
        <li>
          <strong>被截斷的連結。</strong>歌單 ID 剛好是 22 個英文字母和數字。如果從聊天室複製出來的時候尾巴掉了，剩下的就不再是一份歌單了。
        </li>
      </ul>
      <p>
        <strong>可以用的連結長這樣：</strong>
        <br />
        <code>https://open.spotify.com/playlist/3cEYpjA9oz9GiPac4AsH4n</code>
      </p>
      <p>
        <code>?</code> 後面的東西都是追蹤參數，留著或刪掉都可以，沒有差別。中間多一段語言代碼（<code>open.spotify.com/intl-ja/playlist/…</code>）也一樣，那是網頁播放器在美國以外的地區加上去的。
      </p>
      <p>
        有四種寫法看起來不對，其實可以用，至少在這裡可以：
      </p>
      <ul>
        <li>
          <strong>歌手連結。</strong><code>/artist/…</code> 會播這位歌手在你所在地區最熱門的十首歌：可以玩一場短的遊戲，如果這些歌的年份夠分散，也能玩一回合排順序。以前會被拒絕，2026 年 11 月起可以載入了。
        </li>
        <li>
          <strong>專輯連結。</strong><code>/album/…</code> 玩起來跟歌單一樣：貼上去，遊戲就用專輯裡的歌組成。（以前會被拒絕。如果有人叫你把歌複製到一份歌單裡，現在不需要了。）它唯一做不到的是排順序，因為每一首歌的發行年份都跟專輯一樣。
        </li>
        <li>
          <strong>Spotify URI。</strong><code>spotify:playlist:…</code> 是桌面版 App 的內部格式，不是網址。GuessSong 讀得懂，但很多其他工具不行，所以如果哪個工具不收，就用網頁連結。
        </li>
        <li>
          <strong><code>spotify.link</code> 短網址。</strong>有些手機的分享選單給的是一個轉址，而不是真正的網址。GuessSong 會替你跟過去。如果它說打不開這個短連結，那是我們這邊一時的失敗，不是連結有問題。再試一次，或是用瀏覽器打開那個短連結，複製它最後到達的網址。
        </li>
      </ul>

      <h2>4. 限流，以及怎麼分辨</h2>
      <p>
        這一種和前三種性質不同，而把它跟前三種搞混，是最浪費時間的事。
      </p>
      <p>
        Spotify 限制一個應用程式呼叫它 API 的頻率，而這個限制是算在
        <strong>整個應用程式頭上，不是算在你頭上</strong>
        。所以如果同一時間有很多人在開遊戲，一份完全沒問題的歌單也可能暫時被拒絕。問題不在你的連結，重貼一次也沒有用。
      </p>
      <p>
        做得好的 App 會明確告訴你這兩者的差別，而不是丟出一個籠統的錯誤。歌單明明一直都是公開的，卻被叫去檢查是不是公開，主持人就是這樣花十分鐘去改那些從來沒錯的設定的。如果你看到的訊息提到服務忙碌或需要等待，就是這一種。
      </p>
      <p>
        <strong>解法：</strong>等一兩分鐘再試。你這邊什麼都不用改。最近載入過的歌單通常會一直能用，所以如果你有一份稍早用過的備用歌單，它多半還是開得起來。
      </p>

      <h2>比較少見、但值得知道的原因</h2>
      <ul>
        <li>
          <strong>歌單是空的，或歌曲數少於遊戲需要的數量。</strong>
          歌單裡的本機檔案不算，它們不在 Spotify 的伺服器上，任何 API 都看不到。
        </li>
        <li>
          <strong>地區限制。</strong>一份歌單如果裡面的歌在 App 查詢的那個市場全都無法播放，回傳的結果看起來可能是空的。
        </li>
        <li>
          <strong>非常大的歌單會被抽樣。</strong>幾千首的歌單通常只會讀到一個上限：幾百首，從整份清單各處抽出。對一場玩 30 首的遊戲來說沒有任何差別，但這就是為什麼一份 4,000 首的歌單不用花一分鐘載入。
        </li>
        <li>
          <strong>歌單被刪了，或擁有者分享之後又把它設為私人。</strong>
          連結還在，歌單不在了。
        </li>
      </ul>

      <h2>另一個問題：載進來了，但歌沒有聲音</h2>
      <p>
        如果歌單順利載入、遊戲也能跑，但有些歌沒聲音或被跳過，那上面講的都不適用。那是試聽片段的問題，原因完全無關：Spotify 不再提供 30 秒的試聽網址給新的應用程式，所以遊戲現在要到別的地方找片段，而涵蓋率不是百分之百。
      </p>
      <p>
        <Link href="/zh/guides/why-spotify-previews-disappeared">
          實際發生了什麼，以及我們測到了什麼
        </Link>
        是完整的故事。簡單版：選主流的歌，找到片段的比例非常高。
      </p>

      <h2>快速對照表</h2>
      <table>
        <thead>
          <tr>
            <th>症狀</th>
            <th>最可能的原因</th>
            <th>解法</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>找不到，但歌單明明存在</td>
            <td>編輯歌單（<code>37i9…</code>）</td>
            <td>把歌複製到你自己的公開歌單</td>
          </tr>
          <tr>
            <td>找不到，而且是你自己的歌單</td>
            <td>私人歌單</td>
            <td>設為公開，重新複製連結</td>
          </tr>
          <tr>
            <td>一貼上就被判定無效</td>
            <td>單曲連結，或連結被截斷</td>
            <td>改用 <code>/playlist/</code>、<code>/album/</code> 或 <code>/artist/</code> 網址</td>
          </tr>
          <tr>
            <td>稍早可以，現在不行</td>
            <td>限流</td>
            <td>等一分鐘，什麼都不要改</td>
          </tr>
          <tr>
            <td>載得進來，但歌沒聲音</td>
            <td>沒有試聽片段</td>
            <td>優先選主流的歌</td>
          </tr>
        </tbody>
      </table>
    </GuideShell>
  );
}
