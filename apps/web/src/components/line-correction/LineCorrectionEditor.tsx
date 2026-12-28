import { LogIn } from 'lucide-react'

import { LINE_CORRECTION_MAX_LENGTH, type LyricLine } from '@battlerapph/data'
import { formatTimestamp } from '@battlerapph/utils'
import { useLineCorrectionForm } from '#/hooks/use-line-correction-form'
import type { LineCorrections } from '#/hooks/use-line-corrections'

export function LineCorrectionEditor({
  line,
  corrections,
  onClose,
}: {
  line: LyricLine
  corrections: LineCorrections
  onClose: () => void
}) {
  const form = useLineCorrectionForm({ line, corrections, onClose })
  const messageId = `line-correction-message-${line.id}`

  return (
    <form
      data-line-editor=""
      className="line-editor"
      onClick={(event) => event.stopPropagation()}
      onKeyDown={form.onKeyDown}
      onSubmit={(event) => {
        event.preventDefault()
        form.submit()
      }}
    >
      <div className="line-editor-grow" data-value={form.suggested}>
        <textarea
          ref={form.textareaRef}
          rows={1}
          enterKeyHint="send"
          autoComplete="off"
          maxLength={LINE_CORRECTION_MAX_LENGTH + 50}
          value={form.suggested}
          onChange={(event) => form.changeSuggested(event.target.value)}
          aria-label={`Your correction for the line at ${formatTimestamp(line.timestamp)}`}
          aria-invalid={form.message ? true : undefined}
          aria-describedby={form.message ? messageId : undefined}
          className="line-editor-input"
        />
      </div>
      {form.message ? (
        <p id={messageId} lang="en" role="alert" className="line-editor-message">
          {form.message}
        </p>
      ) : null}
      <div lang="en" className="line-editor-actions">
        <button
          type="submit"
          disabled={form.isSignedIn && !form.canSubmit}
          className="line-editor-button"
          data-primary=""
        >
          {form.isSignedIn ? (
            form.isPending ? 'Update correction' : 'Submit correction'
          ) : (
            <>
              <LogIn className="h-4 w-4" aria-hidden="true" /> Sign in to submit
            </>
          )}
        </button>
        <button type="button" onClick={form.cancel} className="line-editor-button">
          Cancel
        </button>
        {form.isPending ? (
          <button type="button" onClick={form.withdraw} className="line-editor-button" data-danger="">
            Withdraw
          </button>
        ) : null}
        <span className="line-editor-keys">Enter sends, Esc cancels</span>
      </div>
    </form>
  )
}
