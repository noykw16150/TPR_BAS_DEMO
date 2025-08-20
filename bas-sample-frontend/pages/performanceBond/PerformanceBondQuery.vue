<template>
    <!-- 保證金查詢作業主頁面 -->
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
                            <div>保證金查詢作業</div>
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
                <v-form @submit.prevent="handleQuery">
                    <v-row justify="center">
                        <!-- 案件編號查詢欄位 -->
                        <v-col cols="2">
                            <v-text-field
                                v-model="caseNumber"
                                label="案件編號"
                                variant="underlined"
                                hide-details
                                clearable
                            />
                        </v-col>
                        <!-- 電號查詢欄位 -->
                        <v-col cols="2">
                            <v-text-field
                                v-model="electricityNumber"
                                label="電號"
                                variant="underlined"
                                hide-details
                                clearable
                            />
                        </v-col>
                        <!-- 項目類型選擇欄位 -->
                        <v-col cols="2">
                            <v-select
                                v-model="itemType"
                                :items="bondStatusList"
                                label="項目"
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

                <!-- 保證金查詢結果資料表 -->
                <v-data-table
                    v-model:items-per-page="itemsPerPage"
                    :headers="headers"
                    :items="tableData"
                    :loading="isLoading"
                    class="mt-4"
                >
                    <!-- 保證金總額欄位格式化顯示 -->
                    <template #item.totalBond="{ item }">
                        {{ formatPrice(item.totalBond) }}
                    </template>
                    <!-- 建立日期欄位顯示 -->
                    <template #item.createDate="{ item }">
                        {{ item.createDate }}
                    </template>
                    <!-- 操作欄位：查看詳細資料按鈕 -->
                    <template #item.actions="{ item }">
                        <v-icon icon="mdi-magnify" color="primary" class="mr-2" @click="openDialog(item)" />
                    </template>
                </v-data-table>
            </v-card-text>
        </v-card>

        <!-- 保證金明細對話框 -->
        <v-dialog v-model="dialog" max-width="1200">
            <v-card>
                <v-card-title>保證金明細</v-card-title>
                <v-card-text>
                    <!-- 客戶基本資訊 -->
                    <v-row justify="center" align="center">
                        <v-col cols="2">
                            <v-text-field label="電號" variant="underlined" v-model="electricNo" readonly />
                        </v-col>
                        <v-col cols="4">
                            <v-text-field label="戶名" variant="underlined" v-model="customerName" readonly />
                        </v-col>
                        <v-col cols="6">
                            <v-text-field label="地址" variant="underlined" v-model="address" readonly />
                        </v-col>
                    </v-row>

                    <!-- 保證金明細資料表 -->
                    <v-data-table :headers="detailHeaders" :items="detailTable" class="mt-2" hide-default-footer>
                        <!-- 狀態欄位顯示 -->
                        <template #item.bondType="{ item }">
                            {{ getBondTypeText(item.bondType) }}
                        </template>
                        <template #item.paymentType="{ item }">
                            {{ getPaymentTypeText(item.paymentType) }}
                        </template>
                        <!-- 金額欄位顯示（負數顯示紅色） -->
                        <template #item.bond="{ item }">
                            <span :style="{ color: item.bond < 0 ? 'red' : 'black' }">
                                {{ formatPrice(item.bond) }}
                            </span>
                        </template>
                        <!-- 保證金狀態 -->
                        <template #item.status="{ item }">
                            {{ getBondStatusText(item.status) }}
                        </template>
                    </v-data-table>

                    <v-divider class="my-4" />

                    <!-- 保證金統計資訊 -->
                    <v-row justify="center" align="center">
                        <v-col cols="2">
                            <v-text-field label="合計收取金額" v-model="totalBondText" readonly />
                        </v-col>
                        <span>-</span>
                        <v-col cols="2">
                            <v-text-field label="合計折抵金額" v-model="totalOffsetBondText" readonly />
                        </v-col>
                        <span>-</span>
                        <v-col cols="2">
                            <v-text-field label="合計已退金額" v-model="totalRefundBondText" readonly />
                        </v-col>
                        <span>=</span>
                        <v-col cols="2">
                            <v-text-field label="合計待退金額" v-model="totalPendingBondText" readonly />
                        </v-col>
                        <span>+</span>
                        <v-col cols="2">
                            <v-text-field label="合計未退金額" v-model="totalRemainingBondText" readonly />
                        </v-col>
                    </v-row>
                </v-card-text>

                <!-- 對話框操作按鈕 -->
                <v-card-actions>

                    <v-spacer />
                    <v-btn
                        class="me-2 text-none"
                        color="#5865f2"
                        variant="flat"
                        :disabled="refundBtnStatus"
                        @click="openRefundDialog()"
                    >
                        退還保證金
                    </v-btn>
                    <v-btn class="me-2 text-none" color="#4f545c" variant="flat" @click="dialog = false">
                        關閉
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>

        <!-- 退還保證金對話框 -->
        <v-dialog v-model="refundDialog" width="400">
            <v-card>
                <v-card-title>退還保證金明細</v-card-title>
                <v-card-text>
                    <v-form ref="form">
                        <!-- 電號顯示（唯讀） -->
                        <v-text-field v-model="electricNo" label="電號" readonly class="mb-3" />

                        <!-- 未退保證金金額顯示（唯讀） -->
                        <v-text-field v-model="totalRemainingBondText" label="未退保證金金額" readonly class="mb-3" />

                        <!-- 退還金額輸入欄位 -->
                        <v-number-input
                            v-model="refundDepositAmount"
                            color="primary"
                            label="退還金額"
                            variant="underlined"
                            :readonly="amountEditable"
                            control-variant="hidden"
                            :append-inner-icon="amountEditable ? 'mdi-pencil' : 'mdi-lock-open-outline'"
                            @click:append-inner="amountEditable = !amountEditable"
                            class="mb-3"
                        />

                        <!-- 確認退還保證金核取方塊 -->
                        <v-checkbox v-model="checkbox" label="確定要退還保證金?" required class="mb-3" />

                        <!-- 操作按鈕區 -->
                        <div class="d-flex flex-column gap-3">
                            <v-btn color="success" :disabled="!checkbox" block @click="handleRefund">
                                確定
                            </v-btn>

                            <v-btn color="error" @click="refundDialog = false" block variant="outlined">
                                取消
                            </v-btn>
                        </div>
                    </v-form>
                </v-card-text>
            </v-card>
        </v-dialog>
    </v-container>


