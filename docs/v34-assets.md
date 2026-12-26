# V34｜第二至第五展區素材與實作索引（內部）

基準：V33（5d1ae495e21ff261a5bf053f12af5e891b8cbbf0）。未改動首頁、第一展區、任何共用 CSS 或既有 JS。內容來自 2026-12-25 策展腳本 V2。

## 圖像清單

所有下列槽位均在 HTML 中使用相對路徑及比例，未取得可靠的實景／行政底圖及重製許可前不顯示、不發出圖片請求。舊花蓮、車站、收割、草屯圖不重複使用，也不假稱瑞田。各場景已用文字、概念圖或數據呈現。

| 槽位 ID | 預定檔案 | 比例 | 素材 |
|---|---|---|---|
| 02-cover | `assets/room-02/cover.webp` | 16/9 | 同一片土地入口紀實照片 |
| 02-ruitian-landscape | `assets/room-02/ruitian-landscape.webp` | 3/2 | 瑞田稻田、河谷地景 |
| 02-habitat-landscape | `assets/room-02/habitat-landscape.webp` | 16/9 | 淺山地景剖面或代表性生境圖 |
| 02-farm-work | `assets/room-02/farm-work.webp` | 4/3 | 農民實際耕作 |
| 02-cat-monitor | `assets/room-02/cat-monitor.webp` | 4/3 | 正式石虎監測照片 |
| 03-cover | `assets/room-03/cover.webp` | 16/9 | 生存的難題入口紀實照片 |
| 03-corridor-case | `assets/room-03/corridor-case.webp` | 3/2 | 官方道路改善案例 |
| 03-risk-protection | `assets/room-03/risk-protection.webp` | 3/2 | 道路警示或安全家禽圍設 |
| 03-farm-labor | `assets/room-03/farm-labor.webp` | 4/3 | 田間勞動、除草 |
| 04-cover | `assets/room-04/cover.webp` | 16/9 | 田間的共存入口紀實照片 |
| 04-operators | `assets/room-04/operators.webp` | 4/5 | 鹿光米經營者 |
| 04-farm-field | `assets/room-04/farm-field.webp` | 3/2 | 鹿光米農場環境 |
| 04-duck-rice | `assets/room-04/duck-rice.webp` | 3/2 | 鴨間稻紀實照片 |
| 04-grass-management | `assets/room-04/grass-management.webp` | 3/2 | 草相管理紀實照片 |
| 04-habitat-monitor | `assets/room-04/habitat-monitor.webp` | 3/2 | 棲地與監測紀實照片 |
| 04-sun-drying | `assets/room-04/sun-drying.webp` | 3/2 | 日曬、倒掛稻穗 |
| 04-products | `assets/room-04/products.webp` | 4/3 | 實際商品包裝正面與背標 |
| 04-education | `assets/room-04/education.webp` | 3/2 | 食農教育活動 |
| 04-regional-market | `assets/room-04/regional-market.webp` | 3/2 | 南投區域通路合作活動 |
| 05-product-label | `assets/room-05/product-label.webp` | 4/3 | 實際可閱讀產品標籤 |
| 05-closing-landscape | `assets/room-05/closing-landscape.webp` | 16/9 | 南投地景遠景 |


## 插入正式圖片

1. 按上表的預定檔名將取得許可的圖片轉成 WebP，保留原始構圖；原圖與授權紀錄另存。不要裁掉地點、日期或必要署名。
2. 在 `data/rooms-v2-images.js` 內新增以槽位 ID 為鍵的紀錄。下方為欄位範本（不是實際資料，勿直接上線）：

```js
window.neighborsRoomV2Images = {
  "04-operators": {
    title: "", photographer: "", sourceUrl: "", license: "",
    place: "", year: "", caption: "", credit: ""
  }
};
```

所有必填欄位非空並且原始網址可解析時，頁面才嘗試載入圖片。credit 填授權要求直接顯示的署名；未要求時可空白。圖像資訊以小型 i 按鈕呈現，按鈕觸控區 44px。若圖片未載入，展文仍可完整閱讀。另在關於本展的影像清單補登原始檔名、來源、授權及裁切紀錄。不要用占位內容冒充實景資料。

## 資料與呈現限制

- 2.1 三層級暫以地區文字與官方圖件入口切換；無合法行政底圖，不畫虛構臺灣輪廓。
- 3.1 棲地連通為概念示意，不是現地工程或追蹤路徑。4.3 農法切換為文字解說；4.4 為流程。
- 5.1 三項數據均常駐表格，詳細條圖可切換；5.2 為中央方案示例，不是農場收益。5.4 可選題不加分、不記錄個資。
- S01–S14 依使用者稿件整理；外部連結未逐一重新驗證。仍需核對現行個別驗證、個案成本收益與補助、石虎監測、活動與銷售資訊、地方受理範圍及圖像授權。未確認項目未納入正式展文。

## V35｜2.1 三尺度地圖更新

- 臺灣層：直接嵌入林業保育署 2012–2021 年石虎分布紀錄官方原圖（非重繪）。官方網站資料開放宣告：https://www.forest.gov.tw/opendata ，圖下附出處與原始連結。
- 南投層：OpenStreetMap 行政地理底圖，文字標示 2014–2016 歷史調查中的集集、中寮；鹿谷僅為農場所在行政區，未放石虎點位。
- 瑞田層：OpenStreetMap 底圖、唯一標記是交通部觀光署公開的鹿光米農場位置 23.811278,120.80800；瑞田村水系參照鹿谷鄉公所。標記不是石虎監測點。
- OSM 資料 © OpenStreetMap contributors（ODbL），每張嵌入圖下附來源。兩個底圖依賴外部網路載入，若網路阻擋，側邊文字與來源仍完整。
- 原先三個未授權地圖圖片槽已由真實底圖／官方原圖取代；其餘圖槽總數由 24 改為 21。
