// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { ToastHost } from './ToastHost'
import { useToast } from '#/hooks/useToast'

window.matchMedia ??= vi.fn().mockReturnValue({ matches: false })

afterEach(cleanup)

it('shows the first message and lets the next one replace it', async () => {
  render(<ToastHost />)
  const { showSuccess, showError } = useToast()

  showSuccess('Successfully logged in')
  expect(await screen.findByText('Successfully logged in')).toBeTruthy()

  showError('Could not log out')
  expect(await screen.findByText('Could not log out')).toBeTruthy()
  await waitFor(() => expect(screen.queryByText('Successfully logged in')).toBeNull())
})
