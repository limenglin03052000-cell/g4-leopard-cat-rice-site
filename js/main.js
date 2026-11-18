/* =========================================================
   第四組「飯碗裡的石虎足跡」互動元件
   每個元件都會先檢查頁面上有沒有對應的區塊，沒有就跳過，
   所以所有頁面可以共用這一個檔案。
   ========================================================= */

function loadList(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; }
}
function saveList(key, list) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) { /* 不能儲存時只顯示在畫面上 */ }
}
function pawHTML(n) { var s = ''; for (var i = 0; i < n; i++) s += '<span class="paw" aria-hidden="true"></span>'; return s; }

/* ---------- 1. 石虎 vs 家貓：找特徵（序曲）---------- */
var spot = document.querySelector('.spot-list');
if (spot) {
  var answer = document.getElementById('spot-answer');
  spot.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () {
      spot.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      answer.innerHTML = '<b>' + b.dataset.title + '</b>：' + b.dataset.answer;
    });
  });
}

/* ---------- 2. 翻牌卡（轉折：四個危機）---------- */
document.querySelectorAll('.flip').forEach(function (card) {
  card.addEventListener('click', function () {
    var flipped = card.classList.toggle('is-flipped');
    card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
  });
});

/* ---------- 3. 老鼠藥的連鎖反應（轉折）---------- */
var chain = document.getElementById('chain');
if (chain) {
  var nodes = chain.querySelectorAll('.chain-node');
  var chainText = document.getElementById('chain-text');
  var nextBtn = document.getElementById('chain-next');
  var resetBtn = document.getElementById('chain-reset');
  var TEXTS = [
    '農地為了保護收成，撒下了老鼠藥。',
    '老鼠吃了毒餌，行動變得很慢。',
    '晚上出來覓食的石虎，抓到這隻跑不快的老鼠。',
    '毒素跟著進入石虎的身體——這就是「二次毒害」。',
    '如果不用老鼠藥呢？石虎就是農田裡最好的捕鼠高手，稻田和石虎都安全。'
  ];
  var ci = -1;
  function stepChain() {
    ci++;
    if (ci < nodes.length - 1) nodes[ci].classList.add('lit');
    else nodes.forEach(function (n, j) { n.classList.remove('lit'); if (j === nodes.length - 1) n.classList.add('good'); });
    chainText.textContent = TEXTS[ci];
    nextBtn.disabled = ci >= TEXTS.length - 1;
  }
  nextBtn.addEventListener('click', stepChain);
  resetBtn.addEventListener('click', function () {
    ci = -1;
    nodes.forEach(function (n) { n.classList.remove('lit', 'good'); });
    chainText.textContent = '按「下一步」，看看老鼠藥會跑到哪裡去。';
    nextBtn.disabled = false;
  });
}

/* ---------- 4. 田埂今昔（轉折）---------- */
var ridge = document.querySelector('.ridge');
if (ridge) {
  var ridgeText = document.getElementById('ridge-text');
  document.querySelectorAll('.toggle button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.toggle button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var conv = b.dataset.mode === 'conv';
      ridge.classList.toggle('is-conv', conv);
      ridgeText.textContent = conv
        ? '慣行：田埂的草除得乾乾淨淨、撒藥。石虎走在上面，沒有地方躲，也容易吃到中毒的老鼠。'
        : '友善：田埂留草、不用除草劑和毒餌。草叢是石虎的走廊，老鼠也就交給石虎來抓。';
    });
  });
}

/* ---------- 5. 如果我是農友：生態服務給付（共好）---------- */
/* 金額依南投生態服務給付說明：農地每公頃每年 2 萬元、拍到石虎加 1 萬元、社區巡守每年 6 萬元 */
var payForm = document.getElementById('pay');
if (payForm) {
  function updatePay() {
    var ha = Math.max(0, parseFloat(document.getElementById('pay-ha').value) || 0);
    var cat = document.getElementById('pay-cat').checked;
    var total = ha * 20000 + (cat ? 10000 : 0);
    document.getElementById('pay-total').textContent = 'NT$ ' + Math.round(total).toLocaleString('zh-TW');
  }
  payForm.addEventListener('input', updatePay);
  updatePay();
}

