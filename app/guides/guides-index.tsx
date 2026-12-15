import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { GUIDE_CATEGORIES, guidePath } from "@/lib/guides";
import { guidesByCategoryIn, guidesIn } from "@/lib/guides-i18n";
import { GUIDES_COPY } from "@/lib/guides-copy";
import { CONTENT_LANG, contentMetadata, localePath, type ContentLocale } from "@/lib/content-locale";
import type { Metadata } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://www.guessong.app";

/**
 * The guides index in one language. `/guides` renders it `en`; `/zh/guides`,
 * `/pt/guides` and `/es/guides` render the same component with their own
 * (2026-12-15). Every word comes from `lib/guides-copy.ts` and the guide
 * entries, so the four pages cannot drift apart in what they list.
 */
export function guidesIndexMetadata(locale: ContentLocale): Metadata {
  const copy = GUIDES_COPY[locale].index;
  return contentMetadata({
    path: "/guides",
    locale,
    title: copy.title,
    description: copy.description,
    cardTitle: copy.cardTitle,
    cardDescription: copy.cardDescription,
  });
}

export function GuidesIndex({ locale }: { locale: ContentLocale }) {
  const copy = GUIDES_COPY[locale];
  const guides = guidesIn(locale);
  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: copy.index.listName,
    itemListElement: guides.map((g, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${BASE_URL}${guidePath(g.slug, locale)}`,
      name: g.title,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }}
      />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700&display=swap');

        :root {
          --green: #1DB954;
          --bg: #111111;
          --surface: #1a1a1a;
          --border: #2a2a2a;
          --text: #f0f0f0;
          --muted: #999;
        }
        body { background: var(--bg); color: var(--text); font-family: 'Outfit', sans-serif; }

        .guides-main {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 40px 20px 0;
        }
        .guides-col { width: 100%; max-width: 760px; }

        .guides-back {
          display: inline-block;
          color: var(--muted);
          font-size: 13px;
          text-decoration: none;
          margin-bottom: 32px;
        }
        .guides-back:hover { color: var(--green); }

        .guides-eyebrow {
          color: var(--green);
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 10px;
        }
        .guides-h1 {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(2.4rem, 7vw, 4rem);
          line-height: 1;
          letter-spacing: 0.02em;
          margin-bottom: 16px;
        }
        .guides-lede {
          color: var(--muted);
          font-size: 17px;
          font-weight: 300;
          line-height: 1.65;
          max-width: 580px;
          padding-bottom: 28px;
          border-bottom: 1px solid var(--border);
          margin-bottom: 8px;
        }

        .guides-section { margin-top: 48px; }
        .guides-section-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(1.5rem, 3.5vw, 2rem);
          letter-spacing: 0.03em;
          line-height: 1;
          margin-bottom: 6px;
        }
        .guides-section-blurb {
          color: #777;
          font-size: 14px;
          font-weight: 300;
          margin-bottom: 18px;
        }

        .guide-card {
          display: block;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 20px 22px;
          margin-bottom: 12px;
          text-decoration: none;
          transition: border-color 0.15s ease, transform 0.15s ease;
        }
        .guide-card:hover { border-color: var(--green); transform: translateY(-2px); }
        .guide-card-title {
          color: var(--text);
          font-size: 17px;
          font-weight: 600;
          line-height: 1.35;
          margin-bottom: 7px;
        }
        .guide-card-desc {
          color: #a0a0a0;
          font-size: 14px;
          font-weight: 300;
          line-height: 1.6;
          margin-bottom: 10px;
        }
        .guide-card-meta {
          color: #666;
          font-size: 12px;
          font-weight: 400;
          letter-spacing: 0.04em;
        }

        .guides-cta {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 28px 24px;
          text-align: center;
          margin-top: 52px;
        }
        .guides-cta p {
          color: #a0a0a0;
          font-size: 15px;
          font-weight: 300;
          line-height: 1.6;
          margin-bottom: 18px;
          max-width: 420px;
          margin-left: auto;
          margin-right: auto;
        }
        .cta-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: var(--green);
          color: #000;
          font-weight: 600;
          font-size: 14.5px;
          padding: 11px 24px;
          border-radius: 999px;
          text-decoration: none;
        }
        .cta-primary:hover { background: #1ed760; }
        .link-btn { color: var(--muted); font-size: 13px; text-decoration: none; }
        .link-btn:hover { color: var(--green); }
      `}</style>

      <main className="guides-main" lang={CONTENT_LANG[locale]}>
        <div className="guides-col">
          <Link href={localePath("/", locale)} className="guides-back">{copy.index.back}</Link>

          <header>
            <p className="guides-eyebrow">{copy.index.eyebrow}</p>
            <h1 className="guides-h1">{copy.index.h1}</h1>
            <p className="guides-lede">{copy.index.lede}</p>
          </header>

          {GUIDE_CATEGORIES.map((category) => {
            const inCategory = guidesByCategoryIn(category, locale);
            if (inCategory.length === 0) return null;
            return (
              <section key={category} className="guides-section">
                <h2 className="guides-section-title">{copy.categories[category].name}</h2>
                <p className="guides-section-blurb">{copy.categories[category].blurb}</p>
                {inCategory.map((guide) => (
                  <Link
                    key={guide.slug}
                    href={guidePath(guide.slug, locale)}
                    className="guide-card"
                  >
                    <p className="guide-card-title">{guide.title}</p>
                    <p className="guide-card-desc">{guide.description}</p>
                    <p className="guide-card-meta">{copy.index.minRead(guide.minutes)}</p>
                  </Link>
                ))}
              </section>
            );
          })}

          <section className="guides-cta">
            <p>{copy.index.cta}</p>
            <Link href="/" className="cta-primary">{copy.index.start}</Link>
          </section>

          <SiteFooter locale={locale} />
        </div>
      </main>
    </>
  );
}
