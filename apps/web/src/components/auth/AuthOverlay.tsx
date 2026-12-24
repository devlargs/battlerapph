import { useEffect, useState } from 'react'
import AppleButton from '#/components/auth/AppleButton'
import GoogleButton from '#/components/auth/GoogleButton'
import LoginForm from '#/components/auth/LoginForm'
import SignupForm from '#/components/auth/SignupForm'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

type AuthOverlayProps = {
  isOpen: boolean
  onClose: () => void
}

export default function AuthOverlay({ isOpen, onClose }: AuthOverlayProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'create'>('login')
  const [isAuthenticating, setIsAuthenticating] = useState(false)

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
        className="scrollbar-thin gap-5 sm:max-w-lg"
        showCloseButton
      >
        <DialogHeader className="gap-2.5 pr-12 text-left">
          <DialogTitle>
            {activeTab === 'login' ? 'Sign in' : 'Create account'}
          </DialogTitle>
          <p className="text-sm leading-normal text-fg-muted">
            An account lets you send lyric corrections and explain lines with
            annotations on any battle transcript.
          </p>
        </DialogHeader>

        <div className="grid grid-cols-2 border-b border-line-strong" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'login'}
            className={`relative flex h-11 items-center justify-center whitespace-nowrap font-display text-lg font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] ${
              activeTab === 'login'
                ? 'text-fg after:bg-accent'
                : 'text-fg-muted after:bg-transparent hover:text-fg'
            }`}
            onClick={() => setActiveTab('login')}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'create'}
            className={`relative flex h-11 items-center justify-center whitespace-nowrap font-display text-lg font-bold uppercase tracking-[0.04em] transition-colors duration-[--dur-fast] ease-out after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] ${
              activeTab === 'create'
                ? 'text-fg after:bg-accent'
                : 'text-fg-muted after:bg-transparent hover:text-fg'
            }`}
            onClick={() => setActiveTab('create')}
          >
            Create account
          </button>
        </div>

        {activeTab === 'login' ? (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-fg">Continue with</p>
            <GoogleButton
              variant="login"
              className="w-full"
              isDisabled={isAuthenticating}
            />
            <AppleButton className="w-full" isDisabled={isAuthenticating} />
            <div className="flex items-center gap-4 py-1">
              <span className="h-px grow bg-line" />
              <span className="shrink-0 text-sm text-fg-subtle">or with email</span>
              <span className="h-px grow bg-line" />
            </div>
            <LoginForm
              onSuccess={onClose}
              isDisabled={isAuthenticating}
              onAuthStart={() => setIsAuthenticating(true)}
              onAuthEnd={() => setIsAuthenticating(false)}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-fg">Continue with</p>
            <GoogleButton
              variant="signup"
              className="w-full"
              isDisabled={isAuthenticating}
            />
            <AppleButton className="w-full" isDisabled={isAuthenticating} />
            <div className="flex items-center gap-4 py-1">
              <span className="h-px grow bg-line" />
              <span className="shrink-0 text-sm text-fg-subtle">or with email</span>
              <span className="h-px grow bg-line" />
            </div>
            <SignupForm
              onSuccess={onClose}
              isDisabled={isAuthenticating}
              onAuthStart={() => setIsAuthenticating(true)}
              onAuthEnd={() => setIsAuthenticating(false)}
            />
          </div>
        )}

        <DialogFooter className="border-t border-line pt-4 sm:justify-stretch">
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-full items-center justify-center whitespace-nowrap border border-line-strong font-display text-lg font-bold uppercase tracking-[0.04em] text-fg-muted transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:text-fg"
          >
            Close
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
