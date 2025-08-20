<template>
    <v-container class="terminal-theme pb-8">
        <v-card class="terminal-card pa-4">
            <template #title>
                <v-row no-gutters>
                    <v-col cols="2">
                        <v-sheet class="pa-2 ma-2 text-h6">
                            BAMAGRT
                        </v-sheet>
                    </v-col>
                    <v-col>
                        <v-sheet class="pa-2 ma-2 text-center text-h5">
                            <div>電費帳務管理系統</div>
                            <div>臨時用電保證金會計作業</div>
                            <div>作業人員：<span class="font-weight-bold">QA01</span></div>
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
            <p />
            <v-card-text>
                <v-row justify="center">
                    <v-col cols="4">
                        <v-row class="align-center text-body-1">
                            <v-col cols="3" style="margin-right: -40px;">選項 :</v-col>
                            <v-col cols="">
                                <v-text-field
                                    v-model="option"
                                    hint="1.現有資料  2.歷史資料"
                                    persistent-hint
                                    variant="underlined"
                                    :error-messages="optionErrorMessages"
                                />
                            </v-col>
                        </v-row>
                    </v-col>
                    <v-col cols="4">
                        <v-row class="align-center text-body-1">
                            <v-col cols="3" style="margin-right: -40px;">電號 :</v-col>
                            <v-col cols="">
                                <v-text-field
                                    v-model="electricNo"
                                    variant="underlined"
                                />
                            </v-col>
                        </v-row>
                    </v-col>
                </v-row>

                <v-row justify="center">
                    <v-col cols="4">
                        <v-row class="align-center text-body-1">
                            <v-col cols="3" style="margin-right: -40px;">戶名 :</v-col>
                            <v-col cols="">{{ customerName }}</v-col>
                        </v-row>
                    </v-col>
                    <v-col cols="4">
                        <v-row class="align-center text-body-1">
                            <v-col cols="3" style="margin-right: -40px;">地址 :</v-col>
                            <v-col cols="">{{ address }}</v-col>
                        </v-row>
                    </v-col>
                </v-row>

                <v-row>
                    <v-col cols="12" sm="4" />
                    <v-col class="d-flex justify-center align-center" cols="12" sm="8" style="">
                        <hot-table :settings="hotSettings">
                            <hot-column
                                v-for="(header, index) in hotSettings.colHeaders" 
                                :key="index"
                                :width="index === 0 ? 80 : 120"
                            />
                        </hot-table>
                    </v-col>
                    <!-- <v-col cols="12" sm="3" /> -->
                </v-row>

                <v-row class="mb-0">
                    <v-col cols="12" class="pb-0">
                        <div class="d-flex">
                            <div style="width: 60px;">項 目</div>
                            <div style="width: 100px;">日 期</div>
                            <div style="width: 120px;">金 額</div>
                        </div>
                        <div class="d-flex">
                            <div style="width: 60px;">收 取</div>
                            <div style="width: 100px;">________</div>
                            <div style="width: 120px;">__________</div>
                        </div>
                    </v-col>
                </v-row>
                <v-row class="mb-0">
                    <v-col cols="12" class="pb-0">
                        <div class="d-flex justify-end">
                            <div>(合計收取金額：<span
                                style="display:inline-block;width:100px;border-bottom:1px solid #0f0;"
                            />)
                            </div>
                        </div>
                        <div class="d-flex justify-end">
                            <div>(應退款金額：<span style="display:inline-block;width:100px;border-bottom:1px solid #0f0;" />)
                            </div>
                        </div>
                    </v-col>
                </v-row>
                <v-row class="mb-0">
                    <v-col cols="12" class="pb-0">
                        <div class="font-weight-bold">結算電費</div>
                        <div class="d-flex">
                            <div style="width: 100px;">日 期</div>
                            <div style="width: 120px;">應退款金額</div>
                            <div style="width: 120px;">傳票號碼</div>
                            <div style="width: 100px;">出納日期</div>
                            <div style="width: 120px;">出納編號</div>
                        </div>
                        <div class="d-flex">
                            <div style="width: 100px;">________</div>
                            <div style="width: 120px;">__________</div>
                            <div style="width: 120px;">__________</div>
                            <div style="width: 100px;">________</div>
                            <div style="width: 120px;">__________</div>
                        </div>
                    </v-col>
                </v-row>
                <v-row class="mb-0">
                    <v-col cols="12" class="pb-0">
                        <div>實際退款 半年轉回 重新退款</div>
                        <div>
                            ___ / ___ / ___
                        </div>
                        <div>訊息：</div>
                    </v-col>
                </v-row>
                <v-row class="mb-0">
                    <v-col cols="8" />
                    <v-col cols="4" class="text-right">
                        請鍵入作業碼：<v-text-field
                            v-model="workCode"
                            class="d-inline-block"
                            style="width: 60px"
                            dense
                            hide-details
                        />
                    </v-col>
                </v-row>
                <v-row class="mt-4">
                    <v-col cols="12">
                        <div>
                            ENTER：執行
                            PF6：查詢
                            PF11：回上層畫面
                            PF12：回主畫面
                            PF14：執行作業碼
                        </div>
                    </v-col>
                </v-row>
            </v-card-text>
        </v-card>

    </v-container>

</template>

<script setup lang="ts">
import { ref, onMounted, watch  } from 'vue';
import { HotTable, HotColumn } from '@handsontable/vue3';
import 'handsontable/styles/handsontable.css';
import 'handsontable/styles/ht-theme-main.css';


const option = ref('');
const electricNo = ref('');
const customerName = ref('');
const address = ref('');
const workCode = ref('');

const currentDate = ref('');
const currentTime = ref('');

const updateDateTime = () => {
    const now = new Date();
    const rocYear = now.getFullYear() - 1911;
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    currentDate.value = `${rocYear}/${month}/${day}`;
    currentTime.value = `${hours}:${minutes}:${seconds}`;
};


onMounted(() => {
    updateDateTime();
    setInterval(updateDateTime, 1000);

});

const optionErrorMessages = ref<string[]>([]);

watch(option, (newValue) => {
    if (newValue !== '1' && newValue !== '2' && newValue.length > 0) {
        optionErrorMessages.value = ['只能輸入 1 或 2'];
        option.value = ''; // Reset the option if invalid input
    } else {
        optionErrorMessages.value = [];
    }
});
const data = ref([
  ['1', '', '11'],
  ['2', '', '22'],
  ['3', '', '33']
]);

const hotSettings = ref({
  data: data.value,
  colHeaders: ['項目', '日期', '金額'],
  height: 'auto',
  columnSorting: true,
  currentRowClassName: 'currentRow',
  currentColClassName: 'currentCol',
  licenseKey: 'non-commercial-and-evaluation'
});
</script>

<style scoped>

</style>