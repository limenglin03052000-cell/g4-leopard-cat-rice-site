/* =========================================================
   第四組「飯碗裡的石虎足跡」互動元件
   每個元件都會先檢查頁面上有沒有對應的區塊，沒有就跳過，
   所以所有頁面可以共用這一個檔案。
   ========================================================= */

function loadList(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list)
      ? list.filter(
          (x) => typeof x?.name === "string" && typeof x.text === "string",
        )
      : [];
  } catch (e) {
    return [];
  }
}
function saveList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
    return true;
  } catch (e) {
    /* 不能儲存時只顯示在畫面上 */
  }
}
function pawHTML(n) {
  var s = "";
  for (var i = 0; i < n; i++)
    s += '<span class="paw" aria-hidden="true"></span>';
  return s;
}

/* ---------- 1. 石虎 vs 家貓：找特徵（序曲）---------- */
var spot = document.querySelector(".spot-list");
if (spot) {
  var answer = document.getElementById("spot-answer");
  spot.querySelectorAll("button").forEach(function (b) {
    b.addEventListener("click", function () {
      spot.querySelectorAll("button").forEach(function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      answer.innerHTML = "<b>" + b.dataset.title + "</b>：" + b.dataset.answer;
    });
  });
}

/* ---------- 2. 翻牌卡（轉折：四個危機）---------- */
document.querySelectorAll(".flip").forEach(function (card) {
  card.addEventListener("click", function () {
    var flipped = card.classList.toggle("is-flipped");
    card.setAttribute("aria-pressed", flipped ? "true" : "false");
  });
});

/* ---------- 3. 老鼠藥的連鎖反應（轉折）---------- */
var chain = document.getElementById("chain");
if (chain) {
  var nodes = chain.querySelectorAll(".chain-node");
  var chainText = document.getElementById("chain-text");
  var nextBtn = document.getElementById("chain-next");
  var resetBtn = document.getElementById("chain-reset");
  var TEXTS = [
    "農地為了保護收成，撒下了老鼠藥。",
    "老鼠吃了毒餌，行動變得很慢。",
    "晚上出來覓食的石虎，抓到這隻跑不快的老鼠。",
    "毒素跟著進入石虎的身體——這就是「二次毒害」。",
    "如果不用老鼠藥呢？田間少了毒餌，石虎捕食老鼠時就能少一分中毒風險。",
  ];
  var ci = -1;
  function stepChain() {
    ci++;
    if (ci < nodes.length - 1) nodes[ci].classList.add("lit");
    else
      nodes.forEach(function (n, j) {
        n.classList.remove("lit");
        if (j === nodes.length - 1) n.classList.add("good");
      });
    chainText.textContent = TEXTS[ci];
    nextBtn.disabled = ci >= TEXTS.length - 1;
  }
  nextBtn.addEventListener("click", stepChain);
  resetBtn.addEventListener("click", function () {
    ci = -1;
    nodes.forEach(function (n) {
      n.classList.remove("lit", "good");
    });
    chainText.textContent = "按「下一步」，看看老鼠藥會跑到哪裡去。";
    nextBtn.disabled = false;
  });
}

/* ---------- 4. 田埂今昔（轉折）---------- */
var ridge = document.querySelector(".ridge");
if (ridge) {
  var ridgeText = document.getElementById("ridge-text");
  document.querySelectorAll(".toggle button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll(".toggle button").forEach(function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      var conv = b.dataset.mode === "conv";
      ridge.classList.toggle("is-conv", conv);
      ridgeText.textContent = conv
        ? "這塊示範田裡，田埂的草除得乾乾淨淨、撒藥。石虎走在上面，沒有地方躲，也容易吃到中毒的老鼠。"
        : "友善：田埂留草、不用除草劑和毒餌。草叢是石虎的走廊，能讓牠隱蔽地移動。";
    });
  });
}