/* ---------- 6. 紅外線自動相機（共好）---------- */
var cam = document.getElementById('cam');
if (cam) {
  /* 照片都是示意照（動物園或外地拍攝），請換成取得授權的真實自動相機畫面 */
  var FRAMES = [
    { img: 'images/leopard-cat-zoo.jpg', alt: '豹貓的黑白畫面', cap: '石虎來了！夜裡到田邊抓老鼠。（示意照：日本動物園的豹貓）', time: '02:14' },
    { img: 'images/masked-palm-civet.jpg', alt: '白鼻心的黑白畫面', cap: '是白鼻心，晚上出來找食物。（示意照：臺北市立動物園）', time: '23:41' },
    { img: 'images/cattle-egret.jpg', alt: '鷺鷥跟在耕田機後面的黑白畫面', cap: '白天換鷺鷥來田裡找蟲吃。（示意照：攝於印度）', time: '09:05' },
    { img: '', alt: '', cap: '風吹草動，什麼都沒拍到——這也是監測的日常。', time: '04:30' }
  ];
  var camScreen = document.getElementById('cam-screen');
  var capEl = document.getElementById('cam-caption');
  var countEl = document.getElementById('cam-count');
  var shots = 0, last = -1;
  document.getElementById('cam-btn').addEventListener('click', function () {
    var k;
    do { k = Math.floor(Math.random() * FRAMES.length); } while (k === last);
    last = k;
    var f = FRAMES[k];
    shots++;
    camScreen.classList.remove('cam-flash');
    void camScreen.offsetWidth;
    camScreen.classList.add('cam-flash');
    camScreen.innerHTML = (f.img ? '<img src="' + f.img + '" alt="' + f.alt + '">' : '<p class="cam-empty">（空白畫面）</p>') +
      '<span class="rec">● IR</span><span class="stamp">CAM-01　2026-__-__　' + f.time + '</span>';
    capEl.textContent = f.cap;
    countEl.textContent = '已觸發 ' + shots + ' 次';
  });
}

/* ---------- 7. 餐桌上的選擇題（行動）---------- */
var choices = document.querySelectorAll('.choice');
if (choices.length) {
  var scoreEl = document.getElementById('choice-score');
  function updateScore() {
    var good = document.querySelectorAll('.choice-opts button.best[aria-pressed="true"]').length;
    var done = document.querySelectorAll('.choice-opts button[aria-pressed="true"]').length;
    scoreEl.innerHTML = done === 0 ? '還沒作答' :
      '你留下了 ' + good + ' 個石虎腳印 ' + pawHTML(good) + (done === choices.length ? (good === choices.length ? '　全部都是友善選擇！' : '　再想想其他題？') : '');
  }
  choices.forEach(function (c) {
    var feed = c.querySelector('.choice-feed');
    c.querySelectorAll('.choice-opts button').forEach(function (b) {
      b.addEventListener('click', function () {
        c.querySelectorAll('.choice-opts button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        feed.textContent = b.dataset.feed;
        updateScore();
      });
    });
  });
  updateScore();
}

/* ---------- 8. 留下你的石虎腳印（行動）---------- */
/* 只存在這個瀏覽器。要全班共享，請改用 Google 表單嵌入。 */
var pawForm = document.getElementById('paw-form');
if (pawForm) {
  var KEY = 'g4-paws';
  var wall = document.getElementById('paw-wall');
  var samples = [
    { name: '策展小組', text: '我會選購有友善石虎標章的米' },
    { name: '示範腳印', text: '我會牽好家裡的狗，不讓牠在淺山亂跑' }
  ];
  var mine = loadList(KEY);
  function render() {
    wall.innerHTML = '';
    mine.concat(samples).forEach(function (p) {
      var li = document.createElement('li');
      var b = document.createElement('b');
      b.innerHTML = pawHTML(1) + ' ';
      b.appendChild(document.createTextNode(p.name));
      li.appendChild(b);
      li.appendChild(document.createTextNode(p.text));
      wall.appendChild(li);
    });
  }
  pawForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var c = pawForm.querySelector('input[name="pledge"]:checked');
    var msg = document.getElementById('paw-msg');
    if (!c) { msg.textContent = '請先選一個承諾喔！'; return; }
    var name = document.getElementById('paw-name').value.trim() || '一位朋友';
    mine.unshift({ name: name.slice(0, 20), text: c.value });
    saveList(KEY, mine);
    render();
    pawForm.reset();
    msg.textContent = '你的石虎腳印蓋好了！';
  });
  render();
}
