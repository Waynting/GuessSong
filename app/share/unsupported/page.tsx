"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { trackEvent, type ShareType } from "@/lib/analytics";
import { siteLocale, type SiteLocale } from "@/lib/error-messages";
import { useErrorLocale } from "@/lib/use-error-locale";

/**
 * What was shared, and what to share instead — and the instead is always a
 * playlist *somebody made*.
 *
 * Every entry here used to send people to a playlist they would then be
 * refused for. The artist one said "like a This Is playlist you saved", and
 * "This Is …" playlists are Spotify's own: their ids begin `37i9` and the
 * server turns every one of them away (`playlist_editorial`). "The playlist
 * that song lives in" and "any playlist you like" are the same trap with
 * less signposting — the playlists Spotify shows beside a song, an album or
 * an artist are mostly its own. A page whose whole job is the next step
 * must not make the next step a second refusal.
 *
 * There is no album entry any more. The one there was promised support ("on
 * the roadmap", "yet") and was rewritten to promise nothing while
 * `playlist_invalid:album` measured the demand; it read ~245 a week, and
 * since 2026-10-25 a shared album lands on the setup page like a playlist
 * (`shareDestination` in lib/share-target.ts). `tests/playlist-link-copy.test.ts`
 * reads this table for all of it.
 */
const COPY: Record<SiteLocale, Record<ShareType, { title: string; body: string }>> = {
  en: {
    track: {
      title: "That's a single track",
      body: "GuessSong needs a whole playlist to build a game. Share a public playlist you made yourself — add this song to it first if you like.",
    },
    unknown: {
      title: "Couldn't find a playlist link",
      body: "We couldn't spot a Spotify playlist link in what you shared. In Spotify, open a playlist you made → tap ⋯ → Share → GuessSong.",
    },
  },
  zh: {
    track: {
      title: "這是單一首歌",
      body: "GuessSong 需要一整份歌單才能開始遊戲。請分享一份你自己建立的公開歌單，想的話可以先把這首歌加進去。",
    },
    unknown: {
      title: "找不到歌單連結",
      body: "你分享的內容裡找不到 Spotify 歌單連結。請在 Spotify 打開你自己建立的歌單 → 點 ⋯ → 分享 → GuessSong。",
    },
  },
  es: {
    track: {
      title: "Eso es una sola canción",
      body: "GuessSong necesita una playlist entera para armar un juego. Comparte una playlist pública que tú mismo hayas creado; agrégale esta canción antes, si quieres.",
    },
    unknown: {
      title: "No encontramos un enlace de playlist",
      body: "No vimos un enlace de playlist de Spotify en lo que compartiste. En Spotify, abre una playlist que hayas creado → toca ⋯ → Compartir → GuessSong.",
    },
  },
  pt: {
    track: {
      title: "Isso é uma música só",
      body: "O GuessSong precisa de uma playlist inteira para montar um jogo. Compartilhe uma playlist pública que você mesmo criou — adicione esta música a ela antes, se quiser.",
    },
    unknown: {
      title: "Não achamos um link de playlist",
      body: "Não encontramos um link de playlist do Spotify no que você compartilhou. No Spotify, abra uma playlist que você criou → toque em ⋯ → Compartilhar → GuessSong.",
    },
  },
};

/**
 * Under the sentence, in every case: which playlists cannot be loaded. Kept
 * out of `COPY` because it is the one place this page may name Spotify's own
 * playlists — as the thing not to share.
 */
const TIP: Record<SiteLocale, string> = {
  en: "Tip: the playlist has to be public, and made by a person. Private playlists can't be loaded, and neither can Spotify's own — Today's Top Hits, Discover Weekly, anything called “This Is”.",
  zh: "提示：歌單必須是公開的，而且是個人建立的。私人歌單讀不到，Spotify 官方的歌單也不行，例如 Today's Top Hits、Discover Weekly，還有名稱是「This Is」開頭的歌單。",
  es: "Consejo: la playlist tiene que ser pública y hecha por una persona. Las playlists privadas no cargan, y tampoco las del propio Spotify: Today's Top Hits, Descubrimiento semanal, cualquiera que se llame “This Is”.",
  pt: "Dica: a playlist precisa ser pública e feita por uma pessoa. Playlists privadas não carregam, nem as do próprio Spotify — Today's Top Hits, Descobertas da Semana, qualquer uma chamada “This Is”.",
};

const HOME: Record<SiteLocale, string> = {
  en: "Go to GuessSong →",
  zh: "前往 GuessSong →",
  pt: "Ir para o GuessSong →",
  es: "Ir a GuessSong →",
};

function readType(): ShareType {
  const t = new URLSearchParams(window.location.search).get("type");
  // `artist` was a type until 2026-11-10; a shared artist page now lands on
  // the setup page and plays as the artist's top ten. An old link with
  // `?type=artist` reads as unknown, whose copy still says what to share.
  return t === "track" ? t : "unknown";
}

export default function ShareUnsupportedPage() {
  const [type, setType] = useState<ShareType | null>(null);

  useEffect(() => {
    const t = readType();
    setType(t);
    trackEvent("share_unsupported", { share_type: t });
  }, []);

  // The phone that shared the link decides the language; English until the
  // effect has read it, as on the join pages.
  const locale = siteLocale(useErrorLocale());
  const copy = COPY[locale][type ?? "unknown"];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700&display=swap');
        body { background: #111111; font-family: 'Outfit', sans-serif; color: #f0f0f0; }
        .unsupported-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(2rem, 6vw, 3rem);
          letter-spacing: 0.02em;
          line-height: 1;
          color: #f0f0f0;
        }
        .home-btn {
          display: inline-block;
          padding: 14px 28px;
          background: #1DB954;
          color: #000;
          font-family: 'Outfit', sans-serif;
          font-size: 16px;
          font-weight: 700;
          border-radius: 12px;
          text-decoration: none;
          box-shadow: 0 4px 24px rgba(29,185,84,0.3);
          transition: background 0.15s, transform 0.1s;
        }
        @media (hover: hover) {
          .home-btn:hover { background: #1ed760; transform: translateY(-1px); }
        }
        .home-btn:active { background: #1aa34a; transform: none; transition: none; }
      `}</style>
      <main
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 24px",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: "440px" }}>
          <div style={{ fontSize: "44px", marginBottom: "16px" }} aria-hidden>
            🎧
          </div>
          <h1 className="unsupported-title">{copy.title}</h1>
          <p
            style={{
              color: "#999",
              fontSize: "15px",
              lineHeight: 1.6,
              marginTop: "16px",
            }}
          >
            {copy.body}
          </p>
          <p style={{ color: "#666", fontSize: "13px", lineHeight: 1.6, marginTop: "12px" }}>
            {TIP[locale]}
          </p>
          <div style={{ marginTop: "32px" }}>
            <Link className="home-btn" href="/?utm_source=share_unsupported">
              {HOME[locale]}
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
