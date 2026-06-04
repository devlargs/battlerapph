import { useEffect, useState } from 'react'
import { Award } from 'lucide-react'
import GoogleButton from '#/components/auth/GoogleButton'
import LoginForm from '#/components/auth/LoginForm'
import ReCaptcha from '#/components/auth/ReCaptcha'
import SignupForm from '#/components/auth/SignupForm'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useToast } from '#/hooks/useToast'

type AuthOverlayProps = {
  isOpen: boolean
  onClose: () => void
}

export default function AuthOverlay({ isOpen, onClose }: AuthOverlayProps) {
  const { showError } = useToast()
  const [activeTab, setActiveTab] = useState<'login' | 'create'>('login')
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false)
  const [isAuthenticating, setIsAuthenticating] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    const existing = document.querySelector('script[data-google-gsi]')
    if (existing) {
      setIsGoogleLoaded(true)
      return
    }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.dataset.googleGsi = 'true'
    script.onload = () => setIsGoogleLoaded(true)
    script.onerror = () => showError('Failed to load Google Sign-In')
    document.head.appendChild(script)
  }, [isOpen, showError])

  useEffect(() => {
    if (!isOpen) {
      setActiveTab('login')
      setIsAuthenticating(false)
    }
  }, [isOpen])

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent
        overlayClassName="bg-black/95 backdrop-blur-sm"
        className="sm:max-w-lg max-h-[90vh] overflow-y-auto scrollbar-thin gap-5 border border-white/10 bg-[#0e0e11] p-6 text-white ring-white/10 sm:p-8 [&_[data-slot=dialog-close]]:text-gray-400 [&_[data-slot=dialog-close]]:hover:text-white"
        showCloseButton
      >
        <DialogHeader className="gap-3 border-b border-white/10 pb-3 pr-8">
          <DialogTitle className="flex items-center gap-2 font-serif text-xl font-bold italic text-white">
            <Award className="h-5 w-5 text-accent" />
            Judge Archives
          </DialogTitle>
        </DialogHeader>

        <div
          className="flex w-full items-center rounded-none border border-white/10 bg-black/40 p-1"
          role="tablist"
        >
          <button
            type="button"
            className={`flex-1 cursor-pointer py-2 text-center text-[10px] font-semibold uppercase tracking-wider ${
              activeTab === 'login'
                ? 'bg-accent font-black text-black'
                : 'text-gray-400 hover:text-white'
            }`}
            onClick={() => setActiveTab('login')}
          >
            Login
          </button>
          <button
            type="button"
            className={`flex-1 cursor-pointer py-2 text-center text-[10px] font-semibold uppercase tracking-wider ${
              activeTab === 'create'
                ? 'bg-accent font-black text-black'
                : 'text-gray-400 hover:text-white'
            }`}
            onClick={() => setActiveTab('create')}
          >
            Create Account
          </button>
        </div>

        {activeTab === 'login' ? (
          <div className="space-y-4">
            <p className="font-mono text-[9px] uppercase tracking-wider text-gray-400">
              Sign in via
            </p>
            <GoogleButton
              variant="login"
              onSuccessClose={onClose}
              className="w-full"
              isGoogleLoaded={isGoogleLoaded}
              isDisabled={isAuthenticating}
              onAuthStart={() => setIsAuthenticating(true)}
              onAuthEnd={() => setIsAuthenticating(false)}
            />
            <div className="relative flex items-center py-1">
              <div className="grow border-t border-white/10" />
              <span className="mx-4 shrink font-mono text-[10px] uppercase text-gray-500">
                Or
              </span>
              <div className="grow border-t border-white/10" />
            </div>
            <LoginForm
              onSuccess={onClose}
              captchaToken={captchaToken}
              isDisabled={isAuthenticating}
              onAuthStart={() => setIsAuthenticating(true)}
              onAuthEnd={() => setIsAuthenticating(false)}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <p className="font-mono text-[9px] uppercase tracking-wider text-gray-400">
              Create your account
            </p>
            <GoogleButton
              variant="signup"
              onSuccessClose={onClose}
              className="w-full"
              isGoogleLoaded={isGoogleLoaded}
              isDisabled={isAuthenticating}
              onAuthStart={() => setIsAuthenticating(true)}
              onAuthEnd={() => setIsAuthenticating(false)}
            />
            <div className="relative flex items-center py-1">
              <div className="grow border-t border-white/10" />
              <span className="mx-4 shrink font-mono text-[10px] uppercase text-gray-500">
                Or
              </span>
              <div className="grow border-t border-white/10" />
            </div>
            <SignupForm
              onSuccess={onClose}
              captchaToken={captchaToken}
              isDisabled={isAuthenticating}
              onAuthStart={() => setIsAuthenticating(true)}
              onAuthEnd={() => setIsAuthenticating(false)}
            />
          </div>
        )}

        <div className="hidden">
          <ReCaptcha
            onVerify={setCaptchaToken}
            onError={() => setCaptchaToken(null)}
          />
        </div>

        <DialogFooter className="sm:justify-stretch">
          <button
            type="button"
            onClick={onClose}
            className="w-full cursor-pointer border border-white/10 bg-white/5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white transition-colors hover:bg-white/10"
          >
            Close
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
