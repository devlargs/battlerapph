import { useEffect, useState } from 'react'
import { Outlet } from '@tanstack/react-router'
import { Award, Coffee, Info, Mail, ShieldAlert, X } from 'lucide-react'
import Navigation from '#/components/Navigation'
import { useAppNavigate, useNormalizedPath } from '#/hooks/use-app-navigate'

type ModalId = 'about' | 'contact' | 'terms' | 'privacy' | 'login' | null

export default function AppShell() {
  const onNavigate = useAppNavigate()
  const currentPath = useNormalizedPath()
  const [activeModal, setActiveModal] = useState<ModalId>(null)
  const [user, setUser] = useState<{ name: string; email: string } | null>(() => {
    if (typeof window === 'undefined') return null
    const saved = localStorage.getItem('user')
    return saved ? JSON.parse(saved) : null
  })
  const [loginHandle, setLoginHandle] = useState('')
  const [loginEmail, setLoginEmail] = useState('')

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!loginHandle.trim()) return
    const newUser = {
      name: loginHandle.trim().toUpperCase(),
      email:
        loginEmail.trim() ||
        `${loginHandle.trim().toLowerCase()}@battlerapph.com`,
    }
    setUser(newUser)
    localStorage.setItem('user', JSON.stringify(newUser))
    setActiveModal(null)
    setLoginHandle('')
    setLoginEmail('')
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('user')
  }

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [currentPath])

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col justify-between">
      <div>
        <Navigation
          currentPath={currentPath}
          onNavigate={onNavigate}
          user={user}
          onLoginClick={() => setActiveModal('login')}
          onLogout={handleLogout}
        />
        <main className="min-h-[calc(100vh-140px)]">
          <Outlet />
        </main>
      </div>

      <footer className="bg-black border-t border-white/10 py-10 text-gray-400 font-sans mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            <div className="space-y-3">
              <span className="font-serif italic font-bold text-xl tracking-tighter text-white block">
                Battle Rap <span className="text-accent italic font-bold">PH</span>
              </span>
              <p className="text-[11px] leading-relaxed text-gray-400">
                Independent archive for community-contributed lyric transcriptions,
                multi-syllabic rhyme scheme breakdowns, and career metrics.
              </p>
              <p className="text-[9px] leading-relaxed text-gray-500 font-mono uppercase tracking-wider">
                Disclaimer: All raps, lyrics, slogans, and league trademarks belong
                to their respective creators and owners. Content hosted strictly for
                educational analysis and historical research.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-mono tracking-widest text-[#888888] uppercase font-bold">
                Directory & Platform
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('about')}
                    className="hover:text-accent font-medium transition-colors text-left uppercase text-[10px] tracking-wider block cursor-pointer"
                  >
                    &bull; About the Archive
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('contact')}
                    className="hover:text-accent font-medium transition-colors text-left uppercase text-[10px] tracking-wider block cursor-pointer"
                  >
                    &bull; Submissions & Contact
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('terms')}
                    className="hover:text-accent font-medium transition-colors text-left uppercase text-[10px] tracking-wider block cursor-pointer"
                  >
                    &bull; Terms & Conditions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('privacy')}
                    className="hover:text-accent font-medium transition-colors text-left uppercase text-[10px] tracking-wider block cursor-pointer"
                  >
                    &bull; Privacy Policy
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-mono tracking-widest text-[#888888] uppercase font-bold">
                Keep the Servers Alive
              </h4>
              <p className="text-[11px] text-gray-400 leading-normal">
                Battle Rap PH is built and funded by hip-hop purists. Support our
                cloud hosting and detailed breakdown workflows by throwing us a coffee.
              </p>
              <a
                href="https://ko-fi.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-accent hover:bg-accent/90 text-black text-[10px] tracking-widest uppercase font-black font-sans leading-none transition-all shadow-md group shrink-0 rounded-none cursor-pointer"
              >
                <Coffee className="w-4 h-4 fill-current group-hover:animate-bounce shrink-0" />{' '}
                Buy Us a Coffee (Ko-fi)
              </a>
            </div>
          </div>

          <div className="border-t border-white/5 pt-6 flex flex-col md:flex-row justify-between items-center text-center md:text-left gap-4">
            <div>
              <p className="text-[11px] text-gray-500 font-sans uppercase">
                © 2026 Battle Rap PH Archive. All lyric structures rights reserved.
              </p>
              <p className="font-mono text-[9px] tracking-wider text-gray-600 uppercase mt-1">
                DESIGNED WITH EDITORIAL SERIF TYPOGRAPHY AND HIGH-CONTRAST ACCENTS.
              </p>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-mono text-gray-500 uppercase">
              <span>Host Region: PH-Asia-Southeast</span>
              <span className="text-[#333]">&bull;</span>
              <span>Build 1.2.6</span>
            </div>
          </div>
        </div>
      </footer>

      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-[#0e0e11] border border-white/10 p-6 sm:p-8 space-y-6 relative rounded-none shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {activeModal === 'about' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-white/10 text-accent">
                  <Info className="w-5 h-5" />
                  <h3 className="font-serif italic font-bold text-xl text-white">
                    About Battle Rap PH
                  </h3>
                </div>
                <div className="text-xs text-gray-300 space-y-3 leading-relaxed font-sans uppercase tracking-wide">
                  <p>
                    Battle Rap PH is the premier interactive registry for Filipino
                    and global battle rap transcripts, rhyme schemes, and emcee career
                    analytics.
                  </p>
                  <p>
                    We leverage detailed high-contrast visual breakdowns to display
                    multi-syllabic rhyme flows, dynamic annotations, and metrics from
                    leagues like FlipTop, URL, and Chrome 23.
                  </p>
                </div>
              </div>
            )}

            {activeModal === 'contact' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-white/10 text-accent">
                  <Mail className="w-5 h-5" />
                  <h3 className="font-serif italic font-bold text-xl text-white">
                    Submissions & Contact
                  </h3>
                </div>
                <div className="text-xs text-gray-300 space-y-3 leading-relaxed font-sans uppercase tracking-wide">
                  <p>
                    Contributors can submit corrections directly on any active battle
                    transcript screen inside our directory.
                  </p>
                  <div className="bg-black/40 border border-white/5 p-3 font-mono text-accent text-center text-[10px] tracking-wider py-2">
                    SUBMISSIONS@BATTLERAPPH.COM
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'terms' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-white/10 text-accent">
                  <Award className="w-5 h-5" />
                  <h3 className="font-serif italic font-bold text-xl text-white">
                    Terms & Conditions
                  </h3>
                </div>
                <div className="text-xs text-gray-200 max-h-60 overflow-y-auto pr-2 scrollbar-thin space-y-3 leading-relaxed font-sans uppercase tracking-wide">
                  <p>
                    All users access these syllable transcribing platforms strictly for
                    educational, academic, and non-profit linguistic analysis.
                  </p>
                  <p>
                    Battle Rap PH holds no ownership over the raw performance audio,
                    video recordings, or lyrical copyright.
                  </p>
                </div>
              </div>
            )}

            {activeModal === 'privacy' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-white/10 text-accent">
                  <ShieldAlert className="w-5 h-5" />
                  <h3 className="font-serif italic font-bold text-xl text-white">
                    Privacy Policy
                  </h3>
                </div>
                <div className="text-xs text-gray-300 space-y-3 leading-relaxed font-sans uppercase tracking-wide">
                  <p>
                    At Battle Rap PH, we care about user privacy. We do not sell
                    tracking profiles or use cookies for advertisements.
                  </p>
                </div>
              </div>
            )}

            {activeModal === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-white/10 text-accent">
                  <Award className="w-5 h-5" />
                  <h3 className="font-serif italic font-bold text-xl text-white">
                    Judge Archives Log In
                  </h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wide mb-1">
                      Freestyle Handle (Rap Nickname)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. LOONIE_FAN_01"
                      value={loginHandle}
                      onChange={(e) => setLoginHandle(e.target.value)}
                      className="w-full p-2.5 text-xs uppercase bg-black/40 border border-[#cccccc]/20 text-white placeholder-white/30 focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-wide mb-1">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. user@domain.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full p-2.5 text-xs bg-black/40 border border-[#cccccc]/20 text-white placeholder-white/30 focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-accent text-black hover:bg-accent/80 font-sans font-black uppercase text-xs tracking-wider transition-all cursor-pointer"
                >
                  Verify Credentials & Connect
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="w-full py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white text-[10px] uppercase font-bold font-mono transition-colors cursor-pointer"
            >
              Close Overlay
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
