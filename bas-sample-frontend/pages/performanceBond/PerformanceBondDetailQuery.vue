<template>
    <!-- 保證金明細查詢作業主頁面 -->
    <v-container class="terminal-theme pb-8">
        <v-card class="terminal-card pa-4">
            <!-- 系統標題區塊 -->
            <template #title>
                <v-row no-gutters>
                    <!-- 系統代碼 -->
                    <v-col cols="2">
                        <v-sheet class="pa-2 ma-2 text-h6">
                            <div>BAMAGRT</div>
                        </v-sheet>
                    </v-col>
                    <!-- 系統標題與作業人員 -->
                    <v-col>
                        <v-sheet class="pa-2 ma-2 text-center text-h5">
                            <div>電費帳務管理系統</div>
                            <div>保證金明細查詢作業</div>
                            <div>作業人員：<span class="font-weight-bold">QA01</span></div>
                        </v-sheet>
                    </v-col>
                    <!-- 日期時間顯示 -->
                    <v-col cols="2">
                        <v-sheet class="pa-2 ma-2 text-h6">
                            <div>日期：{{ currentDate }}</div>
                            <div>時間：{{ currentTime }}</div>
                        </v-sheet>
                    </v-col>
                </v-row>
            </template>
      
            <v-card-text>
                <!-- 查詢條件表單 -->
                <v-form @submit.prevent="searchData">
                    <v-row justify="center">
                        <!-- 案件編號查詢欄位 -->
                        <v-col cols="2">
                            <v-text-field
                                v-model="searchForm.caseNumber"
                                label="案件編號"
                                variant="underlined"
                                hide-details
                                clearable
                            />
                        </v-col>
                        <!-- 電號查詢欄位 -->
                        <v-col cols="2">
                            <v-text-field
                                v-model="searchForm.electricityNumber"
                                label="電號"
                                variant="underlined"
                                hide-details
                                clearable
                            />
                        </v-col>
                        <!-- 狀態選擇欄位 -->
                        <v-col cols="2">
                            <v-select
                                v-model="searchForm.status"
                                :items="statusOptions"
                                label="狀態"
                                variant="underlined"
                                hide-details
                                clearable
                            />
                        </v-col>
                        <!-- 查詢按鈕 -->
                        <v-col cols="2">
                            <v-btn color="primary" type="submit" :loading="isLoading">
                                查詢
                            </v-btn>
                        </v-col>
                    </v-row>
                </v-form>

                <v-divider :thickness="2" class="border-opacity-25 my-6" />

                <!-- 保證金明細查詢結果資料表 -->
                <v-data-table
                    v-model:items-per-page="itemsPerPage"
                    :headers="headers"
                    :items="filteredDetailData"
                    :loading="isLoading"
                    class="mt-4"
                >
                    <template #item.status="{ item }">
                        <v-chip
                            :color="getStatusColor(item.status)"
                            text-color="white"
                            small
                        >
                            {{ getStatusText(item.status) }}
                        </v-chip>
                    </template>
          
                    <template #item.bond="{ item }">
                        <span :class="item.bond >= 0 ? 'green--text' : 'red--text'">
                            {{ formatCurrency(item.bond) }}
                        </span>
                    </template>
          
                    <template #item.paymentType="{ item }">
                        {{ getPaymentTypeText(item.paymentType) }}
                    </template>
          
                    <!-- 操作欄位：查看詳細資料按鈕 -->
                    <template #item.actions="{ item }">
                        <v-icon icon="mdi-magnify" color="primary" class="mr-2" @click="openDialog(item)" />
                    </template>
                </v-data-table>
            </v-card-text>
        </v-card>

        <!-- 新增/編輯對話框 -->
        <v-dialog v-model="dialog" max-width="800px" persistent>
            <v-card>
                <v-card-title>
                    <span class="text-h5">{{ isEdit ? '編輯' : '新增' }}明細</span>
                </v-card-title>
        
                <v-card-text>
                    <v-container>
                        <v-row>
                            <v-col cols="12" md="6">
                                <v-select
                                    v-model="editFormData.mainId"
                                    :items="mainOptions"
                                    item-text="label"
                                    item-value="value"
                                    label="案號/電號"
                                    :rules="[v => !!v || '請選擇案號/電號']"
                                    outlined
                                    dense
                                    :disabled="isEdit"
                                />
                            </v-col>
              
                            <v-col cols="12" md="6">
                                <v-select
                                    v-model="editFormData.status"
                                    :items="statusOptions"
                                    label="狀態"
                                    :rules="[v => v !== null && v !== undefined || '請選擇狀態']"
                                    outlined
                                    dense
                                />
                            </v-col>
              
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.bond"
                                    label="保證金金額"
                                    type="number"
                                    :rules="[v => !!v || '請輸入保證金金額']"
                                    outlined
                                    dense
                                />
                            </v-col>
              
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.voucherNumber"
                                    label="憑證號碼"
                                    :rules="[v => !!v || '請輸入憑證號碼']"
                                    outlined
                                    dense
                                />
                            </v-col>
              
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.createDate"
                                    label="申請日期 (民國年 YYY/MM/DD)"
                                    placeholder="例：112/01/01"
                                    :rules="dateValidationRule"
                                    outlined
                                    dense
                                />
                            </v-col>
              
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.returnDate"
                                    label="退還日期 (民國年 YYY/MM/DD)"
                                    placeholder="例：112/01/01"
                                    :rules="optionalDateValidationRule"
                                    outlined
                                    dense
                                />
                            </v-col>
              
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.returnVoucherNumber"
                                    label="退還憑證號碼"
                                    outlined
                                    dense
                                />
                            </v-col>
              
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.cashierDate"
                                    label="出納日期 (民國年 YYY/MM/DD)"
                                    placeholder="例：112/01/01"
                                    :rules="optionalDateValidationRule"
                                    outlined
                                    dense
                                />
                            </v-col>
              
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.cashierNumber"
                                    label="出納號碼"
                                    outlined
                                    dense
                                />
                            </v-col>
              
                            <v-col cols="12" md="6">
                                <v-select
                                    v-model="editFormData.paymentType"
                                    :items="paymentTypeOptions"
                                    label="付款方式"
                                    :rules="[v => v !== null && v !== undefined || '請選擇付款方式']"
                                    outlined
                                    dense
                                />
                            </v-col>
                        </v-row>
                    </v-container>
                </v-card-text>
        
                <v-card-actions>
                    <v-spacer />
                    <v-btn color="grey darken-1" text @click="closeDialog">
                        取消
                    </v-btn>
                    <v-btn color="primary" @click="saveData">
                        {{ isEdit ? '更新' : '新增' }}
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>

        <!-- 刪除確認對話框 -->
        <v-dialog v-model="deleteDialog" max-width="400px">
            <v-card>
                <v-card-title class="text-h5">
                    確認刪除
                </v-card-title>
                <v-card-text>
                    確定要刪除此明細資料嗎？此操作無法復原。
                </v-card-text>
                <v-card-actions>
                    <v-spacer />
                    <v-btn color="grey darken-1" text @click="deleteDialog = false">
                        取消
                    </v-btn>
                    <v-btn color="error" @click="confirmDelete">
                        刪除
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </v-container>
</template>

