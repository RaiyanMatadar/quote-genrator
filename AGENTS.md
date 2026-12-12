## Skill Routing (Always Check First)

Before writing, styling, refactoring, or verifying code, inspect the available skills in `.agents/skills/` and read the matching `SKILL.md` first:

- UI tokens, colors, contrast, typography, surfaces, icons -> `ui-design-system`
- Accessibility (WCAG 2.2), keyboard/focus, responsive layout, i18n/RTL, UI copy -> `accessibility-and-layout`
- Multi-axis UI screen or diff review -> `ui-review`
- Web animations, transitions, curves, frame-budget performance -> `web-motion`
- Mobile/touch CSS & Safari/Chrome viewport behavior -> `mobile-native`
- Layout shifts / CLS / font or hydration jumps -> `fix-layout-shift`
- Tailwind CSS v4 utilities, `@theme`, variants, dark mode -> `tailwind-4-docs`
- Deep code-quality / architecture audit -> `code-quality-review`
- Typechecks, production build, routes, live CDP UI tests -> `verify-quote-generator`

## Code Quality & Hygiene (Universal)

- **Reuse project tokens & primitives:** Use the existing warm editorial tokens in `src/styles/global.css` and shared UI components (`src/components/ui/`) instead of raw hex/palette literals or one-off duplicates.
- **Minimal, focused diffs:** Keep behavior unchanged unless fixing a bug; prefer clean early returns over deep nesting.
- **Clean TypeScript:** Avoid `any` casts used to bypass type checks and abnormal `try/catch` blocks around trusted code paths.
- **Documentation integrity:** Do not add redundant comments narrating *what* code does; preserve existing unrelated comments/docstrings.
- **Verify after changes:** Run `npm run lint` (`oxlint .`) and `node .agents/skills/verify-quote-generator/scripts/verify.mjs gate` after code edits.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
