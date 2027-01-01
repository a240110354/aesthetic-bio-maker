// The words the site's own code writes for a visitor — every label, state,
// error and aria-label outside the approved copy in content/*.json. A page
// passes uiStringsFor(language) to its client tools as props; a client
// component never imports lib/site-config to reach for words.
// primary: Record<string, string> — the primary language's own words.

const primary = {
  // Shared chrome
  skipToContent: "Skip to content",
  menu: "Menu",

  // Bio editor (the home tool)
  toolLabel: "Bio editor",
  draftLabel: "Your bio draft",
  draftPlaceholder: "Paste your draft, e.g. tea first, sketchbooks always, probably reading right now",
  styleLabel: "Style",
  styleLightSymbols: "Light symbols",
  styleDotsOnly: "Dots only",
  stylePlain: "Plain",
  platformLabel: "Platform",
  platformInstagram: "Instagram",
  platformTikTok: "TikTok",
  platformDiscord: "Discord",
  platformX: "X",
  moreOptions: "More options",
  pasteBackLabel: "Check what you paste back",
  pasteBackPlaceholder: "Paste the styled bio back here, exactly as you saved or sent it",
  pasteBackHint: "After you paste the styled text into a profile, bring it back here — the tool tells you whether a save or a send changed it.",
  styledLabel: "Styled bio",
  styledEmpty: "Paste your draft — the styled version appears here as you type.",
  profileName: "Your name",
  previewCaption: "As it sits in a profile",
  countOfLimit: "{count} of {limit} characters",
  countOnly: "{count} characters",
  countNote: "Counted the way profile editors count: one emoji or one dot is one character.",
  copy: "Copy",
  copied: "Copied",
  download: "Download .txt",
  share: "Share",
  shareTitle: "My styled bio",
  copyHint: "Type or paste a draft to get a styled bio.",
  sample: "Try the sample draft",
  restore: "Restore my draft",
  pasteMatches: "The pasted text matches the styled bio exactly. It will sit in the profile field the way it reads here.",
  pasteDiffers: "The pasted text differs from the styled bio: {detail}",
  pasteDiffersMissingTail: "the last {count} characters are missing (…{tail})",
  pasteDiffersMissingBreaks: "{count} line breaks were lost in the paste",
  pasteDiffersChanged: "characters {from}–{to} changed (styled “{styled}”, pasted “{pasted}”)",

  // Contact form
  contactFormLabel: "Message form",
  contactEmail: "Your reply address",
  contactMessage: "Your message",
  contactSend: "Send the message",
  contactSending: "Sending…",
  contactSent: "Message sent. A reply usually comes within a few days.",
  contactFixEmail: "Add an address we can reply to.",
  contactFixMessage: "Write a few words about what went wrong or what you need.",
  contactRateLimited: "Too many messages from your network just now — try again a little later.",
  contactFailed: "The message did not send. Check your connection and try again.",
  contactTooLong: "That message is too long to send in one go — split it into two.",
  contactFormHeading: "Send a message",

  // Home limits table
  statusWorking: "Working",
  statusUnconfirmed: "Unconfirmed",
  tableChecked: "Table checked {date}.",

  // Page furniture
  faqHeading: "Frequently asked questions",
  backToTool: "Back to the editor",
} satisfies Record<string, string>;

export type UiStrings = typeof primary;

const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
