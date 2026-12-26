import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { HeroTool, Section, Faq, Points, inline } from "../Layout";
import Cleaner from "./Cleaner";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

/** The page's one drawn moment: an MP4 cut open, its boxes laid out, the XMP
 *  block highlighted inside moov — what the tool below finds and rewrites. */
function BoxProfile() {
  return (
    <svg className="tag-strip" viewBox="0 0 340 220" role="img"
      aria-label="A cut-open MP4 file: ftyp, moov and mdat boxes, with the XMP block highlighted inside moov">
      <rect x="14" y="14" width="312" height="192" rx="10" fill="#ffffff" stroke="#78857e" strokeWidth="2" />
      <text x="28" y="38" fontSize="13" fill="#46564f">MP4 / MOV container</text>
      <rect x="28" y="50" width="72" height="42" rx="8" fill="#e9eee9" stroke="#78857e" strokeWidth="2" />
      <text x="64" y="76" textAnchor="middle" fontSize="14" fontWeight="700" fill="#17211c">ftyp</text>
      <rect x="110" y="50" width="118" height="42" rx="8" fill="#dfe9e3" stroke="#0e5240" strokeWidth="2" />
      <text x="169" y="76" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0e5240">moov</text>
      <rect x="238" y="50" width="74" height="42" rx="8" fill="#e9eee9" stroke="#78857e" strokeWidth="2" />
      <text x="275" y="76" textAnchor="middle" fontSize="14" fontWeight="700" fill="#17211c">mdat</text>
      <text x="275" y="106" textAnchor="middle" fontSize="12" fill="#46564f">picture + sound</text>
      <rect x="122" y="104" width="54" height="36" rx="8" fill="#0e5240" />
      <text x="149" y="126" textAnchor="middle" fontSize="13" fontWeight="700" fill="#f7faf7">XMP</text>
      <rect x="184" y="104" width="36" height="36" rx="8" fill="#e9eee9" stroke="#78857e" strokeWidth="2" />
      <text x="202" y="126" textAnchor="middle" fontSize="12" fill="#46564f">trak</text>
      <line x1="169" y1="92" x2="149" y2="104" stroke="#0e5240" strokeWidth="2" />
      <text x="28" y="170" fontSize="13" fill="#46564f">Cleaning rewrites the box that</text>
      <text x="28" y="188" fontSize="13" fill="#46564f">carries it — the picture is untouched.</text>
    </svg>
  );
}

export default function VideoGuidePage({ content: c, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const byId = Object.fromEntries(c.sections.map((s) => [s.id, s]));
  const answer = byId["answer"];
  const steps = byId["steps"];
  const faqSec = byId["faq"];
  const compare = byId["compare"];
  const again = byId["next-video"];
  const faq = c.faq ?? [];
  const alt = config.assetPlan?.find((a) => a.sectionId === "next-video")?.alt;
  const table = answer?.table;
  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main">
        <HeroTool title={c.h1} intro={<p>{inline(c.heroText)}</p>}>
          <Cleaner t={t} video sample={{ file: "/sample/sample-video.mp4", caption: t.sampleMovieCaption }} />
        </HeroTool>
        <article>
        {answer ? (
          <Section id="answer" title={answer.title}>
            <p>{inline(answer.body ?? "")}</p>
            {table ? (
              <>
                <div className="ss-scroll">
                  <table>
                    <caption>{table.caption}</caption>
                    <thead>
                      <tr>{table.columns.map((col) => <th key={col} scope="col">{col}</th>)}</tr>
                    </thead>
                    <tbody>
                      {table.rows.map((row) => (
                        <tr key={row.cells[0]}>
                          {row.cells.map((cell, ci) => ci === 0
                            ? <th key={ci} scope="row">{cell}</th>
                            : <td key={ci}>{cell}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="checked-at"><time dateTime={table.lastCheckedAt}>{t.checked}: {table.lastCheckedAt}</time></p>
              </>
            ) : null}
          </Section>
        ) : null}
        {steps ? (
          <Section id="steps" title={steps.title} aside={<BoxProfile />}>
            <p>{inline(steps.body ?? "")}</p>
            <Points ordered items={(steps.steps ?? []).map((st) => ({ title: st.title, text: inline(st.body) }))} />
          </Section>
        ) : null}
        {faqSec ? (
          <Section id="faq" title={faqSec.title}>
            <p>{inline(faqSec.body ?? "")}</p>
            <Faq items={faq.map((q) => ({ question: q.question, answer: inline(q.answer) }))} />
          </Section>
        ) : null}
        {compare ? (
          <Section id="compare" title={compare.title}><p>{inline(compare.body ?? "")}</p></Section>
        ) : null}
        {again ? (
          <Section id="next-video" className="closing" band title={again.title}
            aside={<img className="close-photo" src="/images/next-video-moment.png" alt={alt ?? ""} width={960} height={640} loading="lazy" />}>
            <p>{inline(again.body ?? "")}</p>
            <div className="action-row">
              <a className="ss-primary" href="#tool">{c.ctas[0]?.label}</a>
            </div>
          </Section>
        ) : null}
        </article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
