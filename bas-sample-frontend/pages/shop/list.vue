<script setup lang="ts">
import type { htmlRenderer } from 'handsontable/renderers/htmlRenderer';
import { HotTable, HotColumn } from '@handsontable/vue3';
import { registerAllModules } from 'handsontable/registry';
import 'handsontable/styles/handsontable.min.css';
import 'handsontable/styles/ht-theme-main.min.css';
import type Handsontable from 'handsontable';
import type Shop from "~/types/Shop";

registerAllModules();

const theme = useTheme();

const hotTableComponent = useTemplateRef<typeof HotTable>('hotTableComponent');

const updateShopRowIndexes = ref<number[]>([]);
const shops = ref<Shop[]>([]);
const loadShops = async () => {
    updateShopRowIndexes.value = [];
    const response = await ApiClient.call<Shop[]>('shops/query-shops', {
        page: 0,
        size: 10,
    });
    shops.value = response.data;
    hotTableComponent.value?.hotInstance.loadData(shops.value);
};

const editButtonRenderer: typeof htmlRenderer = (
    instance,
    td,
    row,
    col,
    prop,
    value,
    cellProperties) => {
    const button = document.createElement('button');
    button.className = 'v-btn v-btn--elevated v-btn--icon v-theme--dark v-btn--density-default v-btn--size-x-small v-btn--variant-elevated';
    button.addEventListener('click', async () => {
        const shopId = instance.getDataAtRowProp(row, 'id');
        await navigateTo(`/shop/${shopId}`);
    });
    button.type = 'button';
    button.innerHTML = `
<span class="v-btn__content">
    <i class="v-icon v-icon--size-default">
        <svg class="v-icon__svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <title>編輯</title>
            <path d="M22.7,19L13.6,9.9C14.5,7.6 14,4.9 12.1,3C10.1,1 7.1,0.6 4.7,1.7L9,6L6,9L1.6,4.7C0.4,7.1 0.9,10.1 2.9,12.1C4.8,14 7.5,14.5 9.8,13.6L18.9,22.7C19.3,23.1 19.9,23.1 20.3,22.7L22.6,20.4C23.1,20 23.1,19.3 22.7,19Z" />
        </svg>
    </i>
</span>
`;

    td.innerHTML = '';
    td.append(button);

    return td;
};

const deleteShop = async (shopId: number) => {
    await ApiClient.call('shops/delete-shop', {
        id: shopId,
    });
    await loadShops();
};

const deleteButtonRenderer: typeof htmlRenderer = (
    instance,
    td,
    row,
    col,
    prop,
    value,
    cellProperties) => {
    const button = document.createElement('button');
    button.className = 'v-btn v-btn--elevated v-btn--icon v-theme--dark v-btn--density-default bg-red v-btn--size-x-small v-btn--variant-elevated';
    button.addEventListener('click', async () => {
        if (confirm('確定要刪除嗎?')) {
            const shopId = instance.getDataAtRowProp(row, 'id');
            await deleteShop(shopId);
        }
    });
    button.type = 'button';
    button.innerHTML = `
<span class="v-btn__content">
    <i class="v-icon v-icon--size-default">
        <svg class="v-icon__svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <title>刪除</title>
            <path d="M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M7,6H17V19H7V6M9,8V17H11V8H9M13,8V17H15V8H13Z" />
        </svg>
    </i>
</span>
`;

    td.innerHTML = '';
    td.append(button);

    return td;
};

const afterChange = (changes: Handsontable.CellChange[] | null, source: Handsontable.ChangeSource) => {
    if (changes &&
        source === 'edit') {
        updateShopRowIndexes.value.push(changes[0][0]);
    }
};
const updateShops = async () => {
    const data = hotTableComponent.value.data as Shop[];
    // console.log(data);
    for (let i = 0; i < data.length; i++) {
        if (updateShopRowIndexes.value.includes(i)) {
            const shop = data[i];
            await ApiClient.call('shops/update-shop', {
                id: shop.id,
                name: shop.name,
                location: shop.location,
                owner: shop.owner,
            });
        }
    }
    await loadShops();
};

onMounted(async () => {
    await loadShops();
});
</script>

<template>
    <v-container>
        <common-page-title>店家管理</common-page-title>
        <v-row>
            <v-col>
                <v-btn to="/shop/add" class="me-3" nuxt>新增</v-btn>
                <v-btn @click="updateShops" class="me-3">儲存</v-btn>
            </v-col>
        </v-row>
        <v-row>
            <v-col :class="(theme.name.value === 'dark' ? 'ht-theme-main-dark' : 'ht-theme-main')">
                <hot-table
                    :data="shops"
                    :row-headers="true"
                    :after-change="afterChange"
                    license-key="non-commercial-and-evaluation"
                    ref="hotTableComponent"
                >
                    <hot-column data="id" title="id" read-only="true" />
                    <hot-column data="name" title="名稱" />
                    <hot-column data="location" title="位置" />
                    <hot-column data="owner" title="擁有者" />
                    <hot-column title="編輯" :renderer="editButtonRenderer" read-only="true" />
                    <hot-column title="刪除" :renderer="deleteButtonRenderer" read-only="true" />
                </hot-table>
            </v-col>
        </v-row>
    </v-container>
</template>
