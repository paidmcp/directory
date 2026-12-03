import Link from "next/link";
import { CopyButton } from "@/components/CopyButton";
import { ArrowRight } from "@/components/icons";
import { CheckList } from "@/components/ui/CheckList";
import { ExternalLink } from "@/components/ui/ExternalLink";
import type { FeatureSection } from "@/lib/content/client";

function SectionLink({ link }: { link: { label: string; href: string } }) {
  const content = (
    <>
      {link.label}
      <ArrowRight />
    </>
  );
  return link.href.startsWith("/") ? (
    <Link href={link.href} className="pm-arrow text-sm">
      {content}
    </Link>
  ) : (
    <ExternalLink href={link.href} className="pm-arrow text-sm">
      {content}
    </ExternalLink>
  );
}

/** The body of a feature page: one titled block per section. */
export function FeatureSections({ sections }: { sections: FeatureSection[] }) {
  return (
    <div className="flex flex-col gap-12">
      {sections.map((section) => {
        const copy =
          section.code !== undefined &&
          section.lang !== "text" &&
          section.copy !== false;
        return (
          <section
            key={section.heading}
            className="flex min-w-0 flex-col gap-3.5"
          >
            <h2 className="pm-h3 text-2xl leading-tight">{section.heading}</h2>
            {section.paragraphs.map((text) => (
              <p
                key={text}
                className="max-w-[68ch] text-15 leading-relaxed text-muted"
              >
                {text}
              </p>
            ))}
            {section.bullets ? (
              <CheckList
                items={section.bullets}
                className="flex max-w-[68ch] flex-col gap-2.5 text-15 leading-relaxed text-muted"
              />
            ) : null}
            {section.table ? (
              <div className="pm-table-box">
                <table className="pm-table">
                  <thead>
                    <tr>
                      {section.table.head.map((cell) => (
                        <th key={cell} scope="col">
                          {cell}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map((row) => (
                      <tr key={row[0]}>
                        {row.map((cell, index) => (
                          <td key={index}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {section.code ? (
              <pre
                className={`pm-code ${section.lang === "text" ? "whitespace-pre-wrap" : ""}`}
              >
                {section.code}
              </pre>
            ) : null}
            {copy || section.link ? (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {copy && section.code ? (
                  <CopyButton text={section.code} />
                ) : null}
                {section.link ? <SectionLink link={section.link} /> : null}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
