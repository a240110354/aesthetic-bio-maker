// The site's shared header and footer. Every page renders <SiteHeader/> at
// the top of <body> (it carries the skip link) and <SiteFooter/> after
// </main>. Words come from lib/ui-strings.ts by key; links and groups come
// from lib/site-config.json (config.nav, config.footerGroups, footerNote).
// aria-current comes from the router so it never depends on each page passing
// the path; pages pass currentPath too so the prerendered HTML is right.
"use client";

import { usePathname } from "next/navigation";
import { Brand, Footer, Header } from "@/components/Layout";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "@/components/native/registry";

type ChromeProps = Pick<NativeRouteProps, "config"> & { currentPath?: string };

/** "/about/" and "/about" compare equal; queries and the bare root stay put. */
function pathKey(path: string | null | undefined): string {
  const value = (path ?? "/").split("?")[0] || "/";
  return value.length > 1 && value.endsWith("/") ? value.slice(0, -1) : value;
}

export function SiteHeader({ config, currentPath }: ChromeProps) {
  const t = uiStringsFor(config.language);
  const routerPath = usePathname();
  const current = pathKey(currentPath ?? routerPath ?? "/");
  const links = config.nav.map((item) => (
    <a
      key={item.href}
      href={item.href}
      aria-current={pathKey(item.href) === current ? "page" : undefined}
    >
      {item.label}
    </a>
  ));
  return (
    <>
      <a className="ss-skip" href="#main">{t.skipToContent}</a>
      <Header
        brand={
          <Brand
            name={config.brandName}
            logo={config.brandLogo ? <img src={config.brandLogo} alt="" width={28} height={28} /> : null}
          />
        }
        links={links}
        menuLabel={t.menu}
      />
    </>
  );
}

export function SiteFooter({ config }: Pick<NativeRouteProps, "config">) {
  const groups = (config.footerGroups ?? []).filter((group) => group.links && group.links.length > 0);
  return (
    <Footer smallprint={<span>© {config.brandName}</span>}>
      {groups.map((group) => (
        <nav key={group.title} aria-label={group.title} className="ab-footer-group">
          <h2>{group.title}</h2>
          <ul>
            {group.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      ))}
      <p className="ss-footer-note">{config.footerNote}</p>
    </Footer>
  );
}
