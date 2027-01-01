// About: three sections in content order — what the tool does (lead prose
// plus four facts), what it does not do (three plain cards), who runs it
// (prose, then one action back to the tool in the tool's own verb).
import { Cards, Points, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import type { NativeRouteProps } from "./registry";

export default function AboutPage({ route, content, config }: NativeRouteProps) {
  const cta = content.ctas?.[0];
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <Section id="about-top" level={1} title={content.h1} lead={content.heroText} />
        {(content.sections ?? []).map((section) => {
          if (section.id === "what-it-does-not-do") {
            return (
              <Section key={section.id} id={section.id} title={section.title} lead={section.body}>
                <Cards>
                  {(section.items ?? []).map((item) => (
                    <article key={item.title} className="ab-not-card">
                      <h3>{item.title}</h3>
                      <p>{renderCopy(item.body)}</p>
                    </article>
                  ))}
                </Cards>
              </Section>
            );
          }
          if (section.id === "who-runs-it") {
            return (
              <Section key={section.id} id={section.id} title={section.title} lead={section.body}>
                {cta ? (
                  <div className="ab-closing-action">
                    <a className="ss-primary" href={cta.href}>
                      {cta.label}
                    </a>
                  </div>
                ) : null}
              </Section>
            );
          }
          return (
            <Section key={section.id} id={section.id} title={section.title} lead={section.body}>
              {section.items ? <Points items={section.items} /> : null}
            </Section>
          );
        })}
      </main>
      <SiteFooter config={config} />
    </>
  );
}


function renderCopy(value: string) {
  const text = String(value ?? "");
  const chunks = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  return chunks.map((chunk, index) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(chunk);
    if (bold) return <strong key={index}>{bold[1]}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(chunk);
    if (!link) return chunk;
    const label = link[1];
    const href = link[2];
    if (href.startsWith("https://")) {
      return <a key={index} href={href} data-prose-link="" rel="nofollow noopener" target="_blank">{label}</a>;
    }
    return <a key={index} href={href} data-prose-link="">{label}</a>;
  });
}