/* ---------- 5. 如果我是農友：生態服務給付（共好）---------- */
/* 金額依南投生態服務給付說明：農地每公頃每年 2 萬元、拍到石虎加 1 萬元、社區巡守每年 6 萬元 */
var payForm = document.getElementById("pay");
if (payForm) {
  function updatePay() {
    var ha = Math.max(
      0,
      parseFloat(document.getElementById("pay-ha").value) || 0,
    );
    var cat = document.getElementById("pay-cat").checked;
    document.getElementById("area").textContent = ha.toFixed(1) + " 公頃";
    var total = ha * 20000 + (cat ? 10000 : 0);
    document.getElementById("pay-total").textContent =
      "NT$ " + Math.round(total).toLocaleString("zh-TW");
  }
  payForm.addEventListener("input", updatePay);
  updatePay();
}

/* ---------- 6. 紅外線自動相機（共好）---------- */
var cam = document.getElementById("cam");
if (cam) {
  /* 模擬相機採用授權示意照。 */
  var FRAMES = [
    {
      img: "images/leopard-cat-zoo.jpg",
      alt: "豹貓的黑白畫面",
      cap: "石虎來了！夜裡到田邊抓老鼠。（示意照：日本動物園的豹貓）",
      time: "02:14",
    },
    {
      img: "images/masked-palm-civet.jpg",
      alt: "白鼻心的黑白畫面",
      cap: "是白鼻心，晚上出來找食物。（示意照：臺北市立動物園，Laika ac，CC BY-SA 2.0）",
      time: "23:41",
    },
    {
      img: "images/cattle-egret.jpg",
      alt: "鷺鷥跟在耕田機後面的黑白畫面",
      cap: "白天換鷺鷥來田裡找蟲吃。（示意照：攝於印度）",
      time: "09:05",
    },
    {
      img: "",
      alt: "",
      cap: "風吹草動，什麼都沒拍到——這也是監測的日常。",
      time: "04:30",
    },
  ];
  var camScreen = document.getElementById("cam-screen");
  var capEl = document.getElementById("cam-caption");
  var countEl = document.getElementById("cam-count");
  var shots = 0,
    last = -1;
  document.getElementById("cam-btn").addEventListener("click", function () {
    var k;
    do {
      k = Math.floor(Math.random() * FRAMES.length);
    } while (k === last);
    last = k;
    var f = FRAMES[k];
    shots++;
    camScreen.classList.remove("cam-flash");
    void camScreen.offsetWidth;
    camScreen.classList.add("cam-flash");
    camScreen.innerHTML =
      (f.img
        ? '<img src="' + f.img + '" alt="' + f.alt + '">'
        : '<p class="cam-empty">（空白畫面）</p>') +
      '<span class="rec">● IR</span><span class="stamp">模擬 CAM-01　' +
      f.time +
      "</span>";
    capEl.textContent = f.cap;
    countEl.textContent = "已觸發 " + shots + " 次";
  });
}

/* ---------- 7. 餐桌上的選擇題（行動）---------- */
var choices = document.querySelectorAll(".choice");
if (choices.length) {
  var scoreEl = document.getElementById("choice-score");
  function updateScore() {
    var good = document.querySelectorAll(
      '.choice-opts button.best[aria-pressed="true"]',
    ).length;
    var done = document.querySelectorAll(
      '.choice-opts button[aria-pressed="true"]',
    ).length;
    scoreEl.innerHTML =
      done === 0
        ? "還沒作答"
        : "你留下了 " +
          good +
          " 個石虎腳印 " +
          pawHTML(good) +
          (done === choices.length
            ? good === choices.length
              ? "　全部都是友善選擇！"
              : "　再想想其他題？"
            : "");
  }
  choices.forEach(function (c) {
    var feed = c.querySelector(".choice-feed");
    c.querySelectorAll(".choice-opts button").forEach(function (b) {
      b.addEventListener("click", function () {
        c.querySelectorAll(".choice-opts button").forEach(function (x) {
          x.setAttribute("aria-pressed", x === b ? "true" : "false");
        });
        feed.textContent = b.dataset.feed;
        updateScore();
      });
    });
  });
  updateScore();
}

