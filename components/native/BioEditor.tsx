"use client";

// The tool itself: a plain bio draft in, one chosen style out, live on every
// keystroke. Styling is plain Unicode recomputed locally — nothing uploads.
// The paste-back check (under More options) compares what the visitor brings
// back from their profile editor with what the tool produced and names any
// changed characters instead of calling the paste wrong.
import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Field, Fields, PrimaryAction, ToolFrame } from "@/components/Layout";
import { formatMessage, type UiStrings } from "@/lib/ui-strings";

type BioStyle = "light-symbols" | "dots-only" | "plain";
type BioPlatform = "instagram" | "tiktok" | "discord" | "x";

const SAMPLE_DRAFT = "tea first, sketchbooks always, probably reading right now";
const INSTAGRAM_PLANNING_LIMIT = 150;

// One emoji per line: the first rule that matches the line wins, so the same
// draft always styles the same way, and any line keeps its emoji across edits.
const EMOJI_RULES: Array<[RegExp, string]> = [
  [/sketchbook|journal|notebook|diary|book|read|librar|poetry|poem/i, "📚"],
  [/art|draw|paint|sketch|doodle|illustrat|craft|crochet|knit/i, "🎨"],
  [/guitar|piano|vinyl|playlist|spotify|music|song|sing|bass|drum/i, "🎧"],
  [/espresso|latte|coffee|cafe|barista/i, "☕"],
  [/tea|matcha|chai|oolong/i, "🍵"],
  [/plant|garden|leaf|fern|flower|forest|nature|hike/i, "🌿"],
  [/cat|kitten|meow|kitty/i, "🐱"],
  [/dog|puppy|pup\b|woof/i, "🐶"],
  [/code|dev|program|debug|linux|typescript|python/i, "💻"],
  [/writ|poet|prose|story|novel|script/i, "✍️"],
  [/run|jog|gym|lift|yoga|pilates|swim|cycl|bike/i, "🏃"],
  [/game|gaming|xbox|playstation|nintendo|ttrpg/i, "🎮"],
  [/photo|camera|film|35mm|analog/i, "📷"],
  [/travel|wander|trip|road|explore|map/i, "✈️"],
  [/cook|bake|kitchen|recipe|ramen|pasta|sourdough|food/i, "🍳"],
  [/night|moon|star|sleep|dream|insomnia/i, "🌙"],
  [/sun|sunrise|morning|golden hour/i, "☀️"],
  [/ocean|sea|surf|beach|tide|lake|river/i, "🌊"],
  [/rain|storm|cloud|fog|mist/i, "🌧️"],
  [/pen|ink|fountain|stationery|washi/i, "🖊️"],
];
const FALLBACK_EMOJI = ["✨", "🌿", "🌙", "☕"];

function fallbackEmoji(line: string): string {
  let hash = 0;
  for (let i = 0; i < line.length; i += 1) hash = (hash * 31 + line.charCodeAt(i)) >>> 0;
  return FALLBACK_EMOJI[hash % FALLBACK_EMOJI.length];
}

function emojiFor(line: string): string {
  for (const [pattern, emoji] of EMOJI_RULES) if (pattern.test(line)) return emoji;
  return fallbackEmoji(line);
}

// Commas become middle dots between clauses; a comma inside a number (1,000)
// stays a comma.
const DIGIT_COMMA = "\u0001";
function dotJoinLine(line: string): string {
  return line
    .replace(/(\d),(\d)/g, `$1${DIGIT_COMMA}$2`)
    .split(/,+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" · ")
    .split(DIGIT_COMMA)
    .join(",");
}

function styleBio(draft: string, style: BioStyle): string {
  if (style === "plain") return draft;
  const out: string[] = [];
  let lastBlank = false;
  for (const rawLine of draft.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      if (out.length > 0 && !lastBlank) {
        out.push("");
        lastBlank = true;
      }
      continue;
    }
    lastBlank = false;
    const joined = dotJoinLine(line);
    out.push(style === "light-symbols" ? `${emojiFor(line)} ${joined}` : joined);
  }
  return out.join("\n");
}

// Profile editors count the way browsers do: one emoji, one dot, one letter —
// each a single grapheme cluster.
let segmentGraphemes: ((text: string) => string[]) | null = null;
function graphemes(text: string): string[] {
  if (!segmentGraphemes) {
    const IntlCtor = Intl as unknown as {
      Segmenter?: new (
        locale?: string,
        options?: { granularity: "grapheme" },
      ) => { segment: (text: string) => Iterable<string> };
    };
    const Segmenter = IntlCtor.Segmenter;
    segmentGraphemes = Segmenter
      ? (value) => Array.from(new Segmenter(undefined, { granularity: "grapheme" }).segment(value))
      : (value) => Array.from(value);
  }
  return segmentGraphemes(text);
}

