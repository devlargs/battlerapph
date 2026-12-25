import { createFileRoute } from '@tanstack/react-router'
import Contact from '#/components/Contact'
import { siteUrl } from '#/config/site'
import { CONTACT_TITLE } from '#/constants/text-pages'
import { pageHead } from '#/lib/seo/head-tags'
import { textPageScripts } from '#/lib/seo/json-ld'

export const Route = createFileRoute('/_app/contact')({
  loader: () => ({
    seo: {
      title: 'Contact | Battle Rap PH',
      description:
        'Send the Battle Rap PH admins a message: a missing battle, a takedown request, a question, or a correction to a transcript.',
      canonicalPath: '/contact',
    },
    scripts: textPageScripts({ name: CONTACT_TITLE, path: '/contact' }, siteUrl()),
  }),
  head: ({ loaderData }) => pageHead(loaderData),
  component: Contact,
})
