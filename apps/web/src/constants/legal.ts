export type LegalSection = { heading: string; body: Array<string> };

export type LegalDocument = {
  title: string;
  lastUpdated: string;
  intro: string;
  sections: Array<LegalSection>;
};

export const CONTACT_EMAIL = "dev@battlerapph.com";

export const TERMS: LegalDocument = {
  title: "Terms & conditions",
  lastUpdated: "2026-12-07",
  intro:
    "This archive exists for educational, academic, and non-commercial linguistic analysis.",
  sections: [
    {
      heading: "Ownership",
      body: [
        "Battle Rap PH claims no ownership of any performance audio, video recording, or lyric. All raps, lyrics, and league trademarks belong to their respective creators and owners.",
        "Videos are played through YouTube’s own player and remain on YouTube.",
      ],
    },
    {
      heading: "Contributions",
      body: [
        "Transcriptions, annotations and corrections are contributed by listeners. Nothing here is official, and contributions may be edited or removed to keep the archive accurate.",
      ],
    },
    {
      heading: "Takedowns and corrections",
      body: [
        `If you are a creator or rights holder and want something changed or removed, email ${CONTACT_EMAIL}.`,
      ],
    },
  ],
};

export const PRIVACY_POLICY: LegalDocument = {
  title: "Privacy policy",
  lastUpdated: "2026-12-29",
  intro:
    "We do not sell tracking profiles and we do not run advertising cookies.",
  sections: [
    {
      heading: "Accounts",
      body: [
        "Accounts store an email address, your name, a username and, if you add one or sign in with Google, a profile picture. They are used to sign you in and to attribute your contributions, such as annotations.",
        "Corrections and suggestions you send are public: your user page lists them to anyone, and pages updated with your corrections name you. Turn off “Show my feedback publicly” in your preferences to keep them between you and the admins. Accounts created on or before December 29, 2026 stay private until you turn it on.",
        "Your username is public next to annotations and reviews you post, your user page lists your annotations to anyone, and admins are named on pages they update.",
        "Your likes and dislikes on other people’s annotations and corrections are counted in public, without saying who gave them.",
        "Browsing the archive does not need an account.",
      ],
    },
    {
      heading: "The website",
      body: [
        "The website uses Google Analytics to count visits and see which pages people use. It does not run advertising or sell any data.",
        "Opening an emcee’s or a league’s Facebook, Instagram, Spotify, YouTube or website link can show that page in a window on the website. It loads only when you open it, and its own privacy policy then applies.",
      ],
    },
    {
      heading: "The mobile app",
      body: [
        "The Battle Rap PH app collects no analytics, no advertising identifiers and no crash reports that identify you. Your lyric settings, such as text size, stay on your device.",
        "Videos play through YouTube’s player, which is covered by YouTube’s own privacy policy.",
      ],
    },
    {
      heading: "Removing your account",
      body: [
        `Open Account Settings and choose Delete account (battlerapph.com/account/settings#delete-account). Your sign-in, profile, picture, annotations, reviews and votes are deleted right away. Corrections you sent stay, without your name or IP address.`,
        `If you cannot sign in, email ${CONTACT_EMAIL} from the address you signed up with.`,
      ],
    },
  ],
};
