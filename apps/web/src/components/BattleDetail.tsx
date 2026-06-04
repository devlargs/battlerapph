/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import { 
  MessageSquare, 
  Sparkles, Share2, Play,
  Star, Send, Loader2
} from 'lucide-react';
import { BattleLyricsPanel } from '#/components/battle-lyrics/BattleLyricsPanel';
import { BattleYoutubePlayer } from '#/components/battle-lyrics/BattleYoutubePlayer';
import { useBattleDetail } from '#/hooks/use-battle-detail';
import { useYoutubePlayer } from '#/hooks/use-youtube-player';
import type { BattleDetailViewModel } from '#/services/graphql/battles';
import { GraphQLError } from '#/utils/fetchGraphQL';
import type { Emcee } from '../types';

interface BattleDetailProps {
  battleId: string;
  onNavigate: (path: string) => void;
  initialTimestamp?: number;
}

export default function BattleDetail({ battleId, onNavigate, initialTimestamp }: BattleDetailProps) {
  const { data: apiBattle, viewModel, isLoading, isError, error } = useBattleDetail(battleId);

  const errorMessage =
    error instanceof GraphQLError
      ? error.message
      : error instanceof Error
        ? error.message
        : 'Unable to load battle';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-gray-500 font-sans text-xs uppercase tracking-widest">
        <Loader2 className="w-4 h-4 animate-spin text-accent" />
        Loading battle…
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center space-y-4 font-sans">
        <h2 className="font-serif italic text-xl font-bold text-white">Could not load battle</h2>
        <p className="text-sm text-gray-500">{errorMessage}</p>
        <Link
          to="/battles"
          search={{ q: '', page: 1, sort: 'highest_viewed', league: '', event: '' }}
          className="inline-block px-4 py-2 bg-accent text-black uppercase text-xs font-bold rounded-none"
        >
          Back to Directory
        </Link>
      </div>
    );
  }

  if (!apiBattle || !viewModel) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center space-y-4 font-sans">
        <h2 className="font-serif italic text-xl font-bold text-white">Battle not found</h2>
        <Link
          to="/battles"
          search={{ q: '', page: 1, sort: 'highest_viewed', league: '', event: '' }}
          className="inline-block px-4 py-2 bg-accent text-black uppercase text-xs font-bold rounded-none"
        >
          Back to Directory
        </Link>
      </div>
    );
  }

  return (
    <BattleDetailContent
      battleId={battleId}
      viewModel={viewModel}
      onNavigate={onNavigate}
      initialTimestamp={initialTimestamp}
    />
  );
}

