import type { LegalDocument } from '#/constants/legal'

export default function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <article className="shell py-12 sm:py-20">
      <div className="max-w-measure">
        <p className="strap">Legal</p>
        <h1 className="mt-4 font-display text-display-s uppercase text-fg">{document.title}</h1>
        <p className="mt-6 border-b border-line-strong pb-8 text-lg leading-[1.75] text-fg-muted">
          {document.intro}
        </p>
        {document.sections.map((section) => (
          <section key={section.heading} className="mt-10">
            <h2 className="text-xl font-bold leading-snug text-fg">{section.heading}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-base leading-[1.75] text-fg-muted">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  )
}
