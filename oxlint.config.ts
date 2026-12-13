import cloudflare from '@cloudflare/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: [
    ...(cloudflare.ignorePatterns ?? []),
    'dist/**',
    '.astro/**',
    '.wrangler/**',
    '.agents/**',
    'src/components/stageshow/kit/**',
  ],
  rules: {
    // Allow console.warn / console.error for caught runtime diagnostics while keeping console.log banned.
    'no-console': ['error', { allow: ['warn', 'error'] }],

    // Pre-existing codebase style conventions; kept off to preserve existing formatting and gradual migration.
    curly: 'off',
    'typescript/array-type': 'off',
    'quality/no-known-value-widening': 'off',
    'quality/no-array-filter-map': 'off',
    'unicorn/catch-error-name': 'off',
    'unicorn/consistent-function-scoping': 'off',
    'unicorn/prefer-at': 'off',
    'unicorn/prefer-dom-node-append': 'off',
    'unicorn/prefer-number-properties': 'off',
    'unicorn/prefer-string-replace-all': 'off',
    'unicorn/prefer-string-slice': 'off',
  },
  overrides: [
    {
      // Astro component frontmatter exposes the Astro global.
      files: ['**/*.astro'],
      globals: {
        Astro: 'readonly',
      },
      rules: {
        'typescript/no-explicit-any': 'off',
      },
    },
    {
      // Legacy files pending incremental strict-typing cleanup; new files retain full type-safety checks.
      files: [
        'src/utils/storage.ts',
        'src/utils/currencyDetector.ts',
        'src/utils/logoProcessor.ts',
        'src/scripts/i18n.ts',
        'src/components/app/QuoteEditor.tsx',
        'src/components/app/SignaturePad.tsx',
        'src/components/app/Toolbar.tsx',
        'src/components/app/LineItemsEditor.tsx',
        'src/components/app/PdfViewerModal.tsx',
      ],
      rules: {
        'typescript/no-explicit-any': 'off',
        'typescript/no-unnecessary-type-assertion': 'off',
        'typescript/no-unsafe-argument': 'off',
        'typescript/no-unsafe-assignment': 'off',
        'typescript/no-unsafe-call': 'off',
        'typescript/no-unsafe-member-access': 'off',
        'typescript/no-unsafe-return': 'off',
        'typescript/no-unsafe-type-assertion': 'off',
      },
    },
  ],
});
