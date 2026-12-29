import { Link } from '@tanstack/react-router'
import { USER_PAGE_SEARCH_DEFAULTS } from '#/lib/user-page'

export function UserLink({ username, className }: { username: string; className?: string }) {
  return (
    <Link
      to="/user/$username"
      params={{ username: username.toLowerCase() }}
      search={USER_PAGE_SEARCH_DEFAULTS}
      className={className}
    >
      {username}
    </Link>
  )
}
