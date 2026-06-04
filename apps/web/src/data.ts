/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Emcee, EmceeTopLine, Battle, Event, BlogPost, KofiDonor, TopContributor, Annotation } from './types';

export const EMCEES: Emcee[] = [
  {
    id: 'geechi_gotti',
    name: 'Geechi Gotti',
    location: 'Los Angeles, California',
    bio: 'Widely considered the "People\'s Champion" of modern battle rap. Geechi Gotti is famous for his gritty street realism, authentic delivery, powerful punchlines, and back-to-back Champion of the Year (COTY) accomplishments. Founder of the EFB (Every F**king Bar) movement.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    gender: 'Male',
    stats: {
      views: 12500000,
      battles: 42,
      averageViews: 297619,
      wins: 34,
      losses: 8,
      age: 33,
    },
    debutYear: 2016,
    strengths: ['Authentic Street Realism', 'Crowd Connection', 'Heavy Relentless Punchlines', 'Rebuttal Execution'],
    weaknesses: ['Complex Wordplay Metaphors', 'Speed Variation'],
    primaryStyle: 'Real Talk & Punchlines',
    socials: {
      twitter: 'https://twitter.com/GeechiGotti',
      instagram: 'https://www.instagram.com/geechi_gotti',
      youtube: 'https://www.youtube.com/@GeechiGotti'
    }
  },
  {
    id: 'rum_nitty',
    name: 'Rum Nitty',
    location: 'Phoenix, Arizona',
    bio: 'The undisputed king of punchlines and double entendres in battle rap. Rum Nitty\'s ability to pack multiple levels of wordplay, puns, and conceptual references within a single line is unmatched. Known for his technical syllable structures.',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop',
    gender: 'Male',
    stats: {
      views: 9800000,
      battles: 38,
      averageViews: 257894,
      wins: 29,
      losses: 9,
      age: 34,
    },
    debutYear: 2012,
    strengths: ['Incredible Wordplay & Puns', 'Extremely High-Density Punchlines', 'Double Entendres', 'Creative Angles'],
    weaknesses: ['Performance & Theatrical Delivery', 'Personal Storytelling'],
    primaryStyle: 'High-Density Punchlines / Wordplay',
    socials: {
      twitter: 'https://twitter.com/RumNitty',
      instagram: 'https://www.instagram.com/rumnitty',
      youtube: 'https://www.youtube.com/@RumNitty'
    }
  },
  {
    id: 'viixen',
    name: 'Viixen the Assassin',
    location: 'Milwaukee, Wisconsin',
    bio: 'One of the most dangerous and versatile female emcees in the world. Viixen brings immense aggression, direct performance, and clever lyricism. She has commanded main stages against the best of both male and female directories alike.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop',
    gender: 'Female',
    stats: {
      views: 4200000,
      battles: 18,
      averageViews: 233333,
      wins: 14,
      losses: 4,
      age: 29,
    },
    debutYear: 2018,
    strengths: ['Intense Stage Presence', 'Aggressive Performance', 'Hard Punchlines', 'Relentless Pace'],
    weaknesses: ['Vulnerability to Defensive Angles', 'Occasional Choke/Stumbles under high pressure'],
    primaryStyle: 'Aggressive Performance & Attack',
    socials: {
      twitter: 'https://twitter.com/Viixen_Assassin',
      instagram: 'https://www.instagram.com/viixen_the_assassin',
      youtube: 'https://www.youtube.com/@ViixentheAssassin'
    }
  },
  {
    id: 'casey_jay',
    name: 'Casey Jay',
    location: 'Dallas, Texas',
    bio: 'Known for her impeccable writing ability, polished schemes, and stellar pen. Casey Jay utilizes storytelling, structured multi-syllable rhyme patterns, and witty conceptual humor to tear apart opponents. She is a multi-tournament top placing emcee.',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=400&fit=crop',
    gender: 'Female',
    stats: {
      views: 3100000,
      battles: 15,
      averageViews: 206666,
      wins: 11,
      losses: 4,
      age: 28,
    },
    debutYear: 2019,
    strengths: ['Structured Schemes', 'Multi-Syllabic Patterns', 'Storytelling & Character Assassination', 'Polished Delivery'],
    weaknesses: ['Grit & Raw Energy Output', 'Rapid Rebuttals'],
    primaryStyle: 'Technical Writing & Imagery',
    socials: {
      twitter: 'https://twitter.com/CaseyJay_TX',
      instagram: 'https://www.instagram.com/caseyjay_tx',
      youtube: 'https://www.youtube.com/@CaseyJay'
    }
  }
];

