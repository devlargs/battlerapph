import { useCallback, useState } from 'react'

import {
  type ContactField,
  type ContactMessageFailure,
  type ContactMessageInput,
  contactFailureField,
  contactMessageText,
  submitContactMessage,
  validateContactMessage,
} from '@battlerapph/data'
import { useRecaptchaForm } from '#/hooks/use-recaptcha-form'
import { getRecaptchaToken } from '#/services/recaptcha'

const EMPTY: ContactMessageInput = { firstName: '', lastName: '', email: '', message: '' }

export function useContactForm() {
  const [values, setValues] = useState<ContactMessageInput>(EMPTY)
  const [failure, setFailure] = useState<ContactMessageFailure | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSent, setIsSent] = useState(false)

  useRecaptchaForm()

  const change = useCallback((field: ContactField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setFailure((current) => (current && contactFailureField(current) === field ? null : current))
  }, [])

  const submit = useCallback(async () => {
    if (isSubmitting) return
    const check = validateContactMessage(values)
    if (check !== 'ok') {
      setFailure(check)
      return
    }
    setIsSubmitting(true)
    setFailure(null)
    const recaptchaToken = await getRecaptchaToken('contact')
    const result = await submitContactMessage({ ...values, recaptchaToken })
    setIsSubmitting(false)
    if (result === 'ok') {
      setIsSent(true)
      setValues(EMPTY)
      return
    }
    setFailure(result)
  }, [isSubmitting, values])

  const failureField = failure ? contactFailureField(failure) : null

  return {
    values,
    change,
    isSubmitting,
    isSent,
    sendAnother: () => setIsSent(false),
    fieldError: (field: ContactField) => (failure && failureField === field ? contactMessageText(failure) : null),
    formError: failure && failureField === null ? contactMessageText(failure) : null,
    invalidField: failureField,
    submit,
  }
}
