import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { Section, inline } from "../Layout";
import ContactForm from "./ContactForm";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function ContactPage({ content: c, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const byId = Object.fromEntries(c.sections.map((s) => [s.id, s]));
  const write = byId["what-to-write"];
  const cannot = byId["what-we-cannot-do"];
  const again = byId["clean-a-photo"];
  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main">
        <article>
        <header className="doc-head contact-head">
          <div className="ss-container">
            <h1>{c.h1}</h1>
            <p className="doc-lead">{inline(c.heroText)}</p>
          </div>
        </header>
        <div className="ss-container contact-wrap">
          <ContactForm t={t} />
        </div>
        {write ? (
          <Section id="what-to-write" title={write.title}>
            <p>{inline(write.body ?? "")}</p>
            <div className="doc-items">
              {(write.items ?? []).map((it) => (
                <div className="doc-item" key={it.title}>
                  <h3>{it.title}</h3>
                  <p>{inline(it.body)}</p>
                </div>
              ))}
            </div>
          </Section>
        ) : null}
        {cannot ? (
          <Section id="what-we-cannot-do" title={cannot.title}>
            <p>{inline(cannot.body ?? "")}</p>
          </Section>
        ) : null}
        {again ? (
          <Section id="clean-a-photo" className="closing" band title={again.title}>
            <p>{inline(again.body ?? "")}</p>
            <div className="action-row">
              <a className="ss-primary" href="/">{(c.ctas[1] ?? c.ctas[0])?.label}</a>
            </div>
          </Section>
        ) : null}
        </article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
