<script setup lang="ts">
const model = defineModel<boolean>();

const items = [
    //{
    //     title: "帳務管理模組功能",
    //     children: [
    //         {
    //             title: "綜合查詢",
    //             children: [
    //                 {
    //                     title: "查詢欠費及已繳費紀錄",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "綜合查詢即開與點收交易紀錄",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "解繳及庫存款項綜合查詢",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "轉區明細查詢",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "停電、復電、拆表終契及遠端停電紀錄查詢",
    //                     value: "",
    //                 },
    //             ],
    //         },
    //         {
    //             title: "發交、轉區及退核算",
    //             children: [
    //                 {
    //                     title: "未收費用轉區",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "未收費用發交變更戶區",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "退核變未收費用",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "介接電費核算開票系統",
    //                     value: "",
    //                 },
    //             ],
    //         },
    //         {
    //             title: "結帳繳款作業",
    //             children: [
    //                 {
    //                     title: "各區處及服務所帳務員結帳作業",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "各區處及服務所總帳務員核定結帳作業",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "介接多元支付工具",
    //                     value: "",
    //                 },
    //             ],
    //         },
    //         {
    //             title: "集中帳務結帳作業",
    //             children: [
    //                 {
    //                     title: "國軍統付基本資料設定與維護",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "統付單位專屬虛擬帳號銷帳作業",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "統付單位銷帳綜合查詢",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "國軍統付電費信箱應收數調整作業",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "開立及補印國軍統付繳費通知單作業",
    //                     value: "",
    //                 },
    //             ],
    //         },
    //     ],
    // },
    // {
    //     title: "內稽查核作業",
    //     children: [
    //         {
    //             title: "每日業務及票據相關自主檢核",
    //             value: "",
    //         },
    //         {
    //             title: "業務/會計單位抽查作業",
    //             children: [
    //                 {
    //                     title: "建立帳務抽查案件資料",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "抽查人員抽查結果登錄",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "受查單位登錄回覆處理情形",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "抽查單位審查結果登錄",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "查詢抽查紀錄案件資料",
    //                     value: "",
    //                 },
    //             ],
    //         },
    //         {
    //             title: "電腦帳務審計、抽查事項查詢",
    //             children: [
    //                 {
    //                     title: "電腦審計綜合查詢",
    //                     value: "",
    //                 },
    //                 {
    //                     title: "抽查資料異常處理",
    //                     value: "",
    //                 },
    //             ],
    //         },
    //     ],
    // },
    {
        title: "核算及會計作業模組",
        children: [
            {
                title: "臨時電保證金管理",
                children: [
                    {
                        title: "保證金查詢作業",
                        value: "/performanceBond/PerformanceBondQuery",
                    },
                    {
                        title: "保證金建檔作業",
                        value: "/performanceBond/PerformanceBondCreate",
                    },
                    {
                        title: "臨時用電保證金會計作業",
                        value: "/performanceBond/PerformanceBond",
                    },
                ],
            },
            {
                title: "內部用電電費及工程費費用作業",
                children: [
                    {
                        title: "公司內部線路設置費核算轉帳及退費作業",
                        value: "/internalCostSharing/accountTransferAndRefund",
                    },
                    {
                        title: "費用分攤比例建檔作業",
                        value: "/internalCostSharing/internalCostSharingList",
                    }
                ],
                
            },
            {
                title: "人工核算作業",
                children: [
                    {
                        title: "人工開票",
                        value: "/manualAccounting/createdAccounting",
                    },
                    {
                        title: "核算電費",
                        value: "/manualAccounting/calculateElectricity",
                    },
                ],
            },
        ],
    },
];
</script>

<template>
    <v-navigation-drawer
        v-model="model"
        temporary
        width="500"
        :mobile="false"
    >
        <v-list :items="items" item-value="value">
            <template #item="{ props }">
                <v-list-item :to="props.value" v-bind="props" />
            </template>
        </v-list>
    </v-navigation-drawer>
</template>
