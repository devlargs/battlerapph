import { useCallback, useRef, useState } from 'react'

import {
  type PictureProblem,
  preparePicture,
  type PreparedPicture,
  readClipboard,
} from '#/services/suggested-picture'

export type LinkPreview = 'loading' | 'shown' | 'failed'

type Problem = PictureProblem | 'nothing_copied' | 'clipboard_blocked'

const PROBLEM_MESSAGE: Record<Problem, string> = {
  unreadable: 'That file does not open as a picture. Try a JPG, PNG or WebP.',
  too_large: 'That picture is too large to send. Try a smaller one.',
  nothing_copied: 'There is no picture to paste. Copy one first, then try again.',
  clipboard_blocked: 'Your browser did not allow reading the clipboard. Press Ctrl+V or ⌘V, or browse for the file.',
}

const LINK_FAILED = 'That link does not open a picture. Copy the picture itself and paste it, or save it and browse for it.'

const LOOKS_LIKE_LINK = /^https?:\/\/\S+$/i

export function usePictureDraft({
  link,
  changeLink,
  initialPicture = null,
}: {
  link: string
  changeLink: (value: string) => void
  initialPicture?: PreparedPicture | null
}) {
  const [picture, setPicture] = useState<PreparedPicture | null>(initialPicture)
  const [isPreparing, setIsPreparing] = useState(false)
  const [problem, setProblem] = useState<Problem | null>(null)
  const [preview, setPreview] = useState<{ link: string; state: LinkPreview } | null>(null)
  const latestRequest = useRef(0)

  const linkPreview: LinkPreview = preview?.link === link ? preview.state : 'loading'

  const setLink = useCallback(
    (value: string) => {
      latestRequest.current += 1
      setIsPreparing(false)
      setPicture(null)
      setProblem(null)
      changeLink(value)
    },
    [changeLink],
  )

  const addFile = useCallback(
    async (file: Blob) => {
      const request = ++latestRequest.current
      setProblem(null)
      setIsPreparing(true)
      const result = await preparePicture(file)
      if (request !== latestRequest.current) return
      setIsPreparing(false)
      if (typeof result === 'string') {
        setProblem(result)
        return
      }
      setPicture(result)
      changeLink('')
    },
    [changeLink],
  )

  const pasteText = useCallback(
    (text: string) => {
      if (LOOKS_LIKE_LINK.test(text)) setLink(text)
      else setProblem('nothing_copied')
    },
    [setLink],
  )

  const pasteFromClipboard = useCallback(async () => {
    const content = await readClipboard()
    if (content.kind === 'picture') await addFile(content.blob)
    else if (content.kind === 'text') pasteText(content.text)
    else setProblem(content.kind === 'blocked' ? 'clipboard_blocked' : 'nothing_copied')
  }, [addFile, pasteText])

  const restore = useCallback((restored: PreparedPicture) => {
    latestRequest.current += 1
    setIsPreparing(false)
    setProblem(null)
    setPicture(restored)
  }, [])

  const showLinkPreview = useCallback((shownLink: string, state: LinkPreview) => {
    setPreview({ link: shownLink, state })
  }, [])

  return {
    picture,
    isPreparing,
    linkPreview,
    problem: problem
      ? PROBLEM_MESSAGE[problem]
      : !picture && link && linkPreview === 'failed'
        ? LINK_FAILED
        : null,
    addFile,
    pasteText,
    pasteFromClipboard,
    setLink,
    clear: () => setLink(''),
    restore,
    showLinkPreview,
  }
}

export type PictureDraft = ReturnType<typeof usePictureDraft>
