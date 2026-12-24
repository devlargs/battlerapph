import { TextPage, TextSection } from '#/components/TextPage'
import type { LegalDocument } from '#/constants/legal'

export default function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <TextPage
      strap="Legal"
      title={document.title}
      intro={document.intro}
      lastUpdated={document.lastUpdated}
    >
      {document.sections.map((section) => (
        <TextSection key={section.heading} heading={section.heading}>
          {section.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </TextSection>
      ))}
    </TextPage>
  )
}
