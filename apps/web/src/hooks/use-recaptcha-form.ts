import { useEffect } from 'react'

import { preloadRecaptcha } from '#/services/recaptcha'

const OPEN_FORM_ATTRIBUTE = 'data-recaptcha-form'

let openForms = 0

export function useRecaptchaForm(isActive = true): void {
  useEffect(() => {
    if (!isActive) return
    openForms += 1
    document.documentElement.setAttribute(OPEN_FORM_ATTRIBUTE, '')
    preloadRecaptcha()
    return () => {
      openForms -= 1
      if (openForms === 0) document.documentElement.removeAttribute(OPEN_FORM_ATTRIBUTE)
    }
  }, [isActive])
}