function BattleDetailContent({
  battleId,
  viewModel,
  onNavigate,
  initialTimestamp,
}: {
  battleId: string;
  viewModel: BattleDetailViewModel;
  onNavigate: (path: string) => void;
  initialTimestamp?: number;
}) {
  const { battle, emcees, judging, plainVerseHtml, relatedBattles, lyricsData } =
    viewModel;

  const youtubePlayer = useYoutubePlayer(battle.videoId, initialTimestamp);

  const emcee1 = emcees[0];
  const emcee2 = emcees[1];

  const emceeLookup = useMemo(() => {
    const map = new Map<string, Emcee>();
    for (const emcee of emcees) map.set(emcee.id, emcee);
    return map;
  }, [emcees]);

  const getSpeaker = (speakerId: string) => emceeLookup.get(speakerId);

  // Custom Editorial Toast alerts instead of window.alert()
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToastNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Verdict tabs and user votes
  const [activeVerdictTab, setActiveVerdictTab] = useState<'community' | 'official'>('community');
  const [userVotedFor, setUserVotedFor] = useState<string | null>(null);
  const [communityVotes, setCommunityVotes] = useState({ emcee1: 981, emcee2: 440 });

  // Scorecard state
  const [roundWinners, setRoundWinners] = useState<{ [roundNum: number]: string }>({
    1: '',
    2: '',
    3: ''
  });
  const [roundNotes, setRoundNotes] = useState<{ [roundNum: number]: string }>({
    1: '',
    2: '',
    3: ''
  });

  // Reviews state
  const [reviews, setReviews] = useState<Array<{
    id: string;
    author: string;
    rating: number;
    text: string;
    createdAt: string;
  }>>([
    {
      id: 'r_1',
      author: 'HiphopHead_PH',
      rating: 5,
      text: 'Napakalupit na bakbakan! Ang bawat linya rito ay may bigat at saysay. Best battle sa kasaysayan ng rap battle sa Pinas!',
      createdAt: '6/2/2026, 6:41:18 AM'
    },
    {
      id: 'r_2',
      author: 'Lirikal_Juan',
      rating: 4,
      text: 'Grabe ang rebuttals! Kitang kita ang sining sa pagsusulat. Sobrang solid ng performance ng magkabilang panig dito. Highly recommended panoorin!',
      createdAt: '6/2/2026, 1:21:18 PM'
    }
  ]);

  // Form controls
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  // Sync state when battleId changes
  useEffect(() => {
    if (emcee1 && emcee2) {
      setUserVotedFor(emcee1.id);
      setRoundWinners({
        1: emcee1.id,
        2: emcee1.id,
        3: emcee1.id
      });
      setRoundNotes({
        1: '',
        2: '',
        3: ''
      });
      setCommunityVotes({
        emcee1: 981,
        emcee2: 440
      });
    }
  }, [battleId, emcee1?.id, emcee2?.id]);

  const scorecardRounds =
    battle.rounds.length > 0
      ? battle.rounds.map((r) => r.number)
      : [1, 2, 3];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-in fade-in duration-300">
      
      {/* Back button and page intro */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <button 
            id="back-to-battles"
            onClick={() => onNavigate('/battles')}
            className="text-gray-400 hover:text-white text-xs flex items-center gap-1 cursor-pointer font-bold uppercase tracking-wider"
          >
            &larr; Back to Battles
          </button>
          <h1 className="font-serif italic text-2xl sm:text-3xl font-bold text-white tracking-tight">
            {battle.title}
          </h1>
          <p className="font-mono text-[9px] text-[#888] uppercase tracking-wider font-semibold">
            {battle.league} • {battle.eventName} • {battle.date}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {lyricsData && battle.videoId ? (
            <Link
              to="/battles/$battleId/watch"
              params={{ battleId }}
              search={
                initialTimestamp !== undefined && !Number.isNaN(initialTimestamp)
                  ? { t: String(initialTimestamp) }
                  : {}
              }
              className="px-4 py-2 bg-accent hover:bg-accent/90 text-black rounded-none text-[10px] uppercase tracking-widest font-black flex items-center gap-1.5 transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Watch Mode
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              showToastNotification("Share link copied to clipboard successfully!");
            }}
            className="px-4 py-2 bg-black/40 hover:bg-white/5 border border-white/10 rounded-none text-[10px] uppercase tracking-widest font-black text-gray-300 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-accent" /> Share Analysis
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: video, stats tape, related battles (Col span 5) */}
        <div className="lg:col-span-5 space-y-8">
          
          {battle.videoId ? (
            <BattleYoutubePlayer
              player={{
                containerId: youtubePlayer.containerId,
                currentTime: youtubePlayer.currentTime,
                duration: youtubePlayer.duration,
                isPlaying: youtubePlayer.isPlaying,
                isReady: youtubePlayer.isReady,
                seekTo: youtubePlayer.seekTo,
                togglePlay: youtubePlayer.togglePlay,
                pause: youtubePlayer.pause,
              }}
            />
          ) : (
            <div className="bg-[#0f0f11] border border-white/10 p-8 text-center font-mono text-xs text-gray-500 uppercase">
              No YouTube video linked
            </div>
          )}

          {/* Tale of the Tape COMPARISON */}
          <section className="bg-[#0f0f11] border border-white/10 rounded-none p-5 shadow-2xl space-y-4">
            <h3 className="font-serif italic font-bold text-base text-white border-b border-white/10 pb-2">
              Tale of the Pen (Head-to-Head Stats)
            </h3>

            <div className="space-y-4">
              {/* Grid block side-by-side comparison */}
              <div className="grid grid-cols-7 gap-1 text-center font-sans text-xs">
                
                {/* Emcee 1 */}
                <div className="col-span-3 space-y-4">
                  <div className="flex flex-col items-center">
                    <img src={emcee1?.avatar} className="w-12 h-12 rounded-none object-cover border border-white/10" alt="" />
                    {emcee1 ? (
                      <Link
                        to="/emcees/$emceeId"
                        params={{ emceeId: emcee1.slug ?? emcee1.id }}
                        className="font-bold text-white mt-1.5 truncate max-w-[100px] block text-[11px] uppercase tracking-wider hover:text-accent transition-colors"
                      >
                        {emcee1.name}
                      </Link>
                    ) : null}
                  </div>
                  
                  <div className="space-y-3 bg-black/40 p-3 rounded-none border border-white/5">
                    <div>
                      <p className="text-white/40 text-[8px] font-mono leading-none uppercase">Record</p>
                      <p className="font-mono text-[#38BDF8] font-bold mt-1 text-xs">{emcee1?.stats.wins}-{emcee1?.stats.losses}</p>
                    </div>
                    <div>
                      <p className="text-white/40 text-[8px] font-mono leading-none uppercase">Flow Style</p>
                      <p className="text-gray-300 font-semibold mt-1 text-[10px] uppercase truncate italic">{emcee1?.primaryStyle}</p>
                    </div>
                    <div>
                      <p className="text-white/40 text-[8px] font-mono leading-none uppercase">Birth Age</p>
                      <p className="text-gray-300 font-bold mt-1 text-xs">{emcee1?.stats.age} Yrs</p>
                    </div>
                  </div>
                </div>

                {/* VS Center Pillar */}
                <div className="col-span-1 flex flex-col justify-center items-center gap-12 font-mono text-[9px] text-[#555] uppercase font-black">
                  <span className="w-6 h-6 flex items-center justify-center rounded-none bg-accent/10 text-accent border border-accent/25">
                    VS
                  </span>
                  
                  <div className="space-y-7 py-3 leading-none tracking-widest">
                    <div>W/l</div>
                    <div>Type</div>
                    <div>Age</div>
                  </div>
                </div>

                {/* Emcee 2 */}
                <div className="col-span-3 space-y-4">
                  <div className="flex flex-col items-center">
                    <img src={emcee2?.avatar} className="w-12 h-12 rounded-none object-cover border border-white/10" alt="" />
                    {emcee2 ? (
                      <Link
                        to="/emcees/$emceeId"
                        params={{ emceeId: emcee2.slug ?? emcee2.id }}
                        className="font-bold text-white mt-1.5 truncate max-w-[100px] block text-[11px] uppercase tracking-wider hover:text-accent transition-colors"
                      >
                        {emcee2.name}
                      </Link>
                    ) : null}
                  </div>
                  
                  <div className="space-y-3 bg-black/40 p-3 rounded-none border border-white/5">
                    <div>
                      <p className="text-white/40 text-[8px] font-mono leading-none uppercase">Record</p>
                      <p className="font-mono text-[#38BDF8] font-bold mt-1 text-xs">{emcee2?.stats.wins}-{emcee2?.stats.losses}</p>
                    </div>
                    <div>
                      <p className="text-white/40 text-[8px] font-mono leading-none uppercase">Flow Style</p>
                      <p className="text-gray-300 font-semibold mt-1 text-[10px] uppercase truncate italic">{emcee2?.primaryStyle}</p>
                    </div>
                    <div>
                      <p className="text-white/40 text-[8px] font-mono leading-none uppercase">Birth Age</p>
                      <p className="text-gray-300 font-bold mt-1 text-xs">{emcee2?.stats.age} Yrs</p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Strengths / Weaknesses comparison maps */}
              <div className="grid grid-cols-2 gap-4 text-xs font-sans pt-3 border-t border-white/10">
                <div className="space-y-2">
                  <span className="text-accent font-bold block uppercase tracking-wider text-[9px]">{emcee1?.name} Strengths:</span>
                  <ul className="space-y-1 list-none pl-1 text-[#aaa] text-[10px] uppercase tracking-wider leading-relaxed">
                    {(emcee1?.strengths.length ? emcee1.strengths : emcee1?.bio ? [emcee1.bio] : ['—']).slice(0, 3).map((s, idx) => <li key={idx}>/ {s}</li>)}
                  </ul>
                </div>
                <div className="space-y-2">
                  <span className="text-accent font-bold block uppercase tracking-wider text-[9px]">{emcee2?.name} Strengths:</span>
                  <ul className="space-y-1 list-none pl-1 text-[#aaa] text-[10px] uppercase tracking-wider leading-relaxed">
                    {(emcee2?.strengths.length ? emcee2.strengths : emcee2?.bio ? [emcee2.bio] : ['—']).slice(0, 3).map((s, idx) => <li key={idx}>/ {s}</li>)}
                  </ul>
                </div>
              </div>

            </div>
          </section>

          {/* COMMUNITY VERDICT & SCORECARD PANEL */}
          <section className="bg-[#0f0f11] border border-white/10 rounded-none p-5 shadow-2xl space-y-5">
            
            {/* Tab Headers */}
            <div className="flex border-b border-white/10 mb-4 shrink-0 overflow-x-auto">
              <button
                type="button"
                onClick={() => setActiveVerdictTab('community')}
                className={`pb-2.5 px-3 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  activeVerdictTab === 'community'
                    ? 'border-accent text-white'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                📊 Community Verdict
              </button>
              <button
                type="button"
                onClick={() => setActiveVerdictTab('official')}
                className={`pb-2.5 px-3 text-xs font-mono font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  activeVerdictTab === 'official'
                    ? 'border-accent text-white'
                    : 'border-transparent text-gray-400 hover:text-white'
                }`}
              >
                ⚖️ Official Judges ({judging?.length ?? 0})
              </button>
            </div>

            {activeVerdictTab === 'community' ? (
              /* COMMUNITY VERDICT COMPONENT */
              <div className="space-y-3.5 animate-in fade-in duration-200">
                <span className="font-mono text-[9px] text-[#888] uppercase tracking-wider block font-semibold">
                  OVERALL COMMUNITY VOTE
                </span>
                
                <div className="grid grid-cols-2 gap-3">
                  
                  {/* Emcee 1 vote box */}
                  <div
                    onClick={() => {
                      if (userVotedFor !== emcee1?.id) {
                        setUserVotedFor(emcee1?.id || null);
                        setCommunityVotes(prev => ({ ...prev, emcee1: prev.emcee1 + 1 }));
                        showToastNotification(`Voted for ${emcee1?.name}!`);
                      }
                    }}
                    className={`relative p-5 bg-black/45 border text-center transition-all cursor-pointer select-none ${
                      userVotedFor === emcee1?.id
                        ? 'border-accent/60 ring-1 ring-accent/25 bg-black/60'
                        : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    {userVotedFor === emcee1?.id && (
                      <span className="absolute -top-2 right-2 bg-accent text-black text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 tracking-wider font-extrabold">
                        YOUR VOTE
                      </span>
                    )}
                    <p className="font-mono text-[10px] uppercase tracking-widest font-black text-accent mb-1">
                      {emcee1?.name}
                    </p>
                    <p className="font-sans text-3xl font-black text-white">
                      {communityVotes.emcee1 || communityVotes.emcee2 ? Math.round((communityVotes.emcee1 / (communityVotes.emcee1 + communityVotes.emcee2)) * 100) : 0}%
                    </p>
                    <p className="font-mono text-[9px] text-gray-500 mt-1">({communityVotes.emcee1} votes)</p>
                  </div>

                  {/* Emcee 2 vote box */}
                  <div
                    onClick={() => {
                      if (userVotedFor !== emcee2?.id) {
                        setUserVotedFor(emcee2?.id || null);
                        setCommunityVotes(prev => ({ ...prev, emcee2: prev.emcee2 + 1 }));
                        showToastNotification(`Voted for ${emcee2?.name}!`);
                      }
                    }}
                    className={`relative p-5 bg-black/45 border text-center transition-all cursor-pointer select-none ${
                      userVotedFor === emcee2?.id
                        ? 'border-accent/60 ring-1 ring-accent/25 bg-black/60'
                        : 'border-white/10 hover:border-white/20'
                    }`}
                  >
                    {userVotedFor === emcee2?.id && (
                      <span className="absolute -top-2 right-2 bg-accent text-black text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 tracking-wider font-extrabold">
                        YOUR VOTE
                      </span>
                    )}
                    <p className="font-mono text-[10px] uppercase tracking-widest font-black text-gray-300 mb-1">
                      {emcee2?.name}
                    </p>
                    <p className="font-sans text-3xl font-black text-white">
                      {communityVotes.emcee1 || communityVotes.emcee2 ? Math.round((communityVotes.emcee2 / (communityVotes.emcee1 + communityVotes.emcee2)) * 100) : 0}%
                    </p>
                    <p className="font-mono text-[9px] text-gray-500 mt-1">({communityVotes.emcee2} votes)</p>
                  </div>

                </div>

                {/* Custom styled blue split bar */}
                <div className="w-full bg-accent/20 h-1.5 rounded-none overflow-hidden relative">
                  <div
                    className="bg-accent h-full transition-all duration-500"
                    style={{
                      width: `${communityVotes.emcee1 || communityVotes.emcee2 ? (communityVotes.emcee1 / (communityVotes.emcee1 + communityVotes.emcee2)) * 100 : 50}%`
                    }}
                  />
                </div>

                <p className="text-center font-mono text-[9px] text-accent font-bold uppercase tracking-wider py-0.5 select-none animate-pulse">
                  Your overall vote has been logged! Support the culture.
                </p>
              </div>
            ) : judging && judging.length > 0 ? (
              /* OFFICIAL JUDGES PANEL */
              <div className="space-y-3.5 animate-in fade-in duration-200">
                <span className="font-mono text-[9px] text-[#888] uppercase tracking-wider block font-semibold">
                  OFFICIAL DECISION BREAKDOWN ({judging.length} PANELIST{judging.length === 1 ? '' : 'S'})
                </span>
                <div className="bg-black/35 border border-white/5 p-4 space-y-3 rounded-none">
                  <div className="flex justify-between items-center border-b border-white/15 pb-2">
                    <span className="font-sans text-xs text-gray-400 font-bold uppercase tracking-wider">Panel Judges</span>
                  </div>

                  <div className="space-y-2.5 font-sans text-xs">
                    {judging.map((entry, index) => {
                      const votedNames = entry.votedFor
                        .map((id) => getSpeaker(id)?.name)
                        .filter(Boolean)
                        .join(', ');

                      return (
                        <div key={`${entry.judge.id}-${index}`} className="space-y-1.5 border-b border-white/5 pb-2 last:border-0">
                          <div className="flex justify-between items-center gap-2">
                            <span className="text-white font-semibold">
                              {index + 1}. {entry.judge.alias}
                            </span>
                            {votedNames ? (
                              <span className="font-mono bg-accent/15 text-accent border border-accent/25 px-2 py-0.5 text-[9px] uppercase font-bold shrink-0">
                                {votedNames}
                              </span>
                            ) : null}
                          </div>
                          {entry.content ? (
                            <p className="text-gray-400 text-[10px] leading-relaxed font-serif italic">
                              {entry.content}
                            </p>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <p className="font-mono text-[10px] text-gray-500 uppercase tracking-wider">
                No official judging recorded for this battle.
              </p>
            )}

            {/* Dynamic Round-by-Round Scorecard Sub-section */}
            <div className="mt-5 border-t border-white/10 pt-5 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-mono text-[10px] font-bold text-white uppercase tracking-wider">
                  My Round-by-Round Scorecard
                </h3>
                <span className="flex items-center gap-1 bg-accent/10 border border-accent/20 text-accent px-2 py-0.5 font-mono text-[8px] font-black uppercase tracking-wider animate-pulse">
                  ✨ Live Autosave
                </span>
              </div>

              <div className="space-y-3">
                {scorecardRounds.map((roundNum) => (
                  <div key={roundNum} className="bg-black/30 border border-white/5 p-3.5 space-y-2.5 rounded-none">
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[9px] text-[#888] uppercase tracking-widest font-black">
                        ROUND {roundNum} WINNER
                      </span>
                      <div className="flex bg-black/60 border border-white/15 rounded-none p-0.5">
                        <button
                          type="button"
                          onClick={() => setRoundWinners(prev => ({ ...prev, [roundNum]: emcee1?.id || '' }))}
                          className={`px-2.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider rounded-none cursor-pointer transition-all ${
                            roundWinners[roundNum] === emcee1?.id
                              ? 'bg-accent text-black font-black'
                              : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          {emcee1?.name}
                        </button>
                        <button
                          type="button"
                          onClick={() => setRoundWinners(prev => ({ ...prev, [roundNum]: emcee2?.id || '' }))}
                          className={`px-2.5 py-0.5 text-[9px] font-mono font-bold uppercase tracking-wider rounded-none cursor-pointer transition-all ${
                            roundWinners[roundNum] === emcee2?.id
                              ? 'bg-accent text-black font-black'
                              : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          {emcee2?.name}
                        </button>
                      </div>
                    </div>
                    
                    <input
                      type="text"
                      value={roundNotes[roundNum]}
                      onChange={(e) => setRoundNotes(prev => ({ ...prev, [roundNum]: e.target.value }))}
                      placeholder={`Your notes for Round ${roundNum} (e.g., rebuttals, flow, punches...)`}
                      className="w-full bg-black/45 border border-white/15 rounded-none px-2.5 py-1.5 text-xs text-white placeholder-gray-650 focus:outline-none focus:border-accent/45 font-sans"
                    />
                  </div>
                ))}
              </div>

              {/* Dynamic computed verdict bar */}
              <div className="bg-accent/15 border border-accent/25 text-accent p-3.5 text-center text-xs font-mono font-black uppercase tracking-widest leading-none">
                {(() => {
                  const e1Wins = Object.values(roundWinners).filter(id => id === emcee1?.id).length;
                  const e2Wins = Object.values(roundWinners).filter(id => id === emcee2?.id).length;
                  if (emcee1 && emcee2) {
                    if (e1Wins >= e2Wins) {
                      return `Personal Scorecard Verdict: ${emcee1.name} wins ${e1Wins}-${e2Wins}`;
                    } else {
                      return `Personal Scorecard Verdict: ${emcee2.name} wins ${e2Wins}-${e1Wins}`;
                    }
                  }
                  return 'Personal Scorecard Verdict: Under Evaluation';
                })()}
              </div>

            </div>

          </section>

          {/* REVIEWS PANEL */}
          <section className="bg-[#0f0f11] border border-white/10 p-5 space-y-5 rounded-none shadow-2xl">
            
            {/* Title & Description */}
            <div className="space-y-1">
              <h3 className="font-sans text-sm font-bold text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-none bg-accent/10 border border-accent/25 flex items-center justify-center">
                  <MessageSquare className="w-3.5 h-3.5 text-accent" />
                </span>
                Reviews ({reviews.length})
              </h3>
              <p className="font-sans text-[11px] text-gray-500 leading-normal">
                Post your lyrical evaluation. What is your breakdown of the rounds and community outcome?
              </p>
            </div>

            {/* Submission form */}
            <div className="bg-black/30 border border-white/5 p-4 space-y-3.5 rounded-none font-sans">
              
              <span className="font-mono text-[9px] text-[#888] font-black uppercase tracking-widest block">
                WRITE A REVIEW / FEEDBACK
              </span>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!reviewText.trim()) return;
                  const newReview = {
                    id: Date.now().toString(),
                    author: reviewAuthor.trim() || 'Anonymous Critic',
                    rating: reviewRating,
                    text: reviewText.trim(),
                    createdAt: new Date().toLocaleString()
                  };
                  setReviews([newReview, ...reviews]);
                  setReviewAuthor('');
                  setReviewRating(5);
                  setReviewText('');
                  showToastNotification("Lyrical evaluation logged on public list!");
                }}
                className="space-y-3 text-xs"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 block uppercase tracking-wider">
                      Name or Alias
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., TondoLyrist"
                      value={reviewAuthor}
                      onChange={(e) => setReviewAuthor(e.target.value)}
                      className="w-full bg-black/45 border border-white/15 rounded-none p-2 text-white placeholder-gray-600 focus:outline-none focus:border-accent/40"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 block uppercase tracking-wider">
                      Your Verdict/Rating (1-5 Stars)
                    </label>
                    <div className="flex gap-1 pt-0.5">
                      {[1, 2, 3, 4, 5].map((starNum) => (
                        <button
                          type="button"
                          key={starNum}
                          onClick={() => setReviewRating(starNum)}
                          className="cursor-pointer transition-transform duration-100 hover:scale-110"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              starNum <= reviewRating ? 'text-accent fill-accent' : 'text-gray-600'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 block uppercase tracking-wider">
                    Comments / Lyrical Analysis
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Share your perspectives, target punchlines, or reasons for your verdict..."
                    className="w-full bg-black/45 border border-white/15 rounded-none p-2 p-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-accent/40 resize-none font-sans"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-accent hover:bg-accent/90 text-black font-mono font-bold uppercase tracking-wider rounded-none select-none flex items-center gap-1.5 transition-colors cursor-pointer text-[10px]"
                  >
                    <Send className="w-3 h-3" /> Submit Review
                  </button>
                </div>

              </form>

            </div>

            {/* Comment list */}
            <div className="space-y-3 font-sans text-xs">
              {reviews.map((r) => (
                <div key={r.id} className="bg-black/35 border border-white/5 p-4 space-y-2 rounded-none animate-in fade-in">
                  
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="font-bold text-white text-[11px] uppercase tracking-wide">{r.author}</h4>
                      <span className="text-[9px] text-gray-500 uppercase tracking-widest block font-mono mt-0.5">
                        {r.createdAt}
                      </span>
                    </div>

                    {/* Stars container */}
                    <div className="flex gap-0.5 shrink-0">
                      {[1, 2, 3, 4, 5].map((stIndex) => (
                        <Star
                          key={stIndex}
                          className={`w-3 h-3 ${
                            stIndex <= r.rating ? 'text-accent fill-accent' : 'text-gray-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-gray-300 leading-relaxed text-[11px] font-serif italic pt-1 border-t border-white/5">
                    {r.text}
                  </p>

                </div>
              ))}
            </div>

          </section>

          {/* Related Battles from this same Event */}
          {relatedBattles.length > 0 && (
            <section className="bg-[#0f0f11] border border-white/10 rounded-none p-5 shadow-2xl space-y-3">
              <h4 className="font-serif italic font-bold text-sm text-white">
                More Battles from this Event ({battle.eventName})
              </h4>
              <div className="space-y-2">
                {relatedBattles.map(rb => (
                  <Link
                    key={rb.id}
                    to="/battles/$battleId"
                    params={{ battleId: rb.id }}
                    className="flex items-center gap-3 bg-black/40 hover:bg-white/5 border border-white/5 p-2 rounded-none cursor-pointer transition-colors"
                  >
                    <img src={rb.thumbnail} className="w-16 h-10 object-cover rounded-none border border-white/10" alt="" />
                    <span className="font-sans text-xs text-gray-200 line-clamp-1 font-bold uppercase tracking-wider text-[9px]">{rb.title}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

        </div>

        {/* RIGHT COLUMN: plain lyrics (synced nav + timing in Watch mode) */}
        <div className="lg:col-span-7">
          {lyricsData ? (
            <BattleLyricsPanel
              lyricsData={lyricsData}
              plainVerseHtml={plainVerseHtml}
              onSeek={youtubePlayer.seekTo}
            />
          ) : plainVerseHtml ? (
            <BattleLyricsPanel
              lyricsData={{
                youtubeId: battle.videoId,
                video: { title: battle.title, artists: [], lines: [], verseGroups: [] },
              }}
              plainVerseHtml={plainVerseHtml}
            />
          ) : (
            <div className="bg-[#0f0f11] border border-white/10 p-12 text-center font-mono text-xs text-gray-500 uppercase">
              No lyrics available yet.
            </div>
          )}
        </div>

      </div>

      {/* Share/Callback General Toast Overlay */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0c0c0e] border border-accent/40 text-white p-4 rounded-none shadow-2xl flex items-center gap-3 max-w-sm animate-in slide-in-from-right duration-250">
          <div className="p-1.5 bg-accent/10 border border-accent/25 rounded-none shrink-0">
            <Sparkles className="w-4 h-4 text-accent" />
          </div>
          <div>
            <p className="font-serif italic font-bold text-xs text-white">{toastMessage}</p>
          </div>
        </div>
      )}

    </div>
  );
}
