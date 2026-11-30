import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import prettier from 'eslint-config-prettier/flat';

export default defineConfig([
  ...nextVitals,
  prettier,

  {
    rules: {
      'no-undef': ['warn'],
      quotes: ['error', 'single', { avoidEscape: true }],
      semi: ['error', 'always'],
      indent: ['warn', 2],
      'prefer-arrow-callback': ['error'],
      'prefer-template': ['error'],
      'class-methods-use-this': 'warn',
      'eol-last': ['warn', 'always'],
      'no-unused-expressions': ['warn'],
      'no-multiple-empty-lines': ['error', { max: 1 }],
      'no-trailing-spaces': ['warn'],
      'no-useless-constructor': 0,
      'no-loop-func': 0,
    },
  },
  {
    files: ['**/*.tsx'],
    rules: {
      // TS-aware version: the base rule flags parameter names inside type signatures
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['warn'], // Only show unused variable warnings in .tsx files
    },
  },

  // Replaces eslint-config-next's default ignores, so they are repeated here
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'generated/**',
    'prisma/generated/**',
  ]),
]);
