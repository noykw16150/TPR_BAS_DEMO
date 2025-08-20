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
                            <div>保證金建檔作業</div>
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
                        <v-col cols="2">
                            <v-text-field
                                v-model="caseNumber"
                                label="案件編號"
                                variant="underlined"
                                hide-details
                                clearable
                            />
                        </v-col>
                        <v-col cols="2">
                            <v-text-field
                                v-model="electricityNumber"
                                label="電號"
                                variant="underlined"
                                hide-details
                                clearable
                            />
                        </v-col>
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
                        <v-col cols="2">
                            <v-btn color="primary" type="submit" :loading="isLoading">
                                查詢
                            </v-btn>
                        </v-col>
                    </v-row>
                </v-form>
                <p />
                <!-- 資料表格 -->
                <v-card class="mx-auto">
                    <v-card-title class="d-flex align-center">
                        <!-- <v-text-field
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
                        /> -->
                        <v-spacer />
                        <!-- <v-btn
                            class="text-none text-subtitle-1"
                            color="#5865f2"
                            size="small"
                            variant="flat"
                            @click="openDialog(null)"
                        >
                            新增
                        </v-btn> -->
                    </v-card-title>
                    <v-card-text class="bg-surface-light pt-4">
                        <v-data-table-virtual
                            :headers="tableHeaders"
                            :items="queryResult"
                            height="400"
                            item-value="id"
                            :search="search"
                            fixed-header
                        >
                            <template #item.detailAction="{ item }">
                                <!-- <v-btn
                                    color="primary"
                                    class="mr-2"
                                    @click="openDialog(item)"
                                    size="small"
                                    variant="text"
                                >編輯</v-btn> -->
                                <v-btn
                                    color="error"
                                    class="mr-2"
                                    size="small"
                                    variant="text"
                                    @click="deleteItem(item)"
                                >刪除</v-btn>
                            </template>
                        </v-data-table-virtual>
                    </v-card-text>
                </v-card>
            </v-card-text>
        </v-card>

        <!-- 編輯明細對話框 -->
        <v-dialog v-model="editDialog" max-width="600">
            <v-card>
                <v-card-title class="text-h6 pa-4">
                    編輯保證金明細
                </v-card-title>
                <v-divider />
                <v-card-text class="pa-4">
                    <v-form ref="editForm">
                        <v-row>
                            <!-- 申請日期 -->
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.createDate"
                                    label="申請日期 (民國年 YYY/MM/DD)"
                                    placeholder="例：112/01/01"
                                    variant="outlined"
                                    density="compact"
                                    required
                                    :rules="[dateValidationRule]"
                                />
                            </v-col>

                            <!-- 狀態 -->
                            <v-col cols="12" md="6">
                                <v-select
                                    v-model="editFormData.status"
                                    :items="statusOptions"
                                    label="狀態"
                                    variant="outlined"
                                    density="compact"
                                    required
                                />
                            </v-col>

                            <!-- 收/付款方式 -->
                            <v-col cols="12" md="6">
                                <v-select
                                    v-model="editFormData.paymentType"
                                    :items="paymentTypeList"
                                    label="收/付款方式"
                                    variant="outlined"
                                    density="compact"
                                    required
                                />
                            </v-col>

                            <!-- 保證金金額 -->
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model.number="editFormData.bond"
                                    label="保證金金額"
                                    type="number"
                                    variant="outlined"
                                    density="compact"
                                    required
                                    min="0"
                                    step="1"
                                />
                            </v-col>

                            <!-- 傳票號碼 -->
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.voucherNumber"
                                    label="傳票號碼"
                                    variant="outlined"
                                    density="compact"
                                    required
                                />
                            </v-col>

                            <!-- 退還日期 -->
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.returnDate"
                                    label="退還日期 (民國年 YYY/MM/DD)"
                                    placeholder="例：112/01/01"
                                    variant="outlined"
                                    density="compact"
                                    :rules="[optionalDateValidationRule]"
                                />
                            </v-col>

                            <!-- 退還傳票號碼 -->
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.returnVoucherNumber"
                                    label="退還傳票號碼"
                                    variant="outlined"
                                    density="compact"
                                />
                            </v-col>

                            <!-- 出納日期 -->
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.cashierDate"
                                    label="出納日期 (民國年 YYY/MM/DD)"
                                    placeholder="例：112/01/01"
                                    variant="outlined"
                                    density="compact"
                                    :rules="[optionalDateValidationRule]"
                                />
                            </v-col>

                            <!-- 出納號碼 -->
                            <v-col cols="12" md="6">
                                <v-text-field
                                    v-model="editFormData.cashierNumber"
                                    label="出納號碼"
                                    variant="outlined"
                                    density="compact"
                                />
                            </v-col>
                        </v-row>
                    </v-form>
                </v-card-text>

                <v-divider />

                <!-- 對話框操作按鈕 -->
                <v-card-actions class="pa-4">
                    <v-spacer />
                    <!-- <v-btn variant="outlined" @click="cancelEdit">
                        取消
                    </v-btn>
                    <v-btn color="primary" @click="saveDetailData">
                        儲存
                    </v-btn> -->
                </v-card-actions>
            </v-card>
        </v-dialog>
    </v-container>



</template>