/* ---------- 8. 留下你的石虎腳印（行動）---------- */
/* 只存在這個瀏覽器。要全班共享，請改用 Google 表單嵌入。 */
var pawForm = document.getElementById("paw-form");
if (pawForm) {
  var KEY = "g4-paws";
  var wall = document.getElementById("paw-wall");
  var samples = [
    { name: "策展小組", text: "我會選購有友善石虎標章的米" },
    { name: "示範腳印", text: "我會牽好家裡的狗，不讓牠在淺山亂跑" },
  ];
  var mine = loadList(KEY);
  function render() {
    document.querySelector("#undo").hidden = !mine.length;
    wall.innerHTML = "";
    mine.concat(samples).forEach(function (p) {
      var li = document.createElement("li");
      var b = document.createElement("b");
      b.innerHTML = pawHTML(1) + " ";
      b.appendChild(document.createTextNode(p.name));
      li.appendChild(b);
      li.appendChild(document.createTextNode(p.text));
      wall.appendChild(li);
    });
  }
  document.querySelector("#undo").onclick = () => {
    mine.shift();
    const ok = saveList(KEY, mine);
    render();
    document.querySelector("#paw-msg").textContent = ok
      ? "已撤回最近一枚腳印。"
      : "僅從本頁移除，瀏覽器無法儲存。";
  };
  pawForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var c = pawForm.querySelector('input[name="pledge"]:checked');
    var msg = document.getElementById("paw-msg");
    if (!c) {
      msg.textContent = "請先選一個承諾喔！";
      return;
    }
    var name = document.getElementById("paw-name").value.trim() || "一位朋友";
    mine.unshift({ name: name.slice(0, 20), text: c.value });
    const saved = saveList(KEY, mine);
    render();
    pawForm.reset();
    msg.textContent = saved
      ? "你的石虎腳印蓋好了！"
      : "此瀏覽器無法儲存，腳印只會在本頁顯示。";
  });
  render();
}

