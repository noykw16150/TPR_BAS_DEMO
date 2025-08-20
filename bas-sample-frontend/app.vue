<script setup lang="ts">
const theme = useTheme();
// theme.global.name.value = 'dark';
</script>

<template>
    <v-app>
        <NuxtLayout>
            <NuxtPage />
        </NuxtLayout>
    </v-app>
</template>

<style lang="scss" scoped>
#bar {
    .foo {
        background: white;
    }
}

.vue-iiii {
    color: red;
}

/* 1 */
</style>
