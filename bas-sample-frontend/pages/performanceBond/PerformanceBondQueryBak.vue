<template>  
    <v-container class="terminal-theme pb-8">
        <v-card class="terminal-card pa-4">
            <template #title>
                <v-row no-gutters>
                    <v-col cols="2">
                        <v-sheet class="pa-2 ma-2 text-h6">
                            <div>BAMAGRT</div>
                        </v-sheet>
                    </v-col>
                    <v-col>
                        <v-sheet class="pa-2 ma-2 text-center text-h5">
                            <div>電費帳務管理系統</div>
                            <div>保證金查詢作業</div>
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
                <v-form @submit.prevent="handleQuery">
                    <v-row justify="center">
                        <v-col cols="3">
                            <v-row class="align-center text-body-1">
                                選擇檔案 :
                                <v-col cols="">
                                    <v-text-field
                                        type="text"
                                        label="1.現有  2.歷史"
                                        v-model="file"
                                        :rules="[v => !v || ['1','2'].includes(v) || '請輸入1或2']"
                                        persistent-hint
                                        variant="underlined"
                                        dense
                                        @blur="validateInput('file')"
                                        :hide-details="false"
                                        clearable
                                    />
                                </v-col>
                            </v-row>
                        </v-col>
                        <v-col cols="3">
                            <v-row class="align-center text-body-1">
                                項目 :
                                <v-col cols="">
                                    <v-text-field
                                        type="text"
                                        label="1.收取、2.未退、3.已結算未退、4.待退、5.已退等狀態"
                                        v-model="option"
                                        :rules="[v => !v || ['1','2','3','4','5'].includes(v) || '請輸入1-5']"
                                        persistent-hint
                                        variant="underlined"
                                        :hide-details="false"
                                        @blur="validateInput('option')"
                                        clearable
                                    />
                                </v-col>
                            </v-row>
                        </v-col>
                        <v-col cols="3">
                            <v-row class="align-center text-body-1">
                                電號 :
                                <v-col cols="">
                                    <v-text-field
                                        type="text"
                                        v-model="electricNoSearch"
                                        persistent-hint
                                        variant="underlined"
                                        dense
                                        :hide-details="false"
                                        clearable
                                    />
                                </v-col>
                            </v-row>
                        </v-col>
                        <v-col cols="1">
                            <v-btn
                                type="submit"
                                :disabled="clickQuery"
                                :loading="clickQuery"
                                class="text-none mb-4"
                                color="indigo-darken-3"
                                size="x-large"
                                variant="flat"
                                block
                            >
                                查詢
                            </v-btn>
                        </v-col>
                    </v-row>
                </v-form>
                <p />
                <v-row class="mx-auto mt-6">
                    <v-data-table-virtual
                        :headers="[
                            { title: '電號', align: 'start' as const, key: 'electricNo' },
                            { title: '日期', align: 'end' as const, key: 'createdDate' },
                            { title: '項目', align: 'end' as const, key: 'option', value: (item: any) => ['未退', '已結算未退', '已退'][item.option - 1] },
                            { title: '金額', align: 'end' as const, key: 'amount', value: (item: any) => formatPrice(item.amount) },
                            { title: '操作', key: 'actions', align: 'end', sortable: false }
                        ]"
                        :items="virtualBoats"
                        height="400"
                        item-value="name"
                        fixed-header
                    >
                        <template #item.actions="{ item }">
                            <v-icon
                                icon="mdi-magnify"
                                color="primary"
                                class="mr-2"
                                @click="openDialog(item)"
                            />
                        </template>
                    </v-data-table-virtual>
                </v-row>
            </v-card-text>
        </v-card>

        <v-dialog v-model="dialog" max-width="500">
            <v-card>
                <v-card-title>
                    電號：{{ record.electricNo }}
                </v-card-title>
                <v-card-text>
                    <v-table density="compact">
                        <thead>
                            <tr>
                                <th>日期</th>
                                <th>金額</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="row in dialogRows" :key="row.createdDate">
                                <td>{{ row.createdDate }}</td>
                                <td>{{ formatPrice(row.amount) }}</td>
                            </tr>
                        </tbody>
                    </v-table>
                </v-card-text>
                <v-card-actions>
                    <v-spacer />
                    <v-btn color="primary" @click="dialog = false">關閉</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>

    </v-container>

    
</template>

<script lang="ts">
    import { ref, onMounted, computed, shallowRef  } from 'vue';
    export default {
        name: 'PerformanceBondQuery'
    };
</script>


<script setup lang="ts">

// 定義當前日期和時間的ref
const currentDate = ref('');
const currentTime = ref('');
// 定義文件和選項的ref
const file = ref('');
const option = ref('');
const electricNoSearch = ref('');
// 定義查詢按鈕的ref
const clickQuery = ref(false);
// 定義對話框的ref
const DEFAULT_RECORD = { electricNo: '' }
const record = ref(DEFAULT_RECORD)
const dialog = ref(false);
const isEditing = shallowRef(false);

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

