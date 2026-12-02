import { useCallback, useEffect, useState } from 'react'
import {
  GoogleReCaptchaProvider,
  useGoogleReCaptcha,
} from 'react-google-recaptcha-v3'
import { env } from '#/lib/env'

interface ReCaptchaProps {
  onVerify: (token: string | null) => void
  onError?: () => void
}

function ReCaptchaV3({ onVerify, onError }: ReCaptchaProps) {
  const { executeRecaptcha } = useGoogleReCaptcha()
  const [hasExecuted, setHasExecuted] = useState(false)

  const executeCaptcha = useCallback(async () => {
    if (!executeRecaptcha) return

    try {
      const token = await executeRecaptcha('auth_form')
      if (token) {
        onVerify(token)
        setHasExecuted(true)
      } else {
        onError?.()
      }
    } catch {
      onError?.()
      onVerify(null)
    }
  }, [executeRecaptcha, onVerify, onError])

  useEffect(() => {
    if (!hasExecuted) {
      executeCaptcha()
    }
  }, [executeCaptcha, hasExecuted])

  return null
}

export default function ReCaptcha(props: ReCaptchaProps) {
  const siteKey = env.recaptchaSiteKey

  if (!siteKey) {
    return null
  }

  return (
    <GoogleReCaptchaProvider reCaptchaKey={siteKey}>
      <ReCaptchaV3 {...props} />
    </GoogleReCaptchaProvider>
  )
}
