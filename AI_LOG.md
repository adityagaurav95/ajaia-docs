# AI Log

I used Claude as a pair-programming assistant throughout.

## Entry 1: Setup and data model
- Tool: Claude
- Used for: project structure, Prisma schema, seeded users
- Verified: ran migrations and viewed rows in Prisma Studio

## Entry 2: Auth and access control
- Tool: Claude
- Used for: session cookie, `getAccess()` and its unit tests
- Verified: 7 tests pass

## Entry 3: Document API
- Tool: Claude
- Changed: every route loads the doc, calls `getAccess`, then checks `canView`/`canEdit`; 404 for no access, 403 for read-only
- Verified: dashboard lists owned docs; non-shared user gets 404

## Entry 4: Editor
- Tool: Claude
- Changed: TipTap editor with 800 ms debounced autosave, read-only mode for viewers, `immediatelyRender: false` for SSR
- Verified: edits persist after refresh

## Entry 5: Sharing
- Tool: Claude
- Changed: owner-only share API and dialog (add, change role, remove)
- Verified: Bob edits, Carol is read-only, and a direct PATCH as Carol returns 403

## Entry 6: Import and deploy
- Tool: Claude
- Changed: `.txt`/`.md`/`.docx` converters with tests; deployed to Vercel
- Verified: tests pass; live import tested

## What I corrected or debugged myself
Fixed misplaced files and folders, a redirect loop caused by pasting code into the wrong `page.tsx`, a Tailwind setup issue, and a Git authentication problem.