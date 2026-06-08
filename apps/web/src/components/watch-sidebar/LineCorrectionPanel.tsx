import { Loader2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { Theme } from "#/hooks/watch/use-theme";
import { formatTimestamp } from "#/lib/battle-lyrics/lyrics";
import type { LyricLine } from "#/types/watch/battle";

export interface LineCorrectionPayload {
  youtubeId: string;
  lineId: number;
  originalText: string;
  suggestedText: string;
}

interface LineCorrectionPanelProps {
  theme: Theme;
  youtubeId: string;
  line: LyricLine;
  onClose: () => void;
  onSubmit?: (payload: LineCorrectionPayload) => void | Promise<void>;
}

type SubmitState = "idle" | "submitting";

const PORTAL_ROOT_ID = "battlerap-lyrics-root";

function getPortalRoot(): HTMLElement {
  return document.getElementById(PORTAL_ROOT_ID) ?? document.body;
}

export function LineCorrectionPanel({
  theme,
  youtubeId,
  line,
  onClose,
  onSubmit,
}: LineCorrectionPanelProps) {
  const [suggestedText, setSuggestedText] = useState(line.text);
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
    textareaRef.current?.select();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const trimmed = suggestedText.trim();
  const isUnchanged = trimmed === line.text.trim();
  const isSubmitting = submitState === "submitting";
  const canSubmit = !isSubmitting && trimmed.length > 0 && !isUnchanged;

  const handleSubmit = useCallback(async () => {
    if (!canSubmit) return;

    const payload: LineCorrectionPayload = {
      youtubeId,
      lineId: line.id,
      originalText: line.text,
      suggestedText: trimmed,
    };

    setSubmitState("submitting");
    try {
      await onSubmit?.(payload);
      onClose();
    } catch {
      setSubmitState("idle");
    }
  }, [canSubmit, line.id, line.text, onClose, onSubmit, trimmed, youtubeId]);

  return createPortal(
    <div
      className="battlerap-correction-portal fixed inset-0 z-[100000] h-full w-full min-w-0 md:inset-auto md:top-0 md:right-0 md:h-screen md:w-[min(520px,44vw)] md:min-w-[380px]"
      data-theme={theme}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`correction-title-${line.id}`}
        className="battlerap-correction-dialog"
      >
        <form
          className="battlerap-correction-dialog-body"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSubmit();
          }}
        >
          <div className="battlerap-correction-dialog-header">
            <div className="min-w-0 flex-1 space-y-2">
              <span className="battlerap-correction-badge">Suggest correction</span>
              <h2
                id={`correction-title-${line.id}`}
                className="battlerap-correction-title"
              >
                Fix this line
              </h2>
              <p className="battlerap-correction-description">
                at {formatTimestamp(line.timestamp)} · reviewed before publishing
              </p>
            </div>
            <button
              type="button"
              aria-label="Close correction dialog"
              onClick={onClose}
              className="battlerap-correction-close"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>

          <div className="battlerap-correction-dialog-fields">
            <div className="space-y-2">
              <label
                htmlFor={`correction-current-${line.id}`}
                className="battlerap-correction-label"
              >
                Current line
              </label>
              <p
                id={`correction-current-${line.id}`}
                className="battlerap-correction-current"
              >
                {line.text}
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor={`correction-suggested-${line.id}`}
                className="battlerap-correction-label"
              >
                Your correction
              </label>
              <textarea
                ref={textareaRef}
                id={`correction-suggested-${line.id}`}
                rows={5}
                value={suggestedText}
                onChange={(event) => setSuggestedText(event.target.value)}
                disabled={isSubmitting}
                className="battlerap-correction-input"
                placeholder="Type the correct lyrics…"
              />
              {isUnchanged && trimmed.length > 0 ? (
                <p className="battlerap-correction-hint">
                  Change the text before submitting.
                </p>
              ) : null}
            </div>
          </div>

          <div className="battlerap-correction-dialog-actions">
            <button
              type="submit"
              disabled={!canSubmit}
              className="battlerap-correction-submit"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-5 animate-spin" aria-hidden />
                  Submitting…
                </>
              ) : (
                "Submit correction"
              )}
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="battlerap-correction-cancel"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>,
    getPortalRoot(),
  );
}
