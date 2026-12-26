// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // Chrome
  skipContent:'Skip to content',
  brandName:'Remove AI Label',
  menuLabel:'Menu',
  navContact:'Contact',
  headerCta:'Remove a label',
  checked:'Last checked',

  // Pricing
  perMonth:'/ month',
  periodMonth:'Monthly',
  periodYear:'Yearly',
  periodLabel:'Billing period',
  faqTitle:'Questions',

  // The tool: input
  dropPhoto:'Drop your photo here',
  dropMovie:'Drop your video here',
  pickPhoto:'Choose a photo',
  pickMovie:'Choose a video',replace:'Choose another file',
  photoHint:'JPEG, PNG or WebP, up to 100 MB. Nothing leaves this browser tab.',
  movieHint:'MP4 or MOV, up to 100 MB. Nothing leaves this browser tab.',
  notReadyPhoto:'Add a photo first',
  notReadyMovie:'Add a video first',
  stripVerb:'Strip & re-check',
  receiptReady:'Ready to strip',

  // The tool: checklist and wait
  carrying:'What the file carries',
  removeNote:'Everything checked is stripped from the clean copy. Uncheck a block to keep it.',
  removed:'Removed',
  kept:'Kept',
  step1:'Reading the file',
  step2:'Writing the clean copy',
  step3:'Re-checking the copy',
  workingLabel:'Stripping the metadata',

  // The tool: result
  zeroLeft:'AI metadata blocks left',
  stampLabel:'Verified locally',
  taken:'Taken out',
  nothingTaken:'Nothing needed taking out.',
  noneFound:'This file carries none of the metadata blocks this tool looks for — the clean copy is the file itself.',
  saveClean:'Download the clean copy',
  again:'Clean another file',
  feedback:'Something look off? Tell the owner.',

  // The tool: errors
  badFile:'Could not read this file. Photos work as JPEG, PNG or WebP; videos as MP4 or MOV.',
  badTypeVideo:'That is not an MP4 or MOV. Photos are cleaned on the home tool.',
  tooBig:'That file is over 100 MB — try a smaller file.',

  // The sample
  sampleLabel:'Try it on the sample',
  sampleAlt:'Sample photo carrying AI metadata blocks',
  samplePhotoCaption:'A sample photo carrying XMP and EXIF blocks, written the way phones and generators write them. The sample stays local too.',
  sampleMovieCaption:'A sample MP4 carrying an XMP block inside its container.',

  // Contact form
  emailLabel:'Your email address',
  messageLabel:'What happened, and what you expected',
  submitLabel:'Send your message',
  sending:'Sending…',
  sent:'Message sent — you will get an answer at the address you left.',
  failed:'Your message could not be stored just now — please try again in a moment.',
  badEmail:'That does not look like an email address.',
  badMessage:'Say a little more about what happened — a sentence is enough.',
  notReadyContact:'Write your message first',
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 *  for that market, not translated word for word: its examples, units and
 *  genres are the ones its visitors know. A key left out shows the primary
 *  text, which QA reports on that locale's pages. */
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
