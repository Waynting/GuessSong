import Link from "next/link";
import { ArticleShell } from "@/components/article-shell";
import { formatGuideDate, guidePath } from "@/lib/guides";
import { relatedGuidesIn, requireGuideIn } from "@/lib/guides-i18n";
import { GUIDES_COPY } from "@/lib/guides-copy";
import { HREFLANG, localePath, type ContentLocale } from "@/lib/content-locale";

/**
 * The wrapper every article under `/guides` renders inside.
 *
 * An article file is then a slug plus its prose — the title, description,
 * canonical, dateline, Article JSON-LD, "read next" block and closing CTA are
 * all derived from that one slug via `lib/guides.ts`. Eight articles each
 * hand-rolling those is eight chances for the `<title>` and the `<h1>` to drift
 * apart, or for one article to quietly ship without structured data.
 *
 * The metadata half of that derivation lives in `lib/guides.ts`, not here, for
 * the reason `lib/song-count.ts` gives: the test suite only reaches `lib/`, and
 * a `.tsx` module cannot be imported from it. What stays here is the part that
 * is actually JSX.
 */

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://www.guessong.app";

export { guideMetadata } from "@/lib/guides-i18n";

export function GuideShell({
  slug,
  locale = "en",
  children,
}: {
  slug: string;
  /** The language this telling of the guide is in. Its address follows: `/pt/guides/<slug>`. */
  locale?: ContentLocale;
  children: React.ReactNode;
}) {
  const guide = requireGuideIn(slug, locale);
  const related = relatedGuidesIn(slug, locale);
  const copy = GUIDES_COPY[locale];

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    datePublished: guide.published,
    dateModified: guide.published,
    inLanguage: HREFLANG[locale],
    author: { "@type": "Organization", name: "GuessSong", url: BASE_URL },
    publisher: { "@type": "Organization", name: "GuessSong", url: BASE_URL },
    // The site card, which the page's og:image names too. Google's Article
    // guidelines ask for an image, and a guide has no picture of its own.
    image: `${BASE_URL}/opengraph-image`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${BASE_URL}${guidePath(guide.slug, locale)}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <ArticleShell
        eyebrow={copy.categories[guide.category].name}
        title={guide.title}
        lede={guide.lede}
        meta={copy.shell.meta(formatGuideDate(guide.published, locale), guide.minutes)}
        locale={locale}
        backHref={localePath("/guides", locale)}
        backLabel={copy.shell.back}
      >
        {children}

        <div className="article-cta">
          <p>{copy.shell.cta}</p>
          <Link href="/" className="cta-primary">
            {copy.shell.start}
          </Link>
          {/* The quiz's page had no inbound link from any guide; this is the
              one place every guide shares. */}
          <p style={{ marginTop: "12px", fontSize: "14px" }}>
            {copy.shell.quizLead}
            <Link href="/quiz">{copy.shell.quizLink}</Link>
            {copy.shell.quizTail}
          </p>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="read-next">
            <h2 id="read-next">{copy.shell.readNext}</h2>
            <ul>
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={guidePath(r.slug, locale)}>{r.title}</Link> — {r.description}
                </li>
              ))}
            </ul>
          </section>
        )}
      </ArticleShell>
    </>
  );
}