export const TOP_LINES: EmceeTopLine[] = [
  {
    id: 'line_1_geechi',
    emceeId: 'geechi_gotti',
    battleId: 'gotti_vs_nitty',
    battleTitle: 'Geechi Gotti vs. Rum Nitty',
    line: "You was in the house playin' games, waitin' on your mom to make the soup... I was in the streets, dodging shots, visualizin' the escape route!",
    context: "Geechi contrasts his authentic survival upbringing against Rum Nitty's focus purely on lyricism.",
    likes: 412,
    annotationsCount: 15,
  },
  {
    id: 'line_2_nitty',
    emceeId: 'rum_nitty',
    battleId: 'gotti_vs_nitty',
    battleTitle: 'Geechi Gotti vs. Rum Nitty',
    line: "Think you the boss, Gotti? EFB and you run the crew? / I'll leave a couple hollows in the board, now the executive/executive looking through!",
    context: "A double wordplay masterclass on 'executive looking through' referencing firing lines through a wooden board (hollow tips) and an corporate executive overlooking a board meeting.",
    likes: 589,
    annotationsCount: 28,
  },
  {
    id: 'line_3_viixen',
    emceeId: 'viixen',
    battleId: 'viixen_vs_casey',
    battleTitle: 'Viixen vs. Casey Jay',
    line: "They said Casey is the pen, she got the script designed? / Well, I brought the shredder to the stage—watch me rip apart her lines!",
    context: "Viixen opens her first round by physically addressing Casey's nickname (The Pen).",
    likes: 215,
    annotationsCount: 7,
  },
  {
    id: 'line_4_casey',
    emceeId: 'casey_jay',
    battleId: 'viixen_vs_casey',
    battleTitle: 'Viixen vs. Casey Jay',
    line: "Your schemes are full of static, turn the signal off. / One touch from the Dallas Queen and the assassin\'s soft!",
    context: "Casey using a radio frequency angle to dismantle Viixen's loud delivery style.",
    likes: 187,
    annotationsCount: 9,
  }
];

export const EVENTS: Event[] = [
  {
    id: 'event_nome_xii',
    name: 'NOME XII (Night of Main Events)',
    league: 'Ultimate Rap League (URL)',
    date: '2025-05-18',
    venue: 'The Fillmore, Atlanta, GA',
    poster: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&h=800&fit=crop',
    hasBracket: false,
    battleIds: ['gotti_vs_nitty'],
  },
  {
    id: 'event_queens_corner',
    name: 'Queens Corner Invitational II',
    league: 'Chrome 23',
    date: '2025-09-12',
    venue: 'Kings Theatre, Brooklyn, NY',
    poster: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&h=800&fit=crop',
    hasBracket: false,
    battleIds: ['viixen_vs_casey'],
  },
  {
    id: 'isabuhay_2026',
    name: 'Isabuhay Tournament Championship 2026',
    league: 'FlipTop / Global Rap League',
    date: '2026-04-10',
    venue: 'Metrotent, Pasig, Metro Manila',
    poster: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=600&h=800&fit=crop',
    hasBracket: true,
    bracket: {
      title: 'Isabuhay 2026 Grand Tournament Bracket',
      matches: [
        {
          id: 'm1',
          roundName: 'Semifinals (Bracket A)',
          player1: 'Geechi Gotti',
          player2: 'Rum Nitty',
          score1: 3,
          score2: 2,
          winner: 'Geechi Gotti',
          nextMatchId: 'finals',
        },
        {
          id: 'm2',
          roundName: 'Semifinals (Bracket B)',
          player1: 'Viixen the Assassin',
          player2: 'Casey Jay',
          score1: 3,
          score2: 1,
          winner: 'Viixen the Assassin',
          nextMatchId: 'finals',
        },
        {
          id: 'finals',
          roundName: 'Grand Finals Arena',
          player1: 'Geechi Gotti',
          player2: 'Viixen the Assassin',
          score1: undefined,
          score2: undefined,
          winner: undefined,
        },
      ],
    },
    battleIds: ['gotti_vs_nitty', 'viixen_vs_casey', 'gotti_vs_viixen'],
  },
];

