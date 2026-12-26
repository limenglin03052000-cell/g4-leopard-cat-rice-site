# 飯碗裡的石虎足跡：在集集，我們共同種下的風景

數位人文地方策展專題實作｜第四組　文彤茵、孫浩恩、林廷紘、黎孟林

## 預覽與發布

直接開啟 [index.html](index.html)，透過滾輪、觸控、方向鍵或目錄閱讀。首頁為封面與四幕導覽，各幕下方的文字連結會進入互動章節。網站採用原生 HTML、CSS 和 JavaScript，無需安裝套件或建置。

目前的 [Pages 工作流程](.github/workflows/pages.yml) 會在推送到 main 或手動執行時發布。開發分支可以用來審閱程式碼，本身不會觸發這份發布流程。

## 站圖與分工

```
index.html 首頁
├── home.html     序曲：石虎的家在哪裡？
├── crisis.html   轉折：田埂邊的危機
├── together.html 共好：一口好米，一隻石虎
├── action.html   行動：餐桌上的選擇題
├── about.html    關於本展
└── sources.html  參考資料與授權
```

| 頁面 | 原提案分工 | 互動 |
|---|---|---|
| 首頁與行動 | 文彤茵 | 畫卷導覽、生活選擇題、承諾牆 |
| 序曲與資料 | 孫浩恩 | 石虎特徵放大、調查筆記、出處搜尋 |
| 轉折與關於 | 林廷紘 | 翻牌、食物鏈、田埂切換、永續目標 |
| 共好 | 黎孟林 | 歷史方案試算、模擬自動相機 |

## 資料範圍

- 本版整理公開調查和新聞報導。中寮果農的經驗來自中央社報導。未收錄團隊實地訪談、尚未授權的監測紀錄或未確認的集集石虎米販售資訊。
- 照片、模擬相機素材與授權詳見 [資料頁](sources.html)。四幅 WebP 插畫是 AI 情境示意。
- 承諾牆只使用瀏覽器的 localStorage。瀏覽器、裝置或網站來源不同時不會共享。無法儲存時，內容只留在當次頁面。
- 試算依歷史試辦條件設計。更換計算方式時請同步更新說明和資料出處。

## 工作規則

1. 只修改自己負責的頁面；共用的 `css/style.css`、`js/main.js` 由組長修改（或先在群組說一聲）。
2. 開始工作前，先在原始檔控制按「同步變更」。
3. 圖片放在 `images/`，檔名用英文小寫加連字號（例如 `jiji-farmer-01.jpg`），每張 300 KB 以內。
4. 連結與圖片一律使用相對路徑，不要以 `/` 開頭。
5. 新增圖片時，同時把出處寫進 `sources.html`。
6. **不要用老虎的圖代表石虎**（提案最後一頁是老虎）。
7. 重要的 Copilot 提示詞記在 `PROMPTS.md`；完成 Issue 時提交訊息加 `closes #編號`。

## 互動元件怎麼改？

| 想改的東西 | 改哪裡 |
|---|---|
| 石虎辨識特徵 | `home.html` 的 `.spot-list` 按鈕 `data-answer` |
| 四個危機 | `crisis.html` 的 `<button class="flip">` |
| 老鼠藥連鎖說明 | `js/main.js` 第 3 段的 `TEXTS` |
| 田埂今昔說明 | `js/main.js` 第 4 段 |
| 給付金額 | `js/main.js` 第 5 段 |
| 自動相機畫面 | `js/main.js` 第 6 段的 `FRAMES`（換成授權照片） |
| 選擇題 | `action.html` 的 `.choice`；好選擇的按鈕要有 `class="best"` |
| 承諾選項 | `action.html` 的 `<input name="pledge">` |

## 檔案說明

| 檔案或資料夾 | 用途 |
|---|---|
| `*.html` | 網站的各個頁面 |
| `css/style.css` | 共用外觀（配色在檔案開頭） |
| `js/main.js` | 內頁動畫與互動元件 |
| `css/story.css`、`js/story.js` | 首頁卷軸與場景導覽 |
| `images/` | 圖片 |
| `PROMPTS.md` | AI 協作紀錄 |
| `.devcontainer/` | Codespaces 設定，請勿刪除 |
| `.github/copilot-instructions.md` | 給 Copilot 的共同規則，請勿刪除 |
| `.github/workflows/pages.yml` | 自動發布網站，請勿刪除 |
| `.github/ISSUE_TEMPLATE/` | Bug 回報、頁面任務表單 |
