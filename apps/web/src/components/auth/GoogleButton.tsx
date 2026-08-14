import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLoginWithGoogle } from '#/hooks/useLoginWithGoogle'
import { useToast } from '#/hooks/useToast'
import { env } from '#/lib/env'

type GooglePromptNotification = {
  isNotDisplayed: () => boolean
  isSkippedMoment: () => boolean
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string
            callback: (response: { credential: string }) => void
            auto_select?: boolean
            cancel_on_tap_outside?: boolean
          }) => void
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black'
              size?: 'large' | 'medium' | 'small'
              width?: string | number
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin'
              shape?: 'rectangular' | 'pill' | 'circle' | 'square'
              logo_alignment?: 'left' | 'center'
            },
          ) => void
          prompt: (cb: (notification: GooglePromptNotification) => void) => void
          cancel: () => void
        }
      }
    }
  }
}

type GoogleButtonProps = {
  variant: 'login' | 'signup'
  onSuccessClose?: () => void
  className?: string
  isGoogleLoaded: boolean
  isDisabled?: boolean
  onAuthStart?: () => void
  onAuthEnd?: () => void
}

function GoogleIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

export default function GoogleButton({
  variant,
  onSuccessClose,
  className,
  isGoogleLoaded,
  isDisabled = false,
  onAuthStart,
  onAuthEnd,
}: GoogleButtonProps) {
  const mutation = useLoginWithGoogle(onSuccessClose, variant)
  const { showError, showWarning } = useToast()
  const [isClient, setIsClient] = useState(false)
  const buttonRef = useRef<HTMLDivElement>(null)

  const googleClientId = useMemo(() => env.googleClientId || '', [])

  const handleGoogleCallback = useCallback(
    async (response: { credential: string }) => {
      if (!response?.credential) return
      onAuthStart?.()
      try {
        await mutation.mutateAsync({ idToken: response.credential })
      } catch (ex: unknown) {
        const message =
          ex instanceof Error
            ? ex.message
            : 'Failed to sign in with Google. Please try again.'
        showError(message)
      } finally {
        onAuthEnd?.()
      }
    },
    [mutation, showError, onAuthStart, onAuthEnd],
  )

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!isGoogleLoaded || !isClient || !googleClientId) return
    const google = window.google
    if (!google?.accounts?.id) return
    try {
      google.accounts.id.cancel()
      google.accounts.id.initialize({
        client_id: googleClientId,
        callback: handleGoogleCallback,
        auto_select: false,
        cancel_on_tap_outside: false,
      })
    } catch {
      showError('Failed to initialize Google Sign-In')
    }
  }, [isGoogleLoaded, isClient, googleClientId, handleGoogleCallback, showError])

  useEffect(() => {
    if (!isGoogleLoaded || !isClient || !googleClientId || !buttonRef.current) return
    const google = window.google
    if (!google?.accounts?.id) return
    buttonRef.current.innerHTML = ''
    try {
      google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        width: '100%',
        text: variant === 'login' ? 'continue_with' : 'signup_with',
        shape: 'rectangular',
        logo_alignment: 'left',
      })
    } catch {
      showError('Failed to render Google Sign-In button')
    }
  }, [isGoogleLoaded, isClient, googleClientId, variant, showError])

  const promptGoogle = useCallback(() => {
    if (!googleClientId) {
      showError('Google Client ID not configured')
      return
    }
    if (!isGoogleLoaded) {
      showError('Google Sign-In is still loading. Please try again.')
      return
    }
    const google = window.google
    if (!google?.accounts?.id) {
      showError('Google Sign-In is not available')
      return
    }
    try {
      google.accounts.id.prompt((n: GooglePromptNotification) => {
        if (n.isNotDisplayed() || n.isSkippedMoment()) {
          showWarning('Please allow popups for this site to sign in with Google.')
        }
      })
    } catch {
      showError(
        'Google Sign-In is not available. Please enable third-party cookies and try again.',
      )
    }
  }, [googleClientId, isGoogleLoaded, showError, showWarning])

  return (
    <div className={className}>
      {isGoogleLoaded && googleClientId ? (
        <div
          ref={buttonRef}
          className={`w-full ${isDisabled ? 'opacity-50 pointer-events-none' : ''}`}
        />
      ) : (
        <button
          type="button"
          onClick={promptGoogle}
          disabled={mutation.isPending || isDisabled}
          className="flex w-full items-center justify-center gap-2 whitespace-nowrap border border-line-strong px-4 py-2.5 text-2xs font-bold uppercase tracking-label text-fg transition-colors duration-[--dur-fast] ease-out hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          <GoogleIcon />
          {mutation.isPending || isDisabled
            ? 'Connecting...'
            : variant === 'login'
              ? 'Continue with Google'
              : 'Sign up with Google'}
        </button>
      )}
    </div>
  )
}
