import type { ThinkUpProject } from "../types";

export const SEED_PROJECTS: ThinkUpProject[] = [
  {
    id: "campus-food-waste",
    topic: "校園食物浪費減量與剩食共享機制",
    initialIdea:
      "我覺得學生餐廳打烊前的剩食其實很多，但如果只靠校內社團手動媒合，資訊更新太慢，大家反而不會去領取。",
    ideaArchived: true,
    currentStep: 2,
    statusLabel: "反思提問中",
    statusTone: "primary",
    cardSummary: "已封存假設，持續進行反思與來源查核",
    updatedAt: "2026-12-15T18:30:00Z",
    step2Questions: [
      {
        id: "q-1",
        question: "如果資訊已經即時更新，學生真的願意來領取嗎？",
        hint: "你將原因歸結於「資訊更新太慢」。試著思考晚間 8 點後，除了資訊落差，還有哪些時間、動線或心理門檻會影響學生的實際行動？",
        answer:
          "除了資訊太慢，晚間宿舍離學餐較遠，而且現場排隊領「剩食」可能會讓部分同學覺得尷尬。",
        chips: [
          {
            label: "動線成本",
            angle: "動線與時間成本：學生晚間下課後多半已返回宿舍。",
          },
          {
            label: "心理門檻",
            angle: "心理與社交標籤：匿名取餐機制或許能降低標籤感。",
          },
          {
            label: "衛生信任",
            angle: "衛生信任：食物保存時間與溫度標示是否清楚？",
          },
        ],
      },
      {
        id: "q-2",
        question: "若食物保存超過兩小時或發生食安爭議，責任該如何界定？",
        hint: "站在學餐攤商與校方的角度思考：除了減少廚餘，他們在提供打烊剩食時最擔心的風險與成本是什麼？",
        answer:
          "需要明確標示熟食保存截止時間，並事先與攤商協議免責及衛生巡檢分工。",
        chips: [
          {
            label: "攤商誘因",
            angle: "攤商端成本：額外分裝與清潔人力是否會造成負擔？",
          },
          {
            label: "食安法規",
            angle: "食安責任：熱藏溫度與供餐時間必須有明確紀錄。",
          },
          {
            label: "維護機制",
            angle: "空間管理：保溫櫃需由值班同學定時清潔與下架。",
          },
        ],
      },
    ],
    step3Summary:
      "你成功補上了「動線距離」與「社交尷尬」兩個關鍵變數。AI 不會直接幫你決定方案，但你可以挑選想進一步驗證的研究切角：",
    step3Angles: [
      {
        id: "angle-a",
        tag: "切角 A · 行為實驗設計",
        description:
          "比較「宿舍區匿名保溫櫃自取」與「學餐現場折價領取」的學生使用意願差異。",
        selected: true,
      },
      {
        id: "angle-b",
        tag: "切角 B · 供給端誘因訪談",
        description:
          "學餐攤商在打烊前最在意的成本是什麼？食安責任歸屬該如何界定？",
        selected: false,
      },
    ],
    step4Claims: [
      {
        id: "claim-1",
        sourceLabel: "衛福部食安指引",
        claim:
          "熟食置於 60°C 以上保溫櫃，安全供餐上限為 2 小時，須明確標示領取截止時間。",
        verified: true,
        aiGuide: "已對照衛福部食藥署《食品良好衛生規範準則》熱藏溫度與保存時限條文。",
      },
      {
        id: "claim-2",
        sourceLabel: "AI 推估數據",
        claim:
          "晚間 8 點後宿舍區學生人流佔全校 65%，建議優先設點於男一舍與女二舍交誼廳。",
        verified: false,
      },
    ],
    step5Metrics: {
      selfRatio: 72,
      aiRatio: 28,
      summary: "核心假設與食安查核均由你主導完成，AI 僅協助拓展實驗設計角度。",
      skills: {
        questionDepth: 85,
        factCheckRigor: 80,
        multiPerspective: 82,
        problemDecomposition: 78,
      },
    },
    step6Quiz: {
      question:
        "AI 建議在宿舍區設「匿名保溫櫃」，但你查核後發現攤商最在意食安責任。決定方案前，最關鍵的驗證步驟是？",
      options: [
        {
          id: "opt-1",
          text: "直接採納 AI 建議，因為匿名取餐能解決學生心理門檻",
          isCorrect: false,
        },
        {
          id: "opt-2",
          text: "先界定食物保存時限與攤商免責條款，再測試取餐意願",
          isCorrect: true,
        },
        {
          id: "opt-3",
          text: "請 AI 再生成 5 個替代方案，挑選字數最完整的版本",
          isCorrect: false,
        },
        {
          id: "opt-4",
          text: "先做學生問卷就好，攤商端的法規限制之後再處理",
          isCorrect: false,
        },
      ],
      selectedOptionId: "opt-2",
      correctFeedback:
        "你沒有盲從 AI 的「匿名取餐」點子，而是把自己的食安查核納入決策前提，這代表你有保持獨立判斷！",
      incorrectFeedback:
        "如果忽略了攤商最在意的食安與責任界定，方案可能無法真正落地喔。",
      synthesisPrompt: "哪一部分是你自己發現的，哪一部分是 AI 協助延伸的？",
      synthesisAnswer:
        "「資訊更新慢與取餐尷尬」是我觀察到的核心問題；AI 協助我把解法延伸成保溫櫃實驗，最後我再補上食安時限的查核。",
      completed: false,
      finalScore: 78,
    },
  },
  {
    id: "smart-campus-energy",
    topic: "智慧校園永續能源專題",
    initialIdea:
      "教學大樓冷氣常在沒課時段持續運轉，我認為裝設人體感測器自動斷電就能大幅降低尖峰用電。",
    ideaArchived: true,
    currentStep: 2,
    statusLabel: "思考提問中",
    statusTone: "primary",
    cardSummary: "待回答 2 個引導提問，尚未呼叫 AI",
    updatedAt: "2026-12-15T14:15:00Z",
    step2Questions: [
      {
        id: "energy-q-1",
        question: "教室短期空堂若頻繁斷電重啟，壓縮機反而更耗電嗎？",
        hint: "思考大型中央空調與分離式冷氣的啟動負載差異，以及課表空堂時間長度對節能效果的影響。",
        answer: "",
        chips: [
          {
            label: "設備特性",
            angle: "冷氣重啟耗能：15 分鐘短暫下課斷電可能反而增加啟動電流。",
          },
          {
            label: "課表連動",
            angle: "排課資料整合：直接串接教務處空堂時段是否比感測器更準確？",
          },
          {
            label: "空間體感",
            angle: "舒適度門檻：重新降溫需要時間，下一堂課師生是否會不適？",
          },
        ],
      },
      {
        id: "energy-q-2",
        question: "除了教室冷氣，校園尖峰用電還有哪個被忽略的熱點？",
        hint: "盤點圖書館、實驗室或宿舍區的用電曲線，看看是否真的來自空堂教室。",
        answer: "",
        chips: [
          {
            label: "實驗儀器",
            angle: "實驗室長時運轉設備可能是基本負載主因。",
          },
          {
            label: "尖峰時段",
            angle: "需確認台電契約容量超約通常發生在幾點。",
          },
        ],
      },
    ],
    step3Summary: "回答完成上方 2 個反問後，AI 將協助展開具體的實測與成本分析切角。",
    step3Angles: [
      {
        id: "energy-a",
        tag: "切角 A · 課表連動調度",
        description: "比較「教務排課系統連動預冷」與「純紅外線感測器」的節電曲線與設備壽命。",
        selected: true,
      },
      {
        id: "energy-b",
        tag: "切角 B · 尖峰電表盤點",
        description: "向總務處取得近三個月各棟大樓分時電表紀錄，驗證空堂耗電佔比。",
        selected: false,
      },
    ],
    step4Claims: [
      {
        id: "energy-c1",
        sourceLabel: "能源局節能技術手冊",
        claim: "變頻空調短時間離開（30 分鐘內）調高溫度設定通常比完全關機重開更省電。",
        verified: false,
      },
      {
        id: "energy-c2",
        sourceLabel: "AI 推估數據",
        claim: "校園教室空堂冷氣未關約佔全校空調浪費電量的 28%。",
        verified: false,
      },
    ],
    step5Metrics: {
      selfRatio: 84,
      aiRatio: 16,
      summary: "目前仍處於獨立提問思考階段，尚未過度依賴 AI 生成方案。",
      skills: {
        questionDepth: 76,
        factCheckRigor: 64,
        multiPerspective: 72,
        problemDecomposition: 75,
      },
    },
    step6Quiz: {
      question: "在推動教室感測器自動斷電前，最應該先向總務處或設備組確認哪一件事？",
      options: [
        { id: "e-1", text: "直接購買市面上最便宜的紅外線感測器進行全棟安裝", isCorrect: false },
        { id: "e-2", text: "先調閱分時電表與空調型號，確認頻繁啟停對能耗的影響", isCorrect: true },
        { id: "e-3", text: "請 AI 寫一份自動節能 30% 的結案報告", isCorrect: false },
        { id: "e-4", text: "只詢問學生對教室溫度的主觀感受", isCorrect: false },
      ],
      selectedOptionId: null,
      correctFeedback: "太棒了！先以分時電表與設備特性驗證假設，才不會做出越改越耗電的方案。",
      incorrectFeedback: "忽略設備物理特性與實際電表數據，可能會造成投資浪費甚至反效果。",
      synthesisPrompt: "哪一部分是你自己發現的，哪一部分是 AI 協助延伸的？",
      synthesisAnswer: "",
      completed: false,
      finalScore: 0,
    },
  },
  {
    id: "senior-digital-divide",
    topic: "銀髮族數位落差田野調查",
    initialIdea:
      "長輩不常用線上掛號與行動支付，主要是因為手機介面字太小、按鈕設計不夠直覺。",
    ideaArchived: true,
    currentStep: 4,
    statusLabel: "待查核確認",
    statusTone: "warning",
    cardSummary: "AI 提供 3 筆研究數據，需核對原始來源",
    updatedAt: "2026-12-14T10:00:00Z",
    step2Questions: [
      {
        id: "senior-q-1",
        question: "如果把介面字體放大兩倍，長輩就會放心使用行動支付嗎？",
        hint: "除了視覺操作難度，思考長輩對於「按錯扣款」與「網路詐騙」的心理恐懼從何而來。",
        answer: "許多長輩其實看得清楚按鈕，但害怕不小心按錯轉帳或遇到詐騙簡訊，寧願去現場排隊。",
        chips: [
          { label: "信任焦慮", angle: "金融安全焦慮：害怕操作失誤無法撤回。" },
          { label: "人際互動", angle: "臨櫃習慣：去診所或銀行也是長輩日常社交的一部分。" },
        ],
      },
      {
        id: "senior-q-2",
        question: "社區據點的陪學志工，通常在長輩卡關的哪個步驟最常介入？",
        hint: "回想或訪談社區大學志工，觀察是密碼驗證、簡訊 OTP，還是帳號綁定最容易中斷。",
        answer: "多半卡在收簡訊驗證碼（OTP）與忘記密碼後的重設流程。",
        chips: [
          { label: "驗證流程", angle: "跨 App 切換輸入驗證碼對高齡者認知負荷極高。" },
        ],
      },
    ],
    step3Summary: "你精準指出「金融安全焦慮」與「OTP 切換斷點」，以下為延伸田野研究切角：",
    step3Angles: [
      {
        id: "senior-a",
        tag: "切角 A · 防呆與試錯空間",
        description: "設計「模擬練習沙盒」，讓長輩在不綁定真實金融卡的情況下練習掛號與付款流程。",
        selected: true,
      },
      {
        id: "senior-b",
        tag: "切角 B · 代際共學訪談",
        description: "訪談 6 位社區長輩與家屬，紀錄在驗證碼步驟中實際卡關的對話語錄。",
        selected: true,
      },
    ],
    step4Claims: [
      {
        id: "senior-c1",
        sourceLabel: "數位發展部調查",
        claim: "臺灣 65 歲以上長者行動上網率已超過 70%，但線上金融服務使用率仍顯著低於年輕族群。",
        verified: true,
        aiGuide: "已核對數發部《數位近用調查報告》高齡組別統計表。",
      },
      {
        id: "senior-c2",
        sourceLabel: "AI 推估數據",
        claim: "約 74% 的高齡者因曾聽聞親友遭遇簡訊詐騙而拒絕綁定行動支付。",
        verified: false,
      },
      {
        id: "senior-c3",
        sourceLabel: "AI 推估數據",
        claim: "將 OTP 驗證時限由 60 秒延長至 180 秒可減少 45% 的高齡操作失敗率。",
        verified: false,
      },
    ],
    step5Metrics: {
      selfRatio: 68,
      aiRatio: 32,
      summary: "田野觀察切角由你主導，目前尚有 2 筆 AI 推估比例待訪談實證確認。",
      skills: {
        questionDepth: 84,
        factCheckRigor: 66,
        multiPerspective: 86,
        problemDecomposition: 80,
      },
    },
    step6Quiz: {
      question: "AI 提出「74% 長輩因詐騙恐懼拒絕行動支付」這項數據，你在寫進報告前應該怎麼做？",
      options: [
        { id: "s-1", text: "直接引用該數字，因為聽起來非常符合直覺", isCorrect: false },
        { id: "s-2", text: "標註為待查核假設，改以實際田野訪談與官方調查數據佐證", isCorrect: true },
        { id: "s-3", text: "把 74% 改成 80% 讓論點更有說服力", isCorrect: false },
        { id: "s-4", text: "請 AI 再生成另一組數據覆蓋原本的數字", isCorrect: false },
      ],
      selectedOptionId: null,
      correctFeedback: "正確！AI 生成的量化百分比常是推估結果，必須經由原始統計或田野訪談確認。",
      incorrectFeedback: "未經查證直接引用 AI 推估的百分比，會嚴重影響研究可信度。",
      synthesisPrompt: "哪一部分是你自己發現的，哪一部分是 AI 協助延伸的？",
      synthesisAnswer: "",
      completed: false,
      finalScore: 0,
    },
  },
  {
    id: "short-video-attention",
    topic: "短影音演算法對注意力影響",
    initialIdea:
      "每天滑短影音超過兩小時的同學，在閱讀長篇文章時更容易感到焦躁、無法專心超過五分鐘。",
    ideaArchived: true,
    currentStep: 6,
    statusLabel: "問答檢核 92%",
    statusTone: "success",
    cardSummary: "已完成思考分析與獨立理解檢核",
    updatedAt: "2026-12-12T09:40:00Z",
    step2Questions: [
      {
        id: "sv-q-1",
        question: "注意力下降究竟是短影音造成的，還是原本就疲憊的人才去滑短影音？",
        hint: "區分「因果關係」與「相關性」：思考睡眠不足、課業壓力等混淆變數。",
        answer: "高壓或熬夜的同學可能同時出現專注力下降與依賴短影音舒壓，不能單純歸因於平台。",
        chips: [
          { label: "因果辨析", angle: "反向因果或第三變數（如睡眠時數）干擾。" },
        ],
      },
      {
        id: "sv-q-2",
        question: "要如何客觀測量「專注力」，而不只依賴同學的主觀自評？",
        hint: "思考閱讀測驗時間、回視次數或番茄鐘中斷次數等可量化的實驗設計。",
        answer: "設計 10 分鐘長文閱讀與理解小測驗，對照組與實驗組比較完成率與干擾次數。",
        chips: [
          { label: "實驗設計", angle: "採用標準化閱讀理解題與切換視窗次數紀錄。" },
        ],
      },
    ],
    step3Summary: "你成功抓出因果混淆變數並設計客觀實驗指標，表現優異！",
    step3Angles: [
      {
        id: "sv-a",
        tag: "切角 A · 隨機分組閱讀實驗",
        description: "將受試者隨機分為「睡前觀看 20 分鐘短影音」與「紙本閱讀」兩組，隔日測量長文理解速度。",
        selected: true,
      },
      {
        id: "sv-b",
        tag: "切角 B · 螢幕使用時間日誌",
        description: "搭配手機螢幕使用時間截圖，避免受試者低估自身滑手機時長。",
        selected: true,
      },
    ],
    step4Claims: [
      {
        id: "sv-c1",
        sourceLabel: "認知心理學期刊文獻",
        claim: "高頻率任務切換與即時回饋刺激會顯著增加後續持續性專注任務的認知疲勞感。",
        verified: true,
        aiGuide: "已核對期刊文獻摘要與實驗方法章節。",
      },
      {
        id: "sv-c2",
        sourceLabel: "校內試測紀錄",
        claim: "受試者主觀填寫的使用時間平均比手機系統紀錄少 35%。",
        verified: true,
        aiGuide: "已由 12 位試測同學的手機螢幕紀錄截圖交叉核對確認。",
      },
    ],
    step5Metrics: {
      selfRatio: 79,
      aiRatio: 21,
      summary: "你主動辨識出因果混淆變數並完成雙重來源查核，具備高度獨立研究思辨力。",
      skills: {
        questionDepth: 92,
        factCheckRigor: 90,
        multiPerspective: 88,
        problemDecomposition: 91,
      },
    },
    step6Quiz: {
      question: "實驗發現每天滑短影音 3 小時的同學閱讀分數較低，要證明「因果關係」最關鍵的做法是？",
      options: [
        { id: "sv-1", text: "擴大問卷發放人數到 500 人", isCorrect: false },
        { id: "sv-2", text: "控制睡眠時數並進行隨機分組前後測對照", isCorrect: true },
        { id: "sv-3", text: "訪談幾位老師對學生專注力的看法", isCorrect: false },
        { id: "sv-4", text: "直接下結論短影音會永久損害記憶力", isCorrect: false },
      ],
      selectedOptionId: "sv-2",
      correctFeedback: "精準判斷！隨機分組與控制混淆變數是區分相關性與因果性的核心原則。",
      incorrectFeedback: "樣本數增加或主觀訪談仍無法解決混淆變數問題喔。",
      synthesisPrompt: "哪一部分是你自己發現的，哪一部分是 AI 協助延伸的？",
      synthesisAnswer:
        "「因果混淆與主觀自評偏差」是我自己先察覺的問題；AI 協助我把手機螢幕時間截圖整合進實驗控制組設計。",
      completed: true,
      finalScore: 92,
      evaluationFeedback: "清楚界定自身原創洞察與 AI 工具性輔助，自主思考比重極高！",
    },
  },
];
