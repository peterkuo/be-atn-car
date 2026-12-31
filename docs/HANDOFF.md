# be-atn-car 接手紀錄

## 狀態總覽（2026-12-28）

- **版本**：`v001 · Beta`（首發本機已驗證，**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**）
- **地區分類**：**(A) 類硬法規地區限定**，`data-region="BE"`（Belgium），依 Art. 36 §2 WIB 92（FOD Financiën / SPF Finances）計算比利時公司車 VAA / ATN 福利稅。
- **語系政策**：Beta 期雙語 `[nl, en]`（首選不支援回退 `en`），`#language` 收折進「？」頂端（R127）；`tools/directory-names.json` 已填齊全部 18 語系並標註 Belgium / 比利時。摘 `Beta` 轉正式版前必補齊全 18 語系 UI 與 `PERSONA-QA` 黑盒驗貨。
- **法規常數**：`calc.js` 導出 `LAW_META`（`region: 'BE'`、`taxYear: '2025-2026'`、`effectiveFrom: '2025-01-01'`、`reviewDue: '2027-01-01'`、`authority: 'FOD Financiën / SPF Finances (Art. 36 §2 WIB 92)'`）。

## 自動化硬防線與獨立評審團 2.1 結果

- `node tools/prepare-preview.mjs`：產出 `v001` 與最新 `offline.html`（與 `index.html`、`style.css`、`calc.js`、`app.js`、`locales.js` 同步）。
- `node --test tools/verify.mjs`：**20 / 20 通過**（含 `LAW_META`、`reviewDue` 過期判定、EV 4.0% 下限、18.0% 上限、2025/2026 最低年額 €1,650 / €1,690、`Date.UTC()` 起算月份車齡折舊、邊際稅率 `0%` 邊界、`site.js` 更新守衛、18 語 `directory-names.json`、SW 雙快取與單檔白名單）。
- `node ../webapp-kit/tools/stability-lint.mjs . --strict`：**0 error / 0 warning**。
- `node ../webapp-kit/tools/stability-smoke.mjs .`：**8 / 8 gates 全綠**（`1280×800` `shRatio: 1`，`390×844` 輸入頁籤 `shRatio: 1.21` / 結果頁籤 `shRatio: 1.08`，無水平溢位與疊蓋，`headerH: 46px`）。
- **獨立唯讀評審團 2.1**：第一輪 89 分（抓出 `site.js` 殘留 `count === 0` P1 與 3 項 P2）；修繕複驗後第二輪達 **94 / 100（正式放行，零 P0 / P1）**，R105 / R110 / R099 / R053 / R127 / R130 / R203 全 Pass。
- **跨專案提案**：已免詢問送出 **R206**（`範本 site.js canApplyUpdate 防殘留未定義 count 變數`）。

## 公開清單 18 語系一句話自然簡介草稿（R040）

