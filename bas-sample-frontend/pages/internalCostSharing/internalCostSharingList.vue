<template>
    <v-container class="terminal-theme pb-8">
        <v-card class="terminal-card pa-4">
            <template #title>
                <v-row no-gutters>
                    <v-col cols="2">
                        <v-sheet class="pa-2 ma-2 text-h6">
                            <div>{{ action }}</div>
                        </v-sheet>
                    </v-col>
                    <v-col>
                        <v-sheet class="pa-2 ma-2 text-center text-h5">
                            <div>電費帳務管理系統</div>
                            <div>費用分攤比例建檔作業</div>
                            <div>作業人員：<span class="font-weight-bold">{{ loginUser }}</span></div>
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
                <v-form>
                    <v-row class="align-center">
                        <div class="text-h6 ml-8">
                            作業種類 :
                        </div>

                        <v-col cols="1">
                            <v-text-field variant="underlined" v-model="option" type="text" />
                        </v-col>
                        <div class="text-body-2">
                            1.非屬實際型WBS、IO(區處轉撥營運單位) 2.屬實際型WBS、IO(區處轉撥工程單位)
                        </div>
                        <v-col cols="1">
                            <v-btn
                                type="button"
                                :disabled="clickQuery"
                                :loading="clickQuery"
                                color="indigo-darken-3"
                                block
                                @click="handleQuery"
                            >
                                查詢
                            </v-btn>
                        </v-col>
                        <v-col cols="1">
                            <v-btn
                                color="red"
                                variant="flat"
                                block
                                @click="restoreCache"
                            >
                                還原暫存
                            </v-btn>
                        </v-col>
                    </v-row>
                </v-form>
            </v-card-text>
            <div>
                <ClientOnly>
                    <hot-table width="100%" height="500" :settings="settings" ref="hotTableComponent" />
                </ClientOnly>
            </div>
        </v-card>


    </v-container>
</template>

<script lang="ts">
    import { ref, onMounted } from 'vue';
    import { HotTable } from '@handsontable/vue3';
    import 'handsontable/dist/handsontable.full.css'; // 表格样式
    import { registerAllModules } from 'handsontable/registry'; // 在线编辑样式
    import 'handsontable/languages/zh-CN'; // 汉语包
    import { registerCellType, NumericCellType } from 'handsontable/cellTypes';
    import { registerPlugin, UndoRedo } from 'handsontable/plugins';
    import 'handsontable/styles/handsontable.min.css'
    import 'handsontable/styles/ht-theme-main.min.css'


    export default {
        name: 'PerformanceBondQuery'
    };
</script>

<script setup lang="ts">
const action = ref('BAMASHR')
const loginUser = ref('QA01');


// 定義當前日期和時間的ref
const currentDate = ref('');
const currentTime = ref('');

// 定義一個函數來更新日期和時間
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

const option = ref('');
// 定義查詢按鈕的ref
const clickQuery = ref(false);
// 暫存物件
const cacheData = ref<any[]>([]);

// 註冊 Handsontable 所有模組、數字類型、UndoRedo 插件
registerAllModules();
registerCellType(NumericCellType);
registerPlugin(UndoRedo);

// 表格實例的 ref
const hotTableComponent = ref<InstanceType<typeof HotTable> | null>(null);

