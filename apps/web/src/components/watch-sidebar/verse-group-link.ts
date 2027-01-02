import { createContext, useContext } from 'react'
import type { VerseGroupTarget } from '@battlerapph/data'

type OpenVerseGroup = (target: VerseGroupTarget) => void

const VerseGroupLinkContext = createContext<OpenVerseGroup | null>(null)

export const VerseGroupLinkProvider = VerseGroupLinkContext.Provider

export function useOpenVerseGroup(): OpenVerseGroup | null {
  return useContext(VerseGroupLinkContext)
}
