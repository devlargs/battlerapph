/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowLeft, Calendar, Clock, Loader2, User } from 'lucide-react'

import { useBlogPost } from '#/hooks/use-blog-post'
import { useBlogPosts } from '#/hooks/use-blog-posts'
import type { BlogPost } from '#/types'
import '#/styles/blog-content.css'

interface BlogProps {
  blogId?: string
  onNavigate: (path: string) => void
}

function BlogLoading({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-24 text-gray-500 font-sans text-xs uppercase tracking-widest">
      <Loader2 className="w-4 h-4 animate-spin text-accent" />
      {label}
    </div>
  )
}

function BlogError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="max-w-xl mx-auto py-24 text-center space-y-4 font-sans">
      <h2 className="font-serif italic text-xl font-bold text-white">
        Could not load blog
      </h2>
      <p className="text-sm text-gray-500">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 bg-accent text-black uppercase text-xs font-bold rounded-none cursor-pointer"
        >
          Try again
        </button>
      ) : null}
    </div>
  )
}

function BlogPostCard({
  post,
  onNavigate,
}: {
  post: BlogPost
  onNavigate: (path: string) => void
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onNavigate(`/blog/${post.slug}`)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onNavigate(`/blog/${post.slug}`)
        }
      }}
      className="bg-[#0f0f11] border border-white/10 rounded-none overflow-hidden hover:border-white/20 shadow-2xl transition-all cursor-pointer flex flex-col justify-between group"
    >
      <div>
        <div className="aspect-video relative overflow-hidden bg-black">
          <img
            src={post.image}
            alt={post.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          <span className="absolute bottom-3 left-3 font-mono text-[9px] bg-accent text-black font-black px-2.5 py-1 rounded-none uppercase tracking-widest shadow-lg border border-accent/20">
            {post.category}
          </span>
        </div>

        <div className="p-6 space-y-3 font-sans">
          <div className="flex items-center gap-3 text-[10px] text-gray-400 font-mono uppercase tracking-wider font-semibold">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {post.date}
            </span>
            <span>•</span>
            <span>{post.readTime}</span>
          </div>

          <h3 className="font-serif italic font-bold text-lg text-white group-hover:text-accent transition-colors line-clamp-2 leading-tight">
            {post.title}
          </h3>

          <p className="font-sans text-xs text-gray-400 line-clamp-3 leading-relaxed">
            {post.excerpt}
          </p>
        </div>
      </div>

      <div className="p-4 bg-black/45 border-t border-white/10 flex justify-between items-center text-xs font-sans">
        <span className="text-[#888] font-mono text-[9px] uppercase tracking-wider">
          Author:{' '}
          <span className="text-gray-300 font-bold">{post.author}</span>
        </span>
        <span className="text-accent group-hover:underline font-bold uppercase tracking-widest text-[9px] inline-flex items-center gap-1">
          Read Article &rarr;
        </span>
      </div>
    </div>
  )
}

function BlogArticleView({
  post,
  onNavigate,
}: {
  post: BlogPost
  onNavigate: (path: string) => void
}) {
  const authorInitials = post.author
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
      <button
        type="button"
        onClick={() => onNavigate('/blog')}
        className="text-gray-400 hover:text-white text-xs flex items-center gap-1 cursor-pointer font-bold uppercase tracking-wider"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Journal Directory
      </button>

      <div className="aspect-video relative overflow-hidden rounded-none border border-white/10 shadow-2xl bg-black">
        <img
          src={post.image}
          alt={post.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-black/30 to-transparent" />
        <span className="absolute bottom-4 left-4 font-mono text-[9px] text-black bg-accent px-3 py-1 rounded-none uppercase tracking-widest font-black shadow-lg">
          {post.category}
        </span>
      </div>

      <div className="space-y-4 border-b border-white/10 pb-6 font-sans">
        <h1 className="font-serif italic text-2xl sm:text-4xl font-bold text-white tracking-tight leading-none">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-[10px] text-gray-400 font-mono uppercase tracking-wider font-semibold">
          <span className="flex items-center gap-1">
            <User className="w-4 h-4 text-accent" /> {post.author}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" /> {post.date}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" /> {post.readTime}
          </span>
        </div>
      </div>

      <article
        className="blog-wp-content max-w-none"
        dangerouslySetInnerHTML={{ __html: post.contentHtml }}
      />

      <div className="bg-[#0f0f11] border border-white/10 rounded-none p-5 flex items-center gap-4 mt-8">
        <div className="w-10 h-10 rounded-none bg-accent/10 border border-accent/25 flex items-center justify-center text-accent shrink-0 font-bold font-mono text-xs uppercase">
          {authorInitials || 'BR'}
        </div>
        <div className="font-sans">
          <p className="text-[9px] text-[#888] uppercase tracking-wider">
            Published on BattleRapPH
          </p>
          <p className="text-white text-xs font-bold uppercase tracking-wider">
            {post.author}
          </p>
        </div>
      </div>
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
        <BlogError
          message={
            postQuery.error instanceof Error
              ? postQuery.error.message
              : 'Unable to load this article.'
          }
          onRetry={() => postQuery.refetch()}
        />
      )
    }

    const post = postQuery.data
    if (!post) {
      return (
        <div className="max-w-xl mx-auto py-24 text-center space-y-4 font-sans">
          <h2 className="font-serif italic text-xl font-bold text-white">
            Article not found
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('/blog')}
            className="px-4 py-2 bg-accent text-black uppercase text-xs font-bold rounded-none cursor-pointer"
          >
            Back to Blog Journal
          </button>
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
      <BlogError
        message={
          postsQuery.error instanceof Error
            ? postsQuery.error.message
            : 'Unable to load blog posts.'
        }
        onRetry={() => postsQuery.refetch()}
      />
    )
  }

  const posts = postsQuery.data ?? []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
      <div className="space-y-2 border-b border-white/10 pb-6">
        <h1 className="font-serif italic text-3xl font-bold text-white tracking-tighter">
          Verse & Pen breakdowns Journal
        </h1>
        <p className="font-sans text-white/50 text-[10px] uppercase tracking-wider max-w-2xl leading-relaxed">
          Official updates, platform news, and breakdowns from the BattleRapPH
          team.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="bg-[#0f0f11] border border-white/10 rounded-none p-12 text-center text-white/40 font-mono text-xs uppercase">
          No posts published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {posts.map((post) => (
            <BlogPostCard key={post.slug} post={post} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  )
}
