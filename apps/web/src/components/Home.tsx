/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { 
  Flame, Swords, Play, Newspaper, Heart, Award, 
  ArrowRight, Search, Sparkles, TrendingUp, DollarSign, MessageSquare, ShieldCheck,
  User, Database, MapPin, Loader2, ImageIcon
} from 'lucide-react';
import { EMCEES, BATTLES, EVENTS, KOFI_DONORS, TOP_CONTRIBUTORS } from '../data';
import { useBlogPosts } from '#/hooks/use-blog-posts';
import { useHomeBattles } from '#/hooks/use-home-battles';
import {
  formatFeaturedMonthLabel,
  homeBattleLeague,
  homeBattlePath,
  homeBattleThumbnail,
  homeEmceeAvatar,
  homeEmceeMatchup,
} from '#/services/graphql/home';
import { GraphQLError } from '#/utils/fetchGraphQL';
import type { KofiDonor } from '../types';

interface HomeProps {
  onNavigate: (path: string) => void;
}

export default function Home({ onNavigate }: HomeProps) {
  const [kofiList, setKofiList] = useState<KofiDonor[]>(KOFI_DONORS);
  const { data: blogPosts = [] } = useBlogPosts({ perPage: 4 });
  const [donorName, setDonorName] = useState('');
  const [donorAmount, setDonorAmount] = useState('5');
  const [donorMsg, setDonorMsg] = useState('');
  const [showKofiSuccess, setShowKofiSuccess] = useState(false);

  // Search input specifically for the main hero
  const [mainQuery, setMainQuery] = useState('');
  const [mainSuggestions, setMainSuggestions] = useState<any[]>([]);

  const handleMainSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setMainQuery(val);
    if (!val) {
      setMainSuggestions([]);
      return;
    }
    const q = val.toLowerCase().trim();
    const emc = EMCEES.filter(em => em.name.toLowerCase().includes(q)).map(em => ({ name: em.name, type: 'Emcee', path: `/emcees/${em.id}` }));
    const btl = BATTLES.filter(bt => bt.title.toLowerCase().includes(q)).map(bt => ({ name: bt.title, type: 'Battle', path: `/battles/${bt.id}` }));
    const evt = EVENTS.filter(ev => ev.name.toLowerCase().includes(q)).map(ev => ({ name: ev.name, type: 'Event', path: `/events/${ev.id}` }));
    
    setMainSuggestions([...emc, ...btl, ...evt].slice(0, 6));
  };

  const handleKofiSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!donorName.trim()) return;

    const newDonor: KofiDonor = {
      id: Date.now().toString(),
      name: donorName.trim(),
      amount: parseFloat(donorAmount) || 5,
      message: donorMsg.trim() || undefined,
      date: new Date().toISOString().split('T')[0],
    };

    setKofiList([newDonor, ...kofiList]);
    setDonorName('');
    setDonorMsg('');
    setShowKofiSuccess(true);
    setTimeout(() => setShowKofiSuccess(false), 4000);
  };

  const {
    featured,
    recentBattles,
    isFeaturedLoading,
    isRecentLoading,
    isError: isHomeBattlesError,
    error: homeBattlesError,
  } = useHomeBattles();

  const featuredBattle = featured?.battle;
  const featuredEmcees = featuredBattle?.emcees ?? [];
  const featuredMonthLabel = featured?.monthYear
    ? formatFeaturedMonthLabel(featured.monthYear)
    : null;

  const homeBattlesErrorMessage =
    homeBattlesError instanceof GraphQLError
      ? homeBattlesError.message
      : homeBattlesError instanceof Error
        ? homeBattlesError.message
        : 'Unable to load battles';

  return (
    <div className="space-y-12 pb-16 animate-in fade-in duration-300">
      
      {/* Hero Banner Area */}
      <section className="keep-dark relative overflow-hidden bg-[#0A0A0A] border-b border-white/10 px-4 flex flex-col justify-center items-center min-h-[calc(100vh-64px)] text-center w-full">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none">
          <div className="absolute top-[10%] right-[10%] w-[250px] h-[250px] bg-accent/5 rounded-full blur-[80px]" />
          <div className="absolute bottom-[20%] left-[5%] w-[300px] h-[300px] bg-accent/5 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-accent/5 border border-accent/20 rounded-none text-accent font-mono text-[10px] uppercase tracking-wider font-semibold">
            <Flame className="w-3.5 h-3.5 animate-pulse text-accent" /> Live Syllable Transcripts & Deep Analytics
          </div>

          <h1 className="font-serif italic text-4xl sm:text-6xl font-bold tracking-tighter text-white leading-none">
            Decode the bars.<br />
            <span className="text-accent">
              Study the pen.
            </span>
          </h1>

          <p className="font-sans text-white/50 text-xs sm:text-sm max-w-xl mx-auto leading-relaxed uppercase tracking-wide">
            Unpack multi-syllabic rhyme schemes, annotated callbacks, active head-to-head metrics, and synchronized transcripts for the world's finest battle rap.
          </p>
        </div>
      </section>

      {/* Main Grid Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left/Middle Column (Featured, Recent, Blogs) */}
          <div className="lg:col-span-2 space-y-12">
            
            {/* Featured Marquee Battle */}
            <section id="featured-battle-section">
              <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                <div className="flex items-center gap-2">
                  <h2 className="font-serif italic font-bold text-xl text-white">
                    Featured Battle of the Month
                  </h2>
                </div>
                <span className="font-mono text-[9px] bg-accent/5 text-accent px-2.5 py-0.5 border border-accent/20 rounded-none uppercase tracking-widest font-bold">
                  {featuredMonthLabel ?? 'This Month'}
                </span>
              </div>

              {isHomeBattlesError ? (
                <p className="text-red-400/90 font-mono text-[10px] uppercase tracking-widest py-8 text-center">
                  {homeBattlesErrorMessage}
                </p>
              ) : isFeaturedLoading ? (
                <div className="flex items-center justify-center gap-2 py-16 text-gray-500 text-xs uppercase tracking-widest">
                  <Loader2 className="w-4 h-4 animate-spin text-accent" />
                  Loading featured battle…
                </div>
              ) : !featuredBattle ? (
                <p className="text-white/40 font-mono text-[10px] uppercase tracking-widest py-12 text-center border border-white/10 bg-[#0f0f11]">
                  No featured battle set for this month yet.
                </p>
              ) : (
                <div className="bg-[#0f0f11] border border-white/10 rounded-none overflow-hidden hover:border-white/20 transition-all group shadow-2xl">
                  <div className="aspect-video relative overflow-hidden bg-black">
                    {homeBattleThumbnail(featuredBattle) ? (
                      <img
                        src={homeBattleThumbnail(featuredBattle)}
                        alt={featuredBattle.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-white/5">
                        <ImageIcon className="w-12 h-12 text-white/20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                    <Link
                      to={homeBattlePath(featuredBattle)}
                      id="featured-play-btn"
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-[#0A0A0A]/85 border border-white/20 hover:border-accent hover:text-accent hover:scale-105 active:scale-95 text-white rounded-full flex items-center justify-center transition-all shadow-2xl"
                    >
                      <Play className="w-6 h-6 fill-current ml-1" />
                    </Link>

                    <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
                      <div>
                        <p className="font-mono text-[9px] text-accent uppercase tracking-widest font-bold mb-1">
                          {homeBattleLeague(featuredBattle)}
                        </p>
                        <h3 className="font-serif italic font-bold text-lg sm:text-2xl text-white tracking-tight leading-none">
                          {featuredBattle.name}
                        </h3>
                      </div>
                      <span className="font-mono text-[10px] text-gray-400 bg-black/60 border border-white/5 px-2.5 py-1 rounded-none uppercase">
                        {(featuredBattle.youtubeViews ?? 0).toLocaleString()} Views
                      </span>
                    </div>
                  </div>

                  <div className="p-5 bg-[#0e0e10] border-t border-white/10 flex flex-wrap gap-6 items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-1">
                        {featuredEmcees.slice(0, 2).map((emcee) => {
                          const avatar = homeEmceeAvatar(emcee);
                          return avatar ? (
                            <img
                              key={emcee._id}
                              src={avatar}
                              alt={emcee.alias}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-none border border-white/10 object-cover"
                            />
                          ) : (
                            <span
                              key={emcee._id}
                              className="w-8 h-8 rounded-none border border-white/10 bg-white/5 flex items-center justify-center"
                            >
                              <User className="w-3.5 h-3.5 text-white/30" />
                            </span>
                          );
                        })}
                      </div>
                      <p className="text-[#888] tracking-wider uppercase font-semibold text-[10px]">
                        {homeEmceeMatchup(featuredEmcees)}
                      </p>
                    </div>
                    <Link
                      to={homeBattlePath(featuredBattle)}
                      id="featured-transcript-btn"
                      className="inline-flex items-center gap-1.5 text-[10px] text-accent hover:underline uppercase tracking-widest font-bold"
                    >
                      Analyze Transcript &rarr;
                    </Link>
                  </div>
                </div>
              )}
            </section>

            {/* Recent Battles List */}
            <section>
              <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                <h3 className="font-serif italic font-bold text-lg text-white">
                  Recent Matchups
                </h3>
                <button 
                  id="view-all-battles-btn"
                  onClick={() => onNavigate('/battles')}
                  className="font-mono text-[10px] text-accent hover:underline font-bold uppercase transition-colors"
                >
                  View All Directory
                </button>
              </div>

              {isRecentLoading ? (
                <div className="flex items-center justify-center gap-2 py-12 text-gray-500 text-xs uppercase tracking-widest">
                  <Loader2 className="w-4 h-4 animate-spin text-accent" />
                  Loading recent matchups…
                </div>
              ) : recentBattles.length === 0 ? (
                <p className="text-white/40 font-mono text-[10px] uppercase tracking-widest py-8 text-center">
                  No recent battles with published verses yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {recentBattles.map((battle) => (
                    <Link
                      key={battle._id}
                      to={homeBattlePath(battle)}
                      className="bg-[#0f0f11] border border-white/10 rounded-none overflow-hidden hover:border-white/20 transition-all group"
                    >
                      <div className="aspect-video relative overflow-hidden bg-black">
                        {homeBattleThumbnail(battle) ? (
                          <img
                            src={homeBattleThumbnail(battle)}
                            alt={battle.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-75"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-white/5">
                            <ImageIcon className="w-10 h-10 text-white/20" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                        <span className="absolute bottom-2 right-2 font-mono text-[9px] bg-[#0A0A0A] border border-white/10 text-gray-300 px-2 py-0.5 rounded-none">
                          {(battle.youtubeViews ?? 0).toLocaleString()} Views
                        </span>
                      </div>
                      <div className="p-4 space-y-2">
                        <span className="font-mono text-[9px] text-accent uppercase tracking-widest font-bold">
                          {homeBattleLeague(battle)}
                        </span>
                        <h4 className="font-serif italic font-bold text-sm text-white group-hover:text-accent transition-colors truncate">
                          {battle.name}
                        </h4>
                        <div className="flex items-center gap-2 text-[10px] uppercase font-bold text-gray-400 font-sans tracking-wide">
                          <span className="truncate">{homeEmceeMatchup(battle.emcees)}</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Industry Insights / Articles */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 border-b border-white/10 pb-2">
                <h3 className="font-serif italic font-bold text-lg text-white">
                  Editor's Journal & Pen Breakdowns
                </h3>
              </div>

              <div className="space-y-4">
                {blogPosts.map((blog) => (
                  <div
                    key={blog.slug}
                    onClick={() => onNavigate(`/blog/${blog.slug}`)}
                    className="bg-[#0f0f11] border border-white/10 p-4 sm:p-5 rounded-none flex flex-col sm:flex-row gap-4 transition-all cursor-pointer group hover:border-white/20"
                  >
                    <img
                      src={blog.image}
                      alt={blog.title}
                      referrerPolicy="no-referrer"
                      className="w-full sm:w-36 h-24 object-cover rounded-none shrink-0 border border-white/10"
                    />
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[9px] text-accent font-bold bg-accent/5 border border-accent/20 px-2 py-0.5 rounded-none uppercase">
                          {blog.category}
                        </span>
                        <span className="font-mono text-[10px] text-[#888]">{blog.readTime}</span>
                      </div>
                      <h4 className="font-serif italic font-bold text-base text-white group-hover:text-accent transition-colors line-clamp-1">
                        {blog.title}
                      </h4>
                      <p className="font-sans text-xs text-gray-400 line-clamp-2">
                        {blog.excerpt}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* Right Sidebar (Kofi Support & Top Contributors List) */}
          <div className="space-y-8">
            
            {/* Kofi Donors Widget */}
            <section className="bg-gradient-to-br from-[#121214] to-[#0A0A0A] border border-white/10 rounded-none p-5 shadow-2xl relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-28 h-28 bg-accent/5 rounded-full blur-2xl" />
              
              <div className="flex items-center gap-2 mb-4 relative z-10">
                <div className="p-1.5 bg-accent/5 rounded-none border border-accent/20">
                  <span className="text-accent font-bold text-base">☕</span>
                </div>
                <div>
                  <h3 className="font-serif italic font-bold text-base text-white">
                    Support the Lyric Project
                  </h3>
                  <p className="font-sans text-[10px] text-gray-400 uppercase tracking-wide">
                    Fuel detailed rhyme highlights
                  </p>
                </div>
              </div>

              {/* Feed of Recent Kofi Donors */}
              <div className="space-y-3 mb-4 border-b border-white/10 pb-4">
                {kofiList.map(item => (
                  <div key={item.id} className="bg-white/5 rounded-none border border-white/5 p-2.5 space-y-1 text-xs">
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-wider">
                      <span className="font-sans text-white">{item.name}</span>
                      <span className="font-mono text-accent font-bold bg-accent/10 border border-accent/20 px-1.5 py-0.5 rounded-none">
                        ${item.amount.toFixed(2)}
                      </span>
                    </div>
                    {item.message && (
                      <p className="font-sans text-gray-400 italic text-[10px]">
                        "{item.message}"
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* Support Form */}
              <form onSubmit={handleKofiSubmit} className="space-y-3 relative z-10">
                <div className="grid grid-cols-2 gap-2">
                  <input
                    id="kofi-name-input"
                    type="text"
                    required
                    maxLength={20}
                    placeholder="Nickname"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="bg-black/30 border border-white/10 rounded-none p-2 text-xs uppercase text-white placeholder-white/20 focus:outline-none focus:border-accent/40"
                  />
                  <select
                    id="kofi-amount-select"
                    value={donorAmount}
                    onChange={(e) => setDonorAmount(e.target.value)}
                    className="bg-black/30 border border-white/10 rounded-none p-2 text-xs text-white focus:outline-none focus:border-accent/40"
                  >
                    <option value="3">$3.00 (Espresso)</option>
                    <option value="5">$5.00 (Cold Brew)</option>
                    <option value="10">$10.00 (Championship Latte)</option>
                    <option value="25">$25.00 (Wordplay Kettle)</option>
                  </select>
                </div>
                <input
                  id="kofi-msg-input"
                  type="text"
                  maxLength={60}
                  placeholder="Optional cheer message..."
                  value={donorMsg}
                  onChange={(e) => setDonorMsg(e.target.value)}
                  className="w-full bg-black/30 border border-white/10 rounded-none p-2 text-xs text-white placeholder-white/20 focus:outline-none focus:border-accent/40"
                />
                <button
                  id="kofi-submit-btn"
                  type="submit"
                  className="w-full py-2.5 bg-accent hover:bg-accent/90 text-black text-[10px] uppercase font-bold font-sans rounded-none flex items-center justify-center gap-1.5 transition-all shadow-xl cursor-pointer"
                >
                  Buy Coffee
                </button>
              </form>

              {/* Toast Success Anim */}
              {showKofiSuccess && (
                <div className="absolute inset-0 bg-black/95 p-5 rounded-none border border-accent/20 flex flex-col justify-center items-center text-center animate-in fade-in duration-200">
                  <Sparkles className="w-8 h-8 text-accent mb-2 animate-bounce" />
                  <p className="font-serif italic font-bold text-base text-white">Shout-out, Donor!</p>
                  <p className="font-sans text-[10px] uppercase text-gray-500 mt-1 max-w-[180px]">
                    Your contribution was posted onto the live recognition scoreboard!
                  </p>
                </div>
              )}
            </section>

            {/* Top Contributors Portal */}
            <section className="bg-gradient-to-br from-[#121214] to-[#0A0A0A] border border-white/10 rounded-none p-5 shadow-2xl">
              <div className="flex items-center gap-2 mb-4">
                <Award className="w-5 h-5 text-accent" />
                <div>
                  <h3 className="font-serif italic font-bold text-base text-white">
                    Top Pen Contributors
                  </h3>
                  <p className="font-sans text-[10px] text-gray-500 uppercase tracking-wide">
                    Leaderboard of approved corrections
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {TOP_CONTRIBUTORS.map((contributor) => (
                  <div key={contributor.id} className="flex items-center justify-between p-2 rounded-none hover:bg-white/5 transition-all">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-5 h-5 flex items-center justify-center rounded-none border border-white/10 text-[9px] font-mono font-black ${
                        contributor.rank === 1 ? 'bg-accent text-black border-accent' : 'bg-white/10 text-gray-400'
                      }`}>
                        {contributor.rank}
                      </span>
                      <div>
                        <p className="font-sans font-semibold text-xs text-white">
                          {contributor.name}
                        </p>
                        <p className="font-mono text-[9px] text-[#666]">
                          {contributor.helpfulFeedback} community upvotes
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <span className="font-mono text-[10px] text-accent font-bold bg-accent/5 px-2 py-0.5 rounded-none flex items-center gap-1 border border-accent/15">
                        <ShieldCheck className="w-3 h-3" /> {contributor.correctionsApproved}
                      </span>
                      <p className="font-sans text-[8px] text-[#666] uppercase">Approved fixes</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 p-3 bg-accent/5 border border-accent/10 rounded-none text-center">
                <span className="font-sans text-[10px] text-gray-400 leading-relaxed block">
                  Spot a mistake in a syllable or lyric? Open any battle transcript and submit structured corrections for prompt approval!
                </span>
              </div>
            </section>

          </div>

        </div>
      </div>
    </div>
  );
}
