"use client";
import {usePathname} from "next/navigation";
import {Brand, Header, Footer} from "../Layout";
import type {NativeRouteProps} from "../native/registry";
import {uiStringsFor} from "../../lib/ui-strings";

type Props = Pick<NativeRouteProps, "config" | "route"> & {currentPath?: string};

/** The site's header: brand left, the nav links grouped, the tool's verb at the right end. */
export function SiteHeader({config, route, currentPath}: Props) {
  const t = uiStringsFor(config.language);
  const pathname = usePathname();
  const path = currentPath ?? pathname ?? route?.path ?? "/";
  return (
    <>
      <a className="skip" href="#main">{t.skipContent}</a>
      <Header
        brand={<Brand name={t.brandName} logo={config.brandLogo || undefined} />}
        links={config.nav.map((l) => (
          <a key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}>{l.label}</a>
        ))}
        actions={<a className="ss-primary ss-header-cta" href="/#tool">{t.headerCta}</a>}
        menuLabel={t.menuLabel}
      />
    </>
  );
}

/** The site's footer: one column per link group, then the owner's small print. */
export function SiteFooter({config}: Pick<Props, "config">) {
  return (
    <Footer smallprint={config.footerNote}>
      {config.footerGroups?.map((g) => (
        <div key={g.title}>
          <strong>{g.title}</strong>
          {g.links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
        </div>
      ))}
    </Footer>
  );
}