</template>

<script lang="ts">
    import { ref, onMounted } from 'vue';
    import performanceBondData from '@/testData/performanceBondData.js';

    export default {
        name: 'PerformanceBondQuery'
    };
</script>

<script setup lang="ts">

    // ==================== 日期時間相關 ====================
    /**
     * 當前日期和時間的響應式變數
     * 使用民國年格式顯示
     */
    const currentDate = ref<string>('');
    const currentTime = ref<string>('');

    /**
     * 更新日期和時間的函數（民國年格式）
     * 將西元年轉換為民國年，格式：YYY/MM/DD HH:mm:ss
     */
    const updateDateTime = (): void => {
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

    /**
     * 組件掛載時初始化日期時間並設定定時器
     * 每秒更新一次時間顯示
     */
    onMounted(() => {
        updateDateTime(); // 首次更新
        setInterval(updateDateTime, 1000); // 每秒更新
    });

    // ==================== 工具函數 ====================
    /**
     * 格式化金額顯示函數
     * @param price 數字金額
     * @returns 格式化後的金額字串，包含貨幣符號和千分位逗號
     * @example formatPrice(1234567) => "$1,234,567"
     */
    function formatPrice(price: number): string {
        if (typeof price !== 'number' || isNaN(price)) {
            return '$0';
        }
        return `$${price.toFixed(0).replace(/\d(?=(\d{3})+$)/g, '$&,')}`;
    }

    // ==================== 查詢條件相關 ====================
    /**
     * 查詢表單的響應式變數
     * 用於保證金查詢條件的輸入
     */
    const caseNumber = ref<string>('');        // 案件編號查詢條件
    const electricityNumber = ref<string>(''); // 電號查詢條件
    const itemType = ref<string>('');          // 項目類型查詢條件
    const isLoading = ref<boolean>(false);     // 查詢載入狀態

    /**
     * 主表格資料項目的型別定義
     * 代表保證金查詢結果的主要資訊
     */
    interface TableItem {
        id: number;                    // 主鍵ID
        createDate: string;            // 建立日期
        caseNumber: string;            // 案件編號
        electricityNumber: string;     // 電號
        applyDate: string;             // 申請日期
        applicant: string;             // 申請人
        totalBond: number;             // 保證金總額
        customerName: string;          // 客戶姓名
        address: string;               // 客戶地址
    }

    /**
     * 保證金明細項目的型別定義
     * 代表每筆保證金交易的詳細資訊
     */
    interface BondDetailItem {
        id: number;                           // 明細ID
        mainId: number;                       // 關聯的主表ID
        createDate: string;                   // 建立日期
        modifyDate: string;                   // 修改日期
        bondType: number;                     // 保證金類型（1:收取, 2:退還, 3:折抵）
        paymentType: number;                  // 付款方式（1:現金, 2:支票, 3:銀行轉帳, 4:其他）
        bond: number;                         // 金額
        voucherNumber: string;                // 傳票號碼
        returnDate?: string | null;           // 轉回日期（可選）
        returnVoucherNumber?: string | null;  // 轉回傳票號碼（可選）
        cashierDate?: string | null;          // 出納日期（可選）
        cashierNumber?: string | null;        // 出納號碼（可選）
        status: number;                       // 狀態（1:已收, 2:待退, 3:已結算未退, 4:已折抵, 5:轉回, 6:已退）
    }

    /**
     * 主表格資料的響應式變數
     * 儲存查詢結果的保證金資料列表
     */
    const tableData = ref<TableItem[]>([]);

    // ==================== 表格配置 ====================
    /**
     * 每頁顯示筆數設定
     * 控制主表格的分頁顯示數量
     */
    const itemsPerPage = ref<number>(10);

    /**
     * 主表格欄位標題配置
     * 定義保證金查詢結果表格的欄位結構
     */
    const headers = [
        { title: '案件編號', key: 'caseNumber', align: 'center' as const },
        { title: '電號', key: 'electricityNumber', align: 'center' as const },
        { title: '申請日期', key: 'applyDate', align: 'center' as const },
        { title: '保證金加總', key: 'totalBond', align: 'center' as const },
        { title: '項目', key: 'itemType', align: 'center' as const },
        { title: '操作', key: 'actions', align: 'center' as const },
    ];

    // ==================== 選項列表定義 ====================
    /**
     * 保證金類型選項列表
     * 用於明細表格中的類型欄位顯示
     */
    const bondTypeList = [
        { title: '收取', value: 1 },   // 收取保證金
        { title: '退還', value: 2 },   // 退還保證金
        { title: '折抵', value: 3 },   // 折抵電費
    ];

    /**
     * 付款方式選項列表
     * 用於明細表格中的收/付款方式欄位顯示
     */
    const paymentTypeList = [
        { title: '現金', value: 1 },      // 現金付款
        { title: '支票', value: 2 },      // 支票付款
        { title: '銀行轉帳', value: 3 },   // 銀行轉帳
        { title: '其他', value: 4 },      // 其他付款方式
    ];

    /**
     * 保證金狀態選項列表
     * 用於查詢條件和明細表格中的狀態欄位顯示
     */
    const bondStatusList = [
        { title: '已收', value: 1 },        // 已收取保證金
        { title: '待退', value: 2 },        // 待退還保證金
        { title: '已結算未退', value: 3 },   // 已結算但未退還
        { title: '已折抵', value: 4 },      // 已折抵電費
        { title: '轉回', value: 5 },        // 轉回處理
        { title: '已退', value: 6 }         // 已退還完成
    ];

    // ==================== 文字轉換函數 ====================
    /**
     * 取得保證金類型文字
     * @param bondType 保證金類型代碼
     * @returns 對應的中文描述
     */
    function getBondTypeText(bondType: number): string {
        const bondTypeItem = bondTypeList.find(type => type.value === bondType);
        return bondTypeItem?.title || '未知類型';
    }

    /**
     * 取得付款方式文字
     * @param paymentType 付款方式代碼
     * @returns 對應的中文描述
     */
    function getPaymentTypeText(paymentType: number): string {
        const paymentTypeItem = paymentTypeList.find(type => type.value === paymentType);
        return paymentTypeItem?.title || '未知方式';
    }

    /**
     * 取得保證金狀態文字
     * @param status 狀態代碼
     * @returns 對應的中文描述
     */
    function getBondStatusText(status: number): string {
        const bondStatusItem = bondStatusList.find(statusItem => statusItem.value === status);
        return bondStatusItem?.title || '未知狀態';
    }

    /**
     * 組件掛載時執行初始查詢
     * 載入頁面時自動執行一次查詢以顯示初始資料
     */
    onMounted(() => {
        handleQuery();
    });

    // ==================== 查詢功能 ====================
    /**
     * 主要查詢功能：根據條件篩選保證金資料
     * 執行保證金查詢並更新表格資料
     * @returns Promise<void>
     */
    const handleQuery = async (): Promise<void> => {
        isLoading.value = true;
        try {
            const data = performanceBondData;

            // 驗證資料結構
            if (!Array.isArray(data?.main)) {
                console.error('查無 main 資料，請檢查資料內容');
                tableData.value = [];
                return;
            }

            // 根據查詢條件篩選資料
            const filteredData = data.main.filter((item: TableItem) => {
                const caseNum = caseNumber.value?.trim() || '';
                const elecNum = electricityNumber.value?.trim() || '';

                // 檢查各項條件是否符合（使用包含比對）
                const matchCaseNumber = !caseNum || String(item.caseNumber || '').includes(caseNum);
                const matchElectricityNumber = !elecNum || String(item.electricityNumber || '').includes(elecNum);

                return matchCaseNumber && matchElectricityNumber;
            });

            // 計算每筆資料的保證金總額並更新表格資料
            tableData.value = filteredData.map((item: TableItem) => {
                const totalBond = calculateTotalBond(item.id);
                return {
                    ...item,
                    totalBond
                };
            });
        } catch (error) {
            console.error('查詢失敗:', error);
            tableData.value = [];
        } finally {
            isLoading.value = false;
        }
    };

    /**
     * 計算保證金總額的輔助函數
     * 根據主表ID計算該客戶的保證金總額（排除已退還的項目）
     * @param mainId 主表ID
     * @returns 保證金總額
     */
    const calculateTotalBond = (mainId: number): number => {
        return (performanceBondData.detail || [])
            .filter((d: BondDetailItem) =>
                d.mainId === mainId &&
                typeof d.bond === 'number' &&
                (d.bondType === 1 ||     // 收取保證金
                    d.bondType === 3 ||     // 已折抵
                    (d.bondType === 2 && d.cashierDate) // 已退回
                )
            )
            .reduce((sum: number, d: BondDetailItem) => sum + (d.bond as number), 0);
    };

    // ==================== 保證金明細對話框相關 ====================
    /**
     * 對話框控制變數
     * 管理各種對話框的顯示狀態
     */
    const dialog = ref<boolean>(false);              // 明細對話框顯示狀態
    const refundDialog = ref<boolean>(false);        // 退還對話框顯示狀態

    /**
     * 客戶基本資訊的響應式變數
     * 用於顯示選中客戶的基本資料
     */
    const electricNo = ref<string>('');             // 電號
    const customerName = ref<string>('');           // 客戶姓名
    const address = ref<string>('');                // 客戶地址

    /**
     * 明細表格相關的響應式變數
     * 管理保證金明細資料和相關狀態
     */
    const detailTable = ref<BondDetailItem[]>([]);     // 明細表格資料
    const refundBtnStatus = ref<boolean>(false);       // 退還按鈕啟用狀態

    /**
     * 明細表格欄位配置
     * 定義保證金明細表格的欄位結構
     */
    const detailHeaders = [
        { title: '申請日期', key: 'createDate', align: 'center' as const },
        { title: '類型', key: 'bondType', align: 'center' as const },
        { title: '收/付款方式', key: 'paymentType', align: 'center' as const },
        { title: '金額', key: 'bond', align: 'center' as const },
        { title: '傳票號碼', key: 'voucherNumber', align: 'center' as const },
        { title: '轉回日期', key: 'returnDate', align: 'center' as const },
        { title: '轉回傳票號碼', key: 'returnVoucherNumber', align: 'center' as const },
        { title: '出納日期', key: 'cashierDate', align: 'center' as const },
        { title: '出納號碼', key: 'cashierNumber', align: 'center' as const },
        { title: '狀態', key: 'status', align: 'center' as const },
    ];

    /**
     * 保證金統計金額的響應式變數
     * 用於顯示各種保證金統計資訊
     */
    const totalBondText = ref<string>('');                // 合計收取金額（格式化顯示）
    const totalOffsetBondText = ref<string>('');         // 保證金折抵金額（格式化顯示）
    const totalPendingBondText = ref<string>('');        // 合計待退金額（格式化顯示）
    const totalRefundBondText = ref<string>('');         // 合計已退金額（格式化顯示）
    const totalRemainingBond = ref<number>(0);           // 未退保證金金額（數字）
    const totalRemainingBondText = ref<string>('');      // 未退保證金額（格式化字串）

    // ==================== 對話框功能函數 ====================
    /**
     * 開啟保證金明細對話框
     * 顯示選中客戶的詳細保證金資訊
     * @param item 選中的表格項目
     */
    function openDialog(item: TableItem): void {
        if (!item) {
            console.warn('無效的表格項目');
            return;
        }

        // 重置退還按鈕狀態（預設禁用）
        refundBtnStatus.value = true;

        // 設定客戶基本資訊
        electricNo.value = item.electricityNumber;
        customerName.value = item.customerName;
        address.value = item.address;

        // 查詢該客戶的保證金明細資料
        const details = (performanceBondData.detail || []).filter(
            (d: BondDetailItem) => d.mainId === item.id
        );

        // 格式化明細表格資料
        detailTable.value = details.map((d: BondDetailItem) => ({
            ...d
        }));

        // 計算並設定統計資料
        calculateAndSetStatistics(details);

        // 顯示明細對話框
        dialog.value = true;
    }

    /**
     * 計算並設定統計資料的輔助函數
     * 根據保證金明細計算各種統計金額並更新顯示
     * @param details 保證金明細資料陣列
     */
    function calculateAndSetStatistics(details: BondDetailItem[]): void {
        // 收取保證金總額：計算所有收取類型的保證金
        const totalBondValue = details
            .filter(d => d.bondType === 1 && typeof d.bond === 'number')
            .reduce((sum, d) => sum + (d.bond as number), 0);

        // 已退保證金總額（已完成出納作業）：退還類型且有出納日期
        const totalRefundBondValue = details
            .filter(d => d.bondType === 2 && d.cashierDate && typeof d.bond === 'number')
            .reduce((sum, d) => sum + (d.bond as number), 0);

        // 折抵電費保證金總額：計算所有折抵類型的保證金
        const totalOffsetBondValue = details
            .filter(d => d.bondType === 3 && typeof d.bond === 'number')
            .reduce((sum, d) => sum + (d.bond as number), 0);

        // 待退保證金總額（已申請但未完成出納）：退還類型但未出納且未轉回
        const totalPendingBondValue = details
            .filter(d => d.bondType === 2 && !d.cashierDate && !d.returnDate && typeof d.bond === 'number')
            .reduce((sum, d) => sum + (d.bond as number), 0);

        // 格式化並設定統計金額顯示
        totalBondText.value = formatPrice(totalBondValue);
        totalOffsetBondText.value = formatPrice(Math.abs(totalOffsetBondValue));
        totalPendingBondText.value = formatPrice(Math.abs(totalPendingBondValue));
        totalRefundBondText.value = formatPrice(Math.abs(totalRefundBondValue));

        // 計算未退保證金額（收取 - 已退 - 折抵）
        totalRemainingBond.value = totalBondValue + totalRefundBondValue + totalOffsetBondValue + totalPendingBondValue;
        totalRemainingBondText.value = formatPrice(totalRemainingBond.value);

        // 根據未退保證金額決定退還按鈕狀態
        if (totalRemainingBond.value > 0) {
            refundBtnStatus.value = false;  // 有未退金額時啟用退還按鈕
        } else {
            refundBtnStatus.value = true;   // 無未退金額時禁用退還按鈕
        }
    }

    // ==================== 退還保證金相關 ====================
    const form = ref();                     // 表單參考
    const checkbox = ref(false);            // 確認退還核取方塊
    const refundDepositAmount = ref(0);     // 退還金額
    const amountEditable = ref(true);       // 金額是否可編輯

    /**
     * 開啟退還保證金對話框
     * 初始化退還表單並顯示對話框
     */
    function openRefundDialog(): void {
        amountEditable.value = true;                    // 設定金額為可編輯狀態
        refundDepositAmount.value = totalRemainingBond.value; // 預設退還全額未退保證金
        checkbox.value = false;                         // 重置確認核取方塊
        refundDialog.value = true;                      // 顯示退還保證金對話框
    }

    /**
     * 處理退還保證金操作
     * 執行退還保證金的業務邏輯
     * @returns Promise<void>
     */
    const handleRefund = async (): Promise<void> => {
        try {
            // TODO: 實作退還保證金的 API 呼叫
            // 1. 驗證退還金額
            // 2. 呼叫後端 API
            // 3. 更新畫面資料
            // 4. 顯示成功訊息

            console.log('執行退還保證金操作');
            alert('已建立退還保證金申請');

            // 關閉對話框並重新查詢資料
            refundDialog.value = false;
            dialog.value = false;
            handleQuery(); // 重新查詢以更新資料
        } catch (error) {
            console.error('退還保證金失敗:', error);
        }
    };
</script>