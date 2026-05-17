# Project instructions for Codex

This is a monorepo with:
- apps/api: NestJS API
- apps/web: Next.js frontend

Rules:
- Do not read, print, or modify .env files.
- Do not modify node_modules, dist, .next, or generated build artifacts.
- Prefer minimal, high-confidence changes.
- Before editing code, explain the root cause and list files to modify.
- Keep existing project structure and naming style.
- For frontend changes, preserve existing UI style.
- For backend changes, preserve existing API contracts unless explicitly asked.
- After code changes, run relevant package.json scripts if available.
- Always summarize changed files and the reason for each change.