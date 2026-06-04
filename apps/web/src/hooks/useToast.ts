import toast from 'react-hot-toast'

export function useToast() {
  const showSuccess = (message: string) => {
    toast.success(message, {
      id: 'toast',
      duration: 5000,
      position: 'bottom-right',
      style: {
        background: '#0f0f11',
        color: '#38bdf8',
        border: '1px solid rgba(56, 189, 248, 0.3)',
        borderRadius: 0,
        padding: '12px 16px',
        fontSize: '12px',
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
      },
    })
  }

  const showError = (message: string) => {
    toast.error(message, {
      id: 'toast',
      duration: 5000,
      position: 'bottom-right',
      style: {
        background: '#0f0f11',
        color: '#f87171',
        border: '1px solid rgba(248, 113, 113, 0.3)',
        borderRadius: 0,
        padding: '12px 16px',
        fontSize: '12px',
        fontWeight: 600,
      },
    })
  }

  const showWarning = (message: string) => {
    toast(message, {
      id: 'toast',
      duration: 5000,
      position: 'bottom-right',
      style: {
        background: '#0f0f11',
        color: '#fbbf24',
        border: '1px solid rgba(251, 191, 36, 0.3)',
        borderRadius: 0,
        padding: '12px 16px',
        fontSize: '12px',
        fontWeight: 600,
      },
    })
  }

  return { showSuccess, showError, showWarning }
}
