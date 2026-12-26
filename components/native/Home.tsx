import { Fragment } from "react";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { HeroTool, Section, Faq, Points, inline } from "../Layout";
import Cleaner from "./Cleaner";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

/** The page's one drawn moment: three paper hang tags on a line, named for the
 *  blocks a photo carries; the EXIF tag hangs cut loose along a diagonal —
 *  the same tags the tool's report below lists and takes out. */
function TagStrip() {
  return (
    <svg className="tag-strip" viewBox="0 0 340 250" role="img"
      aria-label="Three paper hang tags on a line, named C2PA, XMP and EXIF; the EXIF tag is cut loose along a diagonal">
      <line x1="18" y1="20" x2="322" y2="20" stroke="#78857e" strokeWidth="2" />
      <circle cx="58" cy="20" r="4" fill="#78857e" />
      <circle cx="180" cy="20" r="4" fill="#78857e" />
      <line x1="58" y1="24" x2="70" y2="54" stroke="#78857e" strokeWidth="2" />
      <line x1="180" y1="24" x2="192" y2="54" stroke="#78857e" strokeWidth="2" />
      <g transform="rotate(-6 120 96)">
        <rect x="44" y="54" width="152" height="86" rx="10" fill="#f6f3ea" stroke="#d8d2c0" />
        <circle cx="70" cy="76" r="7" fill="#ffffff" stroke="#c9c2ab" strokeWidth="2" />
        <text x="90" y="82" fontSize="18" fontWeight="700" fill="#17211c">C2PA</text>
        <text x="90" y="104" fontSize="13" fill="#46564f">24.6 KB · origin record</text>
        <text x="90" y="124" fontSize="13" fill="#46564f">of the file</text>
      </g>
      <g transform="rotate(4 250 96)">
        <rect x="186" y="54" width="128" height="86" rx="10" fill="#f6f3ea" stroke="#d8d2c0" />
        <circle cx="210" cy="76" r="7" fill="#ffffff" stroke="#c9c2ab" strokeWidth="2" />
        <text x="228" y="82" fontSize="18" fontWeight="700" fill="#17211c">XMP</text>
        <text x="228" y="104" fontSize="13" fill="#46564f">6.1 KB · editing</text>
        <text x="228" y="124" fontSize="13" fill="#46564f">notes</text>
      </g>
      <g transform="rotate(26 250 186) translate(58 34)">
        <rect x="150" y="128" width="136" height="80" rx="10" fill="#f6f3ea" stroke="#d8d2c0" />
        <circle cx="174" cy="150" r="7" fill="#ffffff" stroke="#c9c2ab" strokeWidth="2" />
        <text x="192" y="156" fontSize="18" fontWeight="700" fill="#17211c">EXIF</text>
        <text x="192" y="178" fontSize="13" fill="#46564f">1.8 KB · camera</text>
        <text x="192" y="196" fontSize="13" fill="#46564f">details</text>
      </g>
      <line x1="150" y1="244" x2="330" y2="118" stroke="#0e5240" strokeWidth="2.5" strokeDasharray="8 7" />
      <circle cx="150" cy="244" r="4" fill="#0e5240" />
    </svg>
  );
}

/** The FAQ section's drawn moment: one photo in, the clean copy out, and the
 *  job counter under them — what the questions below spell out. */
function JobFigure() {
  return (
    <svg className="tag-strip" viewBox="0 0 340 200" role="img"
      aria-label="A photo file in, the clean copy out, and a counter that reads one job, resets each month and stays in this browser">
      <line x1="18" y1="20" x2="322" y2="20" stroke="#78857e" strokeWidth="2" />
      <circle cx="98" cy="20" r="4" fill="#78857e" />
      <line x1="98" y1="24" x2="98" y2="42" stroke="#78857e" strokeWidth="2" />
      <g transform="rotate(-4 98 78)">
        <rect x="40" y="42" width="116" height="64" rx="10" fill="#f6f3ea" stroke="#d8d2c0" />
        <text x="98" y="70" textAnchor="middle" fontSize="14" fontWeight="700" fill="#17211c">photo.jpg</text>
        <text x="98" y="90" textAnchor="middle" fontSize="12" fill="#46564f">C2PA · XMP · EXIF</text>
      </g>
      <line x1="162" y1="120" x2="198" y2="120" stroke="#0e5240" strokeWidth="2.5" strokeDasharray="6 5" />
      <circle cx="198" cy="120" r="4" fill="#0e5240" />
      <g transform="rotate(4 254 78)">
        <rect x="196" y="42" width="116" height="64" rx="10" fill="#f6f3ea" stroke="#0e5240" />
        <text x="254" y="70" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0e5240">photo.jpg</text>
        <text x="254" y="90" textAnchor="middle" fontSize="12" fill="#46564f">metadata gone</text>
      </g>
      <rect x="56" y="136" width="228" height="52" rx="10" fill="#ffffff" stroke="#78857e" strokeWidth="2" />
      <text x="72" y="168" fontSize="14" fontWeight="700" fill="#17211c">1 job</text>
      <text x="130" y="156" fontSize="11" fill="#46564f">resets at the start of</text>
      <text x="130" y="172" fontSize="11" fill="#46564f">every month, kept in this browser</text>
    </svg>
  );
}

