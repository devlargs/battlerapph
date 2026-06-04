import { useState } from 'react'
import { ArrowLeft, EyeOff, Shield } from 'lucide-react'

interface AccountSettingsProps {
  onNavigate: (path: string) => void
}

export default function AccountSettings({ onNavigate }: AccountSettingsProps) {
  const [hideResults, setHideResults] = useState(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem('hideResults') === 'true'
  })

  const handleToggle = () => {
    const next = !hideResults
    setHideResults(next)
    localStorage.setItem('hideResults', String(next))
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-in fade-in duration-300">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="text-gray-400 hover:text-white text-xs flex items-center gap-1 cursor-pointer font-bold uppercase tracking-wider"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </button>

      <div className="space-y-2 border-b border-white/10 pb-6">
        <h1 className="font-serif italic text-3xl font-bold text-white tracking-tighter">
          Account Settings
        </h1>
        <p className="font-sans text-white/50 text-[10px] uppercase tracking-wider max-w-xl leading-relaxed">
          Manage spoiler preferences and viewing options for battle results.
        </p>
      </div>

      <section className="bg-[#0f0f11] border border-white/10 rounded-none p-6 shadow-2xl space-y-6">
        <div className="flex items-center gap-2 border-b border-white/10 pb-3">
          <Shield className="w-5 h-5 text-accent" />
          <h2 className="font-serif italic font-bold text-lg text-white">
            No Spoilers
          </h2>
        </div>

        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-sans font-semibold text-sm text-white flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-accent" /> Hide Results
            </p>
            <p className="font-sans text-xs text-gray-400 leading-relaxed">
              When enabled, community verdicts, official judge scores, and battle
              outcomes are hidden until you choose to reveal them.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={hideResults}
            onClick={handleToggle}
            className={`relative w-12 h-6 rounded-none border transition-colors shrink-0 cursor-pointer ${
              hideResults
                ? 'bg-accent border-accent'
                : 'bg-black/40 border-white/20'
            }`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 bg-white transition-all ${
                hideResults ? 'left-6' : 'left-0.5'
              }`}
            />
          </button>
        </div>

        {hideResults && (
          <p className="font-mono text-[9px] text-accent uppercase tracking-wider bg-accent/5 border border-accent/20 p-3">
            Spoiler mode active — results are masked on battle detail pages.
          </p>
        )}
      </section>
    </div>
  )
}
