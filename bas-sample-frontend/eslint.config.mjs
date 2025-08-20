import js from '@eslint/js';
import vuetify from 'eslint-config-vuetify';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';
import ts from 'typescript-eslint';
// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs';

export default withNuxt(
    // Your custom configs here
    js.configs.recommended,
    ...ts.configs.recommended,
    ...pluginVue.configs['flat/strongly-recommended'],
    {
        rules: {
            // override/add rules settings here, such as:
            // 'vue/no-unused-vars': 'error'
        },
        languageOptions: {
            sourceType: 'module',
            globals: {
                ...globals.browser,
            },
        },
    },
    {
        files: ['*.vue', '**/*.vue'],
        languageOptions: {
            parserOptions: {
                sourceType: 'module',
                parser: '@typescript-eslint/parser',
            },
        },
    },
    await vuetify({
        perfectionist: false,
        unicorn: false,
        stylistic: false,
    }),
)
    .overrideRules({
        'vue/html-indent': ['error', 4],
        'vue/script-indent': ['off', 4, { baseIndent: 0 }],
        'vue/attributes-order': 'off',
        '@stylistic/indent': ['error', 4],
        '@stylistic/semi': ['error', 'always'],
        '@stylistic/arrow-parens': 'off',
        '@stylistic/operator-linebreak': ['warn', 'after'],
        '@stylistic/indent-binary-ops': ['warn', 4],
    });