/* 內頁共用導覽、章節動畫與互動回饋 */
const find = (selector) => document.querySelector(selector);
const dialog = find("dialog");
find("#open").onclick = () => dialog.showModal();
find("#close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  if (e.target.closest("a") || e.clientX < dialog.getBoundingClientRect().left)
    dialog.close();
};
const heading = find("h1");
heading.setAttribute("aria-label", heading.textContent);
heading.replaceChildren(
  ...Array.from(heading.textContent, (letter, i) => {
    const glyph = document.createElement("em");
    glyph.textContent = letter;
    glyph.style.animationDelay = i * 0.075 + "s";
    return glyph;
  }),
);
const page = document.body.className;
const particles = { home: 6, crisis: 2, together: 15, action: 4 };
for (let i = 0; i < (particles[page] || 12); i++) {
  const light = document.createElement("i");
  let x = 50 + ((i * 37) % 50),
    y = 40 + ((i * 17) % 50);
  if (page === "home") {
    light.className = "paw";
    x = 43 + i * 3;
    y = 86 - i * 3 + (i % 2) * 3;
  }
  if (page === "crisis") {
    x = 67.4 + i * 0.65;
    y = 57.8;
  }
  if (page === "action") {
    x = 73 + i * 2;
    y = 49;
  }
  if (page === "together") y = 88;
  light.style.cssText =
    "left:" +
    x +
    "%;top:" +
    y +
    "%;animation-delay:-" +
    (page === "home" ? 4 - i * 0.36 : i * 1.17) +
    "s";
  find(".effect").append(light);
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const hero = find(".hero img"),
  intro = find(".intro"),
  bar = find("header");
const papers = [...document.querySelectorAll("article section")];
// Keep lights and steam aligned with the illustration when object-fit crops it.
const overlay = find(".effect");
function fitOverlay() {
  if (!["crisis", "action"].includes(page) || !hero.naturalWidth) return;
  const width = hero.clientWidth,
    height = hero.clientHeight;
  const scale = Math.max(
    width / hero.naturalWidth,
    height / hero.naturalHeight,
  );
  const w = hero.naturalWidth * scale,
    h = hero.naturalHeight * scale;
  const left =
    ((width - w) * parseFloat(getComputedStyle(hero).objectPosition)) / 100;
  const top = (height - h) / 2;
  Object.assign(overlay.style, {
    width: w + "px",
    height: h + "px",
    left: left + "px",
    top: top + "px",
    transformOrigin: width * 0.72 - left + "px " + (height * 0.45 - top) + "px",
  });
}
hero.addEventListener("load", fitOverlay);
new ResizeObserver(fitOverlay).observe(hero);
function scrollScene() {
  const height = innerHeight;
  const max = document.documentElement.scrollHeight - height;
  const progress = Math.min(1, Math.max(0, scrollY / height));
  const distance = reduced.matches ? 0 : progress;
  const tops = papers.map((el) => el.getBoundingClientRect().top);
  bar.classList.toggle("solid", scrollY > 36);
  bar.style.setProperty("--progress", scrollY / Math.max(1, max));
  hero.style.transform = "scale(" + (1 + 0.22 * distance) + ")";
  if (["crisis", "action"].includes(page))
    overlay.style.transform = hero.style.transform;
  intro.style.transform = "translateY(" + -65 * distance + "px)";
  intro.style.opacity = Math.max(0, 1 - distance * 1.5);
  papers.forEach((el, i) => {
    const fold = reduced.matches
      ? 0
      : Math.max(0, Math.min(1, (tops[i] / height - 0.72) / 0.28));
    el.style.clipPath = fold ? "inset(-14px -4% " + fold * 100 + "% -4%)" : "";
  });
}
addEventListener("scroll", scrollScene, { passive: true });
addEventListener("resize", scrollScene);
addEventListener("load", scrollScene);
reduced.addEventListener("change", scrollScene);
new ResizeObserver(scrollScene).observe(find("article"));
scrollScene();
if (spot) {
  const found = new Set();
  const photo = find(".portrait img");
  spot.querySelectorAll("button").forEach((b, i) =>
    b.addEventListener("click", () => {
      found.add(i);
      find("#found").textContent =
        "已觀察 " +
        found.size +
        " / 4" +
        (found.size === 4 ? "　四個線索都找到了！" : "");
      photo.style.transformOrigin = [
        "42% 28%",
        "60% 33%",
        "26% 52%",
        "36% 78%",
      ][i];
      photo.style.transform = "scale(1.45)";
    }),
  );
}
const viewed = new Set();
document.querySelectorAll(".flip").forEach((card) =>
  card.addEventListener("click", () => {
    viewed.add(card);
    const flipped = card.classList.contains("is-flipped");
    card.setAttribute(
      "aria-label",
      card.querySelector(flipped ? ".flip-back" : ".flip-front").textContent,
    );
    find("#flips").textContent = "已讀 " + viewed.size + " / 4";
  }),
);
if (choices.length)
  find("#retry").onclick = () => {
    document
      .querySelectorAll(".choice-opts button")
      .forEach((b) => b.setAttribute("aria-pressed", "false"));
    document
      .querySelectorAll(".choice-feed")
      .forEach((el) => (el.textContent = ""));
    scoreEl.textContent = "還沒作答";
    find(".choice button").focus();
  };
if (find("#filter")) {
  const refs = [...document.querySelectorAll(".refs li")];
  find("#filter").oninput = (e) => {
    const query = e.target.value.trim().toLowerCase();
    refs.forEach(
      (item) => (item.hidden = !item.textContent.toLowerCase().includes(query)),
    );
    const count = refs.filter((item) => !item.hidden).length;
    find("#matches").textContent = count
      ? "找到 " + count + " 筆資料"
      : "找不到相符資料，請換個關鍵字。";
  };
}
