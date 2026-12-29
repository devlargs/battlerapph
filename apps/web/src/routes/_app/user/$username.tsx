import { createFileRoute, notFound, stripSearchParams } from '@tanstack/react-router'
import { userFeedbackQueryOptions } from '@battlerapph/data'
import UserPage from '#/components/UserPage'
import { pageHead } from '#/lib/seo/head-tags'
import {
  USER_PAGE_SEARCH_DEFAULTS,
  userPageSeo,
  validateUserPageSearch,
} from '#/lib/user-page'

export const Route = createFileRoute('/_app/user/$username')({
  validateSearch: validateUserPageSearch,
  search: {
    middlewares: [stripSearchParams(USER_PAGE_SEARCH_DEFAULTS)],
  },
  loaderDeps: ({ search }) => ({ page: search.page }),
  loader: async ({ context, params, deps }) => {
    const user = await context.queryClient.fetchQuery(
      userFeedbackQueryOptions(params.username, deps.page),
    )
    if (!user) throw notFound()

    return { user, scripts: [], seo: userPageSeo(user.username, deps.page) }
  },
  head: ({ loaderData }) => pageHead(loaderData),
  component: UserPageRoute,
})

function UserPageRoute() {
  const { user } = Route.useLoaderData()
  const { page } = Route.useSearch()
  return <UserPage user={user} page={page} />
}
