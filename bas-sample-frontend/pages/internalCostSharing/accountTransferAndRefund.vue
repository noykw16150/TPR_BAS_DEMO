<template>
    <v-container class="terminal-theme pb-8">
        <v-locale-provider locale="zhHant">
            <v-card class="terminal-card pa-4">
                <!-- 標題區 -->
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
                                <div>公司內部線路設置費核算轉帳及退費作業</div>
                            </v-sheet>
                        </v-col>
                        <v-col cols="2">
                            <v-sheet class="pa-2 ma-2 text-h6">
                                <div>日期：{{ currentDate }}</div>
                                <div>時間：{{ currentTime }}</div>
                            </v-sheet>
                        </v-col>
                    </v-row>
                    <v-row no-gutters class="text-body-4">
                        <v-col cols="2">
                            <v-sheet class="pa-2 ma-2">
                                <div>帳務日期: {{ currentDate }}</div>
                            </v-sheet>
                        </v-col>
                        <v-col>
                            <v-sheet class="pa-2 ma-2 text-center">
                                <div>作業人員：<span class="font-weight-bold">{{ loginUser }}</span></div>
                            </v-sheet>
                        </v-col>
                        <v-col cols="2">
                            <v-sheet class="pa-2 ma-2">
                                <div>收費戶區: {{ payArea }}</div>
                            </v-sheet>
                        </v-col>
                    </v-row>
                </template>

                <!-- 查詢區 -->
                <v-card-text>
                    <v-form>
                        <v-row class="align-center">
                            <div class="text-h6 ml-8">作業別 :</div>
                            <v-col cols="2">
                                <v-autocomplete
                                    v-model="option"
                                    :items="optionItems"
                                    item-title="state"
                                    item-value="abbr"
                                    variant="underlined"
                                    color="primary"
                                    clearable
                                />
                            </v-col>
                            <div class="text-h6 ml-8">電號 :</div>
                            <v-col cols="2">
                                <v-text-field variant="underlined" v-model="electricNoSearch" type="text" clearable />
                            </v-col>
                            <div class="text-h6 ml-8">註銷帳務日 :</div>
                            <v-col cols="2">
                                <v-text-field
                                    label="民國YYY/MM/DD"
                                    variant="underlined"
                                    v-model="accountingDateSearch"
                                    type="text"
                                    append-inner-icon="mdi-calendar-month"
                                    @click:append-inner="() => openDatePicker('accountingDateSearch')"
                                    @blur="formatAccountingDate('accountingDateSearch')"
                                    :rules="[() => !accountingDateSearchError || accountingDateSearchError]"
                                    clearable
                                />
                                <v-dialog v-model="showDatePickerSearch" width="auto">
                                    <v-date-picker
                                        v-model="pickerDateSearch"
                                        :max="maxDate"
                                        @update:model-value="val => onDatePicked('accountingDateSearch', val)"
                                    />
                                </v-dialog>
                            </v-col>
                            <v-col cols="1">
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

                    <!-- 資料表格 -->
                    <v-card class="mx-auto">
                        <v-card-title class="d-flex align-center">
                            <v-text-field
                                v-model="search"
                                density="compact"
                                label="Search"
                                prepend-inner-icon="mdi-magnify"
                                variant="solo-filled"
                                flat
                                hide-details
                                single-line
                                style="max-width: 20%;"
                                clearable
                            />
                            <v-spacer />
                            <v-btn
                                class="text-none text-subtitle-1"
                                color="#5865f2"
                                size="small"
                                variant="flat"
                                @click="openDialog(null)"
                            >
                                新增
                            </v-btn>
                        </v-card-title>
                        <v-card-text class="bg-surface-light pt-4">
                            <v-data-table-virtual
                                :headers="tableHeaders"
                                :items="virtualBoats"
                                height="400"
                                item-value="name"
                                :search="search"
                                fixed-header
                            >
                                <template #item.actions="{ item }">
                                    <v-btn
                                        color="primary"
                                        class="mr-2"
                                        @click="openDialog(item)"
                                        size="small"
                                        variant="text"
                                    >編輯</v-btn>
                                    <v-btn
                                        color="error"
                                        class="mr-2"
                                        size="small"
                                        variant="text"
                                        @click="deleteItem(item)"
                                    >註銷</v-btn>
                                </template>
                            </v-data-table-virtual>
                        </v-card-text>
                    </v-card>
                </v-card-text>

                <!-- 新增/編輯 Dialog -->
                <v-dialog max-width="500" v-model="dialog" persistent>
                    <v-card class="mx-auto" max-width="500" width="800">
                        <v-layout>
                            <v-app-bar color="blue">
                                <v-toolbar-title>核算/退費轉帳</v-toolbar-title>
                            </v-app-bar>
                            <v-main>
                                <v-container>
                                    <v-row>
                                        <v-col cols="4">
                                            <v-autocomplete
                                                v-model="optionNew"
                                                label="作業:"
                                                :items="optionItems"
                                                item-title="state"
                                                item-value="abbr"
                                                variant="underlined"
                                                color="primary"
                                            />
                                        </v-col>
                                        <v-col cols="5">
                                            <v-text-field
                                                label="註銷帳務日:"
                                                placeholder="民國YYY/MM/DD"
                                                variant="underlined"
                                                v-model="accountingDateNew"
                                                type="text"
                                                append-inner-icon="mdi-calendar-month"
                                                @click:append-inner="openDatePicker('accountingDateNew')"
                                                @blur="formatAccountingDate('accountingDateNew')"
                                                :rules="[() => !accountingDateNewError || accountingDateNewError]"
                                                clearable
                                            />
                                            <v-dialog v-model="showDatePickerNew" width="auto">
                                                <v-date-picker
                                                    v-model="pickerDateNew"
                                                    :max="maxDate"
                                                    @update:model-value="val => onDatePicked('accountingDateNew', val)"
                                                />
                                            </v-dialog>
                                        </v-col>
                                    </v-row>
                                    <v-row align="start">
                                        <v-col cols="4">
                                            <v-text-field
                                                v-model="electricNoNew"
                                                color="primary"
                                                label="電號:"
                                                variant="underlined"
                                                @blur="onElectricNoBlur"
                                                :error-messages="electricNoNewError"
                                                required
                                            />
                                        </v-col>
                                        <v-col cols="8">
                                            <v-text-field
                                                v-model="userName"
                                                color="primary"
                                                label="戶名:"
                                                variant="underlined"
                                                readonly
                                            />
                                            <v-text-field
                                                v-model="address"
                                                color="primary"
                                                label="地址:"
                                                variant="underlined"
                                                readonly
                                            />
                                        </v-col>
                                    </v-row>
                                    <v-row>
                                        <v-col cols="4" align="start" id="amounts">
                                            <v-number-input
                                                v-model="totalAmountNew"
                                                color="primary"
                                                label="應繳總金額"
                                                variant="underlined"
                                                @blur="onTotalAmountBlur"
                                                control-variant="hidden"
                                                :disabled="!electricNoNew"
                                                :error-messages="totalAmountError"
                                                required
                                            />
                                        </v-col>
                                        <v-col cols="8">
                                            <v-number-input
                                                v-model="amountNew"
                                                color="primary"
                                                label="稅前金額"
                                                variant="underlined"
                                                :readonly="!amountEditable"
                                                control-variant="hidden"
                                                :append-inner-icon="amountEditable ? 'mdi-lock-open-outline' : 'mdi-pencil'"
                                                @click:append-inner="amountEditable = !amountEditable"
                                                :disabled="!electricNoNew"
                                            />
                                            <v-number-input
                                                v-model="vatAmountNew"
                                                color="primary"
                                                label="營業稅"
                                                variant="underlined"
                                                :readonly="!vatEditable"
                                                
                                                control-variant="hidden"
                                                :append-inner-icon="vatEditable ? 'mdi-lock-open-outline' : 'mdi-pencil'"
                                                @click:append-inner="vatEditable = !vatEditable"
                                                :disabled="!electricNoNew"
                                            />
                                        </v-col>
                                    </v-row>
                                </v-container>
                                <v-divider />
                                <v-card-actions class="d-flex align-center justify-end">
                                    <v-btn @click="dialog = false">取消</v-btn>
                                    <v-spacer />
                                    <v-checkbox
                                        v-model="checkNew"
                                        color="secondary"
                                        label="已確認資料正確"
                                        class="ma-0 pa-0"
                                        hide-details
                                    />
                                    <v-btn
                                        id="addItemBtn"
                                        color="blue-darken-4"
                                        :disabled="!checkNew"
                                        variant="flat"
                                        @click="onAdd"
                                    >
                                        {{ conformBtn == 'add' ? '新增' : '更新' }}
                                    </v-btn>
                                </v-card-actions>
                            </v-main>
                        </v-layout>
                    </v-card>
                </v-dialog>
            </v-card>
        </v-locale-provider>
    </v-container>
