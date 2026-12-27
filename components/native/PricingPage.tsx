import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { Section, Faq, Plans, PlanCard, inline } from "../Layout";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function PricingPage({ content: c, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const byId = Object.fromEntries(c.sections.map((s) => [s.id, s]));
  const plans = byId["plans"];
  const compare = byId["compare"];
  const faq = c.faq ?? [];
  const table = compare?.table;
  // One card per tier and billing period; both periods are in the HTML and the
  // toggle above them switches which set shows. The price, the yearly terms
  // and the featured flag are read from the frozen copy, so the page can never
  // drift from the numbers checkout charges.
  return (
    <>
      <SiteHeader config={config} route={route} />
      <main id="main">
      <article>
        <header className="doc-head">
          <div className="ss-container">
            <h1>{c.h1}</h1>
            <p className="doc-lead">{inline(c.heroText)}</p>
            <p>For 250 photos, Free takes 250 single-file jobs. With the upcoming batch plans, that’s five jobs on Pro or one on Studio for files within the size limits.</p>
            <p><a href="/#sample">Try the sample photo</a> to check the result for one file. Choose “{t.sampleLabel}”, leave all blocks selected and choose “{t.stripVerb}”. The clean copy should have zero AI metadata blocks left.</p>
          </div>
        </header>
        {plans ? (
          <Section id="plans" title={plans.title}>
            {/* The section body repeats the page lede's first sentence; render only the unique part. */}
            <p>{inline((plans.body ?? "").startsWith(c.heroText) ? (plans.body ?? "").slice(c.heroText.length).replace(/^\s+/, "") : plans.body ?? "")}</p>
            <Plans periods={{ month: t.periodMonth, year: t.periodYear, label: t.periodLabel }}>
              {plans.items?.map((it) => {
                const m = /^(\$[\d.]*\d)\.?\s*(.*)$/.exec(it.body);
                const price = m?.[1] ?? "";
                const tail = (m?.[2] ?? "").replace(/\.$/, "");
                const lead = tail.startsWith("a month") ? "" : tail;
                const terms = tail.startsWith("a month")
                  ? tail.slice("a month".length).replace(/^[,\s.]+/, "")
                  : "";
                const year = /yearly billing/.test(it.title);
                return (
                  <PlanCard key={it.title}
                    name={it.title.split(" — ")[0]}
                    price={price}
                    period={lead ? undefined : t.perMonth}
                    terms={terms || undefined}
                    featured={it.title.includes("Most popular")}
                    billing={lead ? undefined : year ? "year" : "month"}>
                    {lead ? <p>{lead}</p> : null}
                  </PlanCard>
                );
              })}
            </Plans>
          </Section>
        ) : null}
        {compare ? (
          <Section id="compare" title={compare.title}>
            <p>{inline(compare.body ?? "")}</p>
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
                {table.lastCheckedAt ? <p className="checked-at"><time dateTime={table.lastCheckedAt}>{t.checked}: {table.lastCheckedAt}</time></p> : null}
              </>
            ) : null}
          </Section>
        ) : null}
        <Section id="billing-faq" title={t.faqTitle}>
          <Faq items={faq.map((q) => ({ question: q.question, answer: inline(q.answer) }))} />
        </Section>
        {c.ctas?.length ? (
          <div className="doc-actions action-row ss-container">
            {c.ctas.filter((cta) => cta.action !== "checkout").map((cta) => (
              <a key={cta.href + cta.label} className={cta.primary ? "ss-primary" : "ss-secondary"} href={cta.href}>{cta.label}</a>
            ))}
          </div>
        ) : null}
        </article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
