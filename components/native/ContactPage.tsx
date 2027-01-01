// Contact: the working form right under the title (this page's whole job),
// then what to write about, what the site cannot help with, and one way back
// to the tool at the end of the last section.
import { Points, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import ContactForm from "./ContactForm";

export default function ContactPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const cta = content.ctas?.[0];
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <Section id="contact-top" level={1} title={content.h1} lead={content.heroText} />
        <Section id="message-form" title={t.contactFormHeading}>
          <ContactForm t={t} />
        </Section>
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
