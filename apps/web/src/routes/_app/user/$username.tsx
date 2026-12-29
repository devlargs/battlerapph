import { useQueryClient } from '@tanstack/react-query'
import { createFileRoute, notFound, stripSearchParams, useRouter } from '@tanstack/react-router'
import {
  USER_FEEDBACK_QUERY_KEY,
  userAnnotationsQueryOptions,
  userFeedbackQueryOptions,
} from '@battlerapph/data'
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
  loaderDeps: ({ search }) => ({ page: search.page, annotations: search.annotations }),
  loader: async ({ context, params, deps }) => {
    const [user, annotations] = await Promise.all([
      context.queryClient.fetchQuery(userFeedbackQueryOptions(params.username, deps.page)),
      context.queryClient.fetchQuery(userAnnotationsQueryOptions(params.username, deps.annotations)),
    ])
    if (!user) throw notFound()

    return { user, annotations, scripts: [], seo: userPageSeo(user.username, deps) }
  },
  head: ({ loaderData }) => pageHead(loaderData),
  component: UserPageRoute,
})

function UserPageRoute() {
  const { user, annotations } = Route.useLoaderData()
  const search = Route.useSearch()
  const router = useRouter()
  const queryClient = useQueryClient()

  const refreshProps = () => {
    queryClient.removeQueries({ queryKey: USER_FEEDBACK_QUERY_KEY })
    void router.invalidate({ filter: (match) => match.routeId === Route.id })
  }

  return <UserPage user={user} annotations={annotations} search={search} onVoted={refreshProps} />
}
