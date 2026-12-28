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
