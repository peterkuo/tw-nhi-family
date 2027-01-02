'use strict';

const messages = {
  'zh-TW': {
    title: '健保眷屬與二代補充保費試算 2026（台灣）',
    skipToMain: '跳至試算主內容',
    appName: '健保眷屬與二代補充保費 2026',
    appSub: '2026（民國 115 年）健保 5.17%（眷屬上限 3 口、第一級 29,500）與二代健保 2.11% 補充保費試算',
    langLabel: '語言',
    offlineSave: '下載離線版',
    offlineTitle: '下載單檔離線 HTML，斷網也能試算',
    about: '關於',
    close: '關閉',
    lawBadge: 'NHIA 2026（115 年）· 一般費率 5.17% · 級距 29,500–313,000 · 眷屬上限 3 口 · 二代補充保費 2.11%（上限 1,000 萬）',
    inputsHeading: '投保級距、眷屬口數與二代補充保費 (2026)',
    resetBtn: '重設',
    presetTier1: '基本工資 · 29,500',
    presetCap5: '5 眷口上限 · 省 2 口',
    presetDiv100k: '股利 10 萬 · 2.11%',
    presetBonus4x: '高額獎金 · 逾 4 倍',
    lblSalary: '健保投保金額級距（NT$）',
    hintSalary: '輸入 29,500–313,000 整數（2026 第一級 NT$29,500、最高級 NT$313,000）',
    lblDeps: '依附眷屬人數（0–10 口）',
    hintDeps: '依法最多計收 3 口眷屬（本人＋3 口＝4 口上限），第 4 口起免繳',
    lblStatus: '投保身分與自付比率',
    optEmployee: '受僱員工（自付 30%）',
    optUnion: '職業工會（自付 60%）',
    optEmployer: '雇主／自營（自付 100%）',
    hintStatus: '第一類受僱員工自付 30%（雇主 60%、政府 10%）；工會 60%；雇主 100%',
    lblSuppType: '二代健保補充保費所得類別（2.11%）',
    optSuppGeneral: '股利／利息／租金（2萬起扣）',
    optSuppParttime: '兼職薪資（29,500起扣）',
    optSuppBonus: '高額獎金（超4倍投保薪資）',
    hintSuppType: '股利／利息／租金／執行業務單筆 ≥ 2 萬；兼職單筆 ≥ 29,500；獎金累計逾 4 倍投保薪資',
    lblSuppIncome: '單筆補充保費所得／年度累計獎金（NT$）',
    hintSuppIncome: '輸入 0–50,000,000 整數；單次計費基數法定上限為 NT$10,000,000（最高保費 NT$211,000）',
    saveToggle: '在本瀏覽器本機保存輸入',
    clearSaved: '清除本機資料',
    confirmClear: '確認清除？',
    cancelBtn: '取消',
    resultsHeading: '2026 健保一般保費與二代補充保費明細',
    copyBtn: '複製摘要',
    csvBtn: '匯出 CSV',
    shareBtn: '分享連結',
    printBtn: '列印 A4',
    kpiMonthlyGeneral: '每月一般健保',
    kpiSupp: '單筆補充保費',
    kpiAnnualCombined: '年度保費合計',
    kpiBillable: '計費口數',
    unitPerson: '口',
    breakdownHeading: '2026（民國 115 年）法定健保費率與補充保費拆解',
    rowSelfMonthly: '單口每月自付額（5.17% × 自付比）',
    rowBilledDeps: '計費眷屬口數（上限 3 口）',
    rowFreeDeps: '免繳眷屬口數（第 4 口起免費）',
    rowFreeSavings: '眷屬上限每月省下保費',
    rowMonthlyTotal: '每月一般健保合計',
    rowAnnualGeneral: '年度一般健保總額（× 12 月）',
    rowSuppThreshold: '補充保費起扣門檻',
    rowSuppBase: '補充保費計費基數（上限 1,000 萬）',
    rowSuppPremium: '二代健保補充保費（2.11%）',
    rowCombinedAnnual: '年度健保總負擔（一般＋補充）',
    statusStandard: '一般計費：未觸發眷屬 3 口上限與二代補充保費。',
    statusDepCapped: '已觸發眷屬 3 口計費上限：第 4 口起免繳健保費。',
    statusSuppTriggered: '已達二代健保補充保費起扣門檻，依 2.11% 計收。',
    statusDepAndSupp: '同時觸發眷屬 3 口免繳上限與二代健保 2.11% 補充保費。',
    statusSuppCapped10M: '單次補充保費計費基數已達法定上限 NT$10,000,000（保費上限 NT$211,000）。',
    errInvalidInput: '部分輸入數值超出 2026 法定範圍或格式錯誤，請修正標示欄位（請勿輸入逗號或小數）。',
    copied: '已複製試算摘要至剪貼簿。',
    shared: '已複製乾淨連結（不含個人輸入資料）。',
    copyFailed: '無法自動存取剪貼簿，請從下方手動複製。',
    csvDone: '已匯出 CSV 試算明細。',
    manualCopyLabel: '剪貼簿無法使用 — 請全選並手動複製：',
    sourcesHeading: '2026 官方資料來源與試算範圍說明',
    caveatText: '本工具依衛生福利部中央健康保險署（NHIA）2026（民國 115 年）法定費率 5.17%、眷屬最多計收 3 口與二代健保 2.11% 補充保費規則以整數新台幣精確試算；實際扣繳仍以健保署繳款單與扣費單位申報為準。',
    aboutBody: '100% 本機離線運算的台灣 2026 全民健保眷屬與二代健保補充保費試算器，不會上傳任何薪資或股利資料至伺服器。',
    browserUpdates: '連網時將自動檢查並載入更新。',
    checkUpdate: '檢查更新',
    checking: '正在檢查更新…',
    latest: '目前已是最新版本。',
    updated: '已下載新版，請重新整理套用。',
    updateFailed: '檢查更新失敗，請稍後再試。',
    undoNotice: '已套用新設定。',
    undoBtn: '復原',
    conflictNotice: '偵測到其他分頁已更新本機資料。',
    reloadLatest: '載入最新',
    overwriteSaved: '以本頁覆寫',
    corruptNotice: '本機儲存資料已損毀，無法自動讀取。',
    recoverDefaults: '修復儲存狀態',
    clearCorruptOnly: '僅清除損毀資料',
    resetInputsToo: '清除並重設欄位',
    clearFailedNotice: '清除本機儲存失敗，請重試或檢查瀏覽器權限。',
    retryClear: '重試清除'
  },
  en: {
    title: 'Taiwan NHI Family & 2nd-Gen Supp Calc 2026',
    skipToMain: 'Skip to calculator',
    appName: 'Taiwan NHI & 2nd-Gen Supp 2026',
    appSub: '2026 (ROC 115) General NHI 5.17% (3-dep cap, Tier 1 NT$29,500) & 2nd-Gen 2.11% Supplementary Premium',
    langLabel: 'Language',
    offlineSave: 'Offline HTML',
    offlineTitle: 'Download single-file offline HTML calculator',
    about: 'About',
    close: 'Close',
    lawBadge: 'NHIA 2026 · 5.17% General · NT$29,500–313,000 · 3-Dep Cap · 2nd-Gen Supp 2.11% (NT$10M Cap)',
    inputsHeading: 'Insured Tier, Dependents & 2nd-Gen Supp (2026)',
    resetBtn: 'Reset',
    presetTier1: 'Min Tier · NT$29,500',
    presetCap5: '5 Deps Cap · 2 Free',
    presetDiv100k: 'NT$100k Div · 2.11%',
    presetBonus4x: 'Bonus >4x Salary',
    lblSalary: 'NHI Insured Salary Tier (NT$)',
    hintSalary: 'Integer 29,500–313,000 (2026 Tier 1 NT$29,500 to Max Tier NT$313,000)',
    lblDeps: 'Enrolled Dependents (0–10)',
    hintDeps: 'Statutory billing caps at 3 dependents (4 persons max); 4th+ dependent is free',
    lblStatus: 'Insured Status & Share Ratio',
    optEmployee: 'Employee (30% share)',
    optUnion: 'Union Member (60% share)',
    optEmployer: 'Employer/Self (100%)',
    hintStatus: 'Cat 1 Employee 30% (Employer 60%, Gov 10%); Union 60%; Employer/Self 100%',
    lblSuppType: '2nd-Gen Supplementary Income Type (2.11%)',
    optSuppGeneral: 'Dividends/Rent (>=20k)',
    optSuppParttime: 'Part-time (>=NT$29.5k)',
    optSuppBonus: 'Bonus (>4x insured pay)',
    hintSuppType: 'Dividends/Interest/Rent >= NT$20k; Part-time >= NT$29,500; Bonus > 4x insured tier',
    lblSuppIncome: 'Supplementary Income / Annual Bonus (NT$)',
    hintSuppIncome: 'Integer 0–50,000,000; single-payment taxable base capped at NT$10,000,000 (max NT$211,000)',
    saveToggle: 'Save inputs locally in this browser',
    clearSaved: 'Clear saved data',
    confirmClear: 'Confirm clear?',
    cancelBtn: 'Cancel',
    resultsHeading: '2026 General NHI & 2nd-Gen Supplementary Breakdown',
    copyBtn: 'Copy Summary',
    csvBtn: 'Export CSV',
    shareBtn: 'Share Link',
    printBtn: 'Print A4',
    kpiMonthlyGeneral: 'Monthly NHI',
    kpiSupp: '2nd-Gen Supp',
    kpiAnnualCombined: 'Annual Total',
    kpiBillable: 'Billed Persons',
    unitPerson: 'persons',
    breakdownHeading: '2026 NHIA Statutory General & Supplementary Breakdown',
    rowSelfMonthly: 'Per-Person Monthly Share (5.17% × ratio)',
    rowBilledDeps: 'Billed Dependents (capped at 3)',
    rowFreeDeps: 'Free Dependents (4th+ exempt)',
    rowFreeSavings: 'Monthly Savings from 3-Dep Cap',
    rowMonthlyTotal: 'Monthly General NHI Total',
    rowAnnualGeneral: 'Annual General NHI (× 12 mo)',
    rowSuppThreshold: '2nd-Gen Supplementary Threshold',
    rowSuppBase: 'Supplementary Taxable Base (max 10M)',
    rowSuppPremium: '2nd-Gen Supplementary Premium (2.11%)',
    rowCombinedAnnual: 'Combined Annual NHI Burden',
    statusStandard: 'Standard billing: neither 3-dependent cap nor 2nd-Gen supplementary premium triggered.',
    statusDepCapped: '3-dependent statutory cap active: 4th and additional dependents are free.',
    statusSuppTriggered: '2nd-Gen supplementary premium (2.11%) triggered above statutory threshold.',
    statusDepAndSupp: 'Both 3-dependent cap savings and 2nd-Gen 2.11% supplementary premium are active.',
    statusSuppCapped10M: 'Single-payment taxable base reached statutory NT$10,000,000 cap (max premium NT$211,000).',
    errInvalidInput: 'One or more inputs are invalid or out of 2026 statutory bounds (enter plain integers without commas).',
    copied: 'Summary copied to clipboard.',
    shared: 'Clean app link copied (no personal inputs included).',
    copyFailed: 'Clipboard unavailable — copy manually from the box below.',
    csvDone: 'CSV breakdown exported.',
    manualCopyLabel: 'Clipboard unavailable — select all and copy manually:',
    sourcesHeading: '2026 Official NHIA Sources & Calculation Scope',
    caveatText: 'Computed in exact integer TWD (HALF_UP) using 2026 NHIA statutory rates (5.17% general, 3-dependent cap, 2.11% 2nd-Gen supplementary premium). Actual withholding follows official NHIA billing notices.',
    aboutBody: '100% offline Taiwan 2026 National Health Insurance family and 2nd-Gen supplementary premium calculator. No personal income data leaves your device.',
    browserUpdates: 'Updates are checked automatically when online.',
    checkUpdate: 'Check updates',
    checking: 'Checking for updates…',
    latest: 'You are on the latest version.',
    updated: 'Update ready — reload to apply.',
    updateFailed: 'Update check failed. Try again later.',
    undoNotice: 'Updated inputs applied.',
    undoBtn: 'Undo',
    conflictNotice: 'Another tab updated saved data.',
    reloadLatest: 'Reload latest',
    overwriteSaved: 'Keep this tab',
    corruptNotice: 'Saved local data is corrupted and could not be loaded.',
    recoverDefaults: 'Recover storage',
    clearCorruptOnly: 'Clear corrupt data only',
    resetInputsToo: 'Clear and reset inputs',
    clearFailedNotice: 'Failed to clear local storage. Retry or check browser permissions.',
    retryClear: 'Retry clear'
  }
};


