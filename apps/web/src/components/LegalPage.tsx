import type { LegalDocument } from '#/constants/legal'

export default function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <article className="shell py-16 sm:py-20">
      <div className="max-w-measure">
        <h1 className="border-b-2 border-accent pb-4 font-display text-display-s text-fg">
          {document.title}
        </h1>
        <p className="mt-6 text-base leading-relaxed text-fg-muted">{document.intro}</p>
        {document.sections.map((section) => (
          <section key={section.heading} className="mt-10">
            <h2 className="font-display text-xl text-fg">{section.heading}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-sm leading-normal text-fg-muted">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  )
}
