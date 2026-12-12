---
name: code-quality-review
description: "Use when asked for a deep code quality audit, architecture review, maintainability critique, refactoring plan, or checking for giant files, spaghetti conditionals, shallow wrappers, or weak TypeScript boundaries."
---

# Code Quality & Architecture Review

Audit code structure rigorously for simplicity, modularity, shallow-vs-deep boundaries, and TypeScript cleanliness—without changing user-facing behavior unless fixing a bug.

## Review Focus

1. **Structural simplification ("code judo"):** Look for ways to eliminate redundant branches, duplicate state, or scattered special cases by unifying variants through data tables or shared helpers.
2. **Prevent giant-file & spaghetti sprawl:** Flag files growing toward/past ~1,000 lines or accumulating ad-hoc `if` branches in unrelated flows; recommend extracting cohesive modules or state helpers.
3. **Deep modules over shallow wrappers:** Apply the deletion test—flag pass-through helpers, identity wrappers, and thin abstractions that scatter one concept across multiple files without hiding real complexity.
4. **Locality & testability:** Keep coupled state transitions and validation near the boundary where bugs occur, with clear interfaces that `verify-quote-generator` or unit helpers can test cleanly.
5. **Type & boundary cleanliness:** Flag `any`, unsafe casts, `unknown` leaks, or silent fallbacks masking broken invariants (respecting legacy overrides listed in `oxlint.config.ts` only when untouched, and never adding new ones).
6. **Direct, boring code:** Prefer explicit, readable control flow with early returns over clever indirection.

## Process

1. **Scope:** Check `git diff` / `git log --oneline` or the user-specified subsystem (`src/components/app/`, `src/hooks/`, `src/utils/pdf/`, `src/data/`).
2. **Inspect & analyze:** Read the full affected paths rather than isolated snippets; trace call sites and state ownership.
3. **Output format:**
   - For a **code review**, provide concrete findings ranked by maintainability impact with `file:line`, problem, and cleaner target structure.
   - For a **full codebase architecture scan** (when requested as a visual report), write a self-contained HTML report to the OS temp directory following [references/html-report.md](./references/html-report.md), print its absolute path, and ask which candidate to pursue before refactoring.