- `en`: Calculate Belgian company car taxable benefit (VAA/ATN) for 2025–2026 with official CO₂ reference thresholds, age depreciation, and payslip tax impact offline.
- `zh-TW`: 離線試算比利時公司車 2025–2026 年 ATN/VAA 福利稅，涵蓋官方 CO₂ 參考標準、車齡折舊與薪資扣稅影響。
- `zh-CN`: 离线试算比利时公司车 2025–2026 年 ATN/VAA 福利税，涵盖官方 CO₂ 参考标准、车龄折旧与薪资扣税影响。
- `ja`: ベルギーの社用車課税（ATN/VAA）を2025–2026年の公式CO₂基準値・年式減価・手取り税額影響までオフライン試算。
- `ko`: 벨기에 법인차량 과세 표준(ATN/VAA)을 2025–2026년 공식 CO₂ 기준, 연식 감가 및 급여 세금 영향까지 오프라인으로 계산합니다.
- `es`: Calcula sin conexión el beneficio fiscal (ATN/VAA) de coche de empresa en Bélgica 2025–2026 con umbrales CO₂ oficiales y depreciación por edad.
- `pt`: Calcule offline o benefício tributável (ATN/VAA) de carro de empresa na Bélgica (2025–2026) com referência oficial de CO₂ e depreciação por idade.
- `fr`: Calculez hors ligne l'ATN/VAA des voitures de société en Belgique (2025–2026) avec les émissions CO₂ de référence, l'âge et l'impact salarial.
- `de`: Berechnet offline den geldwerten Vorteil (VAA/ATN) für Dienstwagen in Belgien 2025–2026 samt CO₂-Referenzwerten und Altersabschlag.
- `it`: Calcola offline il benefit fiscale (ATN/VAA) dell'auto aziendale in Belgio 2025–2026 con soglie CO₂ ufficiali e svalutazione per età.
- `ru`: Офлайн-расчет налогооблагаемой выгоды (ATN/VAA) служебного авто в Бельгии на 2025–2026 гг. с учетом CO₂ и износа по возрасту.
- `tr`: Belçika'da 2025–2026 şirket aracı vergisini (ATN/VAA) resmi CO₂ eşikleri, yaş indirimi ve maaş kesintisiyle çevrimdışı hesaplayın.
- `ar`: احسب ضريبة الميزة العينية لسيارة الشركة في بلجيكا (ATN/VAA) لعامي 2025–2026 وفق حدود CO₂ الرسمية وإهلاك العمر دون إنترنت.
- `hi`: बेल्जियम कंपनी कार कर लाभ (ATN/VAA) 2025–2026 की गणना आधिकारिक CO₂ मानक, आयु मूल्यह्रास और वेतन कर प्रभाव सहित ऑफ़लाइन करें।
- `bn`: অফলাইনে বেলজিয়ামের কোম্পানি গাড়ির কর সুবিধা (ATN/VAA) ২০২৫–২০২৬ সরকারি CO₂ সীমা, বয়স অবচয় ও বেতন কর প্রভাবসহ হিসাব করুন।
- `id`: Hitung manfaat pajak mobil dinas Belgia (ATN/VAA) 2025–2026 secara offline lengkap dengan ambang CO₂ resmi dan penyusutan usia.
- `vi`: Tính thuế phúc lợi xe công ty tại Bỉ (ATN/VAA) 2025–2026 ngoại tuyến theo chuẩn CO₂ chính thức, khấu hao tuổi xe và tác động lương.
- `th`: คำนวณภาษีรถประจำตำแหน่งของเบลเยียม (ATN/VAA) ปี 2025–2026 แบบออฟไลน์ พร้อมเกณฑ์ CO₂ ทางการและค่าเสื่อมตามอายุรถ

## 待辦與後續注意事項

1. **待 GH 發布員統一建倉與上架**：本機已完成乾淨 `main` 提交並登記 `catalog.mjs`，切勿於個別對話自行跑 `gh repo create` 或卡 `gh-throttle.mjs`。
2. **實機驗收待補充**：目前已完成無頭雙端實機截圖與 8 關煙霧檢查，待 Pages 上線後可於 iPhone/iPad Safari 與 Android Chrome 補記實機表現與離線單檔安裝測試。
3. **2027 年初法規更新提醒**：`LAW_META.reviewDue` 設為 `2027-01-01`，屆時需新增 2027 年官方參考 CO₂（汽油 66 / 柴油 55 g/km）與最新最低 VAA 年額。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T18:15:26.589Z
- **GitHub 儲存庫**：https://github.com/peterkuo/be-atn-car（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/be-atn-car/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs be-atn-car --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002

車價有效區間 €0 至 €1,000,000。超界時停止輸出與分享，改回有效值即恢復。

## v003（calculator-kit A 軌同位取代，2027-01-01）

- **狀態**：`v003 · Beta`（同位取代完成，已保留 `dcc56ca` 的 `docs/LAW-SPEC.md` 與既有未提交 `BE-ATN-CAR-P2-001` 比較年差額正負號修正，並完成全套硬防線與雙端截圖自評）。
- **三方基準**：
  - 線上基準 `origin/main`：`0d36a30`（`v002`，含 `BE-ATN-CAR-P1-001` 車價 €0–€1,000,000 驗證）
  - 本機既有提交 `HEAD`：`dcc56ca`（`docs/LAW-SPEC.md`，`R0-VERIFIED`）
  - 本機未提交候選：`v003`（`BE-ATN-CAR-P2-001` `compareLine` 正負號方向修正）→ 完整承接併入本輪 `v003` 發布
