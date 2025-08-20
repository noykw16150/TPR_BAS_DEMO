<script lang="ts" setup>
const isMenuOpen = ref(false);
</script>

<template>
    <v-app-bar :elevation="1">
        <template #prepend>
            <v-app-bar-nav-icon @click="isMenuOpen=!isMenuOpen" />
        </template>
        <v-app-bar-title>NBAS Demo</v-app-bar-title>
    </v-app-bar>
    <app-side-menu v-model="isMenuOpen" />
</template>
