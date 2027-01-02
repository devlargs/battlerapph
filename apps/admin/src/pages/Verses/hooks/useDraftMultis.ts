import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  approveDrafts,
  colorDrafts,
  findMultis,
  getLineSignature,
  keepUsable,
  mergeDrafts,
  type DraftMulti,
} from '@/pages/Verses/lib/find-multis';
import type { SoundBook } from '@/pages/Verses/lib/multis';
import type { EditableLineRhymeTag, SyllableSpan } from '@/pages/Verses/lib/rhyme-tags';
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

  /** The lines under review; null for the whole battle. */
  const [scope, setScope] = useState<ReadonlySet<string> | null>(null);
  const reviewDrafts = useMemo(
    () => (scope ? drafts.filter((draft) => scope.has(draft.lineUid)) : drafts),
    [drafts, scope]
  );

  /** Lines by uid, as they were when they were loaded, or reviewed since. */
  const loadedRef = useRef(new Map<string, string>());
  /** Lines as they were when their drafts were decided on; the others are still to be reviewed. */
  const reviewedRef = useRef(new Map<string, string>());
  const searchedRef = useRef(new Map<string, string>());
  /** The parts left out of each line, as the line was then. */
  const leftOutRef = useRef(new Map<string, { signature: string; spans: SyllableSpan[] }>());
  /** Lines asked for with Find multis, changed or not. */
  const requestedRef = useRef(new Set<string>());

  const [loadCount, setLoadCount] = useState(0);
  const setLoadedLines = useCallback((lines: EditableVerseLine[]) => {
    loadedRef.current = signLines(lines);
    reviewedRef.current = new Map();
    leftOutRef.current.clear();
    requestedRef.current.clear();
    setLoadCount((count) => count + 1);
  }, []);

  const refresh = useCallback(() => {
    const { lines, rhymeTags } = getEditor();
    const signatures = signLines(lines);
    searchedRef.current = signatures;
    const isUndecided = ({ uid = '' }: EditableVerseLine) =>
      reviewedRef.current.get(uid) !== signatures.get(uid);
    const isRequested = ({ uid = '' }: EditableVerseLine) => requestedRef.current.has(uid);

    const found = findMultis({
      lines,
      tags: rhymeTags,
      book,
      canDraft: (line, other) => isRequested(line) || isUndecided(line) || isUndecided(other),
      getLeftOut: (line) => {
        const leftOut = leftOutRef.current.get(line.uid ?? '');
        return leftOut && !isRequested(line) && leftOut.signature === signatures.get(line.uid ?? '')
          ? leftOut.spans
          : [];
      },
    });
    const next = mergeDrafts(draftsRef.current, found, rhymeTags, lines);
    setDrafts(next);
    return next;
  }, [book, getEditor, setDrafts]);

  // Also when the multi sounds have loaded, which changes how lines are read.
  useEffect(() => {
    if (loadCount > 0) {
      refresh();
    }
  }, [loadCount, refresh]);

  /** Starts a review of the whole battle and returns how many drafts it has. */
  const review = useCallback(() => {
    setScope(null);
    return refresh().length;
  }, [refresh]);

  /** Whether the last search made a draft on a line that changed since it was loaded. */
  const hasDraftOnChangedLine = useCallback(
    () =>
      draftsRef.current.some(
        ({ lineUid }) => loadedRef.current.get(lineUid) !== searchedRef.current.get(lineUid)
      ),
    []
  );

  /** The review changed its drafts; those outside its scope stay as they are. */
  const changeReviewDrafts = useCallback(
    (changed: DraftMulti[]) => {
      const byId = new Map(changed.map((draft) => [draft.id, draft]));
      setDrafts(draftsRef.current.map((draft) => byId.get(draft.id) ?? draft));
    },
    [setDrafts]
  );

  /** Starts a review of these lines, or of all, again with what was left out before. */
  const request = useCallback(
    (lineIds: ReadonlySet<number> | null) => {
      const { lines } = getEditor();
      const uids = new Set(
        lines.filter((line) => lineIds?.has(line.id) ?? true).map((line) => line.uid ?? '')
      );
      uids.forEach((uid) => requestedRef.current.add(uid));
      setScope(lineIds ? uids : null);
      const found = refresh().filter((draft) => uids.has(draft.lineUid)).length;
      if (found === 0) {
        uids.forEach((uid) => requestedRef.current.delete(uid));
      }
      return found;
    },
    [getEditor, refresh]
  );

  /**
   * Takes these drafts out of the review and returns them as multis, ticked or not, in the
   * colours the review showed. The others keep waiting.
   */
  const approve = useCallback(
    (ids: string[]): EditableLineRhymeTag[] => {
      const { lines, rhymeTags } = getEditor();
      const { approved, rest } = approveDrafts(draftsRef.current, ids, rhymeTags, lines);
      setDrafts(rest);
      return approved;
    },
    [getEditor, setDrafts]
  );

  /** Ends the review and returns the approved multis; the rest stays away until its line changes. */
  const finish = useCallback(
    (isApproved: boolean): EditableLineRhymeTag[] => {
      const { lines, rhymeTags } = getEditor();
      const isInScope = (draft: DraftMulti) => scope?.has(draft.lineUid) ?? true;
      const decided = draftsRef.current.filter(isInScope);
      // All drafts, so the colours are those the review showed.
      const usable = keepUsable(draftsRef.current, rhymeTags, lines);
      const approved = isApproved
        ? colorDrafts(usable, rhymeTags, lines)
            .filter(({ draft }) => draft.isTicked && isInScope(draft))
            .map(({ tag }) => tag)
        : [];
      for (const draft of decided) {
        if (!isApproved || !draft.isTicked) {
          const signature = searchedRef.current.get(draft.lineUid) ?? '';
          const before = leftOutRef.current.get(draft.lineUid);
          leftOutRef.current.set(draft.lineUid, {
            signature,
            spans: [
              ...(before?.signature === signature ? before.spans : []),
              ...draft.syllables.map(({ word, start, end }) => ({ word, start, end })),
            ],
          });
        }
      }
      for (const uid of scope ?? searchedRef.current.keys()) {
        const signature = searchedRef.current.get(uid) ?? '';
        reviewedRef.current.set(uid, signature);
        loadedRef.current.set(uid, signature);
        requestedRef.current.delete(uid);
      }
      setDrafts(draftsRef.current.filter((draft) => !isInScope(draft)));
      return approved;
    },
    [getEditor, scope, setDrafts]
  );

  return {
    drafts,
    reviewDrafts,
    changeReviewDrafts,
    setLoadedLines,
    refresh,
    review,
    hasDraftOnChangedLine,
    request,
    approve,
    finish,
  };
}