<script setup lang="ts">
    import { ref, onMounted, computed } from 'vue';
    import performanceBondData from '@/testData/performanceBondData.js';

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

    const caseNumber = ref('');
    const electricityNumber = ref('');
    const itemType = ref('');
    const isLoading = ref(false);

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

    onMounted(() => {
        // 當首次渲染完成時，更新日期和時間
        updateDateTime();
        // 每秒更新日期和時間
        setInterval(updateDateTime, 1000);
    });

    const search = ref('');
    const queryResult = ref<any[]>([]);


    const tableHeaders = [
        { title: '案件編號', align: 'end' as const, key: 'caseNumber' },
        { title: '電號', align: 'start' as const, key: 'electricityNumber' },
        { title: '申請日期', key: 'createDate', align: 'center' as const },
        { title: '類型', key: 'bondType', align: 'center' as const},
        { title: '收/付款方式', key: 'paymentType', align: 'center' as const },
        { title: '金額', key: 'bond', align: 'center' as const },
        { title: '傳票號碼', key: 'voucherNumber', align: 'center' as const },
        { title: '轉回日期', key: 'returnDate', align: 'center' as const },
        { title: '轉回傳票號碼', key: 'returnVoucherNumber', align: 'center' as const },
        { title: '出納日期', key: 'cashierDate', align: 'center' as const },
        { title: '出納號碼', key: 'cashierNumber', align: 'center' as const },
        { title: '狀態', key:'status', align: 'center' as const },
        { title: '操作', key: 'detailAction', align: 'center' as const },
    ] as const;

    // 查詢功能
    const handleQuery = async () => {
        isLoading.value = true;
        try {
            const data = performanceBondData;
            const mainData = data.main;
            const detailData = data.detail;

            // 根據查詢條件過濾主表資料
            let filteredMainData = mainData;
            if (caseNumber.value) {
                filteredMainData = filteredMainData.filter(main =>
                    main.caseNumber.includes(caseNumber.value)
                );
            }
            if (electricityNumber.value) {
                filteredMainData = filteredMainData.filter(main =>
                    main.electricityNumber.includes(electricityNumber.value)
                );
            }

            // 根據 main.id = detail.mainId 條件查詢子表明細，並加上 main.caseNumber、main.electricityNumber 欄位
            const result: any[] = [];
            filteredMainData.forEach(main => {
                const relatedDetails = detailData.filter(detail => detail.mainId === main.id);
                relatedDetails.forEach(detail => {
                    result.push({
                        ...detail,
                        caseNumber: main.caseNumber,
                        electricityNumber: main.electricityNumber
                    });
                });
            });

            queryResult.value = result;
            console.log('查詢結果:', result);

        } catch (error) {
            console.error('查詢失敗:', error);

        } finally {
            isLoading.value = false;
        }
    };

    function deleteItem(item: any) {
        if (!confirm('確認刪除嗎？')) {
            return;
        }

        alert("刪除成功");


    }

    // ==================== 編輯明細對話框相關 ====================
    const editDialog = ref(false);              // 編輯對話框顯示狀態
    const editForm = ref();                     // 編輯表單參考
    const editingItem = ref<any>({});           // 正在編輯的項目

        // 編輯表單資料
        const editFormData = ref({
        createDate: '',
        bondType: '',
        status: 1,
        paymentType: 1,
        bond: 0,
        voucherNumber: '',
        returnDate: '',
        returnVoucherNumber: '',
        cashierDate: '',
        cashierNumber: ''
    });
    
    // 狀態選項
    const statusOptions = [
        { title: '收取', value: 1 },
        { title: '退還', value: 2 },
        { title: '折抵電費', value: 3 }
    ];

    // 民國年日期格式驗證規則
    const dateValidationRule = (value: string) => {
        if (!value) return '請輸入日期';
        const datePattern = /^\d{2,3}\/\d{1,2}\/\d{1,2}$/;
        if (!datePattern.test(value)) {
            return '請輸入正確的民國年日期格式 (YYY/MM/DD)';
        }
        
        const parts = value.split('/');
        const year = parseInt(parts[0]);
        const month = parseInt(parts[1]);
        const day = parseInt(parts[2]);
        
        if (year < 1 || year > 999) return '年份格式錯誤';
        if (month < 1 || month > 12) return '月份必須在 1-12 之間';
        if (day < 1 || day > 31) return '日期必須在 1-31 之間';
        
        return true;
    };

    // 可選日期驗證規則（允許空值）
    const optionalDateValidationRule = (value: string) => {
        if (!value) return true; // 允許空值
        return dateValidationRule(value);
    };

        // 開啟編輯明細對話框
        function updateDetailData(item: any) {
        editingItem.value = { ...item };
        
        // 將格式化的資料轉換回原始格式
        const originalBond = typeof item.bond === 'string' 
            ? parseFloat(item.bond.replace(/[^0-9.-]/g, '')) 
            : item.bond;
            
        editFormData.value = {
            createDate: item.createDate || '',
            bondType: item.bondType,
            status: item.status,
            paymentType: item.paymentType,
            bond: originalBond || 0,
            voucherNumber: item.voucherNumber || '',
            returnDate: item.returnDate || '',
            returnVoucherNumber: item.returnVoucherNumber || '',
            cashierDate: item.cashierDate || '',
            cashierNumber: item.cashierNumber || ''
        };
        
        editDialog.value = true;
    }

    // 定义一个格式化价格的函数
    function formatPrice(price: number) {
        return `$${price.toFixed(0).replace(/\d(?=(\d{3})+$)/g, '$&,')}`
    }

</script>