function describeMismatch(pasted: string, styled: string, t: UiStrings): string {
  if (styled.startsWith(pasted)) {
    const tail = styled.slice(pasted.length);
    return formatMessage(t.pasteDiffersMissingTail, { count: graphemes(tail).length, tail });
  }
  const breaksStyled = (styled.match(/\n/g) ?? []).length;
  const breaksPasted = (pasted.match(/\n/g) ?? []).length;
  if (breaksStyled > breaksPasted && pasted.replace(/\n/g, "") === styled.replace(/\n/g, "")) {
    return formatMessage(t.pasteDiffersMissingBreaks, { count: breaksStyled - breaksPasted });
  }
  const pastedParts = graphemes(pasted);
  const styledParts = graphemes(styled);
  let start = 0;
  while (start < pastedParts.length && start < styledParts.length && pastedParts[start] === styledParts[start]) start += 1;
  let endPasted = pastedParts.length;
  let endStyled = styledParts.length;
  while (endPasted > start && endStyled > start && pastedParts[endPasted - 1] === styledParts[endStyled - 1]) {
    endPasted -= 1;
    endStyled -= 1;
  }
  const flatten = (value: string) => value.replace(/\n/g, "⏎").slice(0, 24);
  return formatMessage(t.pasteDiffersChanged, {
    from: start + 1,
    to: Math.max(endPasted, endStyled),
    styled: flatten(styledParts.slice(start, endStyled).join("")),
    pasted: flatten(pastedParts.slice(start, endPasted).join("")),
  });
}

function loadScript(tag: HTMLTextAreaElement, value: string): void {
  tag.value = value;
}

