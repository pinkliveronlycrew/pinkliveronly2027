/* ==========================================================
   粉肝校慶萬遊會｜網站內容設定檔
   平常要更新網站，只需要改這一個檔案。

   修改小提醒：
   ・只改引號「' '」裡面的文字，引號和逗號要留著
   ・/ * 到 * / 之間、以及 // 後面的文字是說明，不會出現在網頁上
   ========================================================== */

const SITE = {

  /* ---------- 報名與購票按鈕 ----------
     status 只能填這三種：'尚未開放'、'開放中'、'已截止'
     url    貼上應援科技的活動網址
     note   按鈕下方的小字；留空 '' 就會直接顯示 status
            例：note: '7/1 12:00 開放'
     ※ 就算寫了「開放中」，沒有貼網址的話按鈕仍然不能點 */
  signup: { label: '社團報名', status: '尚未開放', url: '', note: '' },
  ticket: { label: '購買門票', status: '尚未開放', url: '', note: '' },

  /* ---------- 示範內容 ----------
     true  ＝ 還沒有資料的頁面，先顯示 [社團名稱] 這類示範格子
     false ＝ 還沒有資料的頁面，改為顯示「準備中」
     */
  demo: false,

  /* ---------- 社群連結 ----------
     要增加其他社群，複製一行再改文字和網址 */
  sns: [
    { name: '@Pinkliver_only', type: 'x', url: 'https://x.com/Pinkliver_only' },
    { name: '@pinkliver_only_crew', type: 'plurk', url: 'https://www.plurk.com/pinkliver_only_crew' },
  ],

  /* ---------- 角色 ----------
     img 是頭像，stand 是開場立繪的兩個表情。換高解析度圖時，用同樣的檔名蓋掉就好，這裡不用改 */
  characters: {
    awan:     { name: '阿萬',    img: 'images/characters/awan.png', stand: ['images/stand/awan-1.png', 'images/stand/awan-2.png'] },
    baozitou: { name: '豹子頭',  img: 'images/characters/baozitou.png', stand: ['images/stand/baozitou-1.png', 'images/stand/baozitou-2.png'] },
    waha:     { name: '瓦哈哈',   img: 'images/characters/waha.png', stand: ['images/stand/waha-1.png', 'images/stand/waha-2.png'] },
    maoxiaqu: { name: '貓下去',  img: 'images/characters/maoxiaqu.png', stand: ['images/stand/maoxiaqu-1.png', 'images/stand/maoxiaqu-2.png'] },
    sukiya:   { name: 'Sukiya',  img: 'images/characters/sukiya.png', stand: ['images/stand/sukiya-1.png', 'images/stand/sukiya-2.png'] },
    matsuko:  { name: 'Matsuko', img: 'images/characters/matsuko.png', stand: ['images/stand/matsuko-1.png', 'images/stand/matsuko-2.png'] },
  },

  /* ---------- 開場對話 ----------
     who 填上面角色的英文代號，text 是台詞（建議 40 字以內）
     face 是表情：'1' 或 '2' 固定一種，'1>2' 是說完後換成第二種表情
     voice 是出場時的音效，不要聲音就把 , voice: '…' 這一段刪掉
     lines 可以自由增加或刪減；最後一句說完會跳出 WILL YOU ATTEND? */
  opening: {
    bgm: 'audio/bgm.mp3',   // 開場背景音樂（目前是暫用的原創曲），例如 'audio/bgm.mp3'；留空 '' 就沒有音樂
    lines: [
      { who: 'baozitou', face: '1>2', text: 'YO～那邊那位同學，你是不是在找校門？', voice: 'audio/baozitou.mp3' },
      { who: 'maoxiaqu', face: '1>2', text: '嗯？這個眼神...根據我的推理，是粉肝沒錯！', voice: 'audio/maoxiaqu.mp3' },
      { who: 'waha',     face: '1>2', text: '西西，來都來了，別想逃喔～', voice: 'audio/waha.mp3' },
      { who: 'matsuko',  face: '1>2', text: '不要管那個怪人，跟著我們走就對了！', voice: 'audio/matsuko.mp3' },
      { who: 'awan',     face: '1',   text: '同學你好！你也是來參加校慶的嗎？', voice: 'audio/awan.mp3' },
    ],
    yes:   { button: '當然要！',   who: 'awan',   face: '2',   text: '太好了！校門在這邊，跟我來！', voice: 'audio/awan-yes.mp3' },
    maybe: { button: '我再想想',   who: 'sukiya', face: '1>2', text: '沒關係，先進來逛逛再決定也可以喔！', voice: 'audio/sukiya.mp3' },
  },

  /* ---------- 活動規範（第一節） ----------
     title 是分類名稱，items 是這個分類底下的每一條規範，會自動加上 1. 2. 3. 編號
     範例：
     { title: '攤位規範', items: ['第一條規範', '第二條規範'] }, */
  rules: [
  ],

  /* ---------- 社團名單 ----------
     img 留空 '' 會顯示社團名稱的第一個字；url 可以不填
     範例：
     { booth: 'A01', name: '社團名稱', img: 'images/circles/a01.jpg', url: 'https://x.com/…' }, */
  circles: [
  ],

  /* ---------- 特別企劃 ----------
     範例：
     { time: '13:00～13:30', name: '活動名稱', text: '活動說明', img: 'images/events/01.jpg' }, */
  events: [
  ],

  /* ---------- 大會商品 ----------
     範例：
     { name: '商品名稱', price: '350', img: 'images/goods/01.jpg' }, */
  goods: [
  ],

  /* ---------- 常見問題 ----------
     a 留空 '' 的題目，demo 為 false 時不會顯示在網頁上 */
  faq: [
    { q: '手作類擺攤規範？', a: '根據「厭世醫師阿萬二創規範」，立體物不得販售。若希望報名純展示、贈物的攤位，可於報名時透過備註說明，提供肝連會審核評估。' },
    { q: '未成年可否報攤？', a: '未滿十八歲社團負責人，需取得法定代理人（依法有代理權之監護人）同意，方可進行報名。' },
    { q: '紅白塑膠袋壓克力片片＆ARES老師繪製的主視覺透卡會再復刻嗎？', a: '剩餘紅白塑膠壓克力＋片片可能作為特別禮發放，但透卡不會再印製。' },
    { q: '本次 ONLY 是否有 Coser 的活動，或是 Coser 的空間？', a: '本次活動的 Cosplay 資格將採登記制，亦會規劃給 Coser 的更衣室等空間。' },
    { q: '有創作規範（含 CP 向）、CP 向分區的規範嗎？', a: '請先詳閱「厭世醫師阿萬二創規範」，活動會盡量按照有無 CP＆CP 向分區。' },
    { q: '會設置阿邁拍照區嗎？', a: '本次大會攤預計會設置阿邁拍照區🧡歡迎粉肝們來場拍攝！拍照時請注意自身物品保管安全～' },
    { q: '會出合本或場刊嗎？', a: '目前沒有合本的規劃，但會有企劃週邊商品販售，敬請期待大會公告！' },
    { q: '週邊是否會開網路通販？', a: '將依據現場餘量另行公告📣' },
    { q: '大會攤是否可以開放寄攤售物？', a: '因大會攤空間不足與財務管理風險的考量，未開放寄售物品。' },
  ],
};
