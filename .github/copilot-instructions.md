# Copilot Instructions — Legal Portal

## Project context
- This is a private Next.js application named `legal-portal`.
- Current stack verified from `package.json`: Next.js 16.5.1, React 19.3.1, TypeScript 5, Tailwind CSS 4, ESLint 10, and the App Router.
- TypeScript strict mode is enabled. The `@/*` alias maps to `src/*`.
- Use the existing project structure, installed dependencies, components, design tokens, and conventions. Inspect nearby files before making changes.

## Core development rules
1. Understand the relevant pages, components, styles, and data flow before editing.
2. Make the smallest complete change that satisfies the task. Avoid unrelated refactors and speculative features.
3. Preserve existing UI, responsive behavior, navigation, validation, and user flows unless the task explicitly changes them.
4. Reuse existing components and installed packages. Do not add or upgrade dependencies without explicit approval.
5. Keep TypeScript types accurate. Do not introduce `any`, suppressions, or weakened compiler settings merely to bypass errors.
6. Follow the existing Tailwind CSS 4 setup and CSS variables in `src/app/globals.css`. Avoid introducing a competing styling system or arbitrary global overrides.
7. Use accessible semantic HTML, labels, keyboard-operable controls, visible focus states, and appropriate loading/empty/error states.
8. Keep client components limited to places that need client-side interactivity. Prefer the App Router's existing server/client patterns.
9. Never put secrets, access tokens, passwords, private customer data, or real credentials in source code, logs, documentation, or commits. Do not read or expose local `.env*` files unless a task explicitly requires safe inspection; never print secret values.
10. Do not claim that browser-only fixtures, local persistence, mock data, or preview behavior provides production authentication, payment processing, or server-side support handling. The README currently documents these limitations; preserve that honesty unless the underlying implementation is genuinely replaced and verified.
11. Do not alter authentication/security behavior, payment flows, data persistence, API contracts, database schemas, deployment settings, or environment configuration without explicit task scope and approval.
12. Do not delete, rename, or overwrite existing files unless the task explicitly authorizes it. Check `git diff` before considering work complete.

## Verification
- Run the relevant checks after changes. Available scripts currently include `npm run lint` and `npm run build`.
- Run `npx tsc --noEmit` when TypeScript changes warrant it.
- Report commands actually run and their real outcomes. Do not claim a check passed if it was not run.
- Inspect the final diff and summarize changed files, behavior, test results, and known limitations.

## Git and approval boundaries
- Work only on the branch specified in the task or handoff. Do not switch to or commit directly on `main` unless explicitly approved.
- Do not push, merge, deploy, delete branches, rewrite history, or change repository settings without explicit approval.
- Ask before destructive operations, dependency installation/upgrades, database or migration changes, secret/environment changes, or broad refactors.
- If instructions conflict or scope is unclear, stop and ask rather than guessing.

## Handoff discipline
- Read `AGENT_HANDOFF.md` before starting a task when it exists.
- Keep handoff updates concise and factual. Record status, branch, scope, changed files, checks, errors, blockers, and the next action.
- Do not overwrite another agent's notes. Add dated/labelled updates and preserve useful history.
