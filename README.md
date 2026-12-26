# 土地上的鄰居｜石虎、人與農業的共存之路

靜宜大學｜中國文學系  
2026・數位人文地方策展專題實作｜第四組

## 展覽簡介

本展從石虎的生活與棲地出發，透過南投農村及鹿光米農場的案例，探討農業生產與生態保育之間的關係，以及人與野生動物在同一片土地上共存的可能。

## 網站瀏覽

- [線上展覽（GitHub Pages）](https://limenglin03052000-cell.github.io/g4-leopard-cat-rice-site/)：實際展示版本依 Pages 部署設定而定。
- 本展原始碼位於 `neighbors-exhibition-v01` 分支。

本網站採靜態網頁架構，無須額外建置程序或後端 API。於專案根目錄執行：

```sh
python3 -m http.server 8000
```

開啟 http://localhost:8000 即可瀏覽。外部地圖及資料連結須連接網路。

## 展覽架構

| 網頁檔案 | 展覽內容 |
| --- | --- |
| `index.html` | 展覽入口與目錄 |
| `exhibit-intro.html` | 展覽序言 |
| `exhibit-cat.html` | 01 認識石虎 |
| `exhibit-land.html` | 02 同一片土地 |
| `exhibit-risk.html` | 03 生存的難題 |
| `exhibit-coexist.html` | 04 田間的共存 |
| `exhibit-future.html` | 05 未來的選擇 |
| `exhibit-sources.html` | 關於本展、策展團隊、參考資料與素材來源 |

## 網站設計與維護

- `css/`：版面、字體、響應式設計及視覺樣式。
- `js/`：導覽、互動功能及閱讀體驗。
- `data/`：展覽相關資料與影像資訊。
- `assets/`、`images/`：展覽素材。

各章節使用固定識別碼（例如 `s4-3`）；修改內容時應保留章節識別碼、導覽連結及互動元件之間的對應關係。

## 資料與素材

參考文獻、影像來源及 AI 輔助使用說明列於「關於本展」。尚未確認授權的影像，正式公開使用前仍須確認使用權限。

農業統計與石虎分布資料應依其調查年份及地理範圍解讀，不宜直接推論個別農場的保育成效。鹿光米農場的地圖標記代表農場位置，並非石虎觀察紀錄。

## 測試與驗收

```sh
python tests/check-static.py
node tests/check-interactions.cjs
node --check js/rooms.js
node --check js/exhibition.js
```

靜態檢查須安裝 lxml。瀏覽器測試須安裝 Playwright 與 Chromium，並先啟動本機伺服器：

```sh
EXHIBIT_URL=http://127.0.0.1:8000 node tests/check-rooms.cjs
```

必要時可透過 `CHROMIUM_PATH` 指定 Chromium 路徑。正式展示前應確認不同裝置的版面、導覽、字體放大、地圖、互動功能及環境音。

歷次影像修訂與驗收資訊請參閱[影像與驗收紀錄](docs/vfinal18-revision.md)。

## 策展團隊

靜宜大學中國文學系｜第四組  
指導教師：陳品孜、汪淑珍  
組員：文彤茵、孫浩恩、林廷紘、黎孟林