</template>

<script setup lang="ts">
  import { ref, computed, onMounted, watch, nextTick } from 'vue';

  // 定義狀態與資料
  const action = ref('BAMASHR');
  const loginUser = ref('QA01');
  const payArea = ref('QB5A');
  const search = ref('');
  const currentDate = ref('');
  const currentTime = ref('');
  const optionItems = [
    { state: '1. 核算轉帳', abbr: '1' },
    { state: '3. 退費轉帳', abbr: '3' },
  ];
  const option = ref('');
  const electricNoSearch = ref('');
  const loading = ref(false);
  const accountingDateSearch = ref('');
  const showDatePickerSearch = ref<boolean>(false);
  const pickerDateSearch = ref('');
  const showDatePickerNew = ref<boolean>(false);
  const pickerDateNew = ref('');
  const maxDate = new Date().toISOString().slice(0, 10);
  const tableData = ref<Data[]>([]);
  const dialog = ref(false);
  const optionNew = ref('');
  const accountingDateNew = ref('');
  const electricNoNew = ref('');
  const totalAmountNew = ref<number | null>(null);
  const amountNew = ref<number | null>(null);
  const vatAmountNew = ref<number | null>(null);
  const checkNew = ref(false);
  const userName = ref('');
  const address = ref('');
  const accountingDateSearchError = ref('');
  const accountingDateNewError = ref('');
  const electricNoNewError = ref('');
  const totalAmountError = ref('');
  const conformBtn = ref('add');
  const amountEditable = ref(false);
  const vatEditable = ref(false);
  const overlay = ref(false)

  // 定義 Data 型別
  interface Data {
    electricNo: string;
    option: string;
    vatAmount: number;
    amount: number;
    totalAmount: number;
    area: string;
    accountingDate: string;
  }

  // 計算屬性
  const virtualBoats = computed(() => tableData.value.length > 0 ? tableData.value : []);
  const tableHeaders = [
    { title: '電號', align: 'start' as const, key: 'electricNo' },
    { title: '核算/退費', align: 'end' as const, key: 'option', value: (item: any) => ['核算', '註銷', '退費'][parseInt(item.option) - 1] },
    { title: '營業稅', align: 'end' as const, key: 'vatAmount', value: (item: any) => formatPrice(item.vatAmount) },
    { title: '稅前金額', align: 'end' as const, key: 'amount', value: (item: any) => formatPrice(item.amount) },
    { title: '應繳總金額', align: 'end' as const, key: 'totalAmount', value: (item: any) => formatPrice(item.totalAmount) },
    { title: '戶區', align: 'end' as const, key: 'area' },
    { title: '帳務日期', align: 'end' as const, key: 'accountingDate' },
    { title: '操作', align: 'end' as const, key: 'actions', sortable: false },
  ] as const;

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
    let accountingDate, pickerObj, accountingDateError;
    let pickerDate: any;

    // 根據showPicker選擇對應的變數
    switch (showPicker) {
      case "accountingDateSearch":
        accountingDate = accountingDateSearch; // 尋找頁面的會計日期
        accountingDateError = accountingDateSearchError; // 尋找頁面的會計日期錯誤信息
        pickerObj = showDatePickerSearch; // 尋找頁面的日期選擇器是否顯示
        pickerDate = pickerDateSearch; // 尋找頁面的日期選擇器日期
        break;
      case "accountingDateNew":
        accountingDate = accountingDateNew; // 新增頁面的會計日期
        accountingDateError = accountingDateNewError; // 新增頁面的會計日期錯誤信息
        pickerObj = showDatePickerNew; // 新增頁面的日期選擇器是否顯示
        pickerDate = pickerDateNew; // 新增頁面的日期選擇器日期
        break;
      default:
        return; // 如果showPicker不是預期的值，則返回
    }

    // 如果會計日期有錯誤，則清除錯誤信息和會計日期
    if (accountingDateError.value.length > 0) {
      accountingDateError.value = ''; // 清除錯誤信息
      accountingDate.value = ''; // 清除會計日期
    }

    // 提取年月日
    const [y, m, d] = extractDateComponents(accountingDate.value);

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
        console.warn('Invalid date provided:', accountingDate.value); // 如果日期無效，則警告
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
    if (showPicker == "accountingDateSearch") {
      accountingDateSearch.value = `${rocYear}/${m}/${d}`;
      showDatePickerSearch.value = false;
    } else if (showPicker == "accountingDateNew") {
      accountingDateNew.value = `${rocYear}/${m}/${d}`;
      showDatePickerNew.value = false;
    }
  }

  // 格式化accountingDate的日期格式
  function formatAccountingDate(dateField: string) {
    let accountingDate;
    let accountingDateError;

    if (dateField == "accountingDateSearch") {
      accountingDate = accountingDateSearch;
      accountingDateError = accountingDateSearchError;
    } else if (dateField == "accountingDateNew") {
      accountingDate = accountingDateNew;
      accountingDateError = accountingDateNewError;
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
    if (accountingDateSearch.value) {
      formatAccountingDate('accountingDateSearch');
    }

    if (accountingDateSearchError.value.length > 0) {
      alert('請確認日期格式正確');
      return;
    }

    overlay.value = true;

    // 使用nextTick確保UI更新後再執行查詢
    nextTick(() => {
      setTimeout(() => {
        const allData = generateTestData();
        let filtered = allData;
        if (option.value) {
          filtered = filtered.filter(d => d.option === option.value.trim());
        }
        if (electricNoSearch.value) {
          filtered = filtered.filter(d => d.electricNo.includes(electricNoSearch.value.trim()));
        }
        if (accountingDateSearch.value) {
          filtered = filtered.filter(d => d.accountingDate === accountingDateSearch.value.trim());
        }
        tableData.value = filtered;
        overlay.value = false;
      }, 1000); // 增加延遲時間確保overlay可見
    });
  }


  // 打開新增/編輯對話框
  function openDialog(item: Data | null) {
    if (item == null) {
      optionNew.value = '';
      accountingDateNew.value = '';
      electricNoNew.value = '';
      totalAmountNew.value = null;
      amountNew.value = null;
      vatAmountNew.value = null;
      checkNew.value = false;
      userName.value = '';
      address.value = '';
      conformBtn.value = 'add';
    } else {
      optionNew.value = item.option;
      accountingDateNew.value = item.accountingDate;
      electricNoNew.value = item.electricNo;
      totalAmountNew.value = item.totalAmount;
      amountNew.value = item.amount;
      vatAmountNew.value = item.vatAmount;
      conformBtn.value = 'update';
      onElectricNoBlur();
    }
    dialog.value = true;
  }

  // 格式化價格
  function formatPrice(price: number) {
    return `$${price.toFixed(0).replace(/\d(?=(\d{3})+$)/g, '$&,')}`;
  }

  // 當應繳總金額失去焦點時
  function onTotalAmountBlur() {
    if (totalAmountNew.value !== null && !amountEditable.value && !vatEditable.value) {
      const amount = Math.round((totalAmountNew.value / 1.05));
      const vat = totalAmountNew.value - amount;
      amountNew.value = amount;
      vatAmountNew.value = vat;
    }
  }

  // 新增或更新資料
  function onAdd() {
    electricNoNewError.value = '';
    totalAmountError.value = '';
    let valid = true;
    if (!electricNoNew.value) {
      electricNoNewError.value = '必填';
      valid = false;
    }
    if (!totalAmountNew.value) {
      totalAmountError.value = '必填';
      valid = false;
    }
    if (!valid) return;
    dialog.value = false;
  }

  // 當電號失去焦點時
  function onElectricNoBlur() {
    if (!electricNoNew.value) {
      userName.value = '';
      address.value = '';
      return;
    }
    const names = ['王小明', '李大華', '陳美麗', '林志玲', '張三'];
    const roads = ['中山路', '民生路', '復興南路', '忠孝東路', '和平西路'];
    const city = ['台北市', '新北市', '桃園市', '台中市', '高雄市'];
    userName.value = names[Math.floor(Math.random() * names.length)];
    address.value = `${city[Math.floor(Math.random() * city.length)]}${roads[Math.floor(Math.random() * roads.length)]}${Math.floor(Math.random() * 200) + 1}號`;
  }

  // 刪除項目
  function deleteItem(item: Data) {
    alert('確認要註銷電號: ' + item.electricNo + ' ?');
  }

  // 生成測試資料
  function generateTestData(): Data[] {
    const options = ['1', '3'];
    const areas = ['A區', 'B區', 'C區', 'D區'];
    const data: Data[] = [];
    const startDate = new Date(2025, 0, 1);
    for (let i = 0; i < 50; i++) {
      const electricNo = `E${String(i + 1).padStart(4, '0')}`;
      const option = options[Math.floor(Math.random() * options.length)];
      const amount = Math.floor(Math.random() * 10000) + 1000;
      const vatAmount = Math.round(amount * 0.05);
      const totalAmount = amount + vatAmount;
      const area = areas[Math.floor(Math.random() * areas.length)];
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const rocYear = date.getFullYear() - 1911;
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const accountingDate = `${rocYear}/${month}/${day}`;
      data.push({
        electricNo,
        option,
        vatAmount,
        amount,
        totalAmount,
        area,
        accountingDate,
      });
    }
    return data;
  }
</script>