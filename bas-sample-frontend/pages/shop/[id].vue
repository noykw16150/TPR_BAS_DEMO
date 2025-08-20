<script setup lang="ts">
import { HotColumn, HotTable } from '@handsontable/vue3';
import type Handsontable from 'handsontable';
import { registerAllModules } from 'handsontable/registry';
import type { htmlRenderer } from 'handsontable/renderers/htmlRenderer';
import type Shop from "~/types/Shop";
import type Product from '~/types/Product';

registerAllModules();

const theme = useTheme();

const hotTableComponent = useTemplateRef<typeof HotTable>('hotTableComponent');

const route = useRoute();
const id = route.params.id;
const shops = await ApiClient.call<Shop[]>('shops/get-shop', {
    id,
});
if (shops.data.length === 0) {
    navigateTo('/shop/list');
}
const shop = shops.data[0];

const updateProductRowIndexes = ref<number[]>([]);
const products = ref<Product[]>([]);
const loadProducts = async () => {
    updateProductRowIndexes.value = [];
    const response = await ApiClient.call<Product[]>('products/query-products', {
        shopId: id,
        page: 0,
        size: 10,
    });
    products.value = response.data;
    hotTableComponent.value?.hotInstance.loadData(products.value);
};

const deleteProduct = async (productId: number) => {
    await ApiClient.call('products/delete-product', {
        id: productId,
    });
    await loadProducts();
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
            const productId = instance.getDataAtRowProp(row, 'id');
            await deleteProduct(productId);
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
        updateProductRowIndexes.value.push(changes[0][0]);
    }
};
const updateShops = async () => {
    const data = hotTableComponent.value.data as Product[];
    for (let i = 0; i < data.length - 1; i++) {
        if (updateProductRowIndexes.value.includes(i)) {
            const product = data[i];
            if (product.id) {
                // update
                await ApiClient.call('products/update-product', {
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    description: product.description,
                    shopId: id,
                });
            } else {
                // create
                await ApiClient.call('products/create-product', {
                    name: product.name,
                    price: product.price,
                    description: product.description,
                    shopId: id,
                });
            }
            await loadProducts();
        }
    }
};

onMounted(async () => {
    await loadProducts();
});
</script>

<template>
    <v-container>
        <common-page-title>編輯店家</common-page-title>
        <v-breadcrumbs>
            <v-breadcrumbs-item to="/shop/list" nuxt>
                店家管理
            </v-breadcrumbs-item>
            <v-breadcrumbs-divider />
            <v-breadcrumbs-item>編輯店家</v-breadcrumbs-item>
        </v-breadcrumbs>
        <v-row>
            <v-col
                cols="12"
                md="6"
                lg="3"
            >
                <v-text-field
                    v-model="shop.id"
                    label="ID"
                    variant="solo"
                    read-only
                />
            </v-col>
            <v-col
                cols="12"
                md="6"
                lg="3"
            >
                <v-text-field
                    v-model="shop.name"
                    label="名稱"
                    variant="solo"
                    read-only
                />
            </v-col>
            <v-col
                cols="12"
                md="6"
                lg="3"
            >
                <v-text-field
                    v-model="shop.location"
                    label="位置"
                    variant="solo"
                    read-only
                />
            </v-col>
            <v-col
                cols="12"
                md="6"
                lg="3"
            >
                <v-text-field
                    v-model="shop.owner"
                    label="擁有者"
                    variant="solo"
                    read-only
                />
            </v-col>
        </v-row>
        <v-row>
            <v-col>
                <h3>商品列表</h3>
            </v-col>
        </v-row>
        <v-row>
            <v-col>
                <v-btn @click="updateShops" class="me-3">儲存</v-btn>
            </v-col>
        </v-row>
        <v-row>
            <v-col :class="(theme.name.value === 'dark' ? 'ht-theme-main-dark' : 'ht-theme-main')">
                <hot-table
                    ref="hotTableComponent"
                    :data="products"
                    :row-headers="true"
                    :after-change="afterChange"
                    :min-spare-rows="1"
                    license-key="non-commercial-and-evaluation"
                >
                    <hot-column data="id" title="id" read-only="true" />
                    <hot-column data="name" title="名稱" />
                    <hot-column data="price" title="價格" type="numeric" />
                    <hot-column data="description" title="描述" />
                    <hot-column title="刪除" :renderer="deleteButtonRenderer" read-only="true" />
                </hot-table>
            </v-col>
        </v-row>
    </v-container>
</template>
