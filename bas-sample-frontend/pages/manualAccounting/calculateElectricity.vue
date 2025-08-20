<template>
    <v-container class="terminal-theme pb-8">
        <v-locale-provider locale="zhHant">
            <v-card class="terminal-card pa-4">
                <!-- 標題區 -->
                <template #title>
                    <v-row no-gutters>
                        <v-col cols="2">
                            <v-sheet class="pa-2 ma-2 text-h6">
                                <dev>BAMAGRT</dev>
                                <div>作業人員：<span class="font-weight-bold">QA01</span></div>
                            </v-sheet>
                        </v-col>
                        <v-col>
                            <v-sheet class="pa-2 ma-2 text-center text-h5">
                                <div>電費帳務管理系統</div>
                                <div>人工核算作業-核算電費</div>
                            </v-sheet>
                        </v-col>
                        <v-col cols="2">
                            <v-sheet class="pa-2 ma-2 text-h6">
                                <div>日期：{{ currentDate }}</div>
                                <div>時間：{{ currentTime }}</div>
                            </v-sheet>
                        </v-col>
                    </v-row>
                </template>

            </v-card>
        </v-locale-provider>
    </v-container>
</template>

<script setup lang="ts">
    import { ref, computed, onMounted, watch, nextTick } from 'vue';

    // 定義狀態與資料
    const action = ref('BAMTSCR');
    const loginUser = ref('QA01');
    const payArea = ref('QB5A');
    const search = ref('');
    const currentDate = ref('');
    const currentTime = ref('');
    const loading = ref(false);


    // 生命周期鉤子
    onMounted(() => {
        // 組件掛載完成後立即更新日期時間
        updateDateTime();
        // 每秒執行一次 updateDateTime 函數，以實現實時更新日期時間
        setInterval(updateDateTime, 1000);
    });

    watch(loading, val => {
        // 監聽 loading 的變化，如果 loading 為 false，則不執行任何操作
        if (!val) return;
        // 如果 loading 為 true，設置一個計時器在 2 秒後將 loading 設定為 false
        setTimeout(() => (loading.value = false), 2000);
    });

    // 方法
    function updateDateTime() {
        // 取得當前日期時間
        const now = new Date();
        // 計算民國年份
        const rocYear = now.getFullYear() - 1911;
        // 取得月份並補零
        const month = String(now.getMonth() + 1).padStart(2, '0');
        // 取得日期並補零
        const day = String(now.getDate()).padStart(2, '0');
        // 取得小時並補零
        const hours = String(now.getHours()).padStart(2, '0');
        // 取得分鐘並補零
        const minutes = String(now.getMinutes()).padStart(2, '0');
        // 取得秒並補零
        const seconds = String(now.getSeconds()).padStart(2, '0');
        // 更新當前日期
        currentDate.value = `${rocYear}/${month}/${day}`;
        // 更新當前時間
        currentTime.value = `${hours}:${minutes}:${seconds}`;
    }
</script>

<style scoped></style>