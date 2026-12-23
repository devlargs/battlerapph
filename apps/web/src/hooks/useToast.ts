import toast from 'react-hot-toast'
import type { CSSProperties } from 'react'

const BASE: CSSProperties = {
  background: 'var(--surface)',
  color: 'var(--fg)',
  borderRadius: 0,
  padding: '12px 16px',
  maxWidth: 'min(24rem, calc(100vw - 2rem))',
  lineHeight: 1.45,
  fontSize: 'var(--size-sm)',
  fontFamily: 'var(--face-body)',
  fontWeight: 500,
  boxShadow: 'var(--elev-lg)',
}

const shell = (accent: string): CSSProperties => ({
  ...BASE,
  border: '1px solid var(--line-strong)',
  borderLeftWidth: '3px',
  borderLeftColor: accent,
})

export function useToast() {
  const showSuccess = (message: string) => {
    toast.success(message, {
      id: 'toast',
      duration: 5000,
      position: 'bottom-right',
      style: shell('var(--success)'),
    })
  }

  const showError = (message: string) => {
    toast.error(message, {
      id: 'toast',
      duration: 5000,
      position: 'bottom-right',
      style: shell('var(--destructive)'),
    })
  }

  const showWarning = (message: string) => {
    toast(message, {
      id: 'toast',
      duration: 5000,
      position: 'bottom-right',
      style: shell('var(--warn)'),
    })
  }

  return { showSuccess, showError, showWarning }
}
