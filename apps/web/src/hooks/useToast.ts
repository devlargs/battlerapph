import toast from 'react-hot-toast'
import type { CSSProperties } from 'react'

/** Shared toast shell — colours come from tokens.css, so toasts follow the theme. */
const BASE: CSSProperties = {
  background: 'var(--surface)',
  color: 'var(--fg)',
  borderRadius: 0,
  padding: '12px 16px',
  fontSize: 'var(--size-sm)',
  fontWeight: 500,
  boxShadow: 'var(--elev-md)',
}

const shell = (accent: string): CSSProperties => ({
  ...BASE,
  borderLeft: `2px solid ${accent}`,
  border: '1px solid var(--line-strong)',
  borderLeftWidth: '2px',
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
