import { createFileRoute } from '@tanstack/react-router'
import LegalPage from '#/components/LegalPage'
import { siteUrl } from '#/config/site'
import { TERMS } from '#/constants/legal'
import { pageHead } from '#/lib/seo/head-tags'
import { textPageScripts } from '#/lib/seo/json-ld'

export const Route = createFileRoute('/_app/terms')({
  loader: () => ({
    seo: {
      title: 'Terms & conditions | Battle Rap PH',
      description:
        'The terms for using the Battle Rap PH archive of Philippine battle rap transcripts, annotations and records.',
      canonicalPath: '/terms',
    },
    scripts: textPageScripts({ name: TERMS.title, path: '/terms' }, siteUrl()),
  }),
  head: ({ loaderData }) => pageHead(loaderData),
  component: () => <LegalPage document={TERMS} />,
})