export default function BioEditor({ t }: { t: UiStrings }): ReactNode {
  const [draft, setDraft] = useState("");
  const [style, setStyle] = useState<BioStyle>("light-symbols");
  const [platform, setPlatform] = useState<BioPlatform>("instagram");
  const [pastedBack, setPastedBack] = useState("");
  const [copied, setCopied] = useState(false);
  const [savedDraft, setSavedDraft] = useState<string | null>(null);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState("");
  const copiedTimer = useRef<number | null>(null);

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
    return () => {
      if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
    };
  }, []);

  const styled = useMemo(() => styleBio(draft, style), [draft, style]);
  const count = useMemo(() => graphemes(styled).length, [styled]);
  const mismatch = useMemo(
    () =>
      draft.trim() && pastedBack.trim() && pastedBack !== styled
        ? describeMismatch(pastedBack, styled, t)
        : null,
    [draft, pastedBack, styled, t],
  );
  const hasResult = draft.trim().length > 0;
  const state: "idle" | "result" | "error" = !hasResult ? "idle" : mismatch ? "error" : "result";
  const overLimit = platform === "instagram" && count > INSTAGRAM_PLANNING_LIMIT;

  useEffect(() => {
    if (!styled) {
      setDownloadUrl("");
      return;
    }
    const url = URL.createObjectURL(new Blob([styled], { type: "text/plain;charset=utf-8" }));
    setDownloadUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [styled]);

  function loadSample() {
    setSavedDraft(draft.trim() ? draft : null);
    setDraft(SAMPLE_DRAFT);
  }

  function restoreDraft() {
    if (savedDraft !== null) setDraft(savedDraft);
    setSavedDraft(null);
  }

  async function copyStyled() {
    if (!styled) return;
    let done = false;
    try {
      await navigator.clipboard.writeText(styled);
      done = true;
    } catch {
      const helper = document.createElement("textarea");
      loadScript(helper, styled);
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      try {
        done = document.execCommand("copy");
      } catch {
        done = false;
      }
      helper.remove();
    }
    if (done) {
      setCopied(true);
      if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 2400);
    }
  }

  async function shareStyled() {
    if (!styled) return;
    try {
      await navigator.share({ title: t.shareTitle, text: styled });
    } catch {
      // The visitor closed the share sheet; nothing to do.
    }
  }

  function onSubmitPasted(event: FormEvent<HTMLDetailsElement>) {
    setOptionsOpen((event.currentTarget as HTMLDetailsElement).open);
  }

  return (
    <ToolFrame
      id="bio-editor"
      label={t.toolLabel}
      state={state}
      error={mismatch ? "paste_mismatch" : undefined}
      input={
        <div className="ab-inputs">
          <Field label={t.draftLabel} htmlFor="ab-draft">
            <textarea
              id="ab-draft"
              data-tool-input="draft"
              className="ab-input"
              rows={5}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={t.draftPlaceholder}
            />
          </Field>
          <div className="ab-sample-row">
            <button type="button" className="ss-secondary ab-sample" data-shipsite-sample onClick={loadSample}>
              {t.sample}
            </button>
            {savedDraft !== null ? (
              <button type="button" className="ss-secondary ab-sample" onClick={restoreDraft}>
                {t.restore}
              </button>
            ) : null}
          </div>
          <Fields columns={2}>
            <Field label={t.styleLabel} htmlFor="ab-style">
              <select
                id="ab-style"
                data-tool-input="style"
                className="ab-input"
                value={style}
                onChange={(event) => setStyle(event.target.value as BioStyle)}
              >
                <option value="light-symbols">{t.styleLightSymbols}</option>
                <option value="dots-only">{t.styleDotsOnly}</option>
                <option value="plain">{t.stylePlain}</option>
              </select>
            </Field>
            <Field label={t.platformLabel} htmlFor="ab-platform">
              <select
                id="ab-platform"
                data-tool-input="platform"
                className="ab-input"
                value={platform}
                onChange={(event) => setPlatform(event.target.value as BioPlatform)}
              >
                <option value="instagram">{t.platformInstagram}</option>
                <option value="tiktok">{t.platformTikTok}</option>
                <option value="discord">{t.platformDiscord}</option>
                <option value="x">{t.platformX}</option>
              </select>
            </Field>
          </Fields>
          <details
            className="ss-tool-more"
            open={optionsOpen || pastedBack.trim().length > 0}
            onToggle={onSubmitPasted}
          >
            <summary>{t.moreOptions}</summary>
            <div className="ab-options">
              <Field label={t.pasteBackLabel} htmlFor="ab-paste-back">
                <textarea
                  id="ab-paste-back"
                  data-tool-input="pastedBack"
                  className="ab-input"
                  rows={3}
                  value={pastedBack}
                  onChange={(event) => setPastedBack(event.target.value)}
                  placeholder={t.pasteBackPlaceholder}
                />
              </Field>
              <p className="ab-hint">{t.pasteBackHint}</p>
              {pastedBack.trim() && !mismatch ? (
                <p className="ab-verdict" data-verdict="match" role="status">
                  {t.pasteMatches}
                </p>
              ) : null}
              {mismatch ? (
                <p className="ab-verdict" data-verdict="differs" role="alert">
                  {formatMessage(t.pasteDiffers, { detail: mismatch })}
                </p>
              ) : null}
            </div>
          </details>
        </div>
      }
      result={
        <div className="ab-result" data-tool-output data-state={state}>
          <p className="ab-result-label">{t.styledLabel}</p>
          <div className="ab-preview" data-state={styled ? "filled" : "empty"}>
            <div className="ab-preview-head">
              <span className="ab-preview-avatar" aria-hidden="true" />
              <span className="ab-preview-name">{t.profileName}</span>
            </div>
            <div className="ab-preview-text">{styled || t.styledEmpty}</div>
          </div>
          <p className="ab-preview-caption">{t.previewCaption}</p>
          <div className="ab-count-row">
            <p className="ab-count" aria-live="polite" data-over={overLimit ? "true" : undefined}>
              {platform === "instagram"
                ? formatMessage(t.countOfLimit, { count, limit: INSTAGRAM_PLANNING_LIMIT })
                : formatMessage(t.countOnly, { count })}
            </p>
            {platform === "instagram" ? (
              <div className={overLimit ? "ab-ribbon ab-ribbon-over" : "ab-ribbon"} aria-hidden="true">
                <span
                  style={{ inlineSize: `${Math.min(100, Math.round((count / INSTAGRAM_PLANNING_LIMIT) * 100))}%` }}
                />
              </div>
            ) : null}
          </div>
          <p className="ab-hint">{t.countNote}</p>
          <div className="ab-actions">
            <PrimaryAction onClick={copyStyled} disabled={!styled} hint={!styled ? t.copyHint : undefined}>
              {copied ? t.copied : t.copy}
            </PrimaryAction>
            <a
              className="ss-secondary ab-action"
              href={downloadUrl}
              download="styled-bio.txt"
              aria-disabled={!downloadUrl}
              onClick={(event) => {
                if (!downloadUrl) event.preventDefault();
              }}
            >
              {t.download}
            </a>
            {canShare ? (
              <button type="button" className="ss-secondary ab-action" onClick={shareStyled} disabled={!styled}>
                {t.share}
              </button>
            ) : null}
          </div>
        </div>
      }
    />
  );
}
