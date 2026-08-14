/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowLeft, Calendar, Clock, User } from 'lucide-react'

import { useBlogPost } from '#/hooks/use-blog-post'
import { useBlogPosts } from '#/hooks/use-blog-posts'
import { EmptyState, ErrorState, LoadingRows } from '#/components/ui/state'
import type { BlogPost } from '#/types'
import '#/styles/blog-content.css'

interface BlogProps {
  blogId?: string
  onNavigate: (path: string) => void
}

function BlogLoading({ label }: { label: string }) {
  return (
    <div className="shell py-10" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="h-3 w-24 animate-pulse bg-surface-2" />
      <div className="mt-4 h-10 w-2/3 animate-pulse bg-surface-2" />
      <div className="mt-8">
        <LoadingRows rows={6} height="h-20" />
      </div>
    </div>
  )
}

function BlogPostRow({
  post,
  onNavigate,
}: {
  post: BlogPost
  onNavigate: (path: string) => void
}) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onNavigate(`/blog/${post.slug}`)}
        className="group flex w-full items-start gap-4 py-4 text-left transition-colors duration-[--dur-fast] ease-out hover:bg-surface"
      >
        <img
          src={post.image}
          alt=""
          referrerPolicy="no-referrer"
          className="hidden aspect-video w-32 shrink-0 object-cover sm:block lg:w-44"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="label text-accent">{post.category}</span>
            <span className="tnum text-2xs text-fg-subtle">{post.date}</span>
            <span className="tnum text-2xs text-fg-subtle">{post.readTime}</span>
          </div>
          <h2 className="mt-2 text-lg font-bold leading-snug text-fg transition-colors group-hover:text-accent">
            {post.title}
          </h2>
          <p className="mt-1.5 line-clamp-2 max-w-measure text-sm leading-normal text-fg-muted">
            {post.excerpt}
          </p>
          <p className="mt-2 text-2xs uppercase tracking-label text-fg-subtle">
            {post.author}
          </p>
        </div>
      </button>
    </li>
  )
}

function BlogArticleView({
  post,
  onNavigate,
}: {
  post: BlogPost
  onNavigate: (path: string) => void
}) {
  return (
    <div className="shell py-8">
      <button
        type="button"
        onClick={() => onNavigate('/blog')}
        className="label inline-flex items-center gap-1.5 text-fg-muted transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        All posts
      </button>

      <article className="mx-auto mt-8 max-w-[46rem]">
        <header className="border-b border-line-strong pb-6">
          <p className="label text-accent">{post.category}</p>
          <h1 className="mt-3 text-3xl font-black leading-tight tracking-tight text-fg sm:text-4xl">
            {post.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-2xs uppercase tracking-label text-fg-muted">
            <span className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
              {post.author}
            </span>
            <span className="tnum flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {post.date}
            </span>
            <span className="tnum flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {post.readTime}
            </span>
          </div>
        </header>

        <figure className="mt-8">
          <img
            src={post.image}
            alt=""
            referrerPolicy="no-referrer"
            className="aspect-video w-full object-cover"
          />
        </figure>

        <div
          className="blog-wp-content mt-8 max-w-none"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />
      </article>
    </div>
  )
}

export default function Blog({ blogId, onNavigate }: BlogProps) {
  const postsQuery = useBlogPosts({ perPage: 20 })
  const postQuery = useBlogPost(blogId)

  if (blogId) {
    if (postQuery.isLoading) {
      return <BlogLoading label="Loading article…" />
    }

    if (postQuery.isError) {
      return (
        <div className="shell py-16">
          <ErrorState
            title="Could not load this article"
            message={
              postQuery.error instanceof Error
                ? postQuery.error.message
                : 'Unable to load this article.'
            }
            onRetry={() => postQuery.refetch()}
          />
        </div>
      )
    }

    const post = postQuery.data
    if (!post) {
      return (
        <div className="shell py-16">
          <EmptyState
            title="Article not found"
            hint="This post may have been unpublished, or the link is out of date."
            action={
              <button
                type="button"
                onClick={() => onNavigate('/blog')}
                className="whitespace-nowrap border border-line-strong px-3 py-1.5 text-2xs font-bold uppercase tracking-label text-fg transition-colors hover:border-accent hover:text-accent"
              >
                All posts
              </button>
            }
          />
        </div>
      )
    }

    return <BlogArticleView post={post} onNavigate={onNavigate} />
  }

  if (postsQuery.isLoading) {
    return <BlogLoading label="Loading journal…" />
  }

  if (postsQuery.isError) {
    return (
      <div className="shell py-16">
        <ErrorState
          title="Could not load the journal"
          message={
            postsQuery.error instanceof Error
              ? postsQuery.error.message
              : 'Unable to load blog posts.'
          }
          onRetry={() => postsQuery.refetch()}
        />
      </div>
    )
  }

  const posts = postsQuery.data ?? []

  return (
    <div className="shell py-8">
      <header className="border-b border-line-strong pb-6">
        <p className="label text-fg-subtle">Journal</p>
        <h1 className="mt-2 font-display text-display-s text-fg">Breakdowns</h1>
        <p className="mt-3 max-w-measure text-sm leading-normal text-fg-muted">
          Pen breakdowns, archive updates, and notes from the Battle Rap PH team.
        </p>
      </header>

      <div className="pt-6">
        {posts.length === 0 ? (
          <EmptyState
            title="Nothing published yet"
            hint="Posts will appear here as they go up."
          />
        ) : (
          <ul className="rows border-y border-line">
            {posts.map((post) => (
              <BlogPostRow key={post.slug} post={post} onNavigate={onNavigate} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
