// @vitest-environment jsdom
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import type { LyricLine } from '@battlerapph/data'
import { useAuthPrompt } from '#/store/useAuthPrompt'
import { useAuthStore } from '#/store/useAuthStore'

const submitLineCorrection = vi.hoisted(() => vi.fn())

vi.mock('@battlerapph/data', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@battlerapph/data')>()),
  submitLineCorrection,
  myPendingLineCorrectionsQueryOptions: (battleId: string, userId: string | null) => ({
    queryKey: ['my-pending-line-corrections', battleId, userId],
    queryFn: () => [],
    enabled: userId !== null,
  }),
}))

vi.mock('#/services/recaptcha', () => ({
  getRecaptchaToken: () => Promise.resolve('token'),
  preloadRecaptcha: vi.fn(),
}))

vi.mock('#/store/useToastArea', () => ({ notify: vi.fn() }))

import { useLineCorrections } from '#/hooks/use-line-corrections'
import { LineCorrectionEditor } from './LineCorrectionEditor'
import { LineCorrectionNote } from './LineCorrectionNote'

const lines = [
  { id: 7, text: 'Labang daw siya', timestamp: 65 },
  { id: 8, text: 'Sa akin', timestamp: 69 },
] as LyricLine[]

function Lyrics() {
  const corrections = useLineCorrections('btl_1', lines)
  const [editing, setEditing] = useState<number | null>(null)
  return lines.map((line) => (
    <div key={line.id} data-testid={`line-${line.id}`}>
      {editing === line.id ? (
        <LineCorrectionEditor
          line={line}
          corrections={corrections}
          onClose={() => setEditing(null)}
        />
      ) : (
        <p>
          {line.text}
          <LineCorrectionNote correction={corrections.correctionOf(line.id)} />
        </p>
      )}
      <button onClick={() => setEditing(line.id)}>edit {line.id}</button>
    </div>
  ))
}

const edit = (id: number) => fireEvent.click(screen.getByText(`edit ${id}`))
const field = () => screen.getByRole<HTMLTextAreaElement>('textbox')
const type = (value: string) => fireEvent.change(field(), { target: { value } })
const press = (key: string) => fireEvent.keyDown(field(), { key })

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn()
  submitLineCorrection.mockReset().mockResolvedValue('ok')
  useAuthPrompt.setState({ isOpen: false })
  useAuthStore.setState({ userId: 'user-1', user: null })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Lyrics />
    </QueryClientProvider>,
  )
})

afterEach(cleanup)

describe('correcting a line in place', () => {
  it('opens with the current text and the cursor at its end', () => {
    edit(7)
    expect(field().value).toBe('Labang daw siya')
    expect(document.activeElement).toBe(field())
    expect(field().selectionStart).toBe('Labang daw siya'.length)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('shows the sent text as pending at once on Enter', () => {
    edit(7)
    type('Lamang daw siya')
    press('Enter')

    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.getByText('Lamang daw siya')).toBeTruthy()
    expect(screen.getByText('Pending review')).toBeTruthy()
    expect(screen.getByTestId('line-7').textContent).toContain('Labang daw siya')
  })

  it('sends nothing on Enter while the line is unchanged', () => {
    edit(7)
    press('Enter')
    expect(field()).toBeTruthy()
    expect(submitLineCorrection).not.toHaveBeenCalled()
  })

  it('drops the typed text on Escape', () => {
    edit(7)
    type('Lamang')
    press('Escape')
    expect(screen.queryByRole('textbox')).toBeNull()
    edit(7)
    expect(field().value).toBe('Labang daw siya')
  })

  it('keeps the typed text when another line is opened', () => {
    edit(7)
    type('Lamang')
    edit(8)
    expect(field().value).toBe('Sa akin')
    edit(7)
    expect(field().value).toBe('Lamang')
  })

  it('shows the text and reason of a failed send and offers it again', async () => {
    submitLineCorrection.mockResolvedValue('rate_limited')
    edit(7)
    type('Lamang daw siya')
    press('Enter')
    await waitFor(() => expect(screen.getByText('Not sent')).toBeTruthy())
    expect(screen.queryByText('Pending review')).toBeNull()
    expect(screen.getByText('Lamang daw siya')).toBeTruthy()

    edit(7)
    expect(field().value).toBe('Lamang daw siya')
    expect(screen.getByRole('alert').textContent).toContain('Too many messages')
  })

  it('edits or withdraws a pending correction from the same field', () => {
    edit(7)
    expect(screen.queryByText('Withdraw')).toBeNull()
    type('Lamang daw siya')
    press('Enter')

    edit(7)
    expect(field().value).toBe('Lamang daw siya')
    expect(screen.getByText<HTMLButtonElement>('Update correction').disabled).toBe(true)
    type('Lamang na siya')
    press('Enter')
    expect(screen.getByText('Lamang na siya')).toBeTruthy()

    edit(7)
    fireEvent.click(screen.getByText('Withdraw'))
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.queryByText('Pending review')).toBeNull()
  })

  it('asks a signed-out visitor to sign in and keeps the draft', () => {
    useAuthStore.setState({ userId: null })
    edit(7)
    type('Lamang')
    press('Enter')
    expect(useAuthPrompt.getState().isOpen).toBe(true)
    expect(submitLineCorrection).not.toHaveBeenCalled()
    expect(field().value).toBe('Lamang')
    expect(screen.getByText('Sign in to submit')).toBeTruthy()
  })
})
