import antfu from '@antfu/eslint-config';
import betterTailwind from 'eslint-plugin-better-tailwindcss';

export default antfu(
  {
    formatters: true,
    rules: {
      'eslint-comments/require-description': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              message: 'Use subpath aliases (#*/*) instead of deep relative imports.',
              regex: '^(\\.\\./){2,}',
            },
            {
              message: 'Use subpath aliases (#*/*) instead of relative imports into src/lib.',
              regex: '^\\.\\./lib(/|$)',
            },
          ],
        },
      ],
      'perfectionist/sort-enums': ['error'],
      'perfectionist/sort-imports': [
        'error',
        {
          internalPattern: ['^#[a-z]+(/.*)?$'],
          newlinesBetween: 1,
          type: 'alphabetical',
        },
      ],
      'perfectionist/sort-interfaces': ['error'],
      'perfectionist/sort-jsx-props': ['error'],
      'perfectionist/sort-objects': ['error'],
      'style/brace-style': ['error', '1tbs'],
      'style/indent': [
        'error',
        2,
        {
          MemberExpression: 1,
        },
      ],
      'style/max-len': [
        'warn',
        { code: 100 },
      ],
      'svelte/no-navigation-without-resolve': 'off',
      'unicorn/filename-case': [
        'error',
        {
          case: 'kebabCase',
          checkDirectories: false,
        },
      ],
    },
    stylistic: {
      indent: 2,
      quotes: 'single',
      semi: true,
    },
    svelte: true,
  },
  {
    plugins: {
      'better-tailwindcss': betterTailwind,
    },
    rules: {
      ...betterTailwind.configs.recommended.rules,
      'better-tailwindcss/no-unknown-classes': [
        'error',
        {
          detectComponentClasses: true,
          ignore: ['^local-.*'],
        },
      ],
    },
    settings: {
      'better-tailwindcss': {
        entryPoint: 'src/routes/layout.css',
      },
    },
  },
  {
    files: ['**/*.md'],
    rules: {
      'perfectionist/sort-imports': ['off'],
      'unicorn/filename-case': ['off'],
    },
  },
  {
    files: ['**/*.{html,css,json}', 'src/lib/icons/**', 'cert/**'],
    rules: {
      'style/max-len': ['off'],
    },
  },
);
