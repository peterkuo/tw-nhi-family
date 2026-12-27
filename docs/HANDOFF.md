# tw-nhi-family 接手紀錄

> **發布交接狀態：待 GH 發布員統一建倉發布**
> - **目標遠端**：`peterkuo/tw-nhi-family`（`https://peterkuo.github.io/tw-nhi-family/`）
> - **產品分類**：**(A) 類硬法規／硬格式地區限定 App**
> - **公開清單標記**：`data-region="TW"`（並於清單同步加上 `Beta` 標籤）
> - **語系設定**：依 `webapp-kit/languages.md`「(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款」，Beta 期內文 UI 僅做 **`zh-TW`＋`en`**（其餘語系安全回退至 `en`；繁體中文地區 `zh-Hant`／`zh-HK`／`zh-MO` 對應 `zh-TW`）；`tools/directory-names.json` 已填齊完整 18 語系簡短名稱並註明適用台灣。

## 目標與使用情境

- 專為台灣家庭設計的全本機「健保眷屬依附省錢試算」工具（`tw-nhi-family`），比較無工作眷屬（配偶、子女、父母／祖父母）依附於不同投保人（一般受僱 30%、職業工會 60%、雇主專技 100%）時的每月與每年保費總額。
- 採用 115 年（2026 年 1 月 1 日起）衛福部健保署 58 級投保金額分級表（29,500～313,000 元）與費率 5.17%，並以狀態壓縮動態規劃精確求解全域最低保費組合（包含 4 口以上觸發「眷屬 3 口上限免加費」的逆轉組合，以及姻親不可依附之限制）。

## 施工前查核與適用條件

- 查核日期：2026-12-26（讀畢 `webApp/AGENTS.md`、`webapp-kit/AGENTS.md`、`languages.md`、`publishing.md`、`docs/TASTE.md`、`design.md`、`legal.md`、`docs/AUDIT.md`）。
- 裝置優先級：一般全裝置工具（行動裝置單手直覺優先，桌面支援雙欄與鍵盤操作）。
- 捷徑與主畫面：不提供 Siri `.shortcut`（依 R035/R038 確認無需提供）；支援匿名 `#e=...&d=...` URL 片段分享與重現試算條件（不含任何姓名或個資）。
- 分享按鈕配置（R053）：本工具屬可分享試算結果與參數設定型，將「分享試算結果」作為結果卡內主強調色按鈕（支援 `navigator.share` 與剪貼簿複製降級＋Top-Layer `#toast` 提示）。
- 免責聲明：結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務意見」及所依據 115 年健保署級距與 5.17% 費率來源。

## 預覽編號與版本標記

- 當前版本：**`v001 · Beta`**（`version.js` 維持標準格式 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta by TaiOne`）。
- 本機離線單檔 `offline.html` 已由 `node tools/prepare-preview.mjs` 建置並與來源同步。

## 歷史版本與正式站統計

- 首版 `v001 · Beta`，`history/index.json` 為 `[]`，`tools/blocked-versions.json` 為 `[]`。
- `site.js` 已設定為僅於正式站 `https://peterkuo.github.io/tw-nhi-family/`（含 `index.html`）頂層線上瀏覽時送出固定路徑 `/tw-nhi-family/` 之 GoatCounter 計數，絕不送出網址參數、片段或輸入資料。

## 共用測試清單與 GitHub 公開目錄

- 本機清單：已透過 `node C:\projects\webApp\webapp-kit\tools\catalog.mjs --add tw-nhi-family` 登記至 `webapp-kit/catalog.local`（不納入 Git）。
- GitHub 公開目錄：**待 GH 發布員統一建倉發布**後，請發布員依 `data-region="TW"` 與 `Beta` 標記同步收錄至 `webApps`（`tools/directory-names.json` 18 語系已通過 `validateDirectoryNames` 驗證）。

## 本機預覽、測試與建置指令

```powershell
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs tw-nhi-family
node ../webapp-kit/tools/stability-smoke.mjs tw-nhi-family
node tools/preview.mjs
```

## 已測項目與結果、實機待測項目

- **已完成本機自動化驗收（2026-12-26）**：
  - `node tools/prepare-preview.mjs`：建置 `v001` 與 `offline.html` 通過。
  - `node --test tools/verify.mjs`：涵蓋更新控管、2 語系與回退、離線單檔與白名單、快捷鍵、`sw.js` 快取資產、GoatCounter 隔離、歷史版本封存檢查、無孤兒控件與 2026 健保計算／3 口上限 DP 演算法單元測試，全數 PASS。
  - `node ../webapp-kit/tools/stability-lint.mjs tw-nhi-family`：0 error、0 warning。
  - `node ../webapp-kit/tools/stability-smoke.mjs tw-nhi-family`（無頭 Edge CDP）：5/5 關卡 PASS（clean-load、corrupt-storage、3 視窗零溢位、離線互動、高頻連點）。
  - 補充無頭 Edge CDP 互動實測：完成桌面 (`1280x800`) 與手機 (`390x844`) 全部可見控件 Hit-Test 與最小觸控尺寸、情境範例切換＋Undo、`zh-TW`/`en` 切換、`file://offline.html` 開啟與操作，0 `console.error`/`pageerror`。
- **實機／線上待測項目（待 GH 發布員上線後）**：
  - iPhone Safari / Android Chrome 實機加入主畫面、獨立視窗手動更新與線上 GoatCounter 入帳核對。
  - 轉正（移除 `Beta` 標記）前須補齊全 18 語系 UI 並通過 5 角色黑盒假人驗貨（Persona QA）。

## 已知限制與下一步

- 本版為 `v001 · Beta`，僅包含標準受僱（30%）、職業工會（60%）、雇主／專技（100%）之健保自付試算，不含雇主額外負擔之平均眷口數成本、弱勢／身心障礙保費補助減免或特殊公職補助。
- **下一步**：由常駐窗口「**GH 發布員**」依單線排隊流程建立 `peterkuo/tw-nhi-family` 倉庫、推送 `main`、啟用 GitHub Pages（`main` / root），並以 `data-region="TW"` 與 `Beta` 標籤投遞收錄至公開目錄 `webApps`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T10:12:37.408Z
- **GitHub 儲存庫**：https://github.com/peterkuo/tw-nhi-family（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/tw-nhi-family/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs tw-nhi-family --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
