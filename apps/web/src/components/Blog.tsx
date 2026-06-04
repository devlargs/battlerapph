/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ArrowLeft, Calendar, User, Newspaper, Clock, BookOpen } from 'lucide-react';
import { BLOG_POSTS } from '../data';

interface BlogProps {
  blogId?: string; // Optional: If passed, acts as single reading view
  onNavigate: (path: string) => void;
}

export default function Blog({ blogId, onNavigate }: BlogProps) {
  
  if (blogId) {
    // Single Article View
    const post = BLOG_POSTS.find(b => b.id === blogId);

    if (!post) {
      return (
        <div className="max-w-xl mx-auto py-24 text-center space-y-4 font-sans">
          <h2 className="font-serif italic text-xl font-bold text-white">Article not found</h2>
          <button 
            onClick={() => onNavigate('/blog')}
            className="px-4 py-2 bg-accent text-black uppercase text-xs font-bold rounded-none cursor-pointer"
          >
            Back to Blog Journal
          </button>
        </div>
      );
    }

    // Split text into paragraphs for clean reading
    const paragraphs = post.content.split('\n\n');

    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
        
        {/* Back Link */}
        <button
          onClick={() => onNavigate('/blog')}
          className="text-gray-400 hover:text-white text-xs flex items-center gap-1 cursor-pointer font-bold uppercase tracking-wider"
        >
          &larr; Back to Journal Directory
        </button>

        {/* Hero image header */}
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

        {/* Article header metadata info */}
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

        {/* Article main text contents rendered cleanly */}
        <article className="prose prose-invert max-w-none text-gray-300 font-sans text-sm sm:text-base leading-relaxed space-y-6">
          {paragraphs.map((para, pIdx) => {
            // Very basic parser to render H3 headers styled differently
            if (para.startsWith('### ')) {
              return (
                <h3 key={pIdx} className="font-serif italic text-lg sm:text-xl font-bold text-white pt-4 tracking-tight border-l-2 border-accent pl-3">
                  {para.replace('### ', '')}
                </h3>
              );
            }
            // Basic layout lists
            if (para.startsWith('*   ')) {
              const listItems = para.split('\n');
              return (
                <ul key={pIdx} className="list-disc pl-6 space-y-1.5 text-gray-300 my-2 leading-relaxed">
                  {listItems.map((li, i) => (
                    <li key={i}>{li.replace('*   ', '').replace('**', '').replace('**', '')}</li>
                  ))}
                </ul>
              );
            }
            // Basic bullet indent blocks
            if (para.startsWith('1.  ')) {
              const orderedItems = para.split('\n');
              return (
                <ol key={pIdx} className="list-decimal pl-6 space-y-2 text-gray-300 my-2 leading-relaxed">
                  {orderedItems.map((li, i) => (
                    <li key={i}>{li.replace(/^\d+\.\s+/, '').replace(/\*\*/g, '')}</li>
                  ))}
                </ol>
              );
            }
            // Quote blocks
            if (para.startsWith('> ')) {
              return (
                <blockquote key={pIdx} className="border-l-4 border-accent pl-4 py-2.5 italic bg-accent/5 text-white rounded-none font-serif">
                  {para.replace('> ', '')}
                </blockquote>
              );
            }

            return (
              <p key={pIdx} className="whitespace-pre-line text-xs sm:text-sm text-gray-300 leading-relaxed">
                {para}
              </p>
            );
          })}
        </article>

        {/* Author badge footer */}
        <div className="bg-[#0f0f11] border border-white/10 rounded-none p-5 flex items-center gap-4 mt-8">
          <div className="w-10 h-10 rounded-none bg-accent/10 border border-accent/25 flex items-center justify-center text-accent shrink-0 font-bold font-mono text-xs uppercase">
            MW
          </div>
          <div className="font-sans">
            <p className="text-[9px] text-[#888] uppercase tracking-wider">Published by Chief Pen Editor</p>
            <p className="text-white text-xs font-bold uppercase tracking-wider">{post.author}</p>
          </div>
        </div>

      </div>
    );
  }

  // All Blogs List Page
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
      
      {/* Title Header */}
      <div className="space-y-2 border-b border-white/10 pb-6">
        <h1 className="font-serif italic text-3xl font-bold text-white tracking-tighter">
          Verse & Pen breakdowns Journal
        </h1>
        <p className="font-sans text-white/50 text-[10px] uppercase tracking-wider max-w-2xl leading-relaxed">
          Track official analysis of syllable matches, upcoming league statistics, event summaries, and features exploring technical hip-hop writing proficiency.
        </p>
      </div>

      {/* Blogs Layout Feed */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {BLOG_POSTS.map(post => (
          <div
            key={post.id}
            onClick={() => onNavigate(`/blog/${post.id}`)}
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
                  <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {post.date}</span>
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
              <span className="text-[#888] font-mono text-[9px] uppercase tracking-wider">Author: <span className="text-gray-300 font-bold">{post.author}</span></span>
              <span className="text-accent group-hover:underline font-bold uppercase tracking-widest text-[9px] inline-flex items-center gap-1 cursor-pointer">
                Read Article &rarr;
              </span>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