// 定義一個函數來驗證輸入字段的有效性
const validateInput = (field: 'file' | 'option'): void => {
  if (!import.meta.client) return; // 確保只在客戶端執行
  // 根據字段類型獲取對應的值
  const value = field === 'file' ? file.value : option.value;
  // 根據字段類型定義有效的值集合
  const validValues = field === 'file' ? ['1', '2'] : ['1', '2', '3', '4', '5'];
  
  // 檢查值是否在有效的值集合中
  if (!validValues.includes(value)) {
    // 如果不在有效集合中，設置一個延遲來清除無效的值
    setTimeout(() => {
      if (field === 'file') {
        file.value = ''; // 清除文件字段的值
      } else {
        option.value = ''; // 清除選項字段的值
      }
    }, 50);
  }
};

onMounted(() => {
    // 當首次渲染完成時，更新日期和時間
    updateDateTime();
    // 每秒更新日期和時間
    setInterval(updateDateTime, 1000);

});


  // 定义一个格式化价格的函数
  function formatPrice (price: number) {
    return `$${price.toFixed(0).replace(/\d(?=(\d{3})+$)/g, '$&,')}`
  }

// 定義表格數據的ref和類型
interface BondData {
    file: string;         // 只能是 '1' 或 '2'
    option: string;       // 只能是 '1', '2', '3'
    electricNo: string;
    createdDate: string;
    amount: number;
}

const tableData = ref<BondData[]>([]);

// 產生 50 筆測試資料，electricNo 可重覆，但同一 electricNo 的 createdDate 不重覆
function generateTestData(): BondData[] {
    const arr: BondData[] = [];
    const electricNos = ['E00001', 'E00002', 'E00003', 'E00004', 'E00005'];
    const dateMap: Record<string, Set<string>> = {};

    for (let i = 1; i <= 50; i++) {
        // electricNo 可重覆，隨機取一個
        const electricNo = electricNos[i % electricNos.length];

        // 為每個 electricNo 建立已用過的日期集合
        if (!dateMap[electricNo]) dateMap[electricNo] = new Set();

        // 產生不重覆的 createdDate
        let createdDate = '';
        let tryCount = 0;
        do {
            const month = String((i + tryCount) % 12 + 1).padStart(2, '0');
            const day = String((i + tryCount) % 28 + 1).padStart(2, '0');
            createdDate = `2023/${month}/${day}`;
            tryCount++;
        } while (dateMap[electricNo].has(createdDate));
        dateMap[electricNo].add(createdDate);

        const file = (i % 2 + 1).toString(); // '1' or '2'
        const option = ((i % 3) + 1).toString(); // '1', '2', '3'
        arr.push({
            file,
            option,
            electricNo,
            createdDate,
            amount: 100000 + i * 1000,
        });
    }
    return arr;
}

// 修改 mockApiCall，根據 file/option 篩選const mockApiCall = (): Promise<BondData[]> => {
const mockApiCall = (): Promise<BondData[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const allData = generateTestData();
            // 若 file、option、electricNoSearch 為空則不過濾該欄位
            const filtered = allData.filter(
                d =>
                    (!file.value || d.file === file.value) &&
                    (!option.value || d.option === option.value) &&
                    (!electricNoSearch.value || d.electricNo.includes(electricNoSearch.value))
            );
            resolve(filtered);
        }, 1000);
    });
};

// 修改 virtualBoats 的計算屬性
const virtualBoats = computed(() => {
    if (tableData.value.length > 0) {
        return tableData.value;
    }
    return [];
});

// 查詢按鈕點擊時調用 mockApiCall 並更新表格資料
const handleQuery = async () => {
    clickQuery.value = true;
    tableData.value = await mockApiCall();
    clickQuery.value = false;
};


const dialogRows = computed(() =>
  tableData.value.filter(
    data =>
      data.electricNo === record.value.electricNo &&
      data.option === itemCache.value.option &&
      data.file === itemCache.value.file
  )
);

// 為了記錄目前點選的 option/file
const itemCache = ref<{ option: string; file: string }>({ option: '', file: '' });

function openDialog(item: BondData) {
  isEditing.value = true;
  const found = tableData.value.find(
    data =>
      data.electricNo === item.electricNo &&
      data.option === item.option &&
      data.file === item.file
  );
  if (found) {
    record.value = { electricNo: found.electricNo };
    itemCache.value = { option: found.option, file: found.file };
  } else {
    record.value = { electricNo: '' };
    itemCache.value = { option: '', file: '' };
  }
  dialog.value = true;
}

</script>
