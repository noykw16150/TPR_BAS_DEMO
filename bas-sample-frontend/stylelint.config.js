/** @type {import('stylelint').Config} */
export default {
    extends: [
        'stylelint-config-standard',
        // '@stylistic/stylelint-plugin',
    ],
    plugins: [
        '@stylistic/stylelint-plugin',
    ],
    rules: {
        '@stylistic/indentation': [4, { baseIndentLevel: 0 }],
    },
    overrides: [
        {
            files: ['*.scss', '**/*.scss'],
            extends: ['stylelint-config-standard-scss'],
        },
        {
            files: ['*.vue', '**/*.vue'],
            extends: [
                'stylelint-config-standard-scss',
                'stylelint-config-standard-vue/scss',
            ],
        },
    ],
};