export const BATTLES: Battle[] = [
  {
    id: 'gotti_vs_nitty',
    title: 'Geechi Gotti vs. Rum Nitty',
    videoId: '3Zg7_8BqNsc', // Sample YouTube ID (will load/mock nicely or stream standard YT embeds)
    emcee1Id: 'geechi_gotti',
    emcee2Id: 'rum_nitty',
    league: 'Ultimate Rap League (URL)',
    eventId: 'event_nome_xii',
    eventName: 'NOME XII',
    date: '2025-05-18',
    views: 1850000,
    thumbnail: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=800&h=450&fit=crop',
    format: '1v1',
    rounds: [
      {
        number: 1,
        segments: [
          {
            id: 'gotti_r1_s1',
            timestamp: 5,
            speakerId: 'geechi_gotti',
            text: "Look, they wanted Nitty vs. Gotti... NOME stage is set, boy, we finally in the lobby!",
            syllables: [
              { text: "wanted ", colorId: 0 },
              { text: "Nit-ty ", colorId: 1 },
              { text: "vs. ", colorId: 0 },
              { text: "Got-ti", colorId: 1 },
              { text: "...", colorId: 0 },
              { text: "fi-nal-ly ", colorId: 2 },
              { text: "in ", colorId: 0 },
              { text: "the ", colorId: 0 },
              { text: "lob-by!", colorId: 1 }
            ]
          },
          {
            id: 'gotti_r1_s2',
            timestamp: 12,
            speakerId: 'geechi_gotti',
            text: "But you ain't cut from that cloth, Nitty! You write schemes, but we live the trauma. EFB we run the block, from Compton to the Bahamas!",
            callback: {
              battleId: 'gotti_vs_viixen',
              targetTimestamp: 15,
              referenceName: "Geechi Gotti's iconic EFB intro from Compton"
            },
            syllables: [
              { text: "write ", colorId: 3 },
              { text: "schemes, ", colorId: 3 },
              { text: "we ", colorId: 0 },
              { text: "live ", colorId: 4 },
              { text: "the ", colorId: 0 },
              { text: "trau-ma. ", colorId: 0 },
              { text: "from ", colorId: 0 },
              { text: "Comp-ton ", colorId: 4 },
              { text: "to ", colorId: 0 },
              { text: "Ba-ha-ma!", colorId: 4 }
            ]
          },
          {
            id: 'gotti_r1_s3',
            timestamp: 22,
            speakerId: 'geechi_gotti',
            text: "You was in the house playin' games, waitin' on your mom to make the soup... I was in the streets, dodging shots, visualizin' the escape route!",
            syllables: [
              { text: "play-in' ", colorId: 1 },
              { text: "games, ", colorId: 1 },
              { text: "make ", colorId: 0 },
              { text: "the ", colorId: 0 },
              { text: "soup ", colorId: 5 },
              { text: "...", colorId: 0 },
              { text: "es-cape ", colorId: 1 },
              { text: "route!", colorId: 5 }
            ]
          },
          {
            id: 'nitty_r1_s1',
            timestamp: 45,
            speakerId: 'rum_nitty',
            text: "My pen is lethal, Gotti. Every stroke is like a target set. You talk about the blocks you run, but you ain't got the cartridge yet!",
            syllables: [
              { text: "le-thal, ", colorId: 2 },
              { text: "Got-ti. ", colorId: 1 },
              { text: "tar-get ", colorId: 2 },
              { text: "set. ", colorId: 3 },
              { text: "car-tridge ", colorId: 2 },
              { text: "yet!", colorId: 3 }
            ]
          },
          {
            id: 'nitty_r1_s2',
            timestamp: 55,
            speakerId: 'rum_nitty',
            text: "Think you the boss, Gotti? EFB and you run the crew? I'll leave a couple hollows in the board, now the executive/executive looking through!",
            syllables: [
              { text: "run ", colorId: 0 },
              { text: "the ", colorId: 0 },
              { text: "crew? ", colorId: 4 },
              { text: "hol-lows ", colorId: 5 },
              { text: "in ", colorId: 0 },
              { text: "the ", colorId: 0 },
              { text: "board ", colorId: 5 },
              { text: "...", colorId: 0 },
              { text: "ex-ec-u-tive ", colorId: 1 },
              { text: "look-ing ", colorId: 2 },
              { text: "through!", colorId: 4 }
            ]
          }
        ]
      },
      {
        number: 2,
        segments: [
          {
            id: 'gotti_r2_s1',
            timestamp: 90,
            speakerId: 'geechi_gotti',
            text: "Round two, you got your vocabulary out, lookin' up synonyms on your phone. But that don't save you when you on this stage alone!",
            syllables: [
              { text: "syn-o-nyms ", colorId: 1 },
              { text: "on ", colorId: 0 },
              { text: "your ", colorId: 0 },
              { text: "phone. ", colorId: 2 },
              { text: "stage ", colorId: 0 },
              { text: "a-lone!", colorId: 2 }
            ]
          },
          {
            id: 'nitty_r2_s1',
            timestamp: 120,
            speakerId: 'rum_nitty',
            text: "I go bananas in this ring, monkeys in a cage react. A bullet right through your defensive lines: that's a quarterback sack!",
            syllables: [
              { text: "ba-nan-as ", colorId: 1 },
              { text: "in ", colorId: 0 },
              { text: "this ", colorId: 0 },
              { text: "ring, ", colorId: 3 },
              { text: "quar-ter-back ", colorId: 1 },
              { text: "sack!", colorId: 3 }
            ]
          }
        ]
      }
    ],
    verseGroups: [
      {
        id: 'vg_1_gotti',
        name: "Lobby Entry & Street Realism",
        description: "Geechi sets his stage and introduces the core street theme, delivering a crushing line on physical survival vs pen gymnastics.",
        schemesUsed: ["AABB Rhyme Scheme", "Assonance on /i/ sounds", "Contrast Imagery"],
        startSegmentId: 'gotti_r1_s1',
        endSegmentId: 'gotti_r1_s3'
      },
      {
        id: 'vg_1_nitty',
        name: "Rum Nitty's Double Entendre Retaliation",
        description: "Nitty uses high-level office board metaphors and firearm jargon to construct an insanely complex corporate pun.",
        schemesUsed: ["Double Entendre", "Multi-syllabic Wordplay on 'Executive board'"],
        startSegmentId: 'nitty_r1_s1',
        endSegmentId: 'nitty_r1_s2'
      }
    ]
  },
  {
    id: 'viixen_vs_casey',
    title: 'Viixen the Assassin vs. Casey Jay',
    videoId: '3Zg7_8BqNsc', // Shared mock playback
    emcee1Id: 'viixen',
    emcee2Id: 'casey_jay',
    league: 'Chrome 23',
    eventId: 'event_queens_corner',
    eventName: 'Queens Corner Invitational II',
    date: '2025-09-12',
    views: 890000,
    thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&h=450&fit=crop',
    format: '1v1',
    rounds: [
      {
        number: 1,
        segments: [
          {
            id: 'viixen_r1_s1',
            timestamp: 8,
            speakerId: 'viixen',
            text: "They said Casey is the pen, she got the script designed? Well, I brought the shredder to the stage—watch me rip apart her lines!",
            syllables: [
              { text: "script ", colorId: 1 },
              { text: "de-signed? ", colorId: 2 },
              { text: "rip ", colorId: 1 },
              { text: "her ", colorId: 0 },
              { text: "lines!", colorId: 2 }
            ]
          },
          {
            id: 'casey_r1_s1',
            timestamp: 32,
            speakerId: 'casey_jay',
            text: "Your schemes are full of static, turn the signal off. One touch from the Dallas Queen and the assassin's soft!",
            syllables: [
              { text: "sig-nal ", colorId: 3 },
              { text: "off. ", colorId: 4 },
              { text: "as-sas-sin's ", colorId: 3 },
              { text: "soft!", colorId: 4 }
            ]
          }
        ]
      }
    ],
    verseGroups: [
      {
        id: 'vg_v_c_1',
        name: "Shredder Metaphor & Static Frequency Counter",
        description: "An exchange focusing on the physical properties of writing instruments and technology frequencies.",
        schemesUsed: ["Direct Discredit", "Syllable Rhymes (/i_d/ and /o_f/)"],
        startSegmentId: 'viixen_r1_s1',
        endSegmentId: 'casey_r1_s1'
      }
    ]
  },
  {
    id: 'gotti_vs_viixen',
    title: 'Geechi Gotti vs. Viixen the Assassin',
    videoId: '3Zg7_8BqNsc', // Shared mock playback
    emcee1Id: 'geechi_gotti',
    emcee2Id: 'viixen',
    league: 'FlipTop / Global Rap League',
    eventId: 'isabuhay_2026',
    eventName: 'Isabuhay Tournament Championship 2026',
    date: '2026-04-10',
    views: 1210000,
    thumbnail: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&h=450&fit=crop',
    format: '1v1',
    rounds: [
      {
        number: 1,
        segments: [
          {
            id: 'gv_r1_s1',
            timestamp: 10,
            speakerId: 'geechi_gotti',
            text: "This the Isabuhay Finals, the trophy belongs in the West! You put up a fighting stance Viixen, but you won't survive the test!",
            syllables: [
              { text: "tro-phy ", colorId: 1 },
              { text: "in ", colorId: 0 },
              { text: "the ", colorId: 0 },
              { text: "West! ", colorId: 2 },
              { text: "sur-vive ", colorId: 1 },
              { text: "the ", colorId: 0 },
              { text: "test!", colorId: 2 }
            ]
          },
          {
            id: 'gv_r1_s2',
            timestamp: 40,
            speakerId: 'viixen',
            text: "A people's champ doesn't mean a thing when the executioner holds the blade. I've carved my way to the top, and your crown will surely fade!",
            syllables: [
              { text: "holds ", colorId: 3 },
              { text: "the ", colorId: 0 },
              { text: "blade. ", colorId: 4 },
              { text: "sure-ly ", colorId: 3 },
              { text: "fade!", colorId: 4 }
            ]
          }
        ]
      }
    ],
    verseGroups: [
      {
        id: 'vg_gv_1',
        name: "The Crown & The Blade Clash",
        description: "Title pressure and crown supremacy angle between the West Coast Champion and the Assassin.",
        schemesUsed: ["Crown Tropes", "Executioner Imagery", "Monosyllabic Endings"],
        startSegmentId: 'gv_r1_s1',
        endSegmentId: 'gv_r1_s2'
      }
    ]
  }
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog_1',
    title: 'The Rise of Chrome 23: Reinventing Female Battle Rap',
    excerpt: 'How Chrome 23 is carving its own legacy with massive cards, competitive tournaments, and top-tier lyrical productions.',
    content: `Battle rap has historically been dominated by male-centric cards, but over the last three years, promotional leagues have risen to change the narrative. Spearheaded by elite community voices, Chrome 23 has stood out as a premium platform celebrating female lyricists.

With events like "Queens Corner II", we see Casey Jay and Viixen headlining major matchups, securing views that rival standard URL cards. In this piece, we explore the writing styles, the unique marketing strategy of Chrome, and why the "pen" is currently at an all-time high in the female directory.

### Why The Writing Style Is Elevating

Unlike traditional street rap leagues, Chrome 23 competitors focus heavily on structure, internal rhyme patterns, and deep thematic angles. This high writing proficiency forces every contender to step up, leading to battles that are less dependent on generic crowd interactions and more focused on dense lyrical merit.

*   **Diverse styles**: From Casey Jay's precise setups to Viixen's lethal performance.
*   **Production value**: Polished lighting, intimate stages, and synchronized lyric distribution.
*   **Tournament culture**: Lucrative cash prizes that motivate rappers to commit their absolute best three rounds.

With more crossover battles announced, the female directory is no longer a separate division; it is setting the pace for the entire industry.`,
    author: 'Malik "StreetWrites" Jackson',
    date: '2026-05-15',
    readTime: '5 min read',
    category: 'Industry Analysis',
    image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=450&fit=crop',
  },
  {
    id: 'blog_2',
    title: 'Anatomy of a Punchline: Deciphering Rum Nitty\'s Pen',
    excerpt: 'We break down the technical syllables and multi-layered wordplay of Rum Nitty\'s legendary "Executive" scheme.',
    content: `What makes a line a "classic"? In battle rap history, a punchline usually works on one of three levels: homophones, physical stage props, or metaphorical callbacks. However, Rum Nitty has consistently operated on a fourth level: high-density multi-layered wordplay.

In his battle against Geechi Gotti at NOME XII, Nitty delivered the infamous **"executive board"** bar. Let's break down the exact anatomy of that scheme to understand why the room exploded.

### The Breakdown

> "I'll leave a couple hollows in the board, now the executive/executive looking through!"

At first listen, the crowd reacts to the aggressive gun bar (hollow-point bullets puncturing wood panels). But the secondary layers reveal:

1.  **"Hollows in the board"**: Reference to leaving holes (hollows) in opponents/wooden planks.
2.  **"Executive looking through"**: Corporate executives looking through empty boards of companies, or actual bodies acting as executives looking through bullet holes.
3.  **Homophone manipulation**: The sound pairing of "executive looking through" and "hacks executing/executive reviewing".

By packing two different industries (corporate governance and high-caliber ammo) into a single delivery, Nitty demonstrates a technical proficiency that few other emcees can touch. It is this depth that secures his position as one of the most studied pens in the directory.`,
    author: 'Sarah Chen, Chief Pen Analyst',
    date: '2026-05-28',
    readTime: '7 min read',
    category: 'Lyrics & Penwork',
    image: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800&h=450&fit=crop',
  },
];