// Handsontable 設定
const settings = reactive<any>({
    // language: 'zh-TW',
    licenseKey: 'non-commercial-and-evaluation',
    colHeaders: ['電號', 'WBS', '生產性設1', 'IO', '功能範圍', '成本中心', '利潤中心', '(%)', '作業種類'],
    columns: [
        {
            data: '電號',
            readOnly: false,
            type: 'text',
        },
        {
            data: 'WBS',
            readOnly: false,
            type: 'text',
        },
        {
            data: '生產性設1',
            readOnly: false,
            type: 'text',
        },
        {
            data: 'IO',
            readOnly: false,
            type: 'text',
        },
        {
            data: '功能範圍',
            readOnly: false,
            type: 'text',
        },
        {
            data: '成本中心',
            readOnly: false,
            type: 'text',
        },
        {
            data: '利潤中心',
            readOnly: false,
            type: 'text',
        },
        {
            data: '百分比',
            readOnly: false,
            type: 'text',
        },
        {
            data: '作業種類',
            readOnly: false,
            type: 'text',
        }
    ],
    data: [
    ],
    currentRowClassName: 'currentRow',
    currentColClassName: 'currentCol',
    minSpareRows: 0,
    autoWrapRow: false,
    minRows: 10,
    trimWhitespace: false,
    rowHeaderWidth: 100,
    stretchH: 'all',
    renderAllRows: false,
    // rowHeaders: true,
    formulas: false,
    copyable: true,
    wordWrap: false,
    copyPaste: true,
    filters: false,
    search: false,
    fixedColumnsLeft: 0,
    fixedRowsTop: 0,
    columnSorting: true,
    contextMenu: {
        items: {
            'row_above': { name: '上方插入列' },
            'row_below': { name: '下方插入列' },
            'remove_row': { name: '刪除列' },
            '---------': {},
            'custom_add': {
                name: '新增一筆(至表尾)',
                callback() {
                    // 新增一筆空資料到表尾
                    settings.data.push({
                        電號: '',
                        WBS: '',
                        生產性設1: '',
                        IO: '',
                        功能範圍: '',
                        成本中心: '',
                        利潤中心: '',
                        百分比: '',
                        作業種類: option.value || '1'
                    });
                }
            }
        }
    },
    afterChange(changes: any, source: string) {
        // 只要有資料異動就同步暫存
        cacheData.value = [...settings.data];
    },
    afterRemoveRow(index: number, amount: number, physicalRows: number[]) {
        // 刪除後同步暫存
        cacheData.value = [...settings.data];
    },
    afterCreateRow(index: number, amount: number) {
        // 新增後同步暫存
        cacheData.value = [...settings.data];
    },
});

// 查詢按鈕點擊事件
function handleQuery() {
    clickQuery.value = true;
    // 每次查詢都重新產生資料，確保是原始資料
    let filtered = generateTestData();
    if (option.value) {
        filtered = filtered.filter(d => d.作業種類 === option.value);
    }
    settings.data.splice(0, settings.data.length, ...filtered);
    clickQuery.value = false;
}

function restoreCache() {
    // 先清空 Handsontable
    settings.data.splice(0, settings.data.length);
    // 再將 cacheData 寫入
    settings.data.push(...cacheData.value);
}

// 元件掛載後可以取資料
onMounted(() => {
    // 當首次渲染完成時，更新日期和時間
    updateDateTime();
    // 每秒更新日期和時間
    setInterval(updateDateTime, 1000);
    const instance = hotTableComponent.value?.hotInstance;

    if (instance) {
        const sourceData = instance.getSourceData(); // 對象陣列或陣列的陣列
        const tableData = instance.getData(); // 純陣列的陣列

        console.log('源資料:', sourceData);
        console.log('表格資料:', tableData);
    }
});

// 產生 50 筆測試資料
function generateTestData() {
    const arr = [];
    for (let i = 1; i <= 50; i++) {
        arr.push({
            電號: `E${String(i).padStart(4, '0')}`,
            WBS: `${10000000 + i}`,
            生產性設1: `設${i % 5 + 1}`,
            IO: `IO${i % 10 + 1}`,
            功能範圍: `F${i % 3 + 1}`,
            成本中心: `C${i % 4 + 1}`,
            利潤中心: `P${i % 6 + 1}`,
            百分比: `${(Math.random() * 100).toFixed(2)}`,
            作業種類: (i % 2 + 1).toString(), // '1' 或 '2'
        });
    }
    return arr;
}


</script>

<style scoped></style>