import type { CSSProperties } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import type { ToastKind } from '#/store/useToastArea'

const ACCENTS: Record<ToastKind, string> = {
  success: 'var(--success)',
  error: 'var(--destructive)',
  warning: 'var(--warn)',
}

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
  border: '1px solid var(--line-strong)',
  borderLeftWidth: '3px',
}

export function showToast(kind: ToastKind, message: string) {
  const show = kind === 'warning' ? toast : toast[kind]
  show(message, {
    id: 'toast',
    duration: 5000,
    position: 'bottom-right',
    style: { ...BASE, borderLeftColor: ACCENTS[kind] },
  })
}

export function ToastArea() {
  return <Toaster />
}
