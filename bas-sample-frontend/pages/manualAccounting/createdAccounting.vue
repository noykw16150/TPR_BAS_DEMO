<template>
    <v-container class="terminal-theme pb-8">
        <v-locale-provider locale="zhHant">
            <v-card class="terminal-card pa-4">
                <!-- 標題區 -->
                <template #title>
                    <v-row no-gutters>
                        <v-col cols="2">
                            <v-sheet class="pa-2 ma-2 text-h6">
                                <dev>{{ action }}</dev>
                                <div>作業人員：<span class="font-weight-bold">{{ loginUser }}</span></div>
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

                <!-- 查詢區 -->
                <v-card-text>
                    <v-form>
                        <v-row class="align-center">
                            <v-col cols="3" class="text-h6">
                                <v-text-field
                                    label="帳務日期"
                                    placeholder="民國YYY/MM/DD"
                                    variant="outlined"
                                    v-model="nowDate"
                                    density="compact"
                                    type="text"
                                    append-inner-icon="mdi-calendar-month"
                                    @click:append-inner="() => openDatePicker('nowDate')"
                                    @blur="formatAccountingDate('nowDate')"
                                    :rules="[() => !nowDateError || nowDateError]"
                                    clearable
                                />
                                <v-dialog v-model="showNowDatePicker" width="auto">
                                    <v-date-picker
                                        v-model="nowDatePicker"
                                        :max="maxDate"
                                        @update:model-value="val => onDatePicked('nowDate', val)"
                                    />
                                </v-dialog>
                            </v-col>
                            <v-col cols="3">
                                <v-text-field
                                    label="新收費日"
                                    placeholder="民國YYY/MM/DD"
                                    variant="outlined"
                                    v-model="newAccountingDate"
                                    density="compact"
                                    type="text"
                                    append-inner-icon="mdi-calendar-month"
                                    @click:append-inner="() => openDatePicker('newAccountingDate')"
                                    @blur="formatAccountingDate('newAccountingDate')"
                                    :rules="[() => !newAccountingDateError || newAccountingDateError]"
                                    clearable
                                />
                                <v-dialog v-model="showNewAccountingDatePicker" width="auto">
                                    <v-date-picker
                                        v-model="newAccountingDatePicker"
                                        :max="maxDate"
                                        @update:model-value="val => onDatePicked('newAccountingDate', val)"
                                    />
                                </v-dialog>
                            </v-col>
                            <v-col cols="3">
                                <v-text-field
                                    label="計算日"
                                    variant="outlined"
                                    v-model="day1"
                                    density="compact"
                                    type="text"
                                    clearable
                                />
                            </v-col>
                            <v-col cols="3">
                                <v-text-field
                                    label="收費日"
                                    placeholder="民國YYY/MM/DD"
                                    variant="outlined"
                                    v-model="accountingDate"
                                    density="compact"
                                    type="text"
                                    append-inner-icon="mdi-calendar-month"
                                    @click:append-inner="() => openDatePicker('accountingDate')"
                                    @blur="formatAccountingDate('accountingDate')"
                                    :rules="[() => !accountingDateError || accountingDateError]"
                                    clearable
                                />
                                <v-dialog v-model="showAccountingDatePicker" width="auto">
                                    <v-date-picker
                                        v-model="accountingDatePicker"
                                        :max="maxDate"
                                        @update:model-value="val => onDatePicked('accountingDate', val)"
                                    />
                                </v-dialog>
                            </v-col>
                        </v-row>

                        <v-row class="align-center">
                            <v-col cols="3">
                                <v-text-field
                                    label="原戶區"
                                    variant="outlined"
                                    v-model="accountingGroup"
                                    density="compact"
                                    type="text"
                                    clearable
                                />
                            </v-col>
                            <v-col cols="3">
                                <v-text-field
                                    label="日序"
                                    variant="outlined"
                                    v-model="day2"
                                    density="compact"
                                    type="text"
                                    clearable
                                />
                            </v-col>
                            <v-col cols="3">
                                <v-autocomplete
                                    label="作業別"
                                    variant="outlined"
                                    v-model="option"
                                    :items="optionItems"
                                    item-title="state"
                                    item-value="abbr"
                                    density="compact"
                                    type="text"
                                    clearable
                                />
                            </v-col>
                            <v-col cols="3">
                                <v-autocomplete
                                    label="項目"
                                    variant="outlined"
                                    v-model="itemOption"
                                    :items="itemOptionItems"
                                    item-title="state"
                                    item-value="abbr"
                                    density="compact"
                                    type="text"
                                    clearable
                                    :disabled="isItemDisabled"
                                />
                            </v-col>
                        </v-row>
                        <v-row class="align-center">
                            <v-col cols="3" align-self="center">
                                <v-text-field
                                    label="電號"
                                    variant="outlined"
                                    v-model="electricNoSearch"
                                    density="compact"
                                    type="text"
                                    clearable
                                />
                            </v-col>
                    
                            <v-col cols="1" align-self="start">
                                <v-btn :loading="loading" @click="onSearch">
                                    查詢
                                    <template #loader>
                                        <v-progress-linear indeterminate />
                                    </template>
                                </v-btn>
                            </v-col>
                        </v-row>
                    </v-form>

                    <v-overlay :model-value="overlay" class="align-center justify-center">
                        <v-progress-circular color="primary" size="64" indeterminate />
                    </v-overlay>

                    <v-divider class="border-opacity-25 my-4" />
                    <!-- 資料表格 -->
                    <!-- <v-row>
                        <v-col cols="2">
                            <v-text-field
                                label="月份"
                                variant="outlined"
                                v-model=""
                                density="compact"
                                type="text"
                                clearable
                            />
                        </v-col>
                        <v-col cols="2">
                            <v-text-field
                                label="開票"
                                variant="outlined"
                                v-model="col2"
                                density="compact"
                                type="text"
                                clearable
                            />
                        </v-col>
                        <v-col cols="2">
                            <v-text-field
                                label="資料"
                                variant="outlined"
                                v-model="col3"
                                density="compact"
                                type="text"
                                clearable
                            />
                        </v-col>
                        <v-col cols="2">
                            <v-text-field
                                label="契約用電"
                                variant="outlined"
                                v-model="col4"
                                density="compact"
                                type="text"
                                clearable
                            />
                        </v-col>
                    </v-row> -->
                </v-card-text>

            </v-card>
        </v-locale-provider>
    </v-container>
</template>

<script setup lang="ts">
  import { ref, onMounted, watch } from 'vue';

  // 定義狀態與資料
  const action = ref('BAMTSCR');
  const loginUser = ref('QA01');
  const currentDate = ref('');
  const currentTime = ref('');
  const loading = ref(false);

  const option = ref('');
  const optionItems = [
    { state: '1. 人工開票', abbr: '1' },
    { state: '2. 再核算', abbr: '2' },
    { state: '4. 無須更正', abbr: '4' },
    { state: '6. 臨時電結算', abbr: '6' },
    { state: '7. 待核算', abbr: '7' },
    { state: '8. 註銷', abbr: '8' },
  ];
  const itemOption = ref('');
  const itemOptionItems = [
    { state: '1 - 結算', abbr: '1' },
    { state: '2 - 預繳', abbr: '2' },
    { state: '3 - 供電維持費', abbr: '3' },
    { state: '4 - 重繳不符', abbr: '4' },
    { state: '5 - 退核中', abbr: '5' },
  ]
  const electricNoSearch = ref('');
  // 帳務日期
  const nowDate = ref('');
  const nowDateError = ref('');
  const showNowDatePicker = ref<boolean>(false);
  const nowDatePicker = ref('');
  // 新收費日
  const newAccountingDate = ref('');
  const newAccountingDateError = ref('');
  const showNewAccountingDatePicker = ref<boolean>(false);
  const newAccountingDatePicker = ref('');
  // 收費日
  const accountingDate = ref('');
  const accountingDateError = ref('');
  const showAccountingDatePicker = ref<boolean>(false);
  const accountingDatePicker = ref('');

  const day1 = ref('');   // 計算日
  const accountingGroup = ref('');  // 原戶區
  const day2 = ref('');   // 日序
  const maxDate = new Date().toISOString().slice(0, 10);


  const isItemDisabled = ref(true);

//   const Data = [{col1: 'col1', col2: 'col2', col3: 'col3', col4: 'col4'}];

// let datas = ref([
//   { name: "Game 1", price: 50 },
//   { name: "Game 2", price: 60 },
//   { name: "Game 3", price: 70 }
// ])

  const overlay = ref(false)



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

  // 開啟日期選擇器
  function openDatePicker(showPicker: string) {
    // 初始化變數
    let date, pickerObj, DateError;
    let pickerDate: any;

    // 根據showPicker選擇對應的變數
    switch (showPicker) {
      case "nowDate":
        date = nowDate; // 尋找頁面的會計日期
        DateError = nowDateError; // 尋找頁面的會計日期錯誤信息
        pickerObj = showNowDatePicker; // 尋找頁面的日期選擇器是否顯示
        pickerDate = nowDatePicker; // 尋找頁面的日期選擇器日期
        break;
      case "newAccountingDate":
        date = newAccountingDate; // 新增頁面的會計日期
        DateError = newAccountingDateError; // 新增頁面的會計日期錯誤信息
        pickerObj = showNewAccountingDatePicker; // 新增頁面的日期選擇器是否顯示
        pickerDate = newAccountingDatePicker; // 新增頁面的日期選擇器日期
        break;
      case "accountingDate":
        date = accountingDate; // 新增頁面的會計日期
        DateError = accountingDateError; // 新增頁面的會計日期錯誤信息
        pickerObj = showAccountingDatePicker; // 新增頁面的日期選擇器是否顯示
        pickerDate = accountingDatePicker; // 新增頁面的日期選擇器日期
        break;
      default:
        return; // 如果showPicker不是預期的值，則返回
    }

    // 如果會計日期有錯誤，則清除錯誤信息和會計日期
    if (DateError.value.length > 0) {
      DateError.value = ''; // 清除錯誤信息
      date.value = ''; // 清除會計日期
    }

    // 提取年月日
    const [y, m, d] = extractDateComponents(date.value);

    // 如果年月日都存在，則進一步處理
    if (y && m && d) {
      const fullYear = parseInt(y, 10) + 1911; // 將年份轉換為民國年並加1911轉換為西元年
      const mm = m.padStart(2, '0'); // 確保月份是两位數
      const dd = d.padStart(2, '0'); // 確保日期是两位數
      const dateStr = `${fullYear}-${mm}-${dd}`; // 构造完整的日期字符串
      const dateObj = new Date(Date.UTC(fullYear, parseInt(mm, 10) - 1, parseInt(dd, 10))); // 創建一個UTC日期對象

      // 檢查日期的有效性
      if (
        dateObj.getUTCFullYear() === fullYear &&
        dateObj.getUTCMonth() + 1 === parseInt(mm, 10) &&
        dateObj.getUTCDate() === parseInt(dd, 10)
      ) {
        pickerDate.value = dateStr; // 如果日期有效，則設置日期選擇器的日期
      } else {
        console.warn('Invalid date provided:', dateObj); // 如果日期無效，則警告
        setToCurrentDate(); // 設置日期選擇器為當前日期
      }
    } else {
      setToCurrentDate(); // 如果無法提取年月日，則設置日期選擇器為當前日期
    }

    // 設置pickerObj為true，表示顯示日期選擇器
    pickerObj.value = true;

    // 提取日期元件的函數
    function extractDateComponents(dateStr: string) {
      if (/^\d{6}$/.test(dateStr)) {
        // 如果日期字符串長度為6，則假設格式為YYMMDD或YYYMMDD
        return [dateStr.slice(0, 2), dateStr.slice(2, 4), dateStr.slice(4, 6)];
      } else if (/^\d{7}$/.test(dateStr)) {
        // 如果日期字符串長度為7，則假設格式為YYYYMMDD
        return [dateStr.slice(0, 3), dateStr.slice(3, 5), dateStr.slice(5, 7)];
      } else if (/^\d{2,3}\/\d{2}\/\d{2}$/.test(dateStr)) {
        // 如果日期字符串格式為Y/M/D或YY/MM/DD或YYY/MM/DD
        return dateStr.split('/');
      } else {
        return []; // 如果以上格式都不符合，則返回空陣列
      }
    }

    // 設置為當前日期的函數
    function setToCurrentDate() {
      const now = new Date(); // 獲取當前日期
      pickerDate.value = now.toISOString().slice(0, 10); // 將當前日期轉換為ISO格式並只取日期部分
    }
  }


  // 當日期選擇器選擇日期後
  function onDatePicked(showPicker: string, val: unknown) {
    if (!val) return;

    let strVal = '';
    if (typeof val === 'string') {
      strVal = val;
    } else if (val instanceof Date) {
      const year = val.getFullYear();
      const month = String(val.getMonth() + 1).padStart(2, '0');
      const day = String(val.getDate()).padStart(2, '0');
      strVal = `${year}-${month}-${day}`;
    } else {
      console.warn('意料之外的格式：', val);
      return;
    }

    const [y, m, d] = strVal.split('-');
    const rocYear = (parseInt(y) - 1911).toString();

    if (showPicker == "nowDate") {
      nowDate.value = `${rocYear}/${m}/${d}`;
      showNowDatePicker.value = false;
    } else if (showPicker == "newAccountingDate") {
      newAccountingDate.value = `${rocYear}/${m}/${d}`;
      showNewAccountingDatePicker.value = false;
    } else if (showPicker == "accountingDate") {
      accountingDate.value = `${rocYear}/${m}/${d}`;
      showAccountingDatePicker.value = false;
    } 
  }

  // 格式化accountingDate的日期格式
  function formatAccountingDate(dateField: string) {
    let accountingDate;
    let accountingDateError;

    if (dateField == "nowDate") {
      accountingDate = nowDate;
      accountingDateError = nowDateError;
    } else if (dateField == "newAccountingDate") {
      accountingDate = newAccountingDate;
      accountingDateError = newAccountingDateError;
    } else {
      return;
    }

    const val = (accountingDate.value ?? '').trim();
    let y = '', m = '', d = '';
    accountingDateError.value = '';
    if (/^\d{6}$/.test(val) && !val.includes('/')) {
      y = val.slice(0, 2);
      m = val.slice(2, 4);
      d = val.slice(4, 6);
    } else if (/^\d{7}$/.test(val) && !val.includes('/')) {
      y = val.slice(0, 3);
      m = val.slice(3, 5);
      d = val.slice(5, 7);
    } else if (/^\d{2,3}\/\d{2}\/\d{2}$/.test(val)) {
      [y, m, d] = val.split('/');
    } else if (val) {
      accountingDateError.value = '日期格式錯誤';
      return;
    } else {
      return;
    }

    if (
      !/^\d{2,3}$/.test(y) ||
      !/^\d{2}$/.test(m) ||
      !/^\d{2}$/.test(d)
    ) {
      accountingDateError.value = '日期格式錯誤';
      return;
    }

    const fullYear = parseInt(y, 10) + 1911;
    const mm = m.padStart(2, '0');
    const dd = d.padStart(2, '0');
    const dateObj = new Date(Date.UTC(fullYear, parseInt(mm, 10) - 1, parseInt(dd, 10)));

    if (
      dateObj.getUTCFullYear() === fullYear &&
      dateObj.getUTCMonth() + 1 === parseInt(mm, 10) &&
      dateObj.getUTCDate() === parseInt(dd, 10)
    ) {
      accountingDate.value = `${y}/${mm}/${dd}`;
      accountingDateError.value = '';
    } else {
      accountingDateError.value = '日期不存在，請重新輸入';
    }
  }

  // 執行查詢
  function onSearch() {
    if (nowDate.value) {
      formatAccountingDate('nowDate');
    }

    if (nowDateError.value.length > 0) {
      alert('請確認日期格式正確');
      return;
    }

    overlay.value = true;

  }

</script>

<style scoped></style>