/* taione-brand-footer */
;(function(){
  var _b = {"en":{"author":"TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.","moreApps":"More apps by TaiOne ↗","feedback":"Report issue / suggestion / wish"},"zh-TW":{"author":"TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。","moreApps":"查看 TaiOne 的其他應用程式 ↗","feedback":"回報問題／建議／敲碗"},"zh-CN":{"author":"TaiOne，谐音“台湾”。希望你喜欢这些小工具，也因此多喜欢台湾一点。","moreApps":"查看 TaiOne 的其他应用 ↗","feedback":"反馈问题／建议／许愿"},"ja":{"author":"TaiOne は「台湾」と響きが似ています。この小さなツールを気に入って、台湾のことも少し好きになってくれたらうれしいです。","moreApps":"TaiOne の他のアプリを見る ↗","feedback":"不具合報告・ご提案・リクエスト"},"ko":{"author":"TaiOne은 대만의 영어 이름인 Taiwan과 발음이 비슷해요. 이 작은 도구들이 마음에 드셨다면 대만도 조금 더 좋아해 주시면 좋겠어요.","moreApps":"TaiOne의 다른 앱 보기 ↗","feedback":"문제 신고 / 제안 / 새 앱 요청"},"es":{"author":"TaiOne suena a Taiwán. Si te gustan estas pequeñas herramientas, espero que también le tomes un poco más de cariño a Taiwán.","moreApps":"Más apps de TaiOne ↗","feedback":"Reportar problema / sugerencia / idea"},"pt":{"author":"TaiOne soa como Taiwan. Se você gostar destas pequenas ferramentas, espero que goste um pouquinho mais de Taiwan também.","moreApps":"Mais apps de TaiOne ↗","feedback":"Relatar problema / sugestão / ideia"},"fr":{"author":"TaiOne se prononce presque comme Taïwan. Si ces petits outils vous plaisent, j’espère qu’ils vous feront aimer Taïwan un peu plus.","moreApps":"Plus d’apps de TaiOne ↗","feedback":"Signaler un bug / suggestion / idée"},"de":{"author":"TaiOne klingt wie Taiwan. Wenn dir diese kleinen Helfer gefallen, hoffe ich, dass dir auch Taiwan ein wenig mehr ans Herz wächst.","moreApps":"Weitere Apps von TaiOne ↗","feedback":"Problem melden / Vorschlag / Wunsch"},"it":{"author":"TaiOne suona come Taiwan. Se questi piccoli strumenti ti piacciono, spero che ti facciano amare un po’ di più anche Taiwan.","moreApps":"Altre app di TaiOne ↗","feedback":"Segnala problema / suggerimento / idea"},"ru":{"author":"TaiOne созвучно слову «Тайвань». Надеюсь, если вам понравятся эти маленькие инструменты, Тайвань тоже станет вам чуточку ближе.","moreApps":"Другие приложения TaiOne ↗","feedback":"Сообщить о проблеме / идея / пожелание"},"tr":{"author":"TaiOne, Tayvan gibi okunuyor. Umarım bu küçük araçları beğenir ve Tayvan’ı da biraz daha seversiniz.","moreApps":"TaiOne’un diğer uygulamaları ↗","feedback":"Sorun bildir / öneri / yeni uygulama isteği"},"ar":{"author":"يُشبه نطق TaiOne اسم تايوان. إذا أعجبتك هذه الأدوات الصغيرة، فأتمنى أن تحبّ تايوان أكثر قليلًا أيضًا.","moreApps":"المزيد من تطبيقات TaiOne ↗","feedback":"الإبلاغ عن مشكلة / اقتراح / أمنية"},"hi":{"author":"TaiOne सुनने में ताइवान जैसा लगता है। उम्मीद है कि अगर आपको ये छोटे-छोटे टूल पसंद आएँ, तो ताइवान भी थोड़ा और प्यारा लगेगा।","moreApps":"TaiOne के अन्य ऐप ↗","feedback":"समस्या रिपोर्ट / सुझाव / नए ऐप का अनुरोध"},"bn":{"author":"TaiOne নামটি শুনতে তাইওয়ানের মতো। আশা করি এই ছোট ছোট টুলগুলো আপনার ভালো লাগলে তাইওয়ানকেও আরেকটু বেশি ভালো লাগবে।","moreApps":"TaiOne-এর অন্যান্য অ্যাপ ↗","feedback":"সমস্যা জানান / পরামর্শ / নতুন অ্যাপের অনুরোধ"},"id":{"author":"TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.","moreApps":"Aplikasi TaiOne lainnya ↗","feedback":"Laporkan masalah / saran / ide aplikasi"},"vi":{"author":"TaiOne nghe gần giống Taiwan, tên tiếng Anh của Đài Loan. Nếu bạn thích những công cụ nhỏ này, hy vọng bạn cũng sẽ yêu Đài Loan thêm một chút.","moreApps":"Ứng dụng khác của TaiOne ↗","feedback":"Báo lỗi / góp ý / đề xuất ứng dụng"},"th":{"author":"TaiOne ออกเสียงคล้ายกับคำว่าไต้หวัน ถ้าคุณชอบเครื่องมือเล็ก ๆ เหล่านี้ ก็หวังว่าคุณจะชอบไต้หวันมากขึ้นอีกนิดด้วย","moreApps":"แอปอื่น ๆ ของ TaiOne ↗","feedback":"แจ้งปัญหา / ข้อเสนอแนะ / ขอแอปใหม่"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _b[_k] || _b[_k.split('-')[0]] || _b.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.author) _add.author = _src.author;
      if (!_o.moreApps) _add.moreApps = _src.moreApps;
      if (!_o.feedback) _add.feedback = _src.feedback;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-AU":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-CA":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-GB":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-NZ":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-SG":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"en-US":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"de-AT":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"de-CH":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-BE":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-CA":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"fr-CH":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"es-MX":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Partilhar resultado","shareCopied":"Resultado e link copiados"},"pt-BR":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"nl-BE":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"tl":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _src = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _src.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _src.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages };
}
