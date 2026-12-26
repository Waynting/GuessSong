import type { Metadata } from "next";
import { guideNavTitles } from "@/lib/guides-i18n";
import { SetupPage } from "../setup-page";

/**
 * The setup page in Brazilian Portuguese — an internal route, not a page of
 * its own in search.
 *
 * Nobody is meant to arrive at `/pt` by name: `middleware.ts` rewrites `/` to
 * it, keeping the address `/`, when the reader's top Accept-Language is
 * Portuguese. It is prerendered like `/` (the language is a prop, decided at
 * build time), so the rewrite serves a static file and the HTML is Portuguese
 * from the first byte — no English flash, which is what kept the full-site
 * localisation in `docs/decisions.md` rejected.
 *
 * The canonical on `/` is what folds it into `/` in search, and there must be
 * no `noindex` beside it: this HTML is also what `/` itself answers a
 * Portuguese reader with, so a `noindex` here is one on the home page for any
 * crawl that sends that header. Not in `app/robots.ts`'s disallow list,
 * because a crawler that cannot fetch the page cannot read the canonical.
 */
export const metadata: Metadata = {
  title: { absolute: "Adivinhe a música — jogo de festa grátis com playlists do Spotify | GuessSong" },
  description:
    "Toque um trecho e adivinhe a música. O GuessSong é um jogo gratuito que transforma qualquer playlist do Spotify num quiz musical para festas — sem login, sem app, sem cadastro.",
  alternates: { canonical: "/" },
};

export default function SetupPagePt() {
  return <SetupPage locale="pt" guideTitles={guideNavTitles("pt")} />;
}
