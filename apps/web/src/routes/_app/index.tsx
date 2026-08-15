import { createFileRoute } from '@tanstack/react-router'
import Home from '#/components/Home'
import { useAppNavigate } from '#/hooks/use-app-navigate'
import { DEFAULT_DESCRIPTION, siteUrl } from '#/config/site'
import { seoHead } from '#/lib/seo/head-tags'

export const Route = createFileRoute('/_app/')({
  head: () =>
    seoHead(
      {
        title: 'Battle Rap PH — Battle Archive & Lyric Database',
        description: DEFAULT_DESCRIPTION,
        canonicalPath: '/',
      },
      siteUrl(),
    ),
  component: HomePage,
})

function HomePage() {
  const onNavigate = useAppNavigate()
  return <Home onNavigate={onNavigate} />
}
