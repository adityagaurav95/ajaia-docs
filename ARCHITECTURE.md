# Architecture

## Overview
Next.js App Router app. Server components load data with Prisma; API route handlers handle writes; the editor is a client component.

## Key decisions
- **One access function.** `getAccess(userId, doc)` returns owner, editor, viewer or none. Every API route calls it, so permission logic lives in one tested place.
- **404 vs 403.** Users with no access get 404 so the document's existence is not revealed. Read-only users get 403 on write.
- **Server-side enforcement.** The UI hides the toolbar for viewers, but the PATCH route independently rejects viewers with 403.
- **TipTap storing HTML.** Simple to store, render and import into. Tradeoff: no real-time co-editing or version history.
- **Autosave with debounce.** Pending title and content changes are merged into one PATCH after 800 ms of inactivity.
- **Import by conversion to HTML.** `.txt` is escaped and split into paragraphs, `.md` goes through `marked`, `.docx` through `mammoth`. Files over 2 MB are rejected.
- **Demo auth.** A seeded-user picker with a signed session cookie. Chosen to keep scope on documents and sharing.

## Data model
User, Document (owner, title, HTML content, timestamps), DocumentShare (document, user, role).

## Deliberately cut
Real-time collaboration, version history, comments, real authentication (passwords/OAuth), PDF import, and rate limiting.