<script lang="ts">
import { ref, onMounted, computed  } from 'vue';
import performanceBondData from '@/testData/performanceBondData.js';
export default {
  name: 'PerformanceBondDetailQuery'
};
</script>

<script setup lang="ts">

// ==================== 日期時間相關 ====================
// 定義當前日期和時間的響應式變數
const currentDate = ref('');
const currentTime = ref('');

// 更新日期和時間的函數（民國年格式）
const updateDateTime = () => {
  const now = new Date();
  const rocYear = now.getFullYear() - 1911; // 轉換為民國年
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  currentDate.value = `${rocYear}/${month}/${day}`;
  currentTime.value = `${hours}:${minutes}:${seconds}`;
};

// 組件掛載時初始化日期時間並設定定時器
onMounted(() => {
  updateDateTime(); // 首次更新
  setInterval(updateDateTime, 1000); // 每秒更新
});

// ==================== 工具函數 ====================
// 格式化金額顯示（加上千分位逗號和貨幣符號）
function formatPrice(price: number) {
  return `$${price.toFixed(0).replace(/\d(?=(\d{3})+$)/g, '$&,')}`
}

// ==================== 查詢條件相關 ====================
// 查詢表單的響應式變數
const searchForm = ref({
  caseNumber: '',        // 案件編號
  electricityNumber: '', // 電號
  status: null          // 狀態
});
const isLoading = ref(false);      // 載入狀態
const itemsPerPage = ref(10);      // 每頁顯示項目數

// 對話框控制
const dialog = ref(false);
const deleteDialog = ref(false);
const isEdit = ref(false);
      
// 編輯表單資料
const editFormData = ref({
  id: 0,
  createDate: '',
  modifyDate: '',
  mainId: 0,
  status: 0,
  bond: '',
  voucherNumber: '',
  returnDate: '',
  returnVoucherNumber: '',
  cashierDate: '',
  cashierNumber: '',
  paymentType: 0
});

// 要刪除的項目
const itemToDelete = ref<{ id: number } | null>(null);

// 資料來源
const performanceBondDataRef = ref(performanceBondData);

