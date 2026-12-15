// @vitest-environment node
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  QUIZ_COPY,
  builtShorterNote,
  fillCopy,
  hintPlayingFor,
  introBodyFor,
  lyricFallbackNote,
  ogDescriptionFor,
  promptFor,
  quizCardCopy,
  quizDocTitle,
  ownerClipboardText,
  ownerShareText,
  panelCaption,
  quizTitle,
  formatQuizDate,
  hintWord,
  relativeTime,
  takerShareText,
  type QuizCopy,
} from "@/lib/quiz-copy";

/**
 * What the owner's side of the quiz says: the sentence that goes out with
 * the link, the panel's caption, the form, and the preview.
 *
 * `tests/quiz.test.ts` holds the table to its two general rules — the same
 * placeholders in both languages, no English in the Chinese half — for every
 * key, these included. This file is the rules that are about particular
 * sentences: what each has to say, and what it must never print.
 */

const LOCALES = ["en", "zh"] as const;
const URL = "https://www.guessong.app/q/ABC234";

/** Nothing a reader would see as a bug: an unfilled slot, or a value that was never a word. */
function expectClean(text: string, label: string) {
  expect(text, label).not.toMatch(/\{\w+\}/);
  expect(text, label).not.toMatch(/undefined|null|NaN/);
  expect(text.trim(), label).toBe(text);
  expect(text, label).not.toMatch(/\s{2,}/);
  expect(text.length, label).toBeGreaterThan(0);
}

describe("ownerShareText", () => {
  it("names the owner and the length when it has both", () => {
    expect(ownerShareText(QUIZ_COPY.en, { ownerName: "Wayn", playlistName: "Late nights", questionCount: 10 })).toBe(
      "How well do you know Wayn's music taste? 10 questions."
    );
    expect(ownerShareText(QUIZ_COPY.zh, { ownerName: "Wayn", playlistName: "Late nights", questionCount: 10 })).toBe(
      "你有多懂 Wayn 的音樂品味？共 10 題。"
    );
    expect(ownerShareText(QUIZ_COPY.en, { ownerName: null, playlistName: "Late nights", questionCount: 20 })).toBe(
      'How well do you know the "Late nights" playlist? 20 questions.'
    );
  });

  it("says less, never 'null questions', for a quiz whose length this device did not keep", () => {
    // `LastQuiz.questionCount` is null on an entry written before it was
    // stored, and the panel drawn from that entry has a Send button. The
    // sentence is about to go to the owner's friends.
    for (const locale of LOCALES) {
      const copy = QUIZ_COPY[locale];
      const named = ownerShareText(copy, { ownerName: "Wayn", playlistName: "Late nights", questionCount: null });
      expect(named, locale).toBe(quizTitle(copy, "Wayn"));
      expect(named, locale).toContain("Wayn");
      expectClean(named, locale);

      const unnamed = ownerShareText(copy, { ownerName: null, playlistName: "Late nights", questionCount: null });
      expect(unnamed, locale).toContain("Late nights");
      expectClean(unnamed, locale);

      // Neither name: an entry somebody edited. Still a sentence.
      const bare = ownerShareText(copy, { ownerName: null, playlistName: "", questionCount: null });
      expect(bare, locale).toBe(copy.introTitlePlaylist);
      expectClean(bare, locale);

      for (const text of [named, unnamed, bare]) expect(text, locale).not.toMatch(/\d/);
    }
  });

  it("is the counted sentence minus its count — the bare form does not drift from the full one", () => {
    // Two strings that say the same thing are two chances for one to be
    // reworded alone. The bare playlist sentence is a prefix of the full one.
    for (const locale of LOCALES) {
      const copy = QUIZ_COPY[locale];
      const full = fillCopy(copy.ownerShareTextPlaylist, { playlist: "P", count: 10 });
      const bare = fillCopy(copy.ownerShareTextPlaylistBare, { playlist: "P" });
      expect(full.startsWith(bare), locale).toBe(true);
      const owned = fillCopy(copy.ownerShareTextOwner, { owner: "W", count: 10 });
      expect(owned.startsWith(quizTitle(copy, "W")), locale).toBe(true);
    }
  });
});

