import type { ComponentType } from 'react'
import { create } from 'zustand'

export type ToastKind = 'success' | 'error' | 'warning'

export const useToastArea = create<{ Area: ComponentType | null }>(() => ({ Area: null }))

export async function notify(kind: ToastKind, message: string): Promise<void> {
  try {
    const { ToastArea, showToast } = await import('#/components/ToastArea')
    useToastArea.setState({ Area: ToastArea })
    showToast(kind, message)
  } catch {
    window.alert(message)
  }
}
