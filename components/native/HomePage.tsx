// The home page: the tool is the first screen and the whole loop. Sections
// render in content.sections order; the worked example carries the style
// trade-offs as its side column; the FAQ sits before the one closing action
// that returns to the tool (the approved composition order).
import { Fragment } from "react";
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
                    <td key={cellIndex} data-label={columns[cellIndex]} data-status={isStatusCell ? row.status : undefined}>
                      {isStatusCell
                        ? row.status === "working"
                          ? t.statusWorking
                          : row.status === "unconfirmed"
                            ? t.statusUnconfirmed
                            : row.status
                        : renderCopy(cell)}
                      {cellIndex === row.cells.length - 1 && row.sourceUrl ? (
                        <>
                          {" "}
                          <a className="ss-source-link" href={row.sourceUrl} data-prose-link="" rel="nofollow noopener" target="_blank">
                            source
                          </a>
                        </>
                      ) : null}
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

/** Which home composition carries the section after it as its side column, so that section is not repeated below it. */
function carriesSideColumn(section: PageSection) {
  return section.id === "worked-example";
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
              <div className="ab-side" id={next.id}>
                <h3>{next.title}</h3>
                <p>{next.body}</p>
                {next.steps ? <Points items={next.steps} /> : null}
              </div>
            ) : undefined
          }
        >
          <Points items={steps} ordered />
          {section.table ? <LimitsTable table={section.table} t={t} /> : null}
        </Section>
      );
    case "count-and-layout":
      return (
        <Section id={section.id} title={section.title} lead={section.body}>
          {steps.length > 0 ? <Points items={steps} /> : null}
          {section.table ? <LimitsTable table={section.table} t={t} /> : null}
        </Section>
      );
    case "aesthetic-bio-examples": {
      const stepTables = section.stepTables ?? [];
      // Two steps per block, with a table after each block, so no run of text
      // passes more than about a screen without something to land on.
      const blocks: { title: string; body: string }[][] = [];
      for (let i = 0; i < steps.length; i += 2) blocks.push(steps.slice(i, i + 2));
      return (
        <Section id={section.id} title={section.title} lead={section.body}>
          {section.intro ? <Points items={section.intro} /> : null}
          <div className="ab-examples">
            {(section.examples ?? []).map((example) => (
              <figure key={example.platform} className="ab-example">
                <figcaption className="ab-example-head">
                  <strong>{example.platform}</strong>
                  <span className="ab-example-style">{example.style}</span>
                  <span className="ab-example-count">{example.count} characters</span>
                </figcaption>
                <pre className="ab-example-bio">{example.bio}</pre>
                <p className="ab-example-note">{renderCopy(example.note)}</p>
              </figure>
            ))}
          </div>
          {section.table ? <LimitsTable table={section.table} t={t} /> : null}
          {blocks.map((block, blockIndex) => (
            <Fragment key={blockIndex}>
              <Points items={block} />
              {stepTables[blockIndex] ? <LimitsTable table={stepTables[blockIndex]} t={t} /> : null}
            </Fragment>
          ))}
        </Section>
      );
    }
    case "save-and-check":
      return (
        <Section id={section.id} title={section.title} lead={section.body}>
          <Points items={steps} ordered />
          {section.table ? <LimitsTable table={section.table} t={t} /> : null}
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
                  <p>{renderCopy(step.body)}</p>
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

/* The paste-and-reopen check, drawn as a flow: the one test the FAQ answers
   below keep pointing at, shown once as a picture between the two halves. */
function ReopenFlow() {
  const steps = [
    "Write the draft",
    "Style it in the editor",
    "Copy",
    "Paste into the profile field",
    "Save",
    "Close and reopen the profile",
    "Read it back",
  ];
  return (
    <figure className="ab-flow">
      <ol className="ab-flow-steps">
        {steps.map((step, index) => (
          <li key={step}>
            <span className="ab-flow-step">{step}</span>
            {index < steps.length - 1 ? (
              <span className="ab-flow-arrow" aria-hidden="true">
                →
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      <figcaption className="ab-example-note">
        The paste-and-reopen check that several answers below rely on, end to end: it is the test that decides whether a styled bio survives a real profile save.
      </figcaption>
    </figure>
  );
}

export default function HomePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const closing = sections.find((section) => section.id === "closing");
  const body = sections.filter((section) => section.id !== "closing");
  const cta = content.ctas?.[0];
  const faq = content.faq ?? [];
  const faqMid = Math.ceil(faq.length / 2);
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <HeroTool id="tool" title={content.h1} intro={content.heroText}>
          <div data-capability="">
            <BioEditor t={t} />
          </div>
        </HeroTool>
        {body.map((section, index) => {
          // The approved pairing ("worked-example-beside-style-trade-offs")
          // makes the section after the worked example its side column; that
          // section is then not repeated as its own block below.
          const previous = body[index - 1];
          if (previous && carriesSideColumn(previous)) return null;
          return <HomeSection key={section.id} section={section} next={body[index + 1]} t={t} />;
        })}
        {faq.length ? (
          <Section id="faq" title={t.faqHeading}>
            <Faq items={faq.slice(0, faqMid)} />
            <ReopenFlow />
            <Faq items={faq.slice(faqMid)} />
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
