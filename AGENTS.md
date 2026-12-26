# tw-nhi-family 專案規則

此為獨立的 GitHub Pages Web App「健保眷屬依附省錢試算（Taiwan NHI Dependent Optimizer）」。先讀共用庫 `../webapp-kit/AGENTS.md` 及其共用章節；無法存取時讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先，使用繁體中文（台灣）溝通。

## 本專案分類與地區限定

- **分類**：**(A) 類硬法規／硬格式地區限定 App**
- **地區代碼（ISO 3166-1 alpha-2）**：`data-region="TW"`（台灣全民健康保險制度與 115 年／2026 投保金額分級表）
- **介面語系豁免（Beta 期）**：依 `webapp-kit/languages.md`「(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款」，產品內文 UI **僅提供 `zh-TW`（繁體中文）與 `en`（英文）**，其餘語系安全回退至 `en`（繁體字區 `zh-Hant`／`zh-HK`／`zh-MO` 對應至 `zh-TW`）。公開目錄 `tools/directory-names.json` 仍維持完整 18 語系簡短名稱並註明適用台灣。
- **目標遠端**：`peterkuo/tw-nhi-family`（`https://peterkuo.github.io/tw-nhi-family/`）

## 開發與驗證規範

- 每次施工先依共用開工流程檢查規範更新，再查本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`、`docs/RIGHTS.md` 與 Git 工作區。
- 寫入前先依 `webapp-kit/tools/lock.mjs` 取得 `tw-nhi-family` 專案鎖；完成後執行：
  1. `node tools/icons.mjs`（僅圖示變更時）
  2. `node tools/prepare-preview.mjs`
  3. `node --test tools/verify.mjs`
  4. `node ../webapp-kit/tools/stability-lint.mjs tw-nhi-family`
  5. `node ../webapp-kit/tools/stability-smoke.mjs tw-nhi-family`
- 結果區與「？」說明頁須清楚標示「僅供本機試算參考，非正式法律／稅務意見」及年度常數依據（115 年健保署投保金額分級表與費率 5.17%）。
- 嚴格遵守零外部執行期依賴（Zero CDN Drift），`nhi.js` 與所有計算 100% 留在本機，分享連結僅用 `#e=...&d=...` 匿名參數，絕不夾帶自訂姓名。
