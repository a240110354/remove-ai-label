import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { Section, Faq, inline } from "../Layout";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

/** A plain document in the site's colour system: the h1 and its lede, then
 *  the approved sections in their order, then the page's own questions and
 *  its calls to action when the copy names any. */
export default function DocPage({ content: c, config, route, showCtas }: NativeRouteProps & { showCtas?: boolean }) {
  const t = uiStringsFor(config.language);
  const faq = c.faq ?? [];
  const faqSection = c.sections.find((s) => s.id === "faq");
  const sections = c.sections.filter((s) => s.id !== "faq");
  const links = sections.map(({id,title}) => ({id,title}));
  if (faq.length) links.push({id:"faq", title:faqSection?.title ?? t.faqTitle});
  const indexed = links.length >= 3;
  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main">
        <div className={indexed ? "ss-container ss-sidebar doc-layout" : "ss-container"} data-direction="rtl">
          {indexed ? (
            <aside>
              <nav className="doc-nav" aria-label="On this page">
                <ol className="ss-index-list">
                  {links.map(({id,title}) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}
                </ol>
              </nav>
            </aside>
          ) : null}
        <article className="doc-reading">
        <header className="doc-head">
          <div>
            <h1>{c.h1}</h1>
            <p className="doc-lead">{inline(c.heroText)}</p>
          </div>
        </header>
        {sections.map((s) => (
          <div key={s.id}><Section id={s.id} title={s.title}>
            {s.body ? <p>{inline(s.body)}</p> : null}
            {s.items ? (
              <div className="doc-items">
                {s.items.map((it) => (
                  <div className="doc-item" key={it.title}>
                    <h3>{it.title}</h3>
                    <p>{inline(it.body)}</p>
                  </div>
                ))}
              </div>
            ) : null}
            {s.steps ? (
              <ol className="doc-steps">
                {s.steps.map((st) => (
                  <li key={st.title}>
                    <strong>{st.title}</strong>
                    <p>{inline(st.body)}</p>
                  </li>
                ))}
              </ol>
            ) : null}
          </Section></div>
        ))}
        {faq.length ? (
          <Section id="faq" title={faqSection?.title ?? t.faqTitle}>
            {faqSection?.body ? <p>{inline(faqSection.body)}</p> : null}
            <Faq items={faq.map((q) => ({ question: q.question, answer: inline(q.answer) }))} />
          </Section>
        ) : null}
        {showCtas && c.ctas?.length ? (
          <div className="doc-actions action-row">
            {c.ctas.map((cta) => (
              <a key={cta.href + cta.label} className={cta.primary ? "ss-primary" : "ss-secondary"} href={cta.href}>{cta.label}</a>
            ))}
          </div>
        ) : null}
        </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
