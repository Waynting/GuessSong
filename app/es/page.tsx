import type { Metadata } from "next";
import { guideNavTitles } from "@/lib/guides-i18n";
import { SetupPage } from "../setup-page";

/**
 * The setup page in Spanish — an internal route, like `/pt`, not a page of
 * its own in search.
 *
 * Nobody is meant to arrive at `/es` by name: `middleware.ts` rewrites `/` to
 * it, keeping the address `/`, when the reader's top Accept-Language is
 * Spanish. Prerendered like `/`, so the HTML is Spanish from the first byte.
 *
 * Canonical on `/`, no `noindex` (it would be served at `/` too — see
 * `app/pt/page.tsx`), and not in `app/robots.ts`'s disallow list.
 */
export const metadata: Metadata = {
  title: { absolute: "Adivina la canción — juego de fiesta gratis con playlists de Spotify | GuessSong" },
  description:
    "Pon un fragmento y adivina la canción. GuessSong es un juego gratis que convierte cualquier playlist de Spotify en un quiz musical para fiestas: sin iniciar sesión, sin app, sin registro.",
  alternates: { canonical: "/" },
};

export default function SetupPageEs() {
  return <SetupPage locale="es" guideTitles={guideNavTitles("es")} />;
}
