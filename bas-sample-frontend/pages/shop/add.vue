<script setup lang="ts">
import * as yup from 'yup';
import type Shop from "~/types/Shop";

const { handleSubmit, handleReset } = useForm({
    validationSchema: yup.object({
        name: yup.string().required('此欄位必填'),
        location: yup.string().required('此欄位必填'),
        owner: yup.string().required('此欄位必填'),
    }),
});
const name = useField('name');
const location = useField('location');
const owner = useField('owner');

const submit = handleSubmit(async (values) => {
    const shops = await ApiClient.call<Shop[]>('shops/create-shop', values);
    navigateTo(`/shop/${shops.data[0].id}`);
});
</script>

<template>
    <v-container>
        <common-page-title>新增店家</common-page-title>
        <v-breadcrumbs>
            <v-breadcrumbs-item to="/shop/list" nuxt>
                店家管理
            </v-breadcrumbs-item>
            <v-breadcrumbs-divider />
            <v-breadcrumbs-item>新增店家</v-breadcrumbs-item>
        </v-breadcrumbs>
        <form @submit.prevent="submit">
            <v-text-field
                label="名稱"
                v-model="name.value.value"
                :error-messages="name.errorMessage.value"
            />
            <v-text-field
                label="位置"
                v-model="location.value.value"
                :error-messages="location.errorMessage.value"
            />
            <v-text-field
                label="擁有者"
                v-model="owner.value.value"
                :error-messages="owner.errorMessage.value"
            />
            <v-btn
                type="submit"
                color="primary"
                class="me-3"
            >
                新增
            </v-btn>
            <v-btn @click="handleReset">
                重置
            </v-btn>
        </form>
    </v-container>
</template>
