# Design

## Context

Measured on `qTxu9t8edV8` (2126 s, whisper.cpp 1.9.6, `ggml-large-v3`):

| Run | Lines | Last line | Longest gap | Time |
| --- | --- | --- | --- | --- |
| as shipped | 328 | 17:56 | 17:29 | 478 s |
| `-mc 0` | 734 | 35:23 | 0:45 (intro) | 230 s |

The transcripts agree up to the loop and `-mc 0` goes on from the same words.

The editor keeps unsaved edits in the page. A save from elsewhere makes those
edits stale and unsaveable.

## Goals / Non-Goals

**Goals:** no silent loss; a missing part can be filled without touching the
existing lines.

**Non-Goals:** replacing existing lines, transcribing the gaps by itself, and
better recognition of words.

## Decisions

### 1. `-mc 0`
Every 30-second window is decoded without the text before it. A loop then ends
with its window. *Alternative:* cutting the audio into pieces; more code, and
words at each cut suffer.

### 2. yt-dlp gets `--abort-on-unavailable-fragments`
Its default skips a missing part and exits with success.

### 3. Gaps are computed from the final lines
The service adds the audio's length to its `done` answer. A pure function
returns the stretches of 60 seconds or more without a line start, including
before the first and after the last. It works on what is saved, so it catches
any cause. It is a notice, not a failure: an intro or a break can be music.

### 4. A range is a parameter of the same endpoint
`start` and `end` (seconds, `end` optional) are added to the request. The whole
audio is downloaded as before and ffmpeg cuts it, and the service shifts the
times back, so the browser sees video times. A start past the end of the video
is an error; an end past it means the end.

A range waits for the running job in the service (`{"step":"waiting"}`) and
goes next. The queue keeps its 409 and tries again every five seconds, as now.
Otherwise a range would compete with a queue that always has a next battle.

### 5. Lines land in the editor, not in the database
The result is an ordinary edit through `applyOrderedLinesChange`, with its own
undo label. Unsaved edits survive and nothing is stored until Save.
*Alternative:* saving from the queue, which would make an open editor stale.

Each new line goes after the last existing line that is not later than it. For
a missing ending that is the end of the transcript; for a hole in the middle it
is the hole. Existing lines are never changed or removed. The form says how
many lines already lie in the range.

### 6. Jobs live in a small store outside the page
One job per battle, in memory. Leaving the editor does not stop it, and the
lines are added when that battle's editor is open again. A reload loses it;
a range is quick to repeat.

### 7. Form
A modal in the console's Mantine style. Start is filled with the last line's
time; End is empty, which means the end of the video. Both take `m:ss`. The
modal closes on start, the button shows the step and time, and clicking it
shows the progress and **Stop**. A failure keeps the times and shows the
reason in the form.

## Risks / Trade-offs

- [Without context, names may be spelled less consistently] → every draft is
  corrected by hand, and a missing half is worse.
- [A loop within one window still leaves up to 30 s thin] → short, and the
  range button can redo it.
- [The first word of a range is cut] → start a second or two earlier.