- **架構換代（零功能閹割）**：
  - 新增 `tools/calculator-kit/descriptor.json`（純 L1 JSON DAG、`be-2025` / `be-2026` 雙規則集、`BigInt` 歐分與 `HALF_UP`）、`tools/oracles/index.json`（17 筆獨立 Oracle，涵蓋 `LAW-SPEC.md` 全部 5 筆 Spot Checks、2025/2026 門檻、PHEV 4.0% 下限、18.0% 上限、fake-hybrid ×2.5、70% 車齡下限、自付額歸零、0% 邊際稅率、按日比例與 €0/€1M 邊界）及官方編譯單庫產物（`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/calculator-kit.lock.json`、`tools/calculator-kit/runtime/*.mjs`、`tools/batch-profile.json`、`tools/batch-probes.mjs`）。
  - `calc.js` 改為 `CalculatorKit.createCalculatorEngine(CalculatorDescriptor)` 單一真相轉接層，保留完整既有 API 與 `evaluateAtnStrict()`；保留比利時 *elke begonnen maand*（`Date.UTC()`）登記日算齡。
  - `index.html` 與 `sw.js` 納入 `./calc-kit.js`、`./calc-descriptor.js`；重建 `offline.html`；保留既有 `be-atn-car.state` / `be-atn-car.language` 儲存鍵與 `#fragment` 分享格式。
  - `app.js` 在 `checkCatalogue()`、`shareBtn`、`copyBtn`、`printBtn` 補齊引擎級 `actionsAllowed` 防護（無效車價全面撤回輸出／分享／複製／列印）。
  - `style.css` 將 `[hidden] { display: none !important; }` 自 `@media screen` 提升為全域規則，消除 R202 列印外洩警告（`css-print-hidden-guard`）。
- **Parity Matrix 摘要（18 項）**：15 `preserved`、2 `improved`（`BE-ATN-CAR-P1-001` 引擎級撤回 + R230/Oracle/鎖版單庫自足）、1 `corrected`（`BE-ATN-CAR-P2-001` `compareLine` 正負號方向）、0 `blocked`、0 功能刪除。
- **驗證結果**：
  - `check-law-spec.mjs be-atn-car --require-r0-verified`：`R0-VERIFIED`（0 err / 0 warn）
  - 三方對拍（舊版 `calc.js` × 新版 `calculator-kit` × 獨立 Oracle）：**2,100 / 2,100 組，0 未決差異**（0 legacy diff、0 oracle diff）
  - 突變測試：**13 / 13 全數擊殺（100%）**（初輪發現缺非 EV 4% 下限 Oracle，已補 `BE-ATN-CAR-PHEV-FLOOR-4PCT` 後達成 100%）
  - 狀態遷移與回退演練：`v002` 舊儲存 → `v003` 讀寫 → 回退 `v002` 讀取 → 再升 `v003`：**PASS**
  - `node --test tools/verify.mjs`：**21 / 21 通過**
  - `verify-calc-app.mjs be-atn-car --require-law-spec --smoke`：**ok: true**（17 Oracles、4 R230 checks、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）
  - CDP 多視窗實截圖（`desktop 1280×800`、`mobile 390×844`、`landscape 844×390`、`offline 1280×800`、`print 794×1123`）：全數 `overflow: false`；評審團 2.1 自評 **94 / 100（0 P0 / 0 P1）**，含 R203 最短路徑（預設 EV 實例首屏即見結果、4 鍵車型預設、6 階車齡 1 鍵切換）。
- **待人工留意／非阻擋註記**：
  - `reviewDue` 保守維持 `2027-01-01`（與既有 `calc.js` 及 `verify.mjs` 一致，未因換代順延至 `LAW-SPEC.md` 所列 `2027-01-15`）；跨入 2027-01-02 後會依 R130 顯示低調黃條但仍開放試算。
  - `webapp-kit/tools/regional-inventory.json` 因本對話嚴守不改 `webapp-kit` 共用庫禁令，留待總控統一更新 `be-atn-car` 為已換代狀態。
  - 跨專案提案：已檢出 `webapp-kit/tools/cdp-capture.mjs` 尚含 Edge 回退候選（R221），已另行投遞 `audit.mjs submit`。

