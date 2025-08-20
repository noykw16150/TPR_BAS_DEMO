# BAS 前端範例

## 環境
- Node.js 22.15

## 初始化

```bash
npm install
```

## 啟動開發站台

```bash
npm run dev
```

## 檢查程式格式規則 (lint)

```bash
npm run lint
```

## 專案結構

* layouts: 畫面布局，基本上只會有 default
    * default
* pages: 對應 sitemap 結構
    * index
    * shop
        * list
        * add
        * id
* components: 畫面共用的元件
    * common
        * header
        * footer
        * sidebar
    * shop
        * search bar
        * shop list
* utils: 共用的函式
    * api
        * shop apiClient
        * product apiClient
    * date formatter
* types: 定義資料的 TypeScript 型別
    * shop
        * shop
        * product
    * common
        * common