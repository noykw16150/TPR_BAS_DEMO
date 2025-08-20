<template>
  <div class="itxst">
    <ag-grid-vue
      style="width: 80%; height: 200px;"
      class="table ag-theme-balham"
      :columnDefs="columnDefs"
      :rowData="rowData"
      @grid-ready="onGridReady"
      @cell-clicked="onCellClicked"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { AgGridVue } from 'ag-grid-vue3'; // Vue 3 版本請使用 ag-grid-vue3
import type { GridApi, ColumnApi, GridReadyEvent, CellClickedEvent } from 'ag-grid-community';

// 樣式引入
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-balham.css';

// 註冊組件
defineExpose({});

// Grid API 引用
const gridApi = ref<GridApi | null>(null);
const columnApi = ref<ColumnApi | null>(null);

// 表格欄位定義
const columnDefs = ref([
  { headerName: '名称', field: 'title', checkboxSelection: true },
  { headerName: '网址', field: 'url', width: 200 },
  { headerName: '分类', field: 'catalog' },
  { headerName: 'PR', field: 'pr' }
]);

// 表格資料
const rowData = ref([
  { title: '谷歌', url: 'www.google', catalog: '搜索引擎', pr: 10 },
  { title: '微软', url: 'www.microsoft.com', catalog: '操作系', pr: 10 },
  { title: 'ITXST', url: 'www.itxst.com', catalog: '小站', pr: 1 },
  { title: '淘宝', url: 'www.taobao.com', catalog: '电商', pr: 8 }
]);

// Grid 初始化事件
function onGridReady(params: GridReadyEvent) {
  gridApi.value = params.api;
  columnApi.value = params.columnApi;
  gridApi.value.sizeColumnsToFit();
}

// 單元格點擊事件
function onCellClicked(event: CellClickedEvent) {
  console.log('單元格值:', event.value);
  console.log('行號:', event.rowIndex);
  console.log('整列資料:', event.data);
}
</script>

<style scoped>
.itxst {
  margin: 10px;
  text-align: left;
}
</style>