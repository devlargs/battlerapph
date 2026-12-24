import { Loader2, LogIn, X } from "lucide-react";
import { createPortal } from "react-dom";

import { LINE_CORRECTION_MAX_LENGTH } from "@battlerapph/data";
import { formatTimestamp } from "@battlerapph/utils";
import { useLineCorrectionForm } from "#/hooks/use-line-correction-form";
import type { SubmitLineCorrection } from "#/hooks/use-line-corrections";
import type { Theme } from "#/hooks/watch/use-theme";
import { cn } from "#/lib/utils";
import type { LyricLine } from "#/types/watch/battle";

const PORTAL_ROOT_ID = "battlerap-lyrics-root";

function getPortalRoot(): HTMLElement {
  return document.getElementById(PORTAL_ROOT_ID) ?? document.body;
}

interface LineCorrectionPanelProps {
  theme: Theme;
  line: LyricLine;
  onClose: () => void;
  onSubmit: SubmitLineCorrection;
}

export function LineCorrectionPanel({
  theme,
  line,
  onClose,
  onSubmit,
}: LineCorrectionPanelProps) {
  const form = useLineCorrectionForm({ line, onSubmit, onClose });
  const titleId = `correction-title-${line.id}`;
  const messageId = `correction-message-${line.id}`;
  const message = form.error ?? form.hint;

  return createPortal(
    <div
      className={cn(
        "battlerap-correction-portal fixed inset-0 z-[100000] h-full w-full min-w-0 md:inset-auto md:top-0 md:right-0 md:h-screen md:w-[min(520px,44vw)] md:min-w-[380px]",
        form.isSignInOpen && "hidden",
      )}
      data-theme={theme}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="battlerap-correction-dialog"
      >
        <form
          className="battlerap-correction-dialog-body"
          onSubmit={(event) => {
            event.preventDefault();
            void form.submit();
          }}
        >
          <div className="battlerap-correction-dialog-header">
            <div className="min-w-0 flex-1 space-y-2">
              <span className="battlerap-correction-badge">Suggest correction</span>
              <h2 id={titleId} className="battlerap-correction-title">
                Fix this line
              </h2>
              <p className="battlerap-correction-description">
                at {formatTimestamp(line.timestamp)} · an admin reviews it before it goes live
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
              <p className="battlerap-correction-label">Current line</p>
              <p className="battlerap-correction-current">{line.text}</p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor={`correction-suggested-${line.id}`}
                className="battlerap-correction-label"
              >
                Your correction
              </label>
              <textarea
                ref={form.textareaRef}
                id={`correction-suggested-${line.id}`}
                rows={5}
                maxLength={LINE_CORRECTION_MAX_LENGTH + 50}
                value={form.suggested}
                onChange={(event) => form.changeSuggested(event.target.value)}
                disabled={form.isSubmitting}
                aria-invalid={form.error ? true : undefined}
                aria-describedby={message ? messageId : undefined}
                className="battlerap-correction-input"
                placeholder="Type the correct lyrics…"
              />
              {message ? (
                <p id={messageId} role="alert" className="battlerap-correction-hint">
                  {message}
                </p>
              ) : null}
              {!form.isSignedIn ? (
                <p className="battlerap-correction-description">
                  You can write your fix now. Sign in to send it.
                </p>
              ) : null}
            </div>
          </div>

          <div className="battlerap-correction-dialog-actions">
            <button
              type="submit"
              disabled={form.isSignedIn ? !form.canSubmit : false}
              aria-busy={form.isSubmitting || undefined}
              className="battlerap-correction-submit"
            >
              {form.isSubmitting ? (
                <>
                  <Loader2 className="size-5 animate-spin" aria-hidden />
                  Sending…
                </>
              ) : form.isSignedIn ? (
                "Submit correction"
              ) : (
                <>
                  <LogIn className="size-5" aria-hidden />
                  Sign in to submit
                </>
              )}
            </button>
            <button
              type="button"
              disabled={form.isSubmitting}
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