describe("ownerClipboardText", () => {
  it("is the sentence, a space, and the link — the shape the taker's share has always copied", () => {
    for (const locale of LOCALES) {
      const copy = QUIZ_COPY[locale];
      for (const quiz of [
        { ownerName: "Wayn", playlistName: "Late nights", questionCount: 10 },
        { ownerName: null, playlistName: "Late nights", questionCount: 30 },
        { ownerName: "Wayn", playlistName: "Late nights", questionCount: null },
        { ownerName: null, playlistName: "", questionCount: null },
      ]) {
        const text = ownerClipboardText(copy, quiz, URL);
        expect(text, locale).toBe(`${ownerShareText(copy, quiz)} ${URL}`);
        // The link is last and whole, so a chat app still finds and unfurls it.
        expect(text.endsWith(` ${URL}`), locale).toBe(true);
        expect(text.match(/https?:\/\//g), locale).toHaveLength(1);
        expectClean(text, locale);
      }
      // The same composition as the taker's, which the owner's used to lack.
      const taker = takerShareText(copy, { ownerName: "Wayn", playlistName: "P" }, { correct: 7, total: 10 });
      expect(`${taker} ${URL}`.endsWith(` ${URL}`)).toBe(true);
    }
  });

  it("is never the bare address", () => {
    for (const locale of LOCALES) {
      const text = ownerClipboardText(QUIZ_COPY[locale], { ownerName: null, playlistName: "", questionCount: null }, URL);
      expect(text, locale).not.toBe(URL);
      expect(text.length, locale).toBeGreaterThan(URL.length + 5);
    }
  });
});

describe("panelCaption", () => {
  it("gives the count when there is one and a caption without a number when there is not", () => {
    for (const locale of LOCALES) {
      const copy = QUIZ_COPY[locale];
      expect(panelCaption(copy, 20), locale).toBe(fillCopy(copy.panelQuestionsFrom, { count: 20 }));
      expect(panelCaption(copy, 20), locale).toContain("20");
      const unknown = panelCaption(copy, null);
      expect(unknown, locale).toBe(copy.panelQuizFrom);
      expectClean(unknown, locale);
      expect(unknown, locale).not.toMatch(/\d/);
    }
  });
});

describe("builtShorterNote", () => {
  it("says what was asked and what the playlist allowed, in both languages", () => {
    for (const locale of LOCALES) {
      const copy = QUIZ_COPY[locale];
      const note = builtShorterNote(copy, 12, 50);
      expect(note, locale).toBe(fillCopy(copy.panelBuiltShorter, { count: 12, requested: 50 }));
      expect(note, locale).toContain("12");
      expect(note, locale).toContain("50");
      expectClean(note ?? "", locale);
    }
  });

  it("says nothing when the quiz is as long as asked, longer, or the request is unknown", () => {
    for (const locale of LOCALES) {
      const copy = QUIZ_COPY[locale];
      expect(builtShorterNote(copy, 20, 20), locale).toBeNull();
      expect(builtShorterNote(copy, 20, 10), locale).toBeNull();
      // A quiz recalled from an earlier visit: no requested count was kept.
      expect(builtShorterNote(copy, 10, null), locale).toBeNull();
      expect(builtShorterNote(copy, null, 20), locale).toBeNull();
    }
  });

  it("is what the panel renders, from the count the create page submitted", () => {
    const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
    const panel = read("components/quiz-panel.tsx");
    expect(panel).toMatch(/builtShorterNote\(copy, questionCount, requestedCount\)/);
    expect(panel).toMatch(/className="quiz-panel-note"/);
    // Caption, then the name, then the note — the note explains the caption.
    expect(panel.indexOf("panelCaption(copy, questionCount)")).toBeLessThan(panel.indexOf("{playlistName}"));
    expect(panel.indexOf("{playlistName}")).toBeLessThan(panel.indexOf('className="quiz-panel-note"'));
    const create = read("app/quiz/quiz-create.tsx");
    expect(create).toMatch(/requestedCount: questionCount/);
    expect(create).toMatch(/requestedCount=\{createdQuiz\?\.requestedCount \?\? null\}/);
  });
});

describe("the sentences that have one job each", () => {
  const each = (check: (copy: QuizCopy, locale: (typeof LOCALES)[number]) => void) => {
    for (const locale of LOCALES) check(QUIZ_COPY[locale], locale);
  };

  it("tells the owner both things about a preview: not saved, and not shown", () => {
    // An owner's two worries, and a sentence that drops either leaves one.
    expect(QUIZ_COPY.en.previewIntro).toMatch(/aren't saved/);
    expect(QUIZ_COPY.en.previewIntro).toMatch(/leaderboard/);
    expect(QUIZ_COPY.zh.previewIntro).toMatch(/不會存/);
    expect(QUIZ_COPY.zh.previewIntro).toMatch(/排行榜/);
    expect(QUIZ_COPY.en.previewResultNote).toMatch(/wasn't saved/);
    expect(QUIZ_COPY.en.previewResultNote).toMatch(/friends/);
    expect(QUIZ_COPY.zh.previewResultNote).toMatch(/沒有存/);
    expect(QUIZ_COPY.zh.previewResultNote).toMatch(/朋友/);
  });

  it("does not tell a previewing owner the board is full", () => {
    // Both are "not recorded"; they are not the same reason.
    each((copy, locale) => {
      expect(copy.previewResultNote, locale).not.toBe(copy.boardFull);
    });
    expect(QUIZ_COPY.en.previewResultNote).not.toMatch(/full/i);
    expect(QUIZ_COPY.zh.previewResultNote).not.toMatch(/滿/);
  });

  it("says, under the length picker, who answers and which lengths get finished", () => {
    expect(QUIZ_COPY.en.createLengthNote).toMatch(/friends/i);
    expect(QUIZ_COPY.en.createLengthNote).toMatch(/short/i);
    expect(QUIZ_COPY.en.createLengthNote).toMatch(/finish/i);
    expect(QUIZ_COPY.zh.createLengthNote).toMatch(/朋友/);
    expect(QUIZ_COPY.zh.createLengthNote).toMatch(/少/);
    expect(QUIZ_COPY.zh.createLengthNote).toMatch(/做完/);
    // A sentence, not a number: the default is being measured and the note
    // must not name one that a later change to it would make false.
    each((copy, locale) => expect(copy.createLengthNote, locale).not.toMatch(/\d/));
  });

  it("fills the form's two templated lines without a slot left over", () => {
    each((copy, locale) => {
      const label = fillCopy(copy.createCustomCountLabel, { min: 10, max: 50 });
      expect(label, locale).toContain("10");
      expect(label, locale).toContain("50");
      expectClean(label, locale);
      // The title preview wraps the friend's own title string, so what the
      // owner reads under the name box is what the friend will read.
      for (const owner of ["Wayn", "…"]) {
        const preview = fillCopy(copy.createTitlePreview, { title: fillCopy(copy.introTitleOwner, { owner }) });
        expect(preview, locale).toContain(quizTitle(copy, owner));
        expect(preview, locale).not.toMatch(/\{\w+\}/);
      }
    });
  });

  it("words the two create buttons differently, and the second as a second link", () => {
    each((copy, locale) => {
      expect(copy.createButton, locale).not.toBe(copy.createAgainButton);
    });
    expect(QUIZ_COPY.en.createAgainButton).toMatch(/new/i);
    expect(QUIZ_COPY.zh.createAgainButton).toMatch(/新|再/);
  });

  it("names the preview as one on the panel, in words that are not the results link's", () => {
    each((copy, locale) => {
      expect(copy.panelPreviewLink, locale).not.toBe(copy.panelBoardLink);
      expect(copy.previewStart, locale).not.toBe(copy.startButton);
    });
    expect(QUIZ_COPY.en.panelPreviewLink).toBe("Preview your quiz →");
  });
});

describe("a lyric quiz says so everywhere the duel's rule would be", () => {
  it("picks the lyric sentence for a lyric quiz and the duel's otherwise, in both languages", () => {
    for (const locale of LOCALES) {
      const copy = QUIZ_COPY[locale];
      expect(introBodyFor(copy, "lyric")).toBe(copy.introBodyLyric);
      expect(introBodyFor(copy, "title")).toBe(copy.introBody);
      expect(introBodyFor(copy, undefined)).toBe(copy.introBody);
      expect(ogDescriptionFor(copy, "lyric")).toBe(copy.ogDescriptionLyric);
      expect(ogDescriptionFor(copy, undefined)).toBe(copy.ogDescription);
      expect(hintPlayingFor(copy, "lyric")).toBe(copy.hintPlayingLyric);
      expect(hintPlayingFor(copy, "title")).toBe(copy.hintPlaying);
      expectClean(promptFor(copy, "lyric", "Wayn"), `${locale} prompt owner`);
      expect(promptFor(copy, "lyric", "Wayn")).toContain("Wayn");
      expect(promptFor(copy, "lyric", null)).toBe(copy.promptLyricPlaylist);
      expect(promptFor(copy, "title", null)).toBe(copy.promptPlaylist);
      expect(panelCaption(copy, 10, "lyric")).toBe(fillCopy(copy.panelLyricQuestionsFrom, { count: 10 }));
      expect(panelCaption(copy, 10, "title")).toBe(fillCopy(copy.panelQuestionsFrom, { count: 10 }));
    }
  });

  it("never tells a lyric taker the right answer is 'the one in the playlist' — both are", () => {
    for (const locale of LOCALES) {
      const copy = QUIZ_COPY[locale];
      for (const text of [copy.introBodyLyric, copy.ogDescriptionLyric, copy.ogRuleLyric, copy.hintPlayingLyric, copy.promptLyricPlaylist]) {
        expect(text, text).not.toMatch(/in the playlist|在歌單裡/);
      }
    }
  });

  it("puts the lyric label and rule on the card, and keeps the title", () => {
    const peek = { locale: "en" as const, ownerName: "Wayn", playlistName: "Late nights", questionCount: 10 };
    const lyric = quizCardCopy({ ...peek, kind: "lyric" });
    const duel = quizCardCopy(peek);
    expect(lyric.label).toBe(QUIZ_COPY.en.ogQuizLabelLyric);
    expect(lyric.pills).toEqual([QUIZ_COPY.en.ogRuleLyric]);
    expect(lyric.title).toBe(duel.title);
    expect(duel.pills).toEqual([QUIZ_COPY.en.ogRule]);
  });

  it("notes a fall back only when lyrics were asked for and the duel was built", () => {
    const copy = QUIZ_COPY.zh;
    expect(lyricFallbackNote(copy, "title", "lyric")).toBe(copy.panelLyricFallback);
    expect(lyricFallbackNote(copy, "lyric", "lyric")).toBeNull();
    expect(lyricFallbackNote(copy, "title", "title")).toBeNull();
    expect(lyricFallbackNote(copy, "title", null)).toBeNull();
  });
});

describe("every quiz page's tab title follows the reader", () => {
  const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
  const pages = [
    "app/quiz/quiz-create.tsx",
    "app/q/[code]/quiz-client.tsx",
    "app/q/[code]/board/page.tsx",
    "app/q/mine/mine-client.tsx",
  ];

  it("sets document.title through quizDocTitle on all four client pages, never a hand-built suffix", () => {
    for (const page of pages) {
      const source = read(page);
      expect(source, page).toMatch(/document\.title = quizDocTitle\(/);
      expect(source, page).not.toMatch(/\| GuessSong`/);
    }
  });

  it("spells the root layout's title template, so a client title matches a server one", () => {
    expect(read("app/layout.tsx")).toContain('template: "%s | GuessSong"');
    expect(quizDocTitle("x")).toBe("x | GuessSong");
  });

  it("keeps /quiz's English title the one the page is prerendered and ranked with", () => {
    // The form rewrites the tab on mount; in English that must be a no-op.
    expect(QUIZ_COPY.en.createDocTitle).toBe("Spotify Playlist Quiz: Who Knows Your Music Taste?");
    expect(read("app/quiz/page.tsx")).toMatch(/title: QUIZ_COPY\.en\.createDocTitle/);
    expect(read("app/q/mine/page.tsx")).toMatch(/title: QUIZ_COPY\.en\.mineTitle/);
  });

  it("has a Chinese tab title for the create page that is not the English one", () => {
    expect(QUIZ_COPY.zh.createDocTitle).not.toBe(QUIZ_COPY.en.createDocTitle);
    expect(QUIZ_COPY.zh.createDocTitle).toMatch(/[\u4e00-\u9fff]/);
  });
});

describe("the quiz in Portuguese", () => {
  it("has its own plural, date and relative time rather than the English ones", () => {
    expect(hintWord("pt", 1)).toBe("dica");
    expect(hintWord("pt", 2)).toBe("dicas");
    const now = 1_800_000_000_000;
    expect(relativeTime(now - 10_000, "pt", now)).toBe("agora mesmo");
    expect(relativeTime(now - 5 * 60_000, "pt", now)).toBe("há 5 min");
    expect(relativeTime(now - 3 * 3_600_000, "pt", now)).toBe("há 3 h");
    expect(relativeTime(now - 2 * 86_400_000, "pt", now)).toBe("há 2 d");
    expect(formatQuizDate(now, "pt")).not.toBe(formatQuizDate(now, "en"));
  });

  it("reads grammatically with one hint as with several — no fixed plural beside the count", () => {
    expect(fillCopy(QUIZ_COPY.pt.hintsUsedLine, { hints: 1, hintWord: hintWord("pt", 1) })).toBe("Usou 1 dica");
    expect(fillCopy(QUIZ_COPY.pt.hintsUsedLine, { hints: 2, hintWord: hintWord("pt", 2) })).toBe("Usou 2 dicas");
  });

  it("is a language a quiz can be stored and unfurled in, and an unknown one still reads English", async () => {
    const { SITE_LOCALES, siteLocale } = await import("@/lib/error-messages");
    expect([...SITE_LOCALES]).toEqual(["en", "zh", "pt", "es"]);
    expect(siteLocale("pt")).toBe("pt");
    expect(siteLocale("es")).toBe("es");
    expect(siteLocale("zh")).toBe("zh");
    expect(siteLocale("fr")).toBe("en");
    expect(siteLocale(undefined)).toBe("en");
    expect(quizCardCopy({ locale: "pt", ownerName: "Ana", playlistName: "x", questionCount: 10 }).title).toBe(
      "Você conhece mesmo o gosto musical de Ana?"
    );
  });

  it("translates the explainer under the form, step for step", async () => {
    const { QUIZ_ABOUT } = await import("@/lib/quiz-about");
    expect(QUIZ_ABOUT.pt.steps).toHaveLength(QUIZ_ABOUT.en.steps.length);
    expect(QUIZ_ABOUT.pt.faqs).toHaveLength(QUIZ_ABOUT.en.faqs.length);
    expect(QUIZ_ABOUT.pt.howTitle).not.toBe(QUIZ_ABOUT.en.howTitle);
  });
});
