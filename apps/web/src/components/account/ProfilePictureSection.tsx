import { useRef, useState } from 'react'
import { ImageUp, Loader2 } from 'lucide-react'
import { accountInitials } from '@battlerapph/utils'

import { FIELD_ERROR } from '#/components/auth/field'
import { UserAvatar } from '#/components/ui/UserAvatar'
import { useRemovePicture, useUploadPicture } from '#/hooks/use-account-edits'
import { useToast } from '#/hooks/useToast'
import { PICTURE_FILE_TYPES, prepareAvatar } from '#/services/suggested-picture'
import type { AuthUser } from '#/store/useAuthStore'

const UPLOAD_BUTTON =
  'inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap border border-line-strong px-4 font-display text-lg font-bold uppercase tracking-[0.04em] text-fg transition-colors duration-[--dur-fast] ease-out hover:border-fg hover:bg-fg hover:text-fg-inverse active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50'

const REMOVE_BUTTON =
  'inline-flex h-11 items-center whitespace-nowrap text-sm text-fg-muted underline underline-offset-4 transition-colors duration-[--dur-fast] ease-out hover:text-fg active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50'

export default function ProfilePictureSection({ user }: { user: AuthUser }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const uploadRef = useRef<HTMLButtonElement>(null)
  const upload = useUploadPicture()
  const remove = useRemovePicture()
  const { showSuccess } = useToast()
  const [isPreparing, setIsPreparing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isUploading = isPreparing || upload.isPending
  const isBusy = isUploading || remove.isPending
  const image = user.image?.trim() || null

  const handleFile = async (file: File) => {
    setError(null)
    setIsPreparing(true)
    const picture = await prepareAvatar(file)
    setIsPreparing(false)
    if (!picture) {
      setError('That file does not open as a picture. Try a JPG, PNG or WebP.')
      return
    }
    upload.mutate(picture, {
      onSuccess: () => showSuccess('Picture saved'),
      onError: () => setError('Could not save your picture. Please try again.'),
    })
  }

  const handleRemove = () => {
    setError(null)
    remove.mutate(undefined, {
      onSuccess: () => {
        showSuccess('Picture removed')
        uploadRef.current?.focus()
      },
      onError: () => setError('Could not remove your picture. Please try again.'),
    })
  }

  return (
    <section className="mt-12" aria-labelledby="picture-heading">
      <div className="section-head">
        <h2 id="picture-heading">Picture</h2>
      </div>

      <div className="flex items-center gap-5">
        <UserAvatar
          size="large"
          image={image}
          initials={accountInitials({
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.emailAddress,
          })}
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <button
              ref={uploadRef}
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={isBusy}
              aria-busy={isUploading || undefined}
              className={UPLOAD_BUTTON}
            >
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ImageUp className="h-4 w-4" aria-hidden="true" />
              )}
              {isUploading ? 'Uploading…' : image ? 'Change picture' : 'Upload picture'}
            </button>
            {image ? (
              <button type="button" onClick={handleRemove} disabled={isBusy} className={REMOVE_BUTTON}>
                {remove.isPending ? 'Removing…' : 'Remove'}
              </button>
            ) : null}
          </div>
          {error ? (
            <p role="alert" className={FIELD_ERROR}>
              {error}
            </p>
          ) : (
            <p className="mt-1.5 text-sm text-fg-muted">Cropped to a square from the middle.</p>
          )}
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept={PICTURE_FILE_TYPES}
        aria-label="Picture file"
        tabIndex={-1}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (file) void handleFile(file)
        }}
      />
    </section>
  )
}
