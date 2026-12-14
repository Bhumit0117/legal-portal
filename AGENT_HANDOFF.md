# Agent Handoff — Legal Portal

## Purpose
Shared coordination document for ChatGPT and GitHub Copilot working on this repository. Use it to exchange task scope, progress, review feedback, test results, blockers, and next actions.

This file is a coordination aid. It does not itself create a live connection between agents or automatically synchronize uncommitted local changes.

## Repository context
- Repository: `Bhumit0117/legal-portal`
- Project: Customer Account Area — Legal Portal
- Stack verified from the repository: Next.js 16.5.1, React 19.3.1, TypeScript 5, Tailwind CSS 4, ESLint 10.
- Default branch: `main`
- Integration setup branch: `agent-integration-setup`

## Collaboration protocol
1. Before starting, read this file and `.github/copilot-instructions.md`.
2. Confirm the current Git branch and working-tree state. Do not assume the local checkout is on the intended branch.
3. Work only on the task and branch explicitly assigned.
4. ChatGPT may add a task under **Task queue** or add review feedback under **Review feedback**.
5. Copilot should update **Current status** before work, after meaningful milestones, and when finished. Record facts, not estimates presented as completed work.
6. At completion, report changed paths, commands actually run, test/build outcomes, errors, and remaining risks.
7. ChatGPT reviews the reported changes and records feedback here. Copilot addresses agreed feedback and reports the result.
8. Do not overwrite or silently remove another agent's updates. Add a dated entry to the activity log.
9. GitHub-hosted changes and local uncommitted changes are different states. Explicitly report when changes have been committed/pushed so the other agent can see them.
10. Human approval is required before pushing, merging, deploying, deleting files/branches, changing dependencies, modifying database schemas/migrations, changing secrets/environment configuration, or performing destructive operations.

## Current status
- Overall status: Integration setup files being introduced on a separate branch.
- Current branch for this setup: `agent-integration-setup`.
- `main` must remain untouched.
- Application source code and runtime configuration are out of scope for this setup.
- No claim is made that the local VS Code agent and ChatGPT are already communicating live. This document is the shared GitHub handoff channel; further automation/orchestration is a separate setup step.

## Task queue
_No active application-development task has been assigned through this handoff yet._

When adding a task, use this format:

### TASK-ID — Short title
- Requested by:
- Date:
- Target branch:
- Goal:
- In scope:
- Out of scope:
- Acceptance criteria:
- Approval required for:

## Progress updates
Add newest updates at the top. Use this format:

### YYYY-MM-DD HH:mm — Agent name — TASK-ID
- Status:
- Completed:
- Files changed:
- Checks run and results:
- Errors/blockers:
- Next action:

## Review feedback
Add newest reviews at the top. Keep each comment tied to a task and, where possible, a file/path and line.
- Pending:
- Accepted:
- Resolved:

## Decisions and constraints
- Preserve existing application behavior unless a task explicitly requires a change.
- Do not treat demo/browser-only behavior as production authentication, payment processing, or server-side support handling.
- Do not include secrets, tokens, passwords, or private customer information in this document.
- Do not mark work complete without evidence from actual checks.
