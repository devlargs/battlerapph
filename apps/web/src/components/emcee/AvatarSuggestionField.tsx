import { type ReactNode, useEffect, useRef } from 'react'
import { ClipboardPaste, FolderOpen, Loader2, User } from 'lucide-react'

import { Img } from '#/components/ui/Img'
import type { PictureDraft } from '#/hooks/use-picture-draft'
import { canReadClipboard, PICTURE_FILE_TYPES } from '#/services/suggested-picture'

interface AvatarSuggestionFieldProps {
  alias: string
  current: string
  link: string
  isLinkValid: boolean
  draft: PictureDraft
  message: string | null
  isError: boolean
  disabled: boolean
  buttonClassName: string
  inputClassName: string
}

const MESSAGE_ID = 'emcee-edit-message'

function PictureFrame({ caption, highlighted, children }: { caption: string; highlighted?: boolean; children: ReactNode }) {
  return (
    <figure className="min-w-0">
      <figcaption className="label mb-1.5 text-fg-subtle">{caption}</figcaption>
      <div
        className={`flex aspect-square items-center justify-center overflow-hidden border bg-bg-inset ${highlighted ? 'border-fg' : 'border-line'}`}
      >
        {children}
      </div>
    </figure>
  )
}

function NoPicture({ children }: { children: ReactNode }) {
  return (
    <span className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[image:var(--hatch)] p-3 text-center text-sm text-fg-subtle">
      <User className="h-8 w-8" aria-hidden="true" />
      {children}
    </span>
  )
}

export function AvatarSuggestionField({
  alias,
  current,
  link,
  isLinkValid,
  draft,
  message,
  isError,
  disabled,
  buttonClassName,
  inputClassName,
}: AvatarSuggestionFieldProps) {
  const fileRef = useRef<HTMLInputElement>(null)
  const browseRef = useRef<HTMLButtonElement>(null)
  const { addFile, pasteText, showLinkPreview } = draft
  const isLinkShown = !draft.picture && isLinkValid && draft.linkPreview !== 'failed'
  const isWaiting = draft.isPreparing || (isLinkShown && draft.linkPreview === 'loading')
  const hasSuggestion = Boolean(draft.picture) || link !== ''

  useEffect(() => {
    browseRef.current?.focus()
  }, [])

  useEffect(() => {
    if (disabled) return
    const onPaste = (event: ClipboardEvent) => {
      const file = Array.from(event.clipboardData?.files ?? []).find((item) => item.type.startsWith('image/'))
      if (file) {
        event.preventDefault()
        void addFile(file)
        return
      }
      if (event.target instanceof HTMLInputElement) return
      event.preventDefault()
      pasteText(event.clipboardData?.getData('text/plain').trim() ?? '')
    }
    document.addEventListener('paste', onPaste)
    return () => document.removeEventListener('paste', onPaste)
  }, [addFile, disabled, pasteText])

  const removeSuggestion = () => {
    draft.clear()
    browseRef.current?.focus()
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <PictureFrame caption="Now">
          {current ? (
            <Img src={current} alt={`${alias} now`} width={400} height={400} eager className="h-full w-full object-cover" />
          ) : (
            <NoPicture>Not on the profile yet</NoPicture>
          )}
        </PictureFrame>

        <PictureFrame caption="Your suggestion" highlighted={hasSuggestion && !isError}>
          <div className="relative h-full w-full" aria-busy={isWaiting || undefined}>
            {draft.picture ? (
              <Img
                src={draft.picture.dataUrl}
                alt={`Your suggestion for ${alias}`}
                width={400}
                height={400}
                eager
                className="h-full w-full object-cover"
              />
            ) : isLinkShown ? (
              <Img
                key={link}
                src={link}
                alt={`Your suggestion for ${alias}`}
                width={400}
                height={400}
                eager
                onLoad={() => showLinkPreview(link, 'shown')}
                onError={() => showLinkPreview(link, 'failed')}
                className={`h-full w-full object-cover ${draft.linkPreview === 'shown' ? '' : 'opacity-0'}`}
              />
            ) : (
              <NoPicture>No picture yet</NoPicture>
            )}
            {isWaiting ? (
              <span role="status" className="absolute inset-0 flex items-center justify-center bg-bg-inset text-fg-muted">
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                <span className="sr-only">Opening the picture…</span>
              </span>
            ) : null}
          </div>
        </PictureFrame>
      </div>

      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            ref={browseRef}
            onClick={() => fileRef.current?.click()}
            disabled={disabled}
            className={buttonClassName}
          >
            <FolderOpen className="h-4 w-4" aria-hidden="true" /> Browse
          </button>
          {canReadClipboard() ? (
            <button type="button" onClick={() => void draft.pasteFromClipboard()} disabled={disabled} className={buttonClassName}>
              <ClipboardPaste className="h-4 w-4" aria-hidden="true" /> Paste
            </button>
          ) : null}
          {hasSuggestion ? (
            <button
              type="button"
              onClick={removeSuggestion}
              disabled={disabled}
              className="inline-flex min-h-11 items-center px-3 text-sm text-fg-muted underline underline-offset-4 transition-colors hover:text-fg active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50"
            >
              Remove
            </button>
          ) : null}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept={PICTURE_FILE_TYPES}
          aria-label="Picture file"
          tabIndex={-1}
          disabled={disabled}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) void addFile(file)
          }}
        />
        <p className="text-sm text-fg-muted pointer-coarse:hidden">Copied a picture? Press Ctrl+V or ⌘V.</p>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="emcee-edit-value" className="label block text-fg-subtle">
          Or a picture link
        </label>
        <input
          id="emcee-edit-value"
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="https://"
          value={link}
          onChange={(event) => draft.setLink(event.target.value.trim())}
          disabled={disabled}
          aria-invalid={isError && link !== '' ? true : undefined}
          aria-describedby={message ? MESSAGE_ID : undefined}
          className={`${inputClassName} min-h-11`}
        />
        {message ? (
          <p id={MESSAGE_ID} role={isError ? 'alert' : undefined} className={`text-sm ${isError ? 'text-destructive' : 'text-fg-muted'}`}>
            {message}
          </p>
        ) : null}
      </div>
    </div>
  )
}