// 表格標題
const headers = ref([
  { text: '案號', value: 'caseNumber', sortable: true },
  { text: '電號', value: 'electricityNumber', sortable: true },
  { text: '申請日期', value: 'createDate', sortable: true },
  { text: '狀態', value: 'status', sortable: true },
  { text: '保證金金額', value: 'bond', sortable: true },
  { text: '憑證號碼', value: 'voucherNumber', sortable: true },
  { text: '退還日期', value: 'returnDate', sortable: true },
  { text: '出納日期', value: 'cashierDate', sortable: true },
  { text: '付款方式', value: 'paymentType', sortable: true },
  { text: '操作', value: 'actions', sortable: false, width: '120px' }
]);

// 選項資料
const statusOptions = ref([
  { text: '申請中', value: 1 },
  { text: '已核准', value: 2 },
  { text: '已拒絕', value: 3 }
]);

const paymentTypeOptions = ref([
  { text: '現金', value: 0 },
  { text: '支票', value: 1 },
  { text: '匯款', value: 2 },
  { text: '信用卡', value: 3 },
  { text: '銀行轉帳', value: 4 },
  { text: '其他', value: 5 }
]);
  
// ==================== 計算屬性 ====================
// 主表選項（案號/電號組合）
const mainOptions = computed(() => {
  return performanceBondDataRef.value.main.map(item => ({
    value: item.id,
    label: `${item.caseNumber} / ${item.electricityNumber} - ${item.customerName}`
  }))
})

// 結合主表和明細表的資料
const detailDataWithMain = computed(() => {
  return performanceBondDataRef.value.detail.map(detail => {
    const mainData = performanceBondDataRef.value.main.find(main => main.id === detail.mainId)
    return {
      ...detail,
      caseNumber: mainData ? mainData.caseNumber : '',
      electricityNumber: mainData ? mainData.electricityNumber : '',
      customerName: mainData ? mainData.customerName : ''
    }
  })
})

// 過濾後的資料
const filteredDetailData = computed(() => {
  let filtered = detailDataWithMain.value
  
  if (searchForm.value.caseNumber) {
    filtered = filtered.filter(item => 
      item.caseNumber.toLowerCase().includes(searchForm.value.caseNumber.toLowerCase())
    )
  }
  
  if (searchForm.value.electricityNumber) {
    filtered = filtered.filter(item => 
      item.electricityNumber.toLowerCase().includes(searchForm.value.electricityNumber.toLowerCase())
    )
  }
  
  if (searchForm.value.status !== null && searchForm.value.status !== undefined) {
    filtered = filtered.filter(item => item.status === searchForm.value.status)
  }
  
  return filtered
})

// 日期驗證規則
const dateValidationRule = computed(() => {
  return [
    (v: string) => !!v || '此欄位為必填',
    (v: string) => {
      if (!v) return true
      const pattern = /^\d{1,3}\/\d{1,2}\/\d{1,2}$/
      if (!pattern.test(v)) return '請輸入正確的民國年格式 (YYY/MM/DD)'
      
      const [year, month, day] = v.split('/').map(Number)
      if (year < 1 || year > 999) return '年份必須在1-999之間'
      if (month < 1 || month > 12) return '月份必須在1-12之間'
      if (day < 1 || day > 31) return '日期必須在1-31之間'
      
      return true
    }
  ]
})

// 可選日期驗證規則
const optionalDateValidationRule = computed(() => {
  return [
    (v: string) => {
      if (!v) return true // 允許空值
      const pattern = /^\d{1,3}\/\d{1,2}\/\d{1,2}$/
      if (!pattern.test(v)) return '請輸入正確的民國年格式 (YYY/MM/DD)'
      
      const [year, month, day] = v.split('/').map(Number)
      if (year < 1 || year > 999) return '年份必須在1-999之間'
      if (month < 1 || month > 12) return '月份必須在1-12之間'
      if (day < 1 || day > 31) return '日期必須在1-31之間'
      
      return true
    }
  ]
})
  
// ==================== 方法函數 ====================
// 搜尋資料
const searchData = () => {
  // 搜尋邏輯已在 computed 中實現
  console.log('執行搜尋', searchForm.value)
}

// 重置搜尋
const resetSearch = () => {
  searchForm.value = {
    caseNumber: '',
    electricityNumber: '',
    status: null
  }
}

// 開啟新增對話框
const openAddDialog = () => {
  isEdit.value = false
  editFormData.value = {
    id: 0,
    createDate: '',
    modifyDate: '',
    mainId: 0,
    status: 0,
    bond: '',
    voucherNumber: '',
    returnDate: '',
    returnVoucherNumber: '',
    cashierDate: '',
    cashierNumber: '',
    paymentType: 0
  }
  dialog.value = true
}

