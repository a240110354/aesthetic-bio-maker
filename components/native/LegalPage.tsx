// Privacy, terms and cookies: one calm reading page shared by the three
// legal routes. Each route renders its own content.sections in order, with
// the tool's own verb as the one action at the end when the copy carries it.
import { Points, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";

export default function LegalPage({ route, content, config }: NativeRouteProps) {
  const cta = content.ctas?.[0];
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <Section id="policy-top" level={1} title={content.h1} lead={content.heroText} />
        {(content.sections ?? []).map((section, index, all) => (
          <Section key={section.id} id={section.id} title={section.title} lead={section.body}>
            {section.items ? <Points items={section.items} /> : null}
            {cta && index === all.length - 1 ? (
              <div className="ab-closing-action">
                <a className="ss-primary" href={cta.href}>
                  {cta.label}
                </a>
              </div>
            ) : null}
          </Section>
        ))}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
