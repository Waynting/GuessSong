import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { guidePath } from "@/lib/guides";
import { guidesIn } from "@/lib/guides-i18n";
import { QUIZ_SETUP_HREF } from "@/lib/setup-arrival";
import { ABOUT_COPY } from "@/lib/about-copy";
import { CONTENT_LANG, contentMetadata, type ContentLocale } from "@/lib/content-locale";
import type { Metadata } from "next";

/**
 * The "how to play" page in one language. `/about` renders it `en`;
 * `/zh/about`, `/pt/about` and `/es/about` render the same component
 * (2026-12-15). Every word is in `lib/about-copy.ts`.
 */
export function aboutMetadata(locale: ContentLocale): Metadata {
  const { meta } = ABOUT_COPY[locale];
  return contentMetadata({
    path: "/about",
    locale,
    title: meta.title,
    description: meta.description,
    cardDescription: meta.cardDescription,
  });
}

const GITHUB_URL = "https://github.com/Waynting/GuessSong";

function SpotifyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
    </svg>
  );
}

function GitHubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width={size} height={size} aria-hidden>
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function WaveformBg() {
  const bars = Array.from({ length: 60 }, (_, i) => i);
  return (
    <div className="waveform-wrap" aria-hidden>
      <div className="waveform-inner">
        {bars.map((i) => (
          <div
            key={i}
            className="waveform-bar"
            style={{
              height: `${(20 + Math.sin(i * 0.4) * 15 + Math.sin(i * 0.9) * 20 + Math.cos(i * 0.7) * 15).toFixed(2)}%`,
              animationDelay: `${(i * 0.05) % 2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

const STEP_NUMS = ["01", "02", "03", "04"];
const FEATURE_EMOJI = ["🆓", "🎧", "🗣️", "📱"];
const COLLECT_EMOJI = ["📱", "📷"];
const SCORE_POINTS = ["+3", "+1", "+2"];

export function AboutPage({ locale }: { locale: ContentLocale }) {
  const copy = ABOUT_COPY[locale];
  const guides = guidesIn(locale);
  // Built from STEPS so the schema can never drift from what's on the page.
  const howToLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: copy.howTo.name,
    description: copy.howTo.description,
    totalTime: "PT30S",
    supply: [{ "@type": "HowToSupply", name: copy.howTo.supply }],
    tool: [{ "@type": "HowToTool", name: copy.howTo.tool }],
    step: copy.steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.title,
      text: s.desc,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToLd) }}
      />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700&display=swap');

        :root {
          --green: #1DB954;
          --green-dim: #169c44;
          --bg: #111111;
          --surface: #1a1a1a;
          --surface2: #222222;
          --border: #2a2a2a;
          --text: #f0f0f0;
          --muted: #777;
        }

        body { background: var(--bg); font-family: 'Outfit', sans-serif; color: var(--text); }

        .hero-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(3rem, 9vw, 6.5rem);
          letter-spacing: 0.02em;
          line-height: 0.9;
          background: linear-gradient(135deg, #ffffff 0%, #aaffc8 40%, #1DB954 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .section-title {
          font-family: 'Bebas Neue', sans-serif;
          font-size: clamp(1.8rem, 4vw, 2.6rem);
          letter-spacing: 0.03em;
          line-height: 1;
          color: var(--text);
        }

        .eyebrow {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--green);
        }

        .card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
        }

        .cta-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 14px 28px;
          background: var(--green);
          color: #000;
          font-family: 'Outfit', sans-serif;
          font-size: 16px;
          font-weight: 700;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          letter-spacing: 0.03em;
          text-decoration: none;
          transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
          box-shadow: 0 4px 24px rgba(29,185,84,0.3);
        }
        .cta-primary:hover {
          background: #1ed760;
          box-shadow: 0 4px 32px rgba(29,185,84,0.5);
          transform: translateY(-1px);
        }

        .step-card {
          display: flex;
          gap: 18px;
          align-items: flex-start;
          padding: 22px 24px;
        }
        .step-num {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 34px;
          line-height: 1;
          color: var(--green);
          opacity: 0.9;
          flex-shrink: 0;
          width: 44px;
        }
        .step-title {
          font-size: 17px;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 6px;
        }
        .step-desc {
          font-size: 14px;
          color: #999;
          line-height: 1.6;
          font-weight: 300;
        }

        .feature-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 12px;
        }
        .feature-card { padding: 20px; }
        .feature-emoji { font-size: 24px; margin-bottom: 10px; }
        .feature-title {
          font-size: 15px;
          font-weight: 600;
          color: var(--text);
          margin-bottom: 6px;
        }
        .feature-desc {
          font-size: 13px;
          color: #999;
          line-height: 1.55;
          font-weight: 300;
        }

        .score-row {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 16px 20px;
        }
        .score-pts {
          font-family: 'Bebas Neue', sans-serif;
          font-size: 28px;
          line-height: 1;
          color: var(--green);
          flex-shrink: 0;
          width: 58px;
        }
        .score-label { font-size: 14px; color: #ccc; line-height: 1.5; font-weight: 300; }
        .score-label strong { color: var(--text); font-weight: 600; }

        .star-banner {
          text-align: center;
          padding: 44px 28px;
          border: 1px solid rgba(29,185,84,0.25);
          border-radius: 20px;
          background:
            radial-gradient(ellipse at 50% -20%, rgba(29,185,84,0.12) 0%, transparent 60%),
            var(--surface);
        }

        .link-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          border-radius: 999px;
          border: 1.5px solid rgba(29,185,84,0.35);
          background: rgba(29,185,84,0.06);
          color: var(--green);
          font-family: 'Outfit', sans-serif;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
          /* The footer's "What's new" is a <button> in the same row as the
             mailto <a>. Buttons don't inherit either of these. */
          cursor: pointer;
          line-height: 1.2;
          transition: border-color 0.15s, background 0.15s, transform 0.1s;
        }
        .link-btn:hover {
          border-color: var(--green);
          background: rgba(29,185,84,0.12);
          transform: translateY(-1px);
        }

        .waveform-wrap {
          position: fixed;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }
        .waveform-inner {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 256px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          gap: 3px;
          opacity: 0.06;
        }
        .waveform-bar {
          width: 3px;
          background: var(--green);
          border-radius: 2px 2px 0 0;
          animation: waveform 2.4s ease-in-out infinite alternate;
        }
        @keyframes waveform {
          from { transform: scaleY(0.4); }
          to { transform: scaleY(1); }
        }

        .fade-in {
          opacity: 0;
          transform: translateY(16px);
          animation: fadeUp 0.5s ease forwards;
        }
        .fade-in-1 { animation-delay: 0.05s; }
        .fade-in-2 { animation-delay: 0.15s; }
        .fade-in-3 { animation-delay: 0.25s; }
        .fade-in-4 { animation-delay: 0.35s; }
        .fade-in-5 { animation-delay: 0.45s; }
        .fade-in-6 { animation-delay: 0.55s; }

        .taste-card-highlight {
          display: flex;
          gap: 16px;
          align-items: flex-start;
          padding: 22px 24px;
        }
        .taste-card-emoji { font-size: 24px; flex-shrink: 0; }
        @keyframes fadeUp {
          to { opacity: 1; transform: translateY(0); }
        }

        .noise-overlay {
          position: fixed;
          inset: 0;
          pointer-events: none;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
          opacity: 0.025;
        }
      `}</style>

      <div className="noise-overlay" aria-hidden />
      <WaveformBg />

      {/* Radial glow top-center */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          top: "-20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "600px",
          height: "400px",
          background: "radial-gradient(ellipse at center, rgba(29,185,84,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <main
        lang={CONTENT_LANG[locale]}
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: "72px 20px 48px",
          position: "relative",
        }}
      >
        <div style={{ width: "100%", maxWidth: "760px", display: "flex", flexDirection: "column", gap: "72px" }}>
          {/* Hero */}
          <header className="fade-in fade-in-1" style={{ textAlign: "center" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "12px" }}>
              <span style={{ color: "#1DB954", display: "inline-flex" }}>
                <SpotifyIcon />
              </span>
              <span style={{ fontSize: "13px", fontWeight: 500, color: "#777", letterSpacing: "0.08em" }}>
                {copy.kicker}
              </span>
            </div>
            {/* The wordmark stays as big as it was, but it is not the heading.
                This page used the homepage's brand-only <h1>, which gave two
                URLs the same h1 and gave this one an h1 that was not its
                topic; the h1 is now the page's own title, the phrase its
                <title> and HowTo schema are already about. The homepage keeps
                its brand h1 — it is the brand's page. */}
            <p className="hero-title" style={{ margin: 0 }}>GuessSong</p>
            <h1 style={{ fontSize: "clamp(20px, 3.4vw, 26px)", fontWeight: 600, color: "#f0f0f0", marginTop: "18px", lineHeight: 1.3 }}>
              {copy.h1}
            </h1>
            <p style={{ color: "#999", fontSize: "17px", marginTop: "12px", fontWeight: 300, maxWidth: "520px", marginLeft: "auto", marginRight: "auto", lineHeight: 1.6 }}>
              {copy.intro}
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap", marginTop: "28px" }}>
              <Link href="/" className="cta-primary">
                {copy.play}
              </Link>
            </div>
          </header>

          {/* How it works */}
          <section className="fade-in fade-in-2">
            <p className="eyebrow" style={{ marginBottom: "8px" }}>{copy.how.eyebrow}</p>
            <h2 className="section-title" style={{ marginBottom: "24px" }}>{copy.how.title}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "12px" }}>
              {copy.steps.map((step, i) => (
                <div key={STEP_NUMS[i]} className="card step-card">
                  <span className="step-num">{STEP_NUMS[i]}</span>
                  <div>
                    <p className="step-title">{step.title}</p>
                    <p className="step-desc">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Mixed Playlist Mode */}
          <section className="fade-in fade-in-3">
            <p className="eyebrow" style={{ marginBottom: "8px" }}>{copy.mixed.eyebrow}</p>
            <h2 className="section-title" style={{ marginBottom: "12px" }}>{copy.mixed.title}</h2>
            <p style={{ color: "#999", fontSize: "14px", fontWeight: 300, lineHeight: 1.6, marginBottom: "24px", maxWidth: "560px" }}>
              {copy.mixed.body}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px", marginBottom: "12px" }}>
              {copy.mixed.collect.map((m, i) => (
                <div key={m.title} className="card feature-card">
                  <div className="feature-emoji" aria-hidden>{COLLECT_EMOJI[i]}</div>
                  <p className="feature-title">{m.title}</p>
                  <p className="feature-desc">{m.desc}</p>
                </div>
              ))}
            </div>
            <div className="card taste-card-highlight">
              <div className="taste-card-emoji" aria-hidden>🎴</div>
              <div>
                <p className="step-title" style={{ marginBottom: "4px" }}>{copy.mixed.tasteTitle}</p>
                <p className="step-desc">{copy.mixed.tasteBody}</p>
              </div>
            </div>
          </section>

          {/* Put them in order — the no-audio game. It is a play style on the
              setup page, so the link goes to `/`, where the pill is. */}
          <section className="fade-in fade-in-3">
            <p className="eyebrow" style={{ marginBottom: "8px" }}>{copy.order.eyebrow}</p>
            <h2 className="section-title" style={{ marginBottom: "12px" }}>{copy.order.title}</h2>
            <p style={{ color: "#999", fontSize: "14px", fontWeight: 300, lineHeight: 1.6, marginBottom: "16px", maxWidth: "560px" }}>
              {copy.order.body}
            </p>
            <Link href="/" className="link-btn">
              {copy.order.link}
            </Link>
          </section>

          {/* Taste Quiz — the one thing here that is not a party. It has its
              own page; `QUIZ_SETUP_HREF` is where that lives. */}
          <section className="fade-in fade-in-3">
            <p className="eyebrow" style={{ marginBottom: "8px" }}>{copy.quiz.eyebrow}</p>
            <h2 className="section-title" style={{ marginBottom: "12px" }}>{copy.quiz.title}</h2>
            <p style={{ color: "#999", fontSize: "14px", fontWeight: 300, lineHeight: 1.6, marginBottom: "16px", maxWidth: "560px" }}>
              {copy.quiz.body}
            </p>
            <Link href={QUIZ_SETUP_HREF} className="link-btn">
              {copy.quiz.link}
            </Link>
          </section>

          {/* Scoring */}
          <section className="fade-in fade-in-4">
            <p className="eyebrow" style={{ marginBottom: "8px" }}>{copy.scoring.eyebrow}</p>
            <h2 className="section-title" style={{ marginBottom: "12px" }}>{copy.scoring.title}</h2>
            <p style={{ color: "#999", fontSize: "14px", fontWeight: 300, lineHeight: 1.6, marginBottom: "20px", maxWidth: "560px" }}>
              {copy.scoring.body}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {copy.scoring.rows.map((row, i) => (
                <div key={SCORE_POINTS[i]} className="card score-row">
                  <span className="score-pts">{SCORE_POINTS[i]}</span>
                  <span className="score-label">
                    <strong>{row.label}</strong> {row.text}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Features */}
          <section className="fade-in fade-in-5">
            <p className="eyebrow" style={{ marginBottom: "8px" }}>{copy.features.eyebrow}</p>
            <h2 className="section-title" style={{ marginBottom: "24px" }}>{copy.features.title}</h2>
            <div className="feature-grid">
              {copy.features.cards.map((f, i) => (
                <div key={f.title} className="card feature-card">
                  <div className="feature-emoji" aria-hidden>{FEATURE_EMOJI[i]}</div>
                  <p className="feature-title">{f.title}</p>
                  <p className="feature-desc">{f.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Guides */}
          <section className="fade-in fade-in-6">
            <p className="eyebrow" style={{ marginBottom: "8px" }}>{copy.guides.eyebrow}</p>
            <h2 className="section-title" style={{ marginBottom: "12px" }}>{copy.guides.title}</h2>
            <p style={{ color: "#999", fontSize: "14px", fontWeight: 300, lineHeight: 1.6, marginBottom: "20px", maxWidth: "560px" }}>
              {copy.guides.body}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px" }}>
              {guides.map((guide) => (
                <Link key={guide.slug} href={guidePath(guide.slug, locale)} className="card feature-card" style={{ textDecoration: "none" }}>
                  <p className="feature-title">{guide.navTitle}</p>
                  <p className="feature-desc">{guide.description}</p>
                </Link>
              ))}
            </div>
          </section>

          {/* Star CTA */}
          <section className="fade-in fade-in-6">
            <div className="star-banner">
              <div style={{ display: "inline-flex", color: "#ffd75e", marginBottom: "14px" }}>
                <svg viewBox="0 0 24 24" fill="currentColor" width="32" height="32" aria-hidden>
                  <path d="M12 2l2.955 6.09 6.72.885-4.914 4.665 1.233 6.66L12 17.085 6.006 20.3l1.233-6.66L2.325 8.975l6.72-.885L12 2z" />
                </svg>
              </div>
              <h2 className="section-title" style={{ marginBottom: "10px" }}>{copy.star.title}</h2>
              <p style={{ color: "#999", fontSize: "14px", fontWeight: 300, lineHeight: 1.6, maxWidth: "440px", margin: "0 auto 24px" }}>
                {copy.star.body}
              </p>
              <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="cta-primary">
                  <GitHubIcon size={18} />
                  {copy.star.button}
                </a>
              </div>
            </div>
          </section>

          <SiteFooter locale={locale} />
        </div>
      </main>
    </>
  );
}