export default function HomePage({ content: c, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const byId = Object.fromEntries(c.sections.map((s) => [s.id, s]));
  const tool = byId["tool"];
  const how = byId["how-it-works"];
  const published = byId["published-posts"];
  const why = byId["why-repost"];
  const steps = byId["repost-steps"];
  const stories = byId["stories-groups"];
  const editFaq = byId["edit-label-faq"];
  const faqSec = byId["faq"];
  const again = byId["clean-a-photo"];
  const faq = c.faq ?? [];
  const alt = config.assetPlan?.find((a) => a.sectionId === "clean-a-photo")?.alt;
  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main">
        <HeroTool title={c.h1} intro={<p>{inline(c.heroText)}</p>}>
          <Cleaner t={t} sample={{ file: "/sample/sample-photo.jpg", image: "/sample/sample-photo.jpg", caption: t.samplePhotoCaption }} />
        </HeroTool>
        {tool ? (
          <Section id="what-comes-back" title={tool.title}><p>{inline(tool.body ?? "")}</p></Section>
        ) : null}
        {how ? (
          <Section id="how-it-works" title={how.title} aside={<TagStrip />}>
            <p>{inline(how.body ?? "")}</p>
            <Points ordered items={(how.steps ?? []).map((st) => ({ title: st.title, text: inline(st.body) }))} />
          </Section>
        ) : null}
        {published ? (
          <Section id="published-posts" title={published.title}>
            <p>{inline(published.body ?? "")}</p>
          </Section>
        ) : null}
        {why ? (
          <Section id="why-repost" title={why.title}>
            <p>{inline(why.body ?? "")}</p>
          </Section>
        ) : null}
        {steps ? (
          <Section id="repost-steps" title={steps.title}>
            <p>{inline(steps.body ?? "")}</p>
            <Points ordered items={(steps.steps ?? []).map((st) => ({ title: st.title, text: inline(st.body) }))} />
          </Section>
        ) : null}
        {stories ? (
          <Section id="stories-groups" title={stories.title}>
            <p>{inline(stories.body ?? "")}</p>
          </Section>
        ) : null}
        {editFaq ? (
          <Section id="edit-label-faq" title={editFaq.title}>
            <p>{inline(editFaq.body ?? "")}</p>
            {(editFaq.items ?? []).map((item) => (
              <Fragment key={item.title}>
                <h3>{item.title}</h3>
                <p>{inline(item.body)}</p>
              </Fragment>
            ))}
          </Section>
        ) : null}
        {faqSec ? (
          <Section id="faq" title={faqSec.title} aside={<JobFigure />}>
            <p>{inline(faqSec.body ?? "")}</p>
            <Faq items={faq.map((q) => ({ question: q.question, answer: inline(q.answer) }))} />
          </Section>
        ) : null}
        {again ? (
          <Section id="clean-a-photo" className="closing" band title={again.title}
            aside={<img className="close-photo" src="/images/clean-a-photo-moment.png" alt={alt ?? ""} width={960} height={640} loading="lazy" />}>
            <p>{inline(again.body ?? "")}</p>
            <div className="action-row">
              <a className="ss-primary" href="#tool">{c.ctas[0]?.label}</a>
              {c.ctas[1] ? <a className="ss-secondary" href={c.ctas[1].href}>{c.ctas[1].label}</a> : null}
            </div>
          </Section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
