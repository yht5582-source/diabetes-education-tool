(function () {
  "use strict";

  const SOURCES = {
    ada5: { label: "ADA 2026 第 5 章", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12690188/", cite: "American Diabetes Association. Facilitating Positive Health Behaviors and Well-being. Diabetes Care 2026;49(Suppl 1):S89–S131." },
    ada8: { label: "ADA 2026 第 8 章", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12690172/", cite: "American Diabetes Association. Obesity and Weight Management. Diabetes Care 2026;49(Suppl 1):S166–S182." },
    ada6: { label: "ADA 2026 第 6 章", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12690178/", cite: "American Diabetes Association. Glycemic Goals, Hypoglycemia, and Hyperglycemic Crises. Diabetes Care 2026;49(Suppl 1):S132–S149." },
    ada11: { label: "ADA 2026 第 11 章", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12690176/", cite: "American Diabetes Association. Chronic Kidney Disease and Risk Management. Diabetes Care 2026;49(Suppl 1):S246–S260." },
    ada13: { label: "ADA 2026 第 13 章", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12690186/", cite: "American Diabetes Association. Older Adults. Diabetes Care 2026;49(Suppl 1):S277–S296." },
    kdigo: { label: "KDIGO 2022", url: "https://kdigo.org/guidelines/diabetes-ckd/", cite: "KDIGO 2022 Clinical Practice Guideline for Diabetes Management in CKD（Rec 3.1.1、3.1.2；PP 2.1.2、3.1.2）。2026 更新版仍在草案階段。" },
    isrnm: { label: "ISRNM 2021", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8045140/", cite: "Kistler BM, et al. ISRNM commentary on the KDOQI nutrition guideline. J Ren Nutr 2021;31:116–120.（KDOQI 糖尿病 CKD 蛋白質 0.6–0.8 g/kg，二手引述）" },
    molina: { label: "Molina 2021", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8267004/", cite: "Molina P, et al. Optimizing Diet to Slow CKD Progression. Front Med 2021;8:654250.（CKD 熱量 25–35 kcal/kg，二手引述）" },
    bmi: { label: "國健署體位標準", url: "https://www.hpa.gov.tw/Pages/List.aspx?nodeid=1757", cite: "衛生福利部國民健康署：關於過重與肥胖（成人 BMI 切點）。" },
    exch: { label: "國健署食物代換表", url: "https://802.mnd.gov.tw/815/files/uploads/%E9%A3%9F%E7%89%A9%E4%BB%A3%E6%8F%9B%E8%A1%A82019.pdf", cite: "衛生福利部國民健康署：食物代換表，2019 年 5 月版（國軍高雄總醫院轉載）。本次只核對到全穀雜糧、豆魚蛋肉與米麵註腳；蔬菜、水果、油脂沿用本工具原有數值。" },
  };

  // 表中數字由 DMEducationEngine 即時算出；expect 由 tests/teach.test.cjs 核對，內文數字改動時要一起改。
  const CASES = [
    {
      id: "newly",
      tag: "新診斷・體重管理",
      title: "過重上班族，活動量一選錯就差 350 kcal",
      stem: "45 歲男性，新診斷第 2 型糖尿病。整天坐辦公室，自述「週末有爬山，應該算一般活動」。午餐固定吃便當，每天一杯含糖手搖飲。",
      facts: ["172 cm／86 kg", "A1C 8.0%", "eGFR 95", "未使用胰島素"],
      question: "生活型態該選哪一項？減重目標要怎麼跟他講？",
      base: { sex: "male", age: 45, height: 172, weight: 86, activityKey: "sedentary", bodyAdjust: "auto", a1c: 8, egfr: 95, glucoseKey: "fair", renalTreatment: "none" },
      scenarios: [
        { label: "久坐（平日實際狀況）", patch: {}, meal: "lunch", food: "便當/桌菜", expect: { kcal: 1350, carb: 152, protein: 68, qty: "白飯約 0.8 碗；主菜約 0.8 掌心；熟菜約 1.0 碗" } },
        { label: "一般活動（個案自述）", patch: { activityKey: "usual" }, meal: "lunch", food: "便當/桌菜", expect: { kcal: 1700, carb: 191, protein: 85, qty: "白飯約 1.0 碗；主菜約 1.0 掌心；熟菜約 1.0 碗" } },
      ],
      read: [
        "IBW＝(172−80)×0.7＝64.4 kg，BMI 29.1 屬肥胖。工具的「過重/肥胖」同一檔，都減 250 kcal。",
        "久坐 64.4×25−250≈1350 kcal；一般活動 64.4×30−250≈1700 kcal。活動係數的影響比體位調整還大，要問平日而不是週末。",
        "A1C 8.0% 落在「尚可」，醣類 45%：1350 kcal 約 152 g。",
      ],
      plan: [
        "久坐算出的 1350 kcal 低於 ADA 一般男性 1500–1800 kcal 的範圍，工具會跳提醒。依他 86 kg 的體重與可行性決定是否上修，追蹤體重再調整。減重目標至少 5–7%，也就是 4.3–6 kg。",
        "第一步換掉含糖飲料，改喝水或無糖飲料；主食挑高纖、少加工，纖維至少 14 g/1000 kcal，1350 kcal 約 19 g。",
        "用便當具體示範：飯約八分碗、主菜約八分掌心、熟青菜一碗。",
      ],
      pitfall: "把 40–50% 的醣類比例當成指引數字。ADA 明言沒有理想的三大營養素比例，這裡只是原 Excel 的起始值，要依飲食型態與血糖紀錄個別化。",
      src: ["ada5", "ada8", "bmi"],
    },
    {
      id: "nightmarket",
      tag: "外食代換・份量上限",
      title: "夜市晚餐：蚵仔煎、當歸鴨冬粉、大腸煎盤粿怎麼選",
      stem: "52 歲女性，晚餐幾乎都在夜市解決，餐後血糖常超過目標。她問：「蚵仔煎是海鮮，應該比較健康吧？」",
      facts: ["158 cm／62 kg", "A1C 9.2%", "eGFR 88", "一般活動"],
      question: "同樣一餐 473 kcal，三種小吃各能吃多少？份量是被什麼卡住的？",
      base: { sex: "female", age: 52, height: 158, weight: 62, activityKey: "usual", bodyAdjust: "auto", a1c: 9.2, egfr: 88, glucoseKey: "poor", renalTreatment: "none" },
      scenarios: [
        { label: "晚餐選蚵仔煎", patch: {}, meal: "dinner", food: "蚵仔煎", expect: { kcal: 1350, carb: 135, protein: 68, qty: "約 0.75 盤，並補足青菜；油脂超過本餐份數，醬料/湯汁減量" } },
        { label: "晚餐選當歸鴨冬粉", patch: {}, meal: "dinner", food: "當歸鴨冬粉", expect: { kcal: 1350, carb: 135, protein: 68, qty: "約 1.00 碗，並補足青菜" } },
        { label: "晚餐選大腸煎盤粿", patch: {}, meal: "dinner", food: "大腸煎盤粿", expect: { kcal: 1350, carb: 135, protein: 68, qty: "約 0.50 份，並補足青菜" } },
      ],
      read: [
        "BMI 24.8 屬過重；A1C >8.5% 落在「不佳」，醣類 40%，三餐改 30/35/35，先降低晚餐負荷。",
        "蚵仔煎卡在熱量：1 盤以份數換算 525 kcal，超過本餐 473 kcal，無條件捨去到 0.75 盤。這時油脂 4.5 份仍遠超過本餐 1.5 份，所以工具另外提醒。",
        "煎盤粿卡在主食：1 份就 5 份主食，本餐只有 2.5 份，所以只能半份。",
        "當歸鴨冬粉全部都在額度內，1 碗剛好，是三者中最容易放進這一餐的。",
      ],
      plan: [
        "不是禁吃，而是給可執行的做法：蚵仔煎兩人分食、甜醬減半，另點一份燙青菜。",
        "當歸鴨冬粉不喝湯、鴨肉不帶皮；ADA 建議鈉 <2300 mg/day，湯汁是常見來源。",
        "含糖飲料不要疊加。下次帶餐後血糖紀錄回來，比較不同選擇的實際反應。",
      ],
      pitfall: "大腸煎盤粿標示 750 kcal，依份數換算只有 515 kcal，差異超過 15%，工具會標紅。這類差異代表來源資料要回頭核對，不要直接拿任一個數字衛教。",
      src: ["ada5", "exch"],
    },
    {
      id: "dkd",
      tag: "糖尿病腎病變・熱量不足",
      title: "CKD G3b 又過重：自動扣 250 kcal 合理嗎？",
      stem: "68 歲男性，糖尿病 15 年，eGFR 38。上次被叮嚀「蛋白質要少吃」，最近三個月肉幾乎不碰，主食也不敢多吃，常覺得沒力。",
      facts: ["168 cm／70 kg", "A1C 7.6%", "eGFR 38（G3b）", "久坐"],
      question: "限蛋白又限醣，熱量從哪裡來？自動體位調整要不要照用？",
      base: { sex: "male", age: 68, height: 168, weight: 70, activityKey: "sedentary", bodyAdjust: "auto", a1c: 7.6, egfr: 38, glucoseKey: "fair", renalTreatment: "none" },
      scenarios: [
        { label: "自動：過重 −250 kcal", patch: {}, meal: "lunch", food: "潤餅", expect: { kcal: 1300, carb: 146, protein: 49, qty: "約 1.50 捲，主食不足可補白飯約 0.3 碗" } },
        { label: "手動改「正常」", patch: { bodyAdjust: "normal" }, meal: "lunch", food: "潤餅", expect: { kcal: 1550, carb: 174, protein: 49, qty: "約 1.50 捲，主食不足可補白飯約 0.4 碗" } },
        { label: "手動改「正常」，換當歸鴨冬粉", patch: { bodyAdjust: "normal" }, meal: "lunch", food: "當歸鴨冬粉", expect: { kcal: 1550, carb: 174, protein: 49, qty: "約 0.75 碗，主食不足可補白飯約 0.4 碗，並補足青菜" } },
      ],
      read: [
        "蛋白質 0.8×61.6≈49 g/day，兩種設定相同。工具以 IBW 計算；KDIGO 允許過重者用理想體重，以免高估。",
        "自動設定 1300 kcal 只有 21 kcal/kg IBW，低於文獻常引的 CKD 25–35 kcal/kg；改「正常」後 1550 kcal 約 25 kcal/kg。",
        "兩種設定的蛋白質份數相同，多出來的熱量主要落在主食與油脂。工具的蛋白質上限也會壓低外食份量。",
      ],
      plan: [
        "先確認他有無體重下降、食慾減退或肌肉流失，再決定減重是否還是目標。KDIGO 提醒進展期 CKD 可能自然吃得少而營養不良。",
        "蛋白質不要再往下壓：ADA 與 KDIGO 都用 0.8 g/kg，ADA 明言不建議更低；KDOQI 2020 的範圍是 0.6–0.8 g/kg，屬專家意見。",
        "以冬粉、米粉等低氮澱粉補足熱量；KDIGO 建議鈉 <2 g/day（相當於食鹽 <5 g），湯不喝。鉀、磷依抽血結果調整。",
      ],
      pitfall: "自動模式仍會扣 250 kcal。工具現在會在低於 25 kcal/kg IBW 時提醒，但不會替你改數字，腎病個案要自己判斷是否手動改體位。",
      src: ["kdigo", "ada11", "molina", "isrnm"],
    },
    {
      id: "dialysis",
      tag: "血液透析・欄位陷阱",
      title: "透析個案忘記勾選：蛋白質少算 15 g",
      stem: "60 歲女性，每週三次血液透析。透析前 eGFR 報告為 8，營養師輸入時只填了 eGFR，沒有改「腎臟治療狀態」。A1C 7.2%，有腎性貧血，正在打紅血球生成素。",
      facts: ["155 cm／52 kg", "A1C 7.2%", "透析中", "一般活動"],
      question: "只差一個下拉選單，處方差多少？A1C 7.2% 可以當作控制良好嗎？",
      base: { sex: "female", age: 60, height: 155, weight: 52, activityKey: "usual", bodyAdjust: "auto", a1c: 7.2, egfr: 8, glucoseKey: "fair", renalTreatment: "dialysis" },
      scenarios: [
        { label: "正確：標示透析中", patch: {}, meal: "lunch", food: "牛肉麵", expect: { kcal: 1550, carb: 174, protein: 56, qty: "約 0.9 碗；湯少喝並加青菜" } },
        { label: "錯誤：未標示透析", patch: { renalTreatment: "none" }, meal: "lunch", food: "牛肉麵", expect: { kcal: 1550, carb: 174, protein: 41, qty: "約 0.9 碗；湯少喝並加青菜" } },
      ],
      read: [
        "透析用 1.1 g/kg IBW：51×1.1≈56 g；未標示時被當成 G5 未透析，0.8 g/kg≈41 g，少了 15 g，等於每天少 2 份豆魚蛋肉。",
        "午餐蛋白份數由 1.5 份掉到 1 份，熱量與醣量卻完全不變，所以光看總熱量看不出這個錯誤。",
        "KDIGO 指出 G4–G5、尤其透析者 A1C 可靠度低；貧血、輸血與紅血球生成素會使 A1C 偏低。",
      ],
      plan: [
        "先確認腎臟治療狀態再讀結果。蛋白質 1.0–1.2 g/kg（KDIGO），腹膜透析更要注意足量。",
        "血糖評估搭配自我監測或 CGM 的 GMI，不單看 A1C。ADA 也提到糖化白蛋白與果糖胺可作參考。",
        "牛肉麵湯不喝；鉀、磷、水分依透析抽血與體重變化，由腎臟專科營養處方決定。",
      ],
      pitfall: "牛肉麵的換算結果兩種設定都是 0.9 碗，外食欄位不會提醒你蛋白質目標算錯，要看「蛋白質估算」卡片上的註記。",
      src: ["kdigo", "ada11"],
    },
    {
      id: "frail",
      tag: "高齡衰弱・年齡沒進公式",
      title: "82 歲食慾變差，工具卻叫他少吃 250 kcal",
      stem: "82 歲男性，輕度認知障礙，由女兒準備三餐。半年內體重掉 4 kg，早餐常只喝一碗粥。使用 sulfonylurea，近一個月有兩次飯前冒冷汗。",
      facts: ["160 cm／62 kg", "A1C 8.0%", "eGFR 62", "久坐"],
      question: "BMI 24.2 被判過重，要照自動結果嗎？A1C 8.0% 算控制不佳嗎？",
      base: { sex: "male", age: 82, height: 160, weight: 62, activityKey: "sedentary", bodyAdjust: "auto", a1c: 8, egfr: 62, glucoseKey: "fair", renalTreatment: "none" },
      scenarios: [
        { label: "自動：過重 −250 kcal", patch: {}, meal: "breakfast", food: "皮蛋瘦肉粥", expect: { kcal: 1150, carb: 129, protein: 58, qty: "約 0.50 碗，並補足青菜" } },
        { label: "手動改「正常」", patch: { bodyAdjust: "normal" }, meal: "breakfast", food: "皮蛋瘦肉粥", expect: { kcal: 1400, carb: 158, protein: 70, qty: "約 0.50 碗，並補足青菜" } },
      ],
      read: [
        "年齡只顯示在摘要，完全不影響計算。BMI 24.2 剛過切點，加上非意圖性體重下降，自動扣熱量方向是錯的。",
        "自動 1150 kcal 約 20.5 kcal/kg IBW，工具會跳熱量提醒；改「正常」後 1400 kcal 約 25 kcal/kg，仍低於 ADA 一般男性範圍，所以提醒不會消失，要看實際攝取與體重追蹤。",
        "ADA 對中等或複雜健康狀態的長者建議 A1C <8.0%，他目前已接近目標，重點轉為避免低血糖。",
      ],
      plan: [
        "把冒冷汗的情況回報處方醫師，評估調整 sulfonylurea，不要靠多吃或少吃去抵銷。",
        "蛋白質至少 0.8 g/kg（ADA 第 13 章），並評估營養不良風險；早餐的粥加蛋或豆腐，比只喝粥好。",
        "衛教對象包含照顧者，把低血糖處理和份量做法教給女兒。",
      ],
      pitfall: "只看 A1C 想把血糖壓更低。對這位長者，飲食限制與加強治療都可能增加低血糖和體重流失。",
      src: ["ada13", "ada6", "ada8"],
    },
    {
      id: "hypo",
      tag: "胰島素・低血糖",
      title: "A1C 6.6% 看似很好，其實反覆低血糖",
      stem: "28 歲女性，第 1 型糖尿病，使用固定劑量的基礎加速效胰島素。為了控制血糖和體重，早餐常跳過、晚餐吃很少。最近一次低血糖 52 mg/dL，當時吃巧克力，20 分鐘後才緩解。",
      facts: ["162 cm／47 kg", "A1C 6.6%", "eGFR 110", "一般活動"],
      question: "輸入 A1C 後工具自動選「良好」，這個標籤符合她嗎？該怎麼處理低血糖？",
      base: { sex: "female", age: 28, height: 162, weight: 47, activityKey: "usual", bodyAdjust: "auto", a1c: 6.6, egfr: 110, glucoseKey: "good", renalTreatment: "none" },
      scenarios: [
        { label: "A1C 自動判「良好」", patch: {}, meal: "breakfast", food: "飯糰", expect: { kcal: 1850, carb: 231, protein: 93, qty: "約 0.9 顆；可改半顆或去油條" } },
        { label: "手動改「尚可」", patch: { glucoseKey: "fair" }, meal: "breakfast", food: "飯糰", expect: { kcal: 1850, carb: 208, protein: 93, qty: "約 0.9 顆；可改半顆或去油條" } },
      ],
      read: [
        "選項原文是「A1C<7 且低血糖少」，她不符合後半句。但工具依 A1C 自動帶入「良好」，要由人判斷。",
        "BMI 17.9 過輕，工具加 200 kcal，55.2×30+200≈1850 kcal，這比她現在吃的多很多，須配合胰島素調整。",
        "52 mg/dL 屬 ADA 第 2 級低血糖（<54 mg/dL）。巧克力含脂肪，會延緩血糖上升，所以緩解得慢。",
      ],
      plan: [
        "低血糖處理：意識清楚時首選葡萄糖，多數人約 15 g，15 分鐘後再測，仍低就重複。不要用高脂或高蛋白食物做初始處理。",
        "固定胰島素劑量者要維持每天相近的醣量與進食時間（ADA Rec 5.28），先把跳餐的習慣改掉。",
        "回報醫師調整胰島素；使用胰島素者都應開立升糖素，並教家人使用。留意飲酒後的延遲性低血糖。",
      ],
      pitfall: "看到低血糖就只叫她多吃，或看到醣量差 23 g 就以為改標籤能解決。根本問題是劑量和進食不匹配，還要評估她是否因怕胖而限食。",
      src: ["ada6", "ada5"],
    },
  ];

  // 正解 A–D 各 5 題；選項順序固定，方便對照紙本。
  const QUIZ = [
    { level: "基礎", stem: "男性 172 cm，本工具算出的理想體重是？", options: ["58.8 kg", "64.4 kg", "66.0 kg", "72.0 kg"], answer: 1, why: "男性 (身高−80)×0.7＝92×0.7＝64.4 kg；女性為 (身高−70)×0.6。", src: [] },
    { level: "基礎", stem: "成人 BMI 24.8，依國健署標準屬於？", options: ["過輕", "正常", "過重", "肥胖"], answer: 2, why: "過輕 <18.5；正常 18.5–<24；過重 24–<27；肥胖 ≥27。工具把過重與肥胖合併一檔，都減 250 kcal。", src: ["bmi"] },
    { level: "基礎", stem: "全穀雜糧類 1 份的營養素約為？", options: ["醣 15 g、蛋白質 2 g、70 kcal", "醣 5 g、蛋白質 1 g、25 kcal", "蛋白質 7 g、脂肪 5 g、75 kcal", "醣 12 g、蛋白質 8 g、120 kcal"], answer: 0, why: "這是全穀雜糧類的數值。B 是工具採用的蔬菜類，C 是中脂豆魚蛋肉類。", src: ["exch"] },
    { level: "基礎", stem: "中脂豆魚蛋肉類 1 份的熱量是？", options: ["25 kcal", "45 kcal", "55 kcal", "75 kcal"], answer: 3, why: "蛋白質 7 g、脂肪 5 g，共 75 kcal。低脂 55 kcal，高脂 120 kcal。", src: ["exch"] },
    { level: "基礎", stem: "意識清楚、血糖 62 mg/dL，最適當的初始處理是？", options: ["吃一片巧克力", "吃約 15 g 葡萄糖，15 分鐘後再測", "喝一杯全脂牛奶", "立刻打升糖素"], answer: 1, why: "ADA：意識清楚者首選葡萄糖，多數人約 15 g，15 分鐘後再測，仍低就重複；不要用高脂或高蛋白食物做初始處理。", src: ["ada6"] },
    { level: "基礎", stem: "對於有喝含糖飲料習慣的糖尿病個案，ADA 的建議是？", options: ["改喝果汁", "改喝運動飲料", "以水或低／無熱量飲料取代", "只要飯後喝就可以"], answer: 2, why: "Rec 5.25：以水或低／無熱量飲料取代含糖飲料，果汁也包含在內。", src: ["ada5"] },
    { level: "基礎", stem: "對許多未懷孕成人，ADA 的一般 A1C 目標是？", options: ["<7%", "<6%", "<8%", "<9%"], answer: 0, why: "Rec 6.3a：A1C <7% 適用於許多沒有嚴重低血糖的未懷孕成人。長者與複雜個案另外個別化。", src: ["ada6"] },
    { level: "基礎", stem: "KDIGO 2022 對糖尿病合併 CKD 的鈉攝取建議是？", options: ["<4 g 鈉/day", "<3.5 g 鈉/day", "<2.3 g 鈉/day", "<2 g 鈉/day"], answer: 3, why: "Rec 3.1.2：鈉 <2 g/day，相當於 <90 mmol 或食鹽 <5 g。一般糖尿病個案 ADA 則是 <2300 mg/day。", src: ["kdigo", "ada5"] },
    { level: "基礎", stem: "每日 1350 kcal、A1C 9.2%，工具估算的每日醣量是？", options: ["169 g", "152 g", "135 g", "118 g"], answer: 2, why: "A1C >8.5% 為「不佳」，醣類 40%：1350×0.40÷4＝135 g。", src: [] },
    { level: "基礎", stem: "血液透析個案的蛋白質建議是？", options: ["0.6 g/kg/day", "1.0–1.2 g/kg/day", "0.8 g/kg/day", "1.5–2.0 g/kg/day"], answer: 1, why: "KDIGO PP 3.1.2 與 ADA Rec 11.3 都是 1.0–1.2 g/kg/day。工具取 1.1 g/kg IBW。", src: ["kdigo", "ada11"] },
    { level: "高階", stem: "男性 168 cm、70 kg、eGFR 38、未透析。工具的每日蛋白質目標最接近？", options: ["49 g", "56 g", "65 g", "68 g"], answer: 0, why: "IBW 61.6 kg×0.8≈49 g。若誤用實際體重 70 kg 會得 56 g；KDIGO 允許過重者用理想體重，以免高估。", src: ["kdigo"] },
    { level: "高階", stem: "承上題，久坐且自動判過重，工具給 1300 kcal（21 kcal/kg IBW），他最近吃得少又沒力。下一步最合理的是？", options: ["照用，因為過重就該減重", "蛋白質再降到 0.6 g/kg", "醣類比例改成 40%", "評估營養狀況，必要時手動改「正常」得 1550 kcal"], answer: 3, why: "自動模式不看腎功能或食慾。手動改後約 25 kcal/kg，落在文獻常引的 CKD 25–35 kcal/kg 下緣。", src: ["kdigo", "molina"] },
    { level: "高階", stem: "關於糖尿病 CKD 未透析的蛋白質，下列何者正確？", options: ["各指引一致建議 0.6 g/kg", "KDOQI 2020 為 0.6–0.8（專家意見）；ADA 2026 與 KDIGO 2022 為 0.8，本工具用 0.8", "ADA 2026 建議 1.2 g/kg 以上", "KDIGO 2022 建議愈低愈好"], answer: 1, why: "指引間有差異。ADA 明言不建議低於 0.8 g/kg；KDIGO 也提醒過度限制可能使熱量大減。", src: ["ada11", "kdigo", "isrnm"] },
    { level: "高階", stem: "晚餐 473 kcal、主食 2.5 份、蛋白 2.5 份。工具建議蚵仔煎 0.75 盤，是被哪個條件限制？", options: ["主食份數", "蛋白質份數", "本餐熱量", "蔬菜份數"], answer: 2, why: "以份數換算 1 盤 525 kcal，473÷525≈0.9 盤，以 1/4 份捨去為 0.75 盤。主食可到 1.25 盤、蛋白可到 1.9 盤。", src: [] },
    { level: "高階", stem: "食物卡片顯示大腸煎盤粿「標示 750 kcal，依份數換算 515 kcal」。應如何處理？", options: ["回頭核對來源，再決定衛教數字", "取平均值 632 kcal", "一律採較低值", "刪除醣量欄位"], answer: 0, why: "差異 >15% 代表標示或份數至少有一個有問題。本工具未取得原始 PDF，所以只提示、不自動修正。", src: [] },
    { level: "高階", stem: "透析個案 A1C 7.2%、正在打紅血球生成素。判讀血糖控制最恰當的是？", options: ["A1C 最準確，不需其他資料", "透析者 A1C 一定偏高", "只看空腹血糖就好", "A1C 可靠度低且可能偏低，搭配血糖紀錄或 CGM"], answer: 3, why: "KDIGO：G4–G5 尤其透析者 A1C 可靠度低；貧血、輸血與紅血球生成素使其偏低。CGM 的 GMI 可作參考。", src: ["kdigo", "ada11"] },
    { level: "高階", stem: "82 歲、半年掉 4 kg、BMI 24.2、A1C 8.0%、用 sulfonylurea 且有疑似低血糖。最合理的是？", options: ["體位改「正常」、確保蛋白質 ≥0.8 g/kg，並請醫師檢視用藥", "照自動結果少吃 250 kcal", "目標改 A1C <6.5%", "以低醣飲食取代用藥"], answer: 0, why: "工具公式沒有年齡。ADA 對複雜健康狀態長者建議 A1C <8.0%，並注意營養不良風險。", src: ["ada13"] },
    { level: "高階", stem: "女性 150 cm、70 kg、臥床，工具算出 800 kcal/day。正確的理解是？", options: ["這是指引建議的減重處方", "女性最低就是 800 kcal", "BMI 高所以愈低愈好", "已落在極低熱量範圍，工具會提醒，不可直接使用，須個別評估"], answer: 3, why: "48×22−250≈800 kcal，只有 17 kcal/kg IBW。ADA：800–1000 kcal/day 僅限經挑選的個案，由受訓人員在醫療場所密切監測。工具只提醒、不改數字；ADA 也沒有訂絕對下限。", src: ["ada8"] },
    { level: "高階", stem: "第 1 型糖尿病、固定胰島素劑量、A1C 6.6% 但反覆低血糖、常跳早餐。飲食衛教的重點是？", options: ["A1C 已達標，不需調整", "每天醣量與進食時間一致，並請醫師檢視劑量", "把早餐醣量全部移到晚餐", "完全不吃醣類"], answer: 1, why: "ADA Rec 5.28：固定胰島素劑量者應維持一致的醣量與時間。工具的「良好」只看 A1C 帶入，要人工判斷低血糖。", src: ["ada5", "ada6"] },
    { level: "高階", stem: "國健署代換表註明，糖尿病或低蛋白飲食計算主食蛋白質時，米食與麵食分別以幾公克計？本工具又如何處理？", options: ["都是 2 g；工具相同", "米 2.5 g、麵 1.5 g；工具有區分", "米 1.5 g、麵 2.5 g；工具一律以 2 g 計", "都不計蛋白質"], answer: 2, why: "工具不分米麵，一律 2 g。腎病個案若以麵食為主，蛋白質會略為低估，需由營養師校正。", src: ["exch"] },
  ];

  const MAP = {
    center: ["糖尿病飲食衛教", "評估→計算→代換→追蹤"],
    branches: [
      { title: "1 先評估", color: "#16736f", leaves: ["身高、體重、近期體重變化", "A1C 加低血糖紀錄", "eGFR、是否透析", "用藥：胰島素、sulfonylurea", "平日活動，不是週末活動", "飲食習慣與誰準備三餐"] },
      { title: "2 算熱量", color: "#a65222", leaves: ["男 IBW＝(身高−80)×0.7", "女 IBW＝(身高−70)×0.6", "臥床 22／久坐 25／一般 30／中高 35 kcal/kg", "過輕 +200；過重、肥胖 −250", "BMI 切點 18.5／24／27", "熱量偏低會提醒；年齡不進公式"] },
      { title: "3 分配營養素", color: "#3a8f68", leaves: ["醣類：良好 50%、尚可 45%、不佳 40%（起始值）", "ADA：沒有理想比例", "蛋白質：一般 20% 熱量", "CKD G3–G5：0.8 g/kg IBW", "透析：1.0–1.2 g/kg，工具取 1.1", "高品質高纖醣，纖維 ≥14 g/1000 kcal"] },
      { title: "4 排三餐份數", color: "#b8860b", leaves: ["起始 25／37.5／37.5", "血糖不佳 30／35／35，降晚餐負荷", "中高活動 30／40／30", "全穀：醣 15 g、蛋白 2 g、70 kcal", "中脂豆魚蛋肉：蛋白 7 g、75 kcal", "水果 1 份：主食減 1 份"] },
      { title: "5 外食代換", color: "#b94d44", leaves: ["份量＝主食、蛋白、熱量取最小", "以 1/4 份捨去，偏保守", "油脂超量另外提醒", "熱量差異 >15% 要核對來源", "換掉含糖飲料，湯汁少喝", "一般鈉 <2300 mg；CKD <2 g"] },
      { title: "6 特殊狀況", color: "#5b4b9a", leaves: ["低血糖：葡萄糖 15 g，15 分鐘再測", "固定胰島素：醣量與時間一致", "長者：A1C <8.0%（複雜者），防營養不良", "透析：A1C 不可靠，看血糖或 CGM", "孕期、未滿 18 歲：不適用本工具公式", "藥物與低血糖問題回報處方醫師"] },
    ],
  };

  const api = { SOURCES, CASES, QUIZ, MAP };
  if (typeof module === "object" && module.exports) module.exports = api;
  globalThis.DMTeachContent = api;
})();