// 開啟對話框（查看詳細）
const openDialog = (item:any) => {
  isEdit.value = true
  editFormData.value = { ...item }
  dialog.value = true
}

// 編輯項目
const editItem = (item:any) => {
  isEdit.value = true
  editFormData.value = { ...item }
  dialog.value = true
}

// 刪除項目
const deleteItem = (item:any) => {
  itemToDelete.value = item
  deleteDialog.value = true
}

// 確認刪除
const confirmDelete = () => {
  if (itemToDelete.value) {
    const index = performanceBondDataRef.value.detail.findIndex(
      item => item.id === itemToDelete.value!.id
    )
    if (index > -1) {
      performanceBondDataRef.value.detail.splice(index, 1)
    }
  }
  deleteDialog.value = false
  itemToDelete.value = null
}

// 關閉對話框
const closeDialog = () => {
  dialog.value = false
  editFormData.value = {
    id: 0,
    createDate: '',
    modifyDate: '',
    mainId: 0,
    status: 0,
    bond: '',
    voucherNumber: '',
    returnDate: '',
    returnVoucherNumber: '',
    cashierDate: '',
    cashierNumber: '',
    paymentType: 0
  }
}

// 儲存資料
const saveData = () => {
  // 簡單驗證
  if (!editFormData.value.mainId || !editFormData.value.status || 
      !editFormData.value.bond || !editFormData.value.voucherNumber || 
      !editFormData.value.createDate) {
    alert('請填寫所有必填欄位')
    return
  }
  
  const currentDate = new Date()
  const rocYear = currentDate.getFullYear() - 1911
  const rocDate = `${rocYear}/${String(currentDate.getMonth() + 1).padStart(2, '0')}/${String(currentDate.getDate()).padStart(2, '0')}`
  
  if (isEdit.value) {
    // 更新現有資料
    const index = performanceBondDataRef.value.detail.findIndex(
      item => item.id === editFormData.value.id
    )
    if (index > -1) {
      performanceBondDataRef.value.detail[index] = {
        id: Number(editFormData.value.id),
        createDate: editFormData.value.createDate,
        modifyDate: rocDate,
        mainId: Number(editFormData.value.mainId),
        status: Number(editFormData.value.status),
        bond: Number(editFormData.value.bond),
        voucherNumber: editFormData.value.voucherNumber,
        returnDate: editFormData.value.returnDate || null,
        returnVoucherNumber: editFormData.value.returnVoucherNumber || null,
        cashierDate: editFormData.value.cashierDate || null,
        cashierNumber: editFormData.value.cashierNumber || null,
        paymentType: Number(editFormData.value.paymentType)
      }
    }
  } else {
    // 新增資料
    const newId = Math.max(...performanceBondDataRef.value.detail.map(item => item.id)) + 1
    performanceBondDataRef.value.detail.push({
      id: newId,
      createDate: editFormData.value.createDate,
      modifyDate: rocDate,
      mainId: Number(editFormData.value.mainId),
      status: Number(editFormData.value.status),
      bond: Number(editFormData.value.bond),
      voucherNumber: editFormData.value.voucherNumber,
      returnDate: editFormData.value.returnDate || null,
      returnVoucherNumber: editFormData.value.returnVoucherNumber || null,
      cashierDate: editFormData.value.cashierDate || null,
      cashierNumber: editFormData.value.cashierNumber || null,
      paymentType: Number(editFormData.value.paymentType)
    })
  }
  
  closeDialog()
}

// 取得狀態文字
const getStatusText = (status) => {
  const statusMap = {
    1: '申請中',
    2: '已核准',
    3: '已拒絕'
  }
  return statusMap[status] || '未知'
}

// 取得狀態顏色
const getStatusColor = (status) => {
  const colorMap = {
    1: 'orange',
    2: 'green',
    3: 'red'
  }
  return colorMap[status] || 'grey'
}

// 取得付款方式文字
const getPaymentTypeText = (paymentType) => {
  const paymentMap = {
    0: '現金',
    1: '支票',
    2: '匯款',
    3: '信用卡',
    4: '銀行轉帳',
    5: '其他'
  }
  return paymentMap[paymentType] || '未知'
}

// 格式化金額
 const formatCurrency = (amount) => {
   return new Intl.NumberFormat('zh-TW', {
     style: 'currency',
     currency: 'TWD',
     minimumFractionDigits: 0
   }).format(amount)
 }
 </script>

<style scoped>
.v-chip {
  font-weight: bold;
}

.green--text {
  color: #4CAF50 !important;
  font-weight: bold;
}

.red--text {
  color: #F44336 !important;
  font-weight: bold;
}
</style>