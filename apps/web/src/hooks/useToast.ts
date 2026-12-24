import { notify } from '#/store/useToastArea'

const TOASTS = {
  showSuccess: (message: string) => void notify('success', message),
  showError: (message: string) => void notify('error', message),
  showWarning: (message: string) => void notify('warning', message),
}

export function useToast() {
  return TOASTS
}
