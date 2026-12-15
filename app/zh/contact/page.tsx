import type { Metadata } from "next";
import { contentMetadata } from "@/lib/content-locale";
import Link from "next/link";
import { ArticleShell } from "@/components/article-shell";
import { CONTACT_EMAIL, REPORT_PROBLEM_MAILTO } from "@/lib/contact";

export const metadata: Metadata = contentMetadata({
  path: "/contact",
  locale: "zh",
  title: "聯絡我們",
  description:
    "怎麼聯絡維護 GuessSong 的人：錯誤回報、歌單載入不了、權利人申訴、隱私請求，以及媒體詢問。",
  cardTitle: "聯絡 GuessSong",
});

const GITHUB_URL = "https://github.com/Waynting/GuessSong";

export default function ZhContactPage() {
  return (
    <ArticleShell
      eyebrow="聯絡"
      title="聯絡我們"
      lede="GuessSong 由一個人維護。你寄的信會直接送到他手上，中間沒有客服單系統，也沒有機器人。"
      meta={`Email ${CONTACT_EMAIL} · 通常幾天內回覆`}
      locale="zh"
      backHref="/zh"
      backLabel="← 回到 GuessSong"
    >
      <div className="callout">
        <p className="callout-title">Email</p>
        <p>
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> —— 下面所有事情都寄到這個信箱。
          請用英文或中文來信。
        </p>
      </div>

      <h2>歌單載入不了</h2>
      <p>
        請先看<Link href="/zh/guides/spotify-playlist-not-working">疑難排解指南</Link>
        ，幾乎所有回報背後都是裡面講的四個原因，其中三個十秒鐘就能自己解決。
        如果都不是，請把歌單連結和網站顯示的完整訊息寄給我們。
      </p>

      <h2>某首歌播錯了聲音</h2>
      <p>
        遊戲是用歌名和歌手到 iTunes 和 Deezer 找片段的，偶爾會讓翻唱版本或同名的另一首歌勝出。
        告訴我們是哪一首歌、哪一份歌單，我們會去查為什麼配錯。
        請一併寫下你實際聽到的是什麼，那才是找出錯誤配對的關鍵。
      </p>

      <h2>錯誤回報與功能建議</h2>
      <p>
        請用<a href={REPORT_PROBLEM_MAILTO}>問題回報連結</a>，或是到{" "}
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
        {" "}開一個 issue。Issue 是公開的，也會比較快被處理，因為討論就留在程式碼旁邊。
        附上這些資訊會很有幫助：用的是什麼裝置和瀏覽器、有幾位玩家、
        玩的是單一歌單還是「每個人的歌單」模式，以及你原本預期會發生什麼。
      </p>

      <h2>隱私請求</h2>
      <p>
        存取、更正、刪除或反對處理的請求，都寄到同一個信箱。
        來信之前值得先知道：這裡沒有帳號，所以幾乎在所有情況下，我們手上都沒有任何關於你的資料可以提供或刪除。
        <Link href="/zh/privacy">隱私權政策</Link>列出了少數的例外，以及每一項會保留多久。
      </p>

      <h2>權利人與下架請求</h2>
      <p>
        GuessSong 不代管、不儲存，也不散布任何音訊。它連結到 iTunes 和 Deezer 發布的試聽片段，
        在瀏覽器裡播放，並從 Spotify 讀取公開歌單的中繼資料。
        如果你認為本站有內容侵害了你的權利，請來信{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>，並附上：
      </p>
      <ul>
        <li>指明所涉的是哪一件作品；</li>
        <li>該內容在本站出現的確切網址；</li>
        <li>你的聯絡方式與主張的依據；</li>
        <li>一份聲明，表示你是權利人，或已獲授權代表權利人。</li>
      </ul>
      <p>理由充分的請求，我們會儘速處理。</p>

      <h2>媒體詢問，以及在別的場合使用 GuessSong</h2>
      <p>
        很樂意回答寫作者的問題，也很歡迎老師、活動主持人和團隊主管拿這個遊戲去用，
        不需要徵求同意，也沒有授權要申請。
        如果你要辦的場合比自家客廳大，請先讀<Link href="/zh/terms">服務條款</Link>
        第 3 節關於公開演出的部分；那一塊的責任在你，不在我們。
      </p>

      <h2>參與貢獻</h2>
      <p>
        整個專案以 MIT 授權開源，放在{" "}
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          github.com/Waynting/GuessSong
        </a>
        。歡迎送 pull request；如果你覺得這個遊戲值得，也歡迎給一顆星。
      </p>

      <div className="article-cta">
        <p>或者別寫信了，直接玩一輪。</p>
        <Link href="/" className="cta-primary">
          開始遊戲 →
        </Link>
      </div>
    </ArticleShell>
  );
}