export const KOFI_DONORS: KofiDonor[] = [
  { id: '1', name: 'BarExpert_92', amount: 25.00, message: 'Keep annotating these classic cards! The rhyme highlight feature is incredible.', date: '2026-06-03' },
  { id: '2', name: 'WestCoastFanatic', amount: 15.00, message: 'Geechi COTY forever! Love from LA.', date: '2026-06-01' },
  { id: '3', name: 'PenWarrior', amount: 50.00, message: 'This platform makes hip-hop study so much easier. Phenomenal work!', date: '2026-05-29' },
  { id: '4', name: 'SyllableSlayer', amount: 10.00, message: 'Small tip for the developers. Fantastic design!', date: '2026-05-25' },
];

export const TOP_CONTRIBUTORS: TopContributor[] = [
  { id: 'c1', name: 'VerseDecoder', correctionsApproved: 142, helpfulFeedback: 389, rank: 1 },
  { id: 'c2', name: 'LyricLover99', correctionsApproved: 98, helpfulFeedback: 212, rank: 2 },
  { id: 'c3', name: 'Spit-Fire-Scribe', correctionsApproved: 85, helpfulFeedback: 175, rank: 3 },
  { id: 'c4', name: 'HipHopHistorian', correctionsApproved: 64, helpfulFeedback: 140, rank: 4 },
];

// Initial preseeded annotations for segment IDs on the UI
export const PRESEEDED_ANNOTATIONS: { [key: string]: Annotation[] } = {
  'gotti_r1_s3': [
    {
      id: 'a1',
      segmentId: 'gotti_r1_s3',
      author: 'RapScholar_101',
      text: "This bar highlights the absolute street authenticity of Geechi Gotti. He contrasts a protected suburban life (waiting for hot food in the family house) with his reality growing up under active fire on Compton street corners. The delivery is extremely hard-hitting because of its grounded truth.",
      createdAt: '2025-05-19T10:00:00Z',
      likes: 120,
    }
  ],
  'nitty_r1_s2': [
    {
      id: 'a2',
      segmentId: 'nitty_r1_s2',
      author: 'LyricsAnalyst_Prime',
      text: "**Corporate Wordplay Masterclass:**\n\n'Hollows in the board' plays with:\n1. Shooting hollow-point bullets into a literal piece of wood (board), letting light poke through.\n2. In a corporate executive boardroom, if you take out members of the board ('hollows' meaning empty seats), the remaining executives look through the budget or directory.\n\nThis is one of the most famous wordplay lines of the decade.",
      createdAt: '2025-05-18T23:30:00Z',
      likes: 342,
    }
  ]
};
