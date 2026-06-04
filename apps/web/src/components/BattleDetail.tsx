/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, Heart, MessageSquare, ShieldAlert, Sliders, Type, Check, 
  HelpCircle, Sparkles, AlertCircle, Share2, CornerDownRight, ExternalLink, RefreshCw, X,
  Star, Send
} from 'lucide-react';
import { BATTLES, EMCEES, PRESEEDED_ANNOTATIONS } from '../data';
import type { Battle, VerseSegment, Annotation, SubmittedCorrection } from '../types';

interface BattleDetailProps {
  battleId: string;
  onNavigate: (path: string) => void;
  initialTimestamp?: number;
}

export default function BattleDetail({ battleId, onNavigate, initialTimestamp }: BattleDetailProps) {
  const battle = BATTLES.find(b => b.id === battleId);

  if (!battle) {
    return (
      <div className="max-w-xl mx-auto py-24 text-center space-y-4 font-sans">
        <h2 className="font-serif italic text-xl font-bold text-white">Battle match not found</h2>
        <button 
          onClick={() => onNavigate('/battles')}
          className="px-4 py-2 bg-accent text-black uppercase text-xs font-bold rounded-none"
        >
          Back to Directory
        </button>
      </div>
    );
  }

  const emcee1 = EMCEES.find(e => e.id === battle.emcee1Id);
  const emcee2 = EMCEES.find(e => e.id === battle.emcee2Id);

  // States for player settings
  const [viewMode, setViewMode] = useState<'synced' | 'plain'>('synced');
  const [selectedSpeakerFilter, setSelectedSpeakerFilter] = useState({
    [battle.emcee1Id]: true,
    [battle.emcee2Id]: true
  });
  const [enableRhymes, setEnableRhymes] = useState(true);
  const [textSize, setTextSize] = useState<number>(3); // 1 to 5 mapping to text-xs, text-sm, text-base, text-lg, text-xl
  const [activeRoundNumber, setActiveRoundNumber] = useState(1);

  // Synchronized Playback State Simulation
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration] = useState(180); // 3 minutes simulated
  const playbackTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Interactive comments/likes/annotations states
  const [segmentLikes, setSegmentLikes] = useState<{ [key: string]: number }>({
    'gotti_r1_s1': 42,
    'gotti_r1_s3': 280,
    'nitty_r1_s2': 510,
    'viixen_r1_s1': 118,
    'casey_r1_s1': 95,
  });

  const [annotations, setAnnotations] = useState<{ [key: string]: Annotation[] }>(PRESEEDED_ANNOTATIONS);
  const [activeAnnotationSegmentId, setActiveAnnotationSegmentId] = useState<string | null>(null);
  const [newAnnotationAuthor, setNewAnnotationAuthor] = useState('');
  const [newAnnotationText, setNewAnnotationText] = useState('');

  // Corrections Submit State
  const [activeCorrectionSegment, setActiveCorrectionSegment] = useState<VerseSegment | null>(null);
  const [correctionText, setCorrectionText] = useState('');
  const [correctionReason, setCorrectionReason] = useState('');
  const [submittedCorrectionsList, setSubmittedCorrectionsList] = useState<SubmittedCorrection[]>([]);
  const [showCorrectionToast, setShowCorrectionToast] = useState(false);

  // Custom Editorial Toast alerts instead of window.alert()
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToastNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Track modified segments (when correction is approved)
  const [modifiedSegments, setModifiedSegments] = useState<{ [key: string]: string }>({});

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

  useEffect(() => {
    if (initialTimestamp !== undefined && !Number.isNaN(initialTimestamp)) {
      setCurrentTime(initialTimestamp);
    }
  }, [battleId, initialTimestamp]);

  // Related content
  const relatedBattles = BATTLES.filter(b => b.eventId === battle.eventId && b.id !== battle.id);

  // Playback timer ticker logic
  useEffect(() => {
    if (isPlaying) {
      playbackTimerRef.current = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= totalDuration) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    }
    return () => {
      if (playbackTimerRef.current) clearInterval(playbackTimerRef.current);
    };
  }, [isPlaying, totalDuration]);

  // Sync active round based on current elapsed seconds in simulated playback
  const activeRound = battle.rounds.find(r => r.number === activeRoundNumber) || battle.rounds[0];

  // Helper text size classes
  const textSizeClasses = ['text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl'];
  const textClass = textSizeClasses[textSize - 1];

  // Colors for multi-syllabic highlighting adjusted to Editorial theme
  const rhymeColorPool = [
    'bg-accent/15 text-accent border-b border-accent',
    'bg-white/10 text-white border-b border-white/60',
    'bg-accent/5 text-[#38BDF8]/80 border-b border-accent/40',
    'bg-white/5 text-gray-200 border-b border-white/30',
    'bg-[#0f0f11] text-accent/95 border-b border-accent/50'
  ];

  const handleSpeakerToggle = (emceeId: string) => {
    setSelectedSpeakerFilter(prev => ({
      ...prev,
      [emceeId]: !prev[emceeId]
    }));
  };

  const handleLineClick = (timestamp: number) => {
    setCurrentTime(timestamp);
    setIsPlaying(true);
  };

  const handleLikeLine = (segmentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSegmentLikes(prev => ({
      ...prev,
      [segmentId]: (prev[segmentId] || 0) + 1
    }));
  };

  const handleOpenAnnotation = (segmentId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveAnnotationSegmentId(segmentId);
    setNewAnnotationAuthor('');
    setNewAnnotationText('');
  };

  const handleAddAnnotation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAnnotationSegmentId || !newAnnotationText.trim()) return;

    const newAnnot: Annotation = {
      id: Date.now().toString(),
      segmentId: activeAnnotationSegmentId,
      author: newAnnotationAuthor.trim() || 'Anonymous Fan',
      text: newAnnotationText.trim(),
      createdAt: new Date().toISOString(),
      likes: 0
    };

    setAnnotations(prev => ({
      ...prev,
      [activeAnnotationSegmentId]: [...(prev[activeAnnotationSegmentId] || []), newAnnot]
    }));

    setActiveAnnotationSegmentId(null);
    showToastNotification("Annotation posted onto live lyrics segment!");
  };

  const handleOpenCorrection = (segment: VerseSegment, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveCorrectionSegment(segment);
    setCorrectionText(modifiedSegments[segment.id] || segment.text);
    setCorrectionReason('');
  };

  const handleSubmitCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCorrectionSegment || !correctionText.trim()) return;

    const originalText = modifiedSegments[activeCorrectionSegment.id] || activeCorrectionSegment.text;

    // Approve automatically for elegant sandbox delight!
    const newCorr: SubmittedCorrection = {
      id: Date.now().toString(),
      battleId: battle.id,
      segmentId: activeCorrectionSegment.id,
      originalText: originalText,
      correctedText: correctionText,
      reason: correctionReason,
      status: 'Approved',
      submittor: 'You (Community Moderator)',
      createdAt: new Date().toISOString()
    };

    setSubmittedCorrectionsList([newCorr, ...submittedCorrectionsList]);

    // Apply corrected line segment locally
    setModifiedSegments(prev => ({
      ...prev,
      [activeCorrectionSegment.id]: correctionText
    }));

    setActiveCorrectionSegment(null);
    setShowCorrectionToast(true);
    setTimeout(() => setShowCorrectionToast(false), 4500);
  };

  const handleCallbackClick = (ref: any) => {
    showToastNotification(`🔗 Seeking reference: Navigating details inside archive metadata.`);
    onNavigate(`/battles/${ref.battleId}?t=${ref.targetTimestamp}`);
  };

  // Find overall current speaker in simulation
  const speakersInCurrentRound = Array.from(new Set(activeRound.segments.map(s => s.speakerId)));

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

        {/* Action Button */}
        <button
          onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            showToastNotification("Share link copied to clipboard successfully!");
          }}
          className="px-4 py-2 bg-black/40 hover:bg-white/5 border border-white/10 rounded-none text-[10px] uppercase tracking-widest font-black text-gray-300 flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5 text-accent" /> Share Analysis
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: video, stats tape, related battles (Col span 5) */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Synchronized Player Box */}
          <div className="bg-[#0f0f11] border border-white/10 rounded-none overflow-hidden shadow-2xl relative">
            
            {/* Real responsive YouTube container */}
            <div className="aspect-video bg-black w-full relative">
              <iframe
                id="battle-youtube-player"
                className="w-full h-full border-0 absolute top-0 left-0"
                src={`https://www.youtube.com/embed/${battle.videoId}?autoplay=0&controls=1&mute=0`}
                title="Rap Battle Video Clip"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* Simulated Live Player Timeline (Dynamic seeking display) */}
            <div className="p-4 bg-black/55 border-t border-white/10 space-y-3 relative">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] bg-accent/10 text-accent border border-accent/25 px-2 py-0.5 rounded-none uppercase font-bold tracking-widest animate-pulse">
                  Synced Simulator
                </span>
                <span className="font-mono text-[10px] text-gray-400 font-bold uppercase">
                  {Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, '0')}{' '}
                  / {Math.floor(totalDuration / 60)}:{(totalDuration % 60).toString().padStart(2, '0')}
                </span>
              </div>

              {/* Progress track slide */}
              <input
                id="player-timeline-slider"
                type="range"
                min={0}
                max={totalDuration}
                value={currentTime}
                onChange={(e) => {
                  setCurrentTime(parseInt(e.target.value));
                  setIsPlaying(true);
                }}
                className="w-full accent-accent bg-[#1c1c21] rounded-none h-1.5 cursor-pointer appearance-none"
              />

              {/* Player buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    id="sim-play-pause-btn"
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-2 bg-accent hover:bg-accent/90 text-black font-bold rounded-none transition-colors cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-4 h-4 text-black" /> : <Play className="w-4 h-4 text-black fill-current" />}
                  </button>
                  <span className="font-mono text-[9px] uppercase tracking-wider text-gray-400">
                    {isPlaying ? 'Simulated seek is active' : 'Click lyrics below to seek!'}
                  </span>
                </div>
                
                <button
                  id="reset-sim-btn"
                  onClick={() => { setCurrentTime(0); setIsPlaying(false); }}
                  className="p-1.5 text-gray-500 hover:text-accent transition-colors"
                  title="Rewind to start"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>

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
                    <span className="font-bold text-white mt-1.5 truncate max-w-[100px] block text-[11px] uppercase tracking-wider">{emcee1?.name}</span>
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
                    <span className="font-bold text-white mt-1.5 truncate max-w-[100px] block text-[11px] uppercase tracking-wider">{emcee2?.name}</span>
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
                    {emcee1?.strengths.slice(0, 3).map((s, idx) => <li key={idx}>/ {s}</li>)}
                  </ul>
                </div>
                <div className="space-y-2">
                  <span className="text-accent font-bold block uppercase tracking-wider text-[9px]">{emcee2?.name} Strengths:</span>
                  <ul className="space-y-1 list-none pl-1 text-[#aaa] text-[10px] uppercase tracking-wider leading-relaxed">
                    {emcee2?.strengths.slice(0, 3).map((s, idx) => <li key={idx}>/ {s}</li>)}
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
                ⚖️ Official Judges (3)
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
            ) : (
              /* OFFICIAL JUDGES PANEL */
              <div className="space-y-3.5 animate-in fade-in duration-200">
                <span className="font-mono text-[9px] text-[#888] uppercase tracking-wider block font-semibold">
                  OFFICIAL DECISION BREAKDOWN (3 PANELISTS)
                </span>
                <div className="bg-black/35 border border-white/5 p-4 space-y-3 rounded-none">
                  
                  <div className="flex justify-between items-center border-b border-white/15 pb-2">
                    <span className="font-sans text-xs text-gray-400 font-bold uppercase tracking-wider">Panel Judges</span>
                    <span className="font-mono text-xs text-accent font-bold">Split Decision</span>
                  </div>

                  <div className="space-y-2.5 font-sans text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-white font-semibold">1. Judge Lyrical_Authority</span>
                      <span className="font-mono bg-accent/15 text-accent border border-accent/25 px-2 py-0.5 text-[9px] uppercase font-bold">
                        {emcee1?.name} (R1, R3)
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white font-semibold">2. Judge FlipTop_Historian</span>
                      <span className="font-mono bg-white/5 text-gray-400 border border-white/10 px-2 py-0.5 text-[9px] uppercase font-bold">
                        {emcee2?.name} (R2)
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white font-semibold">3. Judge Battle_Critic</span>
                      <span className="font-mono bg-accent/15 text-accent border border-accent/25 px-2 py-0.5 text-[9px] uppercase font-bold">
                        {emcee1?.name} (R1, R2, R3)
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-white/5 pt-2.5 flex justify-between items-center text-xs font-serif italic text-accent font-bold">
                    <span>Verified Official Outcome:</span>
                    <span className="text-black font-sans uppercase font-black tracking-wider text-[10px] bg-accent px-2 py-0.5">
                      {emcee1?.name} WINS 2-1
                    </span>
                  </div>

                </div>
              </div>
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
                {[1, 2, 3].map((roundNum) => (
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
                  <div
                    key={rb.id}
                    onClick={() => onNavigate(`/battles/${rb.id}`)}
                    className="flex items-center gap-3 bg-black/40 hover:bg-white/5 border border-white/5 p-2 rounded-none cursor-pointer transition-colors"
                  >
                    <img src={rb.thumbnail} className="w-16 h-10 object-cover rounded-none border border-white/10" alt="" />
                    <span className="font-sans text-xs text-gray-200 line-clamp-1 font-bold uppercase tracking-wider text-[9px]">{rb.title}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

        </div>

        {/* RIGHT COLUMN: Lyrics Player viewport, settings controls, annotations popovers (Col span 7) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Settings Control Block (Viewing Mode, checkboxes, toggle switch, font slider) */}
          <div className="bg-[#0f0f11] border border-white/10 rounded-none p-4 sm:p-5 shadow-2xl space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              
              {/* Viewing Mode Tabs */}
              <div className="space-y-1.5">
                <span className="font-mono text-[9px] text-[#888] uppercase tracking-wider block font-semibold"> Viewing Mode </span>
                <div className="flex bg-black/30 border border-white/10 rounded-none p-1 w-fit">
                  <button
                    onClick={() => setViewMode('synced')}
                    className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-none cursor-pointer ${
                      viewMode === 'synced' ? 'bg-accent text-black font-black' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Synced Mode
                  </button>
                  <button
                    onClick={() => setViewMode('plain')}
                    className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-none cursor-pointer ${
                      viewMode === 'plain' ? 'bg-accent text-black font-black' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Plain text
                  </button>
                </div>
              </div>

              {/* Checkbox emcee filters */}
              <div className="space-y-1.5">
                <span className="font-mono text-[9px] text-[#888] uppercase tracking-wider block font-semibold"> Filter Speakers </span>
                <div className="flex gap-4 font-sans text-[10px] uppercase tracking-wider font-bold">
                  <label className="flex items-center gap-2 cursor-pointer text-gray-300">
                    <input
                      type="checkbox"
                      checked={selectedSpeakerFilter[battle.emcee1Id]}
                      onChange={() => handleSpeakerToggle(battle.emcee1Id)}
                      className="accent-accent rounded-none border-white/15 bg-black"
                    />
                    {emcee1?.name}
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-gray-300">
                    <input
                      type="checkbox"
                      checked={selectedSpeakerFilter[battle.emcee2Id]}
                      onChange={() => handleSpeakerToggle(battle.emcee2Id)}
                      className="accent-accent rounded-none border-white/15 bg-black"
                    />
                    {emcee2?.name}
                  </label>
                </div>
              </div>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-3 border-t border-white/10 text-xs font-sans">
              
              {/* Syllabic rhyme coloring toggle switch */}
              <div className="flex items-center justify-between bg-black/30 p-2.5 border border-white/10 rounded-none">
                <div>
                  <span className="font-bold text-white text-[11px] uppercase tracking-wide block">Highlighting</span>
                  <span className="text-[9px] text-gray-500 uppercase tracking-wide block leading-none mt-1">Multi-syllable schemes</span>
                </div>
                <button
                  onClick={() => setEnableRhymes(!enableRhymes)}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-none border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    enableRhymes ? 'bg-accent' : 'bg-white/10'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-none bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      enableRhymes ? 'translate-x-[20px]' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Text Size Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[9px] font-mono text-[#888] uppercase">
                  <span className="flex items-center gap-1 font-semibold"><Type className="w-3.5 h-3.5" /> Lyrics Size </span>
                  <span>Level {textSize}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={textSize}
                  onChange={(e) => setTextSize(parseInt(e.target.value))}
                  className="w-full accent-accent bg-[#1c1c21] rounded-none h-1 cursor-pointer appearance-none"
                />
              </div>

            </div>

          </div>

          {/* Navigation Controls: Round Tabs & Current speaker indicators, Bars Navigation */}
          <div className="bg-[#0f0f11] border border-white/10 rounded-none p-4 shadow-2xl space-y-4 font-sans">
            
            {/* Round Control tabs */}
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <span className="font-mono text-[9px] text-[#888] uppercase tracking-widest font-bold shrink-0">ROUND ACTS:</span>
              <div className="flex gap-1.5 overflow-x-auto">
                {battle.rounds.map(r => (
                  <button
                    key={r.number}
                    onClick={() => setActiveRoundNumber(r.number)}
                    className={`px-3 py-1 font-bold text-[10px] uppercase tracking-wider rounded-none cursor-pointer ${
                      activeRoundNumber === r.number 
                        ? 'bg-accent text-black font-black' 
                        : 'bg-white/5 text-gray-400 hover:text-white border border-white/5'
                    }`}
                  >
                    Round {r.number}
                  </button>
                ))}
              </div>
            </div>

            {/* Speaker Control & jump markers */}
            <div className="flex items-center justify-between text-xs flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[9px] text-[#888] uppercase">Jump First:</span>
                <div className="flex gap-2">
                  {speakersInCurrentRound.map(sId => {
                    const speaker = EMCEES.find(e => e.id === sId);
                    const firstSeg = activeRound.segments.find(seg => seg.speakerId === sId);
                    return (
                      <button
                        key={sId}
                        onClick={() => firstSeg && handleLineClick(firstSeg.timestamp)}
                        className="px-2.5 py-1 bg-black/40 hover:bg-accent/10 border border-white/10 hover:border-accent/30 rounded-none text-[9px] uppercase tracking-wide text-accent font-bold flex items-center gap-1"
                        title="Jump strictly to opening bar"
                      >
                        <CornerDownRight className="w-3 h-3 text-accent" /> {speaker?.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Verse Group Selection dropdown */}
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[9px] text-[#888] uppercase">Schemes:</span>
                <select
                  onChange={(e) => {
                    const grId = e.target.value;
                    const group = battle.verseGroups.find(g => g.id === grId);
                    if (group) {
                      const startSeg = activeRound.segments.find(s => s.id === group.startSegmentId);
                      if (startSeg) handleLineClick(startSeg.timestamp);
                    }
                  }}
                  className="bg-black/40 border border-white/10 rounded-none px-2.5 py-1 text-[10px] uppercase tracking-wider text-white focus:outline-none"
                >
                  <option value="">Verse Group Seek...</option>
                  {battle.verseGroups.map(vG => (
                    <option key={vG.id} value={vG.id}>{vG.name}</option>
                  ))}
                </select>
              </div>

            </div>

          </div>

          {/* Transcript Interactions Viewports (Synced vs Plain) */}
          <div className="bg-[#0f0f11] border border-white/10 rounded-none p-5 sm:p-6 shadow-2xl space-y-6">
            
            {viewMode === 'synced' ? (
              
              /* SYNCED TRANCRIPT MODE */
              <div className="space-y-6">
                
                {activeRound.segments.length === 0 ? (
                  <div className="p-12 text-center text-white/40 font-mono text-xs uppercase">No segments preseeded.</div>
                ) : (
                  activeRound.segments.map(seg => {
                    const speaker = EMCEES.find(e => e.id === seg.speakerId);
                    const isVisible = selectedSpeakerFilter[seg.speakerId];
                    const isSegmentCurrent = currentTime >= seg.timestamp && currentTime < seg.timestamp + 8; // Highlight active block
                    
                    if (!isVisible) return null;

                    return (
                      <div
                        key={seg.id}
                        onClick={() => handleLineClick(seg.timestamp)}
                        className={`p-3.5 sm:p-4 rounded-none cursor-pointer hover:bg-white/5 transition-all outline outline-offset-2 outline-transparent border ${
                          isSegmentCurrent ? 'bg-accent/5 border-accent/25' : 'border-transparent'
                        }`}
                      >
                        {/* Speaker Indicator Block */}
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <img
                              src={speaker?.avatar}
                              alt={speaker?.name}
                              referrerPolicy="no-referrer"
                              className="w-5 h-5 rounded-none object-cover border border-white/10"
                            />
                            <span className="font-serif italic font-bold text-xs text-white">
                              {speaker?.name || 'Unknown'}
                            </span>
                            <span className="font-mono text-[9px] bg-black border border-white/5 px-1.5 py-0.5 rounded-none text-accent">
                              {Math.floor(seg.timestamp / 60)}:{(seg.timestamp % 60).toString().padStart(2, '0')}
                            </span>
                          </div>

                          {/* Line Stats Interactions controls */}
                          <div className="flex items-center gap-3">
                            <button
                              id={`like-seg-${seg.id}`}
                              onClick={(e) => handleLikeLine(seg.id, e)}
                              className="flex items-center gap-1 hover:text-accent text-white/45 transition-colors cursor-pointer"
                              title="Upvote punchline impact"
                            >
                              <Heart className={`w-3.5 h-3.5 ${segmentLikes[seg.id] ? 'text-accent fill-accent' : ''}`} />
                              <span className="font-mono text-[10px]">{segmentLikes[seg.id] || 0}</span>
                            </button>
                            
                            <button
                              id={`annot-seg-${seg.id}`}
                              onClick={(e) => handleOpenAnnotation(seg.id, e)}
                              className="flex items-center gap-1 hover:text-accent text-white/45 transition-colors cursor-pointer"
                              title="View explanations"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span className="font-mono text-[10px]">{(annotations[seg.id] || []).length}</span>
                            </button>

                            <button
                              id={`corr-seg-${seg.id}`}
                              onClick={(e) => handleOpenCorrection(seg, e)}
                              className="flex items-center gap-1 hover:text-accent text-white/45 transition-colors cursor-pointer"
                              title="Lyric correction request"
                            >
                              <ShieldAlert className="w-3.5 h-3.5 text-gray-500 hover:text-accent" />
                              <span className="text-[9px] font-mono uppercase tracking-wider font-bold">Fix</span>
                            </button>
                          </div>
                        </div>

                        {/* Line Text Render */}
                        <div className={`font-sans ${textClass} leading-relaxed text-gray-200 mt-2`}>
                          
                          {/* If rhyme Schemes coloring features are enabled */}
                          {enableRhymes && seg.syllables ? (
                            <span className="flex flex-wrap gap-x-1 items-center">
                              {seg.syllables.map((part, pIdx) => (
                                <span
                                  key={pIdx}
                                  className={`px-1.5 py-0.5 rounded-none ${rhymeColorPool[part.colorId % rhymeColorPool.length]}`}
                                >
                                  {part.text}
                                </span>
                              ))}
                            </span>
                          ) : (
                            <p className="italic font-serif">
                              "{modifiedSegments[seg.id] || seg.text}"
                            </p>
                          )}

                        </div>

                        {/* References Callback Indicators */}
                        {seg.callback && (
                          <div className="mt-3.5 p-2 bg-black border border-white/5 rounded-none flex items-center justify-between text-[10px] font-mono">
                            <span className="text-gray-400">
                              🔗 References past battle: <span className="text-accent underline font-sans italic hover:text-accent/90 cursor-pointer" onClick={(e) => { e.stopPropagation(); handleCallbackClick(seg.callback); }}>"{seg.callback.referenceName}"</span>
                            </span>
                            <ExternalLink className="w-3 h-3 text-gray-500" />
                          </div>
                        )}

                        {/* Nested preseeded annotations brief overlay */}
                        {annotations[seg.id] && annotations[seg.id].map(a => (
                          <div key={a.id} className="mt-3.5 bg-black/40 p-3 rounded-none border border-white/10 space-y-1 text-xs">
                            <div className="flex justify-between items-center border-b border-white/5 pb-1 px-1 text-[9px] uppercase tracking-wider text-gray-450">
                              <span className="font-semibold text-white">Analysis by {a.author}</span>
                              <span className="text-accent">Likes: {a.likes}</span>
                            </div>
                            <p className="text-gray-300 italic pt-1.5 font-serif leading-relaxed">
                              {a.text}
                            </p>
                          </div>
                        ))}

                      </div>
                    );
                  })
                )}

              </div>
            ) : (
              
              /* PLAIN STATIC READ MODE */
              <div className="space-y-6">
                <div className="p-3 bg-accent/5 border border-accent/15 rounded-none text-center text-[10px] text-gray-400 uppercase tracking-widest leading-relaxed">
                  Plain Reading Mode active. All player buttons, highlighters, and annotation panels are stripped for clean copying.
                </div>
                
                <div className="bg-black/30 p-6 rounded-none border border-white/10 space-y-6 max-h-[500px] overflow-y-auto">
                  {activeRound.segments.map(seg => {
                    const speaker = EMCEES.find(e => e.id === seg.speakerId);
                    const isVisible = selectedSpeakerFilter[seg.speakerId];
                    if (!isVisible) return null;
                    return (
                      <div key={seg.id} className="space-y-1">
                        <span className="font-mono text-[9px] text-accent font-black tracking-widest uppercase block">
                          [{speaker?.name || 'Speaker'}]
                        </span>
                        <p className={`font-serif ${textClass} text-gray-300 leading-relaxed italic`}>
                          {modifiedSegments[seg.id] || seg.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

            )}

            {/* Expandable Verse Groups scheme drawers */}
            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-accent" />
                <h4 className="font-serif italic font-bold text-sm text-white">
                  Spelled Rhyme Schemes (Verse Groups)
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                {battle.verseGroups.map(vGroup => (
                  <details
                    key={vGroup.id}
                    className="bg-[#0f0f11] border border-white/10 rounded-none p-3.5 space-y-2 hover:border-white/20 select-none group"
                  >
                    <summary className="font-serif italic font-bold text-gray-200 cursor-pointer flex justify-between items-center select-none">
                      <span>{vGroup.name}</span>
                      <span className="font-mono text-[9px] bg-accent/10 border border-accent/20 text-accent px-1.5 py-0.5 rounded-none font-black uppercase">Expand</span>
                    </summary>
                    <div className="mt-2 space-y-2 text-[11px] leading-relaxed text-gray-400 select-all border-t border-white/5 pt-2">
                       <p className="font-sans leading-relaxed text-[#bbb]">{vGroup.description}</p>
                      
                      <div className="flex flex-wrap gap-1 pt-1">
                        {vGroup.schemesUsed.map((sch, sIdx) => (
                          <span key={sIdx} className="bg-white/5 border border-white/5 text-gray-300 text-[9px] font-mono uppercase px-2 py-0.5 rounded-none p-0.5">
                            {sch}
                          </span>
                        ))}
                      </div>

                      <button
                        onClick={() => {
                          const startSeg = activeRound.segments.find(s => s.id === vGroup.startSegmentId);
                          if (startSeg) handleLineClick(startSeg.timestamp);
                        }}
                        className="w-full text-center py-1 mt-2 bg-accent hover:bg-accent/95 text-black text-[9px] uppercase tracking-widest font-bold rounded-none transition-colors cursor-pointer"
                      >
                        Seek Directly
                      </button>
                    </div>
                  </details>
                ))}
              </div>
            </div>

          </div>

        </div>

      </div>



      {/* ANNOTATIONS WRITE DRAWER PANEL (Popup overlay inside applet sandbox) */}
      {activeAnnotationSegmentId && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
          <div className="bg-[#0A0A0A] border border-white/15 rounded-none w-full max-w-md overflow-hidden shadow-2xl divide-y divide-white/10 animate-in slide-in-from-bottom duration-200">
            
            <div className="p-4 flex justify-between items-center bg-[#0d0d0f]">
              <span className="font-serif italic font-bold text-sm text-white">Create Bar Annotation</span>
              <button
                onClick={() => setActiveAnnotationSegmentId(null)}
                className="p-1 text-gray-500 hover:text-white"
              >
                <X className="w-5 h-5 text-accent" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="font-sans text-[10px] uppercase text-gray-500 tracking-wider leading-relaxed">
                Lending clinical insights into battle rap lyric definitions. Metaphors, wordplay, and scheme highlights are welcome.
              </p>

              <form onSubmit={handleAddAnnotation} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] text-[#888] font-mono uppercase tracking-wider block">Your Nickname</label>
                  <input
                    type="text"
                    required
                    maxLength={30}
                    placeholder="E.g., PenScholar"
                    value={newAnnotationAuthor}
                    onChange={(e) => setNewAnnotationAuthor(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-none p-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-accent/40"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-[9px] text-[#888] font-mono uppercase tracking-wider block">Explanatory analysis</label>
                  <textarea
                    required
                    rows={4}
                    maxLength={300}
                    placeholder="Unpack metaphors, callback references, and wordplay..."
                    value={newAnnotationText}
                    onChange={(e) => setNewAnnotationText(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-none p-2.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-accent/40 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-accent hover:bg-accent/90 text-black font-black text-xs uppercase tracking-widest rounded-none shadow-xl cursor-pointer transition-colors"
                >
                  Post Annotation Logs
                </button>
              </form>
            </div>

          </div>
        </div>
      )}

      {/* SUBMIT CORRECTIONS MODAL POPUP */}
      {activeCorrectionSegment && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
          <div className="bg-[#0A0A0A] border border-white/15 rounded-none w-full max-w-lg overflow-hidden shadow-2xl divide-y divide-white/10 animate-in slide-in-from-bottom duration-200">
            
            <div className="p-4 flex justify-between items-center bg-[#0d0d0f]">
              <span className="font-serif italic font-bold text-sm text-white">Community Moderator: Submit Lyric Correction</span>
              <button
                onClick={() => setActiveCorrectionSegment(null)}
                className="p-1 text-gray-500 hover:text-white hover:text-accent"
              >
                <X className="w-5 h-5 text-accent" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 bg-accent/5 border border-accent/15 rounded-none space-y-1 text-xs">
                <span className="font-bold text-accent uppercase tracking-wider text-[10px] block">Database Integrity instructions:</span>
                <p className="text-gray-400 font-sans text-[11px] leading-relaxed">
                  Spot a spelling, alignment, or syllable highlight error? Edit the lyric below, explain the error, and submit. Approved corrections improve our public database instantly!
                </p>
              </div>

              <form onSubmit={handleSubmitCorrection} className="space-y-4 font-sans text-xs">
                
                <div className="space-y-1">
                  <span className="text-[9px] text-[#888] uppercase font-mono tracking-wider block">Original Line</span>
                  <div className="p-3 bg-white/5 border border-white/5 text-gray-400 italic rounded-none font-serif">
                    "{activeCorrectionSegment.text}"
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-[#888] uppercase font-mono tracking-wider block">Proposed Correction</label>
                  <textarea
                    required
                    rows={2}
                    maxLength={150}
                    value={correctionText}
                    onChange={(e) => setCorrectionText(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-none p-2.5 text-white placeholder-gray-650 focus:outline-none focus:border-accent/40"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] text-[#888] uppercase font-mono tracking-wider block">Reason for Correction</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    placeholder="E.g., fixed spelling of Compton; updated capitalization"
                    value={correctionReason}
                    onChange={(e) => setCorrectionReason(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-none p-2.5 text-white placeholder-gray-650 focus:outline-none focus:border-accent/40"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveCorrectionSegment(null)}
                    className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 font-bold uppercase text-[10px] tracking-wider rounded-none text-center cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-accent hover:bg-accent/90 text-black font-black uppercase text-[10px] tracking-wider rounded-none shadow-xl cursor-pointer transition-colors"
                  >
                    Submit Correction
                  </button>
                </div>

              </form>
            </div>

          </div>
        </div>
      )}

      {/* Successful Correction Notification Toast */}
      {showCorrectionToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0c0c0e] border border-accent text-white p-4 rounded-none shadow-2xl flex items-center gap-3 max-w-sm animate-in slide-in-from-right duration-250">
          <div className="p-1.5 bg-accent/10 border border-accent/25 rounded-none shrink-0">
            <Check className="w-4 h-4 text-accent" />
          </div>
          <div>
            <p className="font-serif italic font-bold text-xs text-white">Correction Auto-Approved!</p>
            <p className="font-sans text-[10px] text-gray-400 mt-1 uppercase tracking-wider leading-normal">The corrected lyric has been applied and synchronized instantly across the transcript player viewport.</p>
          </div>
        </div>
      )}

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
