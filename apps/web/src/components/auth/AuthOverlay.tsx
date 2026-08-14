import { useEffect, useState } from 'react'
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
        overlayClassName="bg-overlay backdrop-blur-sm"
        className="scrollbar-thin max-h-[90vh] gap-5 overflow-y-auto rounded-none border border-line-strong bg-surface p-6 text-fg sm:max-w-lg sm:p-8 [&_[data-slot=dialog-close]]:text-fg-muted [&_[data-slot=dialog-close]]:hover:text-fg"
        showCloseButton
      >
        <DialogHeader className="gap-2 border-b border-line pb-4 pr-8 text-left">
          <DialogTitle className="font-display text-2xl text-fg">
            {activeTab === 'login' ? 'Sign in' : 'Create account'}
          </DialogTitle>
          <p className="text-sm leading-normal text-fg-muted">
            An account lets you submit transcript corrections and get credited
            for approved fixes.
          </p>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-px border border-line bg-line" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'login'}
            className={`whitespace-nowrap py-2.5 text-center text-2xs font-bold uppercase tracking-label transition-colors duration-[--dur-fast] ease-out ${
              activeTab === 'login'
                ? 'bg-accent text-accent-fg'
                : 'bg-surface text-fg-muted hover:text-fg'
            }`}
            onClick={() => setActiveTab('login')}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'create'}
            className={`whitespace-nowrap py-2.5 text-center text-2xs font-bold uppercase tracking-label transition-colors duration-[--dur-fast] ease-out ${
              activeTab === 'create'
                ? 'bg-accent text-accent-fg'
                : 'bg-surface text-fg-muted hover:text-fg'
            }`}
            onClick={() => setActiveTab('create')}
          >
            Create account
          </button>
        </div>

        {activeTab === 'login' ? (
          <div className="space-y-4">
            <p className="label text-fg-subtle">Continue with</p>
            <GoogleButton
              variant="login"
              onSuccessClose={onClose}
              className="w-full"
              isGoogleLoaded={isGoogleLoaded}
              isDisabled={isAuthenticating}
              onAuthStart={() => setIsAuthenticating(true)}
              onAuthEnd={() => setIsAuthenticating(false)}
            />
            <div className="flex items-center gap-4 py-1">
              <span className="h-px grow bg-line" />
              <span className="label shrink-0 text-fg-subtle">or</span>
              <span className="h-px grow bg-line" />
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
            <p className="label text-fg-subtle">Continue with</p>
            <GoogleButton
              variant="signup"
              onSuccessClose={onClose}
              className="w-full"
              isGoogleLoaded={isGoogleLoaded}
              isDisabled={isAuthenticating}
              onAuthStart={() => setIsAuthenticating(true)}
              onAuthEnd={() => setIsAuthenticating(false)}
            />
            <div className="flex items-center gap-4 py-1">
              <span className="h-px grow bg-line" />
              <span className="label shrink-0 text-fg-subtle">or</span>
              <span className="h-px grow bg-line" />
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
            className="w-full border border-line-strong py-2.5 text-2xs font-bold uppercase tracking-label text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:border-accent hover:text-accent"
          >
            Close
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
