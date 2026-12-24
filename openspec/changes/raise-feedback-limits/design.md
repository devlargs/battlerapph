# Design

## Context

`submission_limit(kind, ip, user)` is asked by the `submit` function before reCAPTCHA, and `submissions_guard` applies it again on insert. The database is close to its 500 MB plan cap and storage is limited too, so the limit still has a job.

## Goals / Non-Goals

**Goals:** a contributor working through a battle never meets the limit; a script still does.

**Non-Goals:** contact, annotation and review limits; limits by trust or reputation.

## Decisions

- **Raise, do not remove.** Signing up has no CAPTCHA, and reCAPTCHA v3 only scores. 100 an hour is one correction every 36 seconds for a full hour.
- **Pictures get their own limit.** At 100 pictures an hour one account could store 200 MiB an hour. Rows whose content is a stored path (`emcee/...`, field `image`) are counted; picture links are text and are not.
- **`p_picture boolean default false` is added to `submission_limit`.** The old three-argument function is dropped so there is no ambiguous overload. The default keeps the already deployed `submit` working between the migration and the function deploy.

## Risks / Trade-offs

- More pending items for admins to review from one abusive account → every item carries its author, and nothing is applied without approval.
- Up to 1 MB of text an hour per account at the maximum length → still bounded, and 5 MB per IP address.
