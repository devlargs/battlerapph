import { useCallback, useRef, useState } from 'react';
import {
  colorDrafts,
  findMultis,
  getLineSignature,
  mergeDrafts,
  type DraftMulti,
} from '@/pages/Verses/lib/find-multis';
import type { SoundBook } from '@/pages/Verses/lib/multis';
import type { EditableLineRhymeTag } from '@/pages/Verses/lib/rhyme-tags';
import type { EditableVerseLine } from '@/pages/Verses/lib/verse-lines';

type EditorState = { lines: EditableVerseLine[]; rhymeTags: EditableLineRhymeTag[] };

const signLines = (lines: EditableVerseLine[]) =>
  new Map(lines.map((line) => [line.uid ?? '', getLineSignature(line)]));

/**
 * Multis found but not approved. They live here only: nothing in this hook changes the
 * editor's rhyme tags, which is what a save stores.
 */
export function useDraftMultis(getEditor: () => EditorState, book: SoundBook) {
  const [drafts, setDraftsState] = useState<DraftMulti[]>([]);
  const draftsRef = useRef(drafts);
  const setDrafts = useCallback((next: DraftMulti[]) => {
    draftsRef.current = next;
    setDraftsState(next);
  }, []);

  /** Lines by uid, as they were when they were last reviewed or loaded. */
  const reviewedRef = useRef(new Map<string, string>());
  const searchedRef = useRef(new Map<string, string>());
  /** Lines whose draft was left out, as they were then. */
  const leftOutRef = useRef(new Map<string, string>());
  /** Lines asked for with Find multis, changed or not. */
  const requestedRef = useRef(new Set<string>());

  const setLoadedLines = useCallback((lines: EditableVerseLine[]) => {
    reviewedRef.current = signLines(lines);
  }, []);

  const refresh = useCallback(() => {
    const { lines, rhymeTags } = getEditor();
    const signatures = signLines(lines);
    searchedRef.current = signatures;
    const isChanged = ({ uid = '' }: EditableVerseLine) =>
      reviewedRef.current.get(uid) !== signatures.get(uid);
    const isLeftOut = ({ uid = '' }: EditableVerseLine) =>
      leftOutRef.current.get(uid) === signatures.get(uid);

    const found = findMultis({
      lines,
      tags: rhymeTags,
      book,
      canDraft: (line, other) =>
        requestedRef.current.has(line.uid ?? '') ||
        ((isChanged(line) || isChanged(other)) && !isLeftOut(line)),
    });
    const next = mergeDrafts(draftsRef.current, found, rhymeTags, lines);
    setDrafts(next);
    return next;
  }, [book, getEditor, setDrafts]);

  /** Looks at these lines, or all of them, and returns how many of them have a draft. */
  const request = useCallback(
    (lineIds: ReadonlySet<number> | null) => {
      const { lines } = getEditor();
      const uids = new Set(
        lines.filter((line) => lineIds?.has(line.id) ?? true).map((line) => line.uid ?? '')
      );
      uids.forEach((uid) => requestedRef.current.add(uid));
      const found = refresh().filter((draft) => uids.has(draft.lineUid)).length;
      if (found === 0) {
        uids.forEach((uid) => requestedRef.current.delete(uid));
      }
      return found;
    },
    [getEditor, refresh]
  );

  /** Ends the review and returns the approved multis; the rest stays away until its line changes. */
  const finish = useCallback(
    (isApproved: boolean): EditableLineRhymeTag[] => {
      const { lines, rhymeTags } = getEditor();
      // The lines can have changed under the open review, for example by a generated range.
      const usable = mergeDrafts(
        draftsRef.current.map((draft) => ({ ...draft, isCorrected: true })),
        [],
        rhymeTags,
        lines
      );
      const approved = isApproved
        ? colorDrafts(usable, rhymeTags, lines)
            .filter(({ draft }) => draft.isTicked)
            .map(({ tag }) => tag)
        : [];
      for (const draft of draftsRef.current) {
        if (!isApproved || !draft.isTicked) {
          leftOutRef.current.set(draft.lineUid, searchedRef.current.get(draft.lineUid) ?? '');
        }
      }
      reviewedRef.current = searchedRef.current;
      requestedRef.current.clear();
      setDrafts([]);
      return approved;
    },
    [getEditor, setDrafts]
  );

  return { drafts, setDrafts, setLoadedLines, refresh, request, finish };
}
