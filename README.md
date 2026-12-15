# Ajaia Docs

A lightweight collaborative document editor: create and format documents, import files, and share with role-based access.

**Live demo:** https://ajaia-docs-smoky-omega.vercel.app/
**Repo:** https://github.com/adityagaurav95/ajaia-docs

## Features
- Rich-text editor (TipTap): bold, italic, underline, H1/H2, bullet and numbered lists
- Autosave (800 ms debounce) with Saving / Saved / Save failed status
- Import `.txt`, `.md` and `.docx` files as new documents (2 MB limit)
- Sharing: owner, editor and viewer roles; "Shared with me" list
- Permissions enforced on the server, not only in the UI

## Demo users
Login is a demo picker with three seeded users: Alice, Bob and Carol (`alice@example.com`, `bob@example.com`, `carol@example.com`). Use two accounts to try sharing.

## Run locally
1. `npm install`
2. Create `.env` with `DATABASE_URL` (Postgres, e.g. Neon) and `SESSION_SECRET` (a long random string)
3. `npx prisma db push` then seed the users
4. `npm run dev` and open http://localhost:3000

## Tests
`npm test` runs Vitest: access-control rules (`getAccess`, `canView`, `canEdit`, `canShare`) and the import converters.

## Stack
Next.js 16 (App Router), TypeScript, Tailwind CSS, Prisma, Neon Postgres, TipTap, Zod, mammoth, marked, Vitest, Vercel.