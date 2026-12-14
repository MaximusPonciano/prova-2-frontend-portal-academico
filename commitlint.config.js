export default {
    extends: ['@commitlint/config-conventional'],
    rules: {
        'type-enum': [
            2,
            'always',
            ['feat', 'fix', 'refactor', 'docs', 'chore', 'build', 'style', 'perf', 'test', 'ci']
        ],
        'header-max-length': [2, 'always', 72]
    }
}
