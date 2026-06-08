import { Loader2, Pencil, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  getAnnotationFragment,
  resolvePhraseSpan,
} from "#/lib/battle-lyrics/annotation-span";
import { formatTimestamp } from "#/lib/battle-lyrics/lyrics";
import { cn } from "#/lib/utils";
import type { AnnotationSaveResult } from "#/hooks/watch/use-watch-annotations";
import type { Theme } from "#/hooks/watch/use-theme";
import type { Annotation } from "#/types/watch/annotation";
import type { LyricLine } from "#/types/watch/battle";

const PORTAL_ROOT_ID = "battlerap-lyrics-root";

type SubmitState = "idle" | "submitting";

interface LineAnnotationsPanelProps {
  theme: Theme;
  line: LyricLine;
  lineAnnotations: Annotation[];
  onClose: () => void;
  onAdd: (input: {
    lineId: number;
    phrase: string;
    body: string;
  }) => Promise<AnnotationSaveResult>;
  onUpdate: (input: {
    id: string;
    lineId: number;
    phrase: string;
    body: string;
  }) => AnnotationSaveResult;
  onDelete: (id: string) => void;
}

function getPortalRoot(): HTMLElement {
  return document.getElementById(PORTAL_ROOT_ID) ?? document.body;
}

export function LineAnnotationsPanel({
  theme,
  line,
  lineAnnotations,
  onClose,
  onAdd,
  onUpdate,
  onDelete,
}: LineAnnotationsPanelProps) {
  const [phrase, setPhrase] = useState("");
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [formError, setFormError] = useState<AnnotationSaveResult | null>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const resetForm = useCallback(() => {
    setPhrase("");
    setBody("");
    setEditingId(null);
    setFormError(null);
  }, []);

  useEffect(() => {
    bodyRef.current?.focus();
  }, [editingId]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const startEdit = useCallback((annotation: Annotation) => {
    setEditingId(annotation.id);
    setPhrase(getAnnotationFragment(line.text, annotation.start, annotation.end));
    setBody(annotation.body);
    setFormError(null);
  }, [line.text]);

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setSubmitState("submitting");
      setFormError(null);

      await new Promise((resolve) => window.setTimeout(resolve, 200));

      const result = editingId
        ? onUpdate({
            id: editingId,
            lineId: line.id,
            phrase,
            body,
          })
        : await onAdd({ lineId: line.id, phrase, body });

      setSubmitState("idle");

      if (result === "ok") {
        resetForm();
        return;
      }

      setFormError(result);
    },
    [body, editingId, line.id, onAdd, onUpdate, phrase, resetForm],
  );

  const trimmedBody = body.trim();
  const canSubmit =
    submitState !== "submitting" &&
    trimmedBody.length > 0 &&
    (phrase.trim().length === 0 || resolvePhraseSpan(line.text, phrase) !== null);

  const annotationLabel =
    lineAnnotations.length === 1
      ? "1 annotation on this line"
      : `${lineAnnotations.length} annotations on this line`;

  return createPortal(
    <div
      className="battlerap-correction-portal battlerap-annotation-portal fixed inset-0 z-[100000] h-full w-full min-w-0 md:inset-auto md:top-0 md:right-0 md:h-screen md:w-[min(520px,44vw)] md:min-w-[380px]"
      data-theme={theme}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`annotation-title-${line.id}`}
        className="battlerap-correction-dialog"
      >
        <form
          className="battlerap-correction-dialog-body"
          onSubmit={(event) => void handleSubmit(event)}
        >
          <div className="battlerap-correction-dialog-header">
            <div className="min-w-0 flex-1 space-y-2">
              <span
                className={cn(
                  "battlerap-correction-badge",
                  theme === "dark"
                    ? "bg-amber-500/25 text-amber-200"
                    : "bg-amber-100 text-amber-900",
                )}
              >
                Annotate
              </span>
              <h2
                id={`annotation-title-${line.id}`}
                className="battlerap-correction-title"
              >
                {editingId ? "Edit annotation" : "Explain this line"}
              </h2>
              <p className="battlerap-correction-description">
                at {formatTimestamp(line.timestamp)} · saved to battlerapph
              </p>
            </div>
            <button
              type="button"
              aria-label="Close annotation dialog"
              onClick={onClose}
              className="battlerap-correction-close"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <div className="battlerap-correction-dialog-fields">
            <div className="space-y-2">
              <label
                htmlFor={`annotation-line-${line.id}`}
                className="battlerap-correction-label"
              >
                Line
              </label>
              <p
                id={`annotation-line-${line.id}`}
                className="battlerap-correction-current"
                style={{ textDecoration: "none" }}
              >
                {line.text}
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor={`annotation-phrase-${line.id}`}
                className="battlerap-correction-label"
              >
                Words or phrase
              </label>
              <input
                id={`annotation-phrase-${line.id}`}
                type="text"
                value={phrase}
                onChange={(event) => {
                  setPhrase(event.target.value);
                  setFormError(null);
                }}
                disabled={submitState === "submitting"}
                className="battlerap-correction-input !min-h-0 py-3"
                placeholder="Leave empty to explain the whole line"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor={`annotation-body-${line.id}`}
                className="battlerap-correction-label"
              >
                Your explanation
              </label>
              <textarea
                ref={bodyRef}
                id={`annotation-body-${line.id}`}
                rows={5}
                value={body}
                onChange={(event) => {
                  setBody(event.target.value);
                  setFormError(null);
                }}
                disabled={submitState === "submitting"}
                className="battlerap-correction-input"
                placeholder="Break down slang, references, wordplay, or translation…"
              />
              {formError === "phrase_not_found" ? (
                <p className="battlerap-correction-hint">
                  That phrase was not found in the line. Check spelling or leave
                  empty for the whole line.
                </p>
              ) : null}
              {formError === "empty" ? (
                <p className="battlerap-correction-hint">
                  Write an explanation before saving.
                </p>
              ) : null}
              {formError === "unauthorized" ? (
                <p className="battlerap-correction-hint">
                  Log in on battlerapph.com to add annotations.
                </p>
              ) : null}
              {formError === "network_error" ? (
                <p className="battlerap-correction-hint">
                  Could not reach the API. Check your connection and try again.
                </p>
              ) : null}
              {formError === "validation_error" ? (
                <p className="battlerap-correction-hint">
                  This line cannot be annotated yet. Try again after lyrics are
                  re-saved in admin.
                </p>
              ) : null}
            </div>

            {lineAnnotations.length > 0 ? (
              <div className="battlerap-annotation-list space-y-4 border-t pt-6">
                <p className="battlerap-annotation-list-heading">
                  {annotationLabel}
                </p>
                <ul className="flex flex-col gap-4">
                  {lineAnnotations.map((annotation) => {
                    const fragment = getAnnotationFragment(
                      line.text,
                      annotation.start,
                      annotation.end,
                    );
                    const isWholeLine = fragment === line.text;

                    return (
                      <li
                        key={annotation.id}
                        className={cn(
                          "rounded-none border px-4 py-3",
                          theme === "dark"
                            ? "border-zinc-600 bg-zinc-800/80"
                            : "border-zinc-300 bg-zinc-50",
                          editingId === annotation.id &&
                            (theme === "dark"
                              ? "ring-2 ring-amber-400/50"
                              : "ring-2 ring-amber-500/40"),
                        )}
                      >
                        <p
                          className={cn(
                            "battlerap-annotation-list-phrase font-semibold italic",
                            theme === "dark" ? "text-amber-100" : "text-amber-900",
                          )}
                        >
                          {isWholeLine ? "Whole line" : `“${fragment}”`}
                        </p>
                        <p
                          className={cn(
                            "battlerap-annotation-list-body mt-2 leading-relaxed",
                            theme === "dark" ? "text-zinc-200" : "text-zinc-700",
                          )}
                        >
                          {annotation.body}
                        </p>
                        <p
                          className={cn(
                            "battlerap-annotation-list-meta mt-2",
                            theme === "dark" ? "text-zinc-400" : "text-zinc-500",
                          )}
                        >
                          {annotation.author ?? "Anonymous"}
                        </p>
                        <div className="mt-3 flex gap-3">
                          <button
                            type="button"
                            className={cn(
                              "battlerap-annotation-list-action inline-flex items-center gap-2 px-2 py-1.5 font-medium",
                              theme === "dark"
                                ? "text-zinc-200 hover:text-white"
                                : "text-zinc-700 hover:text-zinc-900",
                            )}
                            onClick={() => startEdit(annotation)}
                          >
                            <Pencil className="size-4 shrink-0" aria-hidden />
                            Edit
                          </button>
                          <button
                            type="button"
                            className={cn(
                              "battlerap-annotation-list-action inline-flex items-center gap-2 px-2 py-1.5 font-medium",
                              theme === "dark"
                                ? "text-red-300 hover:text-red-200"
                                : "text-red-700 hover:text-red-800",
                            )}
                            onClick={() => {
                              onDelete(annotation.id);
                              if (editingId === annotation.id) resetForm();
                            }}
                          >
                            <Trash2 className="size-4 shrink-0" aria-hidden />
                            Delete
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="battlerap-correction-dialog-actions">
            <button
              type="submit"
              disabled={!canSubmit}
              className={cn(
                "battlerap-correction-submit",
                theme === "dark"
                  ? "!bg-amber-500 hover:!bg-amber-400"
                  : "!bg-amber-600 hover:!bg-amber-500",
              )}
            >
              {submitState === "submitting" ? (
                <>
                  <Loader2 className="size-5 animate-spin" aria-hidden />
                  Saving…
                </>
              ) : editingId ? (
                "Save annotation"
              ) : (
                "Add annotation"
              )}
            </button>
            {editingId ? (
              <button
                type="button"
                disabled={submitState === "submitting"}
                onClick={resetForm}
                className="battlerap-correction-cancel"
              >
                Cancel edit
              </button>
            ) : (
              <button
                type="button"
                disabled={submitState === "submitting"}
                onClick={onClose}
                className="battlerap-correction-cancel"
              >
                Close
              </button>
            )}
          </div>
        </form>
      </div>
    </div>,
    getPortalRoot(),
  );
}
