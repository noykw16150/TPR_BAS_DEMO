// https://nuxt.com/docs/api/configuration/nuxt-config
import { defineNuxtConfig } from 'nuxt/config';
import { zhHant } from 'vuetify/locale'

export default defineNuxtConfig({
    modules: [
        '@nuxt/eslint',
        'vuetify-nuxt-module',
        '@pinia/nuxt',
        '@vee-validate/nuxt',
        'nuxt-echarts',
    ],
    imports: {
        dirs: [
            'types',
            'utils',
        ],
    },
    pages: true,
    devtools: { enabled: true },
    compatibilityDate: '2024-11-01',
    eslint: {
        config: {
            standalone: false,
        },
    },
    vuetify: {
        moduleOptions: {
            /* module specific options */
        },
        vuetifyOptions: {
            locale: {
                locale: 'zhHant',
                fallback: 'en',
                messages: {
                    zhHant: {
                        ...zhHant,
                    }
                }
            }
        },
    },
});
