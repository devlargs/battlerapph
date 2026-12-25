import { createFileRoute } from '@tanstack/react-router'
import About from '#/components/About'
import { siteUrl } from '#/config/site'
import { ABOUT_TITLE } from '#/constants/text-pages'
import { pageHead } from '#/lib/seo/head-tags'
import { aboutPageJsonLd, ldScript, textPageScripts } from '#/lib/seo/json-ld'

export const Route = createFileRoute('/_app/about')({
  loader: () => ({
    seo: {
      title: 'About the archive | Battle Rap PH',
      description:
        'What Battle Rap PH is, who maintains it, how its transcripts of Philippine rap battles are made and corrected, and how to get in touch or ask for a takedown.',
      canonicalPath: '/about',
    },
    scripts: [
      ...textPageScripts({ name: ABOUT_TITLE, path: '/about' }, siteUrl()),
      ldScript(aboutPageJsonLd(siteUrl())),
    ],
  }),
  head: ({ loaderData }) => pageHead(loaderData),
  component: About,
})
