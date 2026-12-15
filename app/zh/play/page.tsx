import type { Metadata } from "next";
import { guideNavTitles } from "@/lib/guides-i18n";
import { SetupPage } from "../../setup-page";

/**
 * The setup page in Traditional Chinese — an internal route, like `/pt`, and
 * not the Chinese landing page.
 *
 * Nobody is meant to arrive at `/zh/play` by name: `middleware.ts` rewrites
 * `/` to it, keeping the address `/`, when the reader's top Accept-Language
 * is Chinese. It is prerendered like `/` (the language is a prop, decided at
 * build time), so the rewrite serves a static file and the HTML is Chinese
 * from the first byte.
 *
 * Kept apart from `/zh` on purpose (`docs/decisions.md`): `/zh` is the
 * natively written, indexable landing page and the Chinese half of the
 * sitemap's landing cluster; this is the form its "開始遊戲" button leads to.
 * `noindex` with the canonical on `/`, so it competes with neither. `follow`
 * stays on, and it is not in `app/robots.ts`'s disallow list, because a
 * crawler that cannot fetch the page cannot read the `noindex` either.
 */
export const metadata: Metadata = {
  title: { absolute: "猜歌遊戲 — 用 Spotify 歌單玩的免費派對遊戲 | GuessSong" },
  description:
    "播一段片段，猜出歌名。GuessSong 是免費的猜歌遊戲，把任何 Spotify 歌單變成派對上的音樂問答。不用登入、不用下載 App、不用註冊。",
  robots: { index: false, follow: true },
  alternates: { canonical: "/" },
};

export default function SetupPageZh() {
  return <SetupPage locale="zh" guideTitles={guideNavTitles("zh")} />;
}
