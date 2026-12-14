import js from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import eslintConfigPrettier from 'eslint-config-prettier'

const prova2SharedRules = {
    'no-var': 'error',
    'prefer-const': 'error',
    'no-restricted-syntax': [
        'error',
        {
            selector: 'IfStatement[alternate]',
            message: 'Proibido usar else ou else if na Prova 2. Use early return, continue ou valor padrao.'
        },
        {
            selector: 'CallExpression[callee.name="require"]',
            message: 'Proibido usar require(). Use ESM (import/export).'
        }
    ],
    'no-restricted-globals': [
        'error',
        {
            name: 'localStorage',
            message: 'Proibido usar localStorage na Prova 2. Guarde o JWT apenas no cookie auth_token.'
        },
        {
            name: 'sessionStorage',
            message: 'Proibido usar sessionStorage na Prova 2. Guarde o JWT apenas no cookie auth_token.'
        }
    ],
    'no-restricted-properties': [
        'error',
        {
            object: 'window',
            property: 'localStorage',
            message: 'Proibido usar window.localStorage na Prova 2.'
        },
        {
            object: 'window',
            property: 'sessionStorage',
            message: 'Proibido usar window.sessionStorage na Prova 2.'
        },
        {
            object: 'globalThis',
            property: 'localStorage',
            message: 'Proibido usar globalThis.localStorage na Prova 2.'
        },
        {
            object: 'globalThis',
            property: 'sessionStorage',
            message: 'Proibido usar globalThis.sessionStorage na Prova 2.'
        },
        {
            object: 'module',
            property: 'exports',
            message: 'Proibido usar module.exports. Use ESM (export / export default).'
        }
    ]
}

export default [
    {
        ignores: ['**/node_modules/**', 'src/public/**', 'public/**', '.agents/**']
    },
    js.configs.recommended,
    {
        files: ['src/**/*.js'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: {
                ...globals.node
            }
        },
        rules: {
            ...prova2SharedRules,
            'no-unused-vars': [
                'error',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    caughtErrorsIgnorePattern: '^_'
                }
            ]
        }
    },
    ...tseslint.configs.recommended.map((config) => ({
        ...config,
        files: ['src/resources/**/*.{ts,tsx}']
    })),
    {
        files: ['src/resources/**/*.{ts,tsx}'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: {
                ...globals.browser
            }
        },
        plugins: {
            'react-hooks': reactHooks
        },
        rules: {
            ...prova2SharedRules,
            '@typescript-eslint/no-explicit-any': 'error',
            '@typescript-eslint/no-unused-vars': [
                'error',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                    caughtErrorsIgnorePattern: '^_'
                }
            ],
            'react-hooks/rules-of-hooks': 'error',
            'react-hooks/exhaustive-deps': 'warn'
        }
    },
    eslintConfigPrettier
]
