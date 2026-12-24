import { Link } from '@tanstack/react-router'
import ContactForm from '#/components/ContactForm'
import { TEXT_PAGE_LINK, TextPage, TextSection } from '#/components/TextPage'
import { CONTACT_TITLE } from '#/constants/text-pages'
import { BATTLES_SEARCH_DEFAULTS } from '#/lib/list-search-params'

export default function Contact() {
  return (
    <TextPage
      title={CONTACT_TITLE}
      intro="A missing battle, a takedown request, a question: write to us here. It goes straight to the admins."
    >
      <div className="mt-10">
        <ContactForm />
      </div>
      <TextSection heading="Spotted a wrong bar?">
        <p>
          Open the <Link to="/battles" search={BATTLES_SEARCH_DEFAULTS} className={TEXT_PAGE_LINK}>battle</Link>, press the pen next
          to the line, and send a correction. An admin reviews every correction before it goes live.
        </p>
      </TextSection>
    </TextPage>
  )
}
