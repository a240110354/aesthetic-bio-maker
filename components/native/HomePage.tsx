// The home page: the tool is the first screen and the whole loop. Sections
// render in content.sections order; the worked example carries the style
// trade-offs as its side column; the FAQ sits before the one closing action
// that returns to the tool (the approved composition order).
import { Closing, Faq, HeroTool, Points, Section } from "@/components/Layout";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { formatMessage, uiStringsFor, type UiStrings } from "@/lib/ui-strings";
import type { PageSection, PageTable } from "@/lib/content";
import type { NativeRouteProps } from "./registry";
import BioEditor from "./BioEditor";

function LimitsTable({ table, t }: { table: PageTable; t: UiStrings }) {
  const columns = table.columns ?? [];
  return (
    <figure className="ab-table">
      <div className="ss-scroll">
        <table>
          {table.caption ? <caption>{table.caption}</caption> : null}
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(table.rows ?? []).map((row, rowIndex) => (
              <tr key={row.recordKey ?? rowIndex}>
                {row.cells.map((cell, cellIndex) => {
                  const isStatusCell = cellIndex === row.cells.length - 1 && !cell && row.status;
                  return (
                    <td key={cellIndex} data-status={isStatusCell ? row.status : undefined}>
                      {isStatusCell
                        ? row.status === "working"
                          ? t.statusWorking
                          : row.status === "unconfirmed"
                            ? t.statusUnconfirmed
                            : row.status
                        : cell}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.lastCheckedAt ? (
        <figcaption className="ss-table-note">{formatMessage(t.tableChecked, { date: table.lastCheckedAt })}</figcaption>
      ) : null}
    </figure>
  );
}

function HomeSection({ section, next, t }: { section: PageSection; next?: PageSection; t: UiStrings }) {
  const steps = section.steps ?? section.items ?? [];
  switch (section.id) {
    case "worked-example":
      return (
        <Section
          id={section.id}
          title={section.title}
          lead={section.body}
          aside={
            next ? (
              <div className="ab-side">
                <h3>{next.title}</h3>
                <p>{next.body}</p>
                {next.steps ? <Points items={next.steps} /> : null}
              </div>
            ) : undefined
          }
        >
          <Points items={steps} ordered />
        </Section>
      );
    case "count-and-layout":
      return (
        <Section id={section.id} title={section.title} lead={section.body}>
          {steps.length > 0 ? <Points items={steps} /> : null}
          {section.table ? <LimitsTable table={section.table} t={t} /> : null}
        </Section>
      );
    case "save-and-check":
      return (
        <Section id={section.id} title={section.title} lead={section.body}>
          <Points items={steps} ordered />
        </Section>
      );
    case "troubleshooting":
      return (
        <Section id={section.id} title={section.title} lead={section.body}>
          <div className="ab-trouble">
            {steps.map((step) => (
              <details key={step.title}>
                <summary>{step.title}</summary>
                <div className="ab-trouble-body">
                  <p>{step.body}</p>
                </div>
              </details>
            ))}
          </div>
        </Section>
      );
    default:
      return (
        <Section id={section.id} title={section.title} lead={section.body}>
          {section.items ? <Points items={section.items} /> : null}
        </Section>
      );
  }
}

export default function HomePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const closing = sections.find((section) => section.id === "closing");
  const body = sections.filter((section) => section.id !== "closing");
  const cta = content.ctas?.[0];
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <HeroTool id="tool" title={content.h1} intro={content.heroText}>
          <BioEditor t={t} />
        </HeroTool>
        {body.map((section, index) => (
          <HomeSection key={section.id} section={section} next={body[index + 1]} t={t} />
        ))}
        {content.faq?.length ? (
          <Section id="faq" title={t.faqHeading}>
            <Faq items={content.faq} />
          </Section>
        ) : null}
        {closing ? (
          <Closing
            id={closing.id}
            title={closing.title}
            line={closing.body}
            action={
              cta ? (
                <a className="ss-primary" href={cta.href}>
                  {cta.label}
                </a>
              ) : (
                <a className="ss-primary" href="#tool">
                  {t.backToTool}
                </a>
              )
            }
          />
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
