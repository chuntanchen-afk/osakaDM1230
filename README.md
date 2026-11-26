# 關西家族旅行 PWA

給長輩看的旅遊 App。打開就知道今天住哪、幾點要出門，沒有網路也能用。

- 航班：BR182（2026/12/30 去）、BR181（2027/01/04 回）
- 住宿：心齋橋 5 晚為主，12/31 京都、1/2 琵琶湖各外宿一晚
- 不含景點行程、不含交通路線

## 放到 GitHub Pages

1. 在 GitHub 開一個新的 repository（公開或私人都可以，Pages 需要公開或付費方案）。
2. 把這個資料夾裡的全部檔案推上去：

   ```bash
   git init
   git add .
   git commit -m "關西家族旅行 PWA"
   git branch -M main
   git remote add origin https://github.com/<你的帳號>/<repo 名稱>.git
   git push -u origin main
   ```

3. 到 repo 的 **Settings → Pages**，Source 選 **Deploy from a branch**，
   branch 選 `main`、資料夾選 `/ (root)`，按 Save。
4. 等一兩分鐘，網址會是 `https://<你的帳號>.github.io/<repo 名稱>/`。
5. 把網址傳給長輩，請他們用手機打開，照 App 裡「實用 → 裝到手機桌面」的步驟裝起來。

所有路徑都是相對路徑，所以放在 repo 子目錄底下也能正常運作，不用改任何設定。

## 要改內容？只改 `js/data.js`

整個 App 的資料都在 `js/data.js`，分成幾個區塊：

| 區塊 | 內容 |
|---|---|
| `version` / `updated` | 版本號與日期 |
| `jpyToTwd` | 日圓換台幣的匯率 |
| `hotels` | 三間住宿的中文名、日文名、日文地址、入住退房時間 |
| `flights` | 去程與回程 |
| `days` | 每一天：日期、標題、晚上住哪、行李提醒、時間表 |
| `emergency` / `office` | 緊急電話 |
| `phrases` | 日文求助小卡 |
| `checklist` | 行李與藥品清單 |

### 改完一定要做這件事

把 `version` 的數字加上去，並更新 `updated`：

```js
version: "1.1",
updated: "2026/12/05",
```

推上 GitHub 之後，長輩在 **實用 → 檢查更新** 按一下，App 就會抓到新版、
清掉舊的快取並自動重新載入。**不改版本號的話，已經裝好的手機會一直停在舊版。**

## 給長輩設計的地方

- **字級三段**：右上角「小／中／大」，選了會記住。
- **今天優先**：打開就是今天，不用自己找日期。
- **飯店日文名片**：全螢幕大字顯示日文飯店名與日文地址，直接拿給計程車司機看。
  Booking 給的羅馬拼音地址日本司機看不懂，所以這裡用的是漢字。
- **行李提醒**：大行李整趟放心齋橋，外宿兩晚自動標「只帶小包」。
- **日文求助小卡**：走散、叫救護車排最前面，附中文諧音唸法。
- **緊急電話**：110、119、駐大阪辦事處，一按就撥。
- **離線可用**：行程、地址、電話都存在手機裡，沒網路、沒漫遊也打得開。
  （只有「開地圖導航」和「檢查更新」需要網路。）
- 沒有登入、沒有帳號、沒有左右滑動手勢、按鈕都在 48px 以上。

## 檔案

```
index.html          畫面骨架
manifest.json       PWA 設定（名稱、圖示、顏色）
sw.js               離線快取
css/style.css       樣式
js/data.js          ← 所有資料，要改就改這裡
js/app.js           程式邏輯
icons/              App 圖示
```

## 本機預覽

Service worker 需要 http，不能直接點開 `index.html`：

```bash
python3 -m http.server 8080
```

然後開 `http://localhost:8080`。
