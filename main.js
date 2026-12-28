/* ==========================================================
   main.js  -  behaviour of the portfolio page
   ----------------------------------------------------------
   Sections, in order:
   - CONFIG: your links, email, game URL (edit these first)
   - diagram details: text shown when a box in Layer 1 is clicked
   - language switch (English / Japanese), remembered in localStorage
   - optional photo and screenshots: shown when the file exists
   - playable game: button turns on when CONFIG.MINER_URL is set
   - contact items: appear only when CONFIG has a value
   - depth sign, layer fade, path timeline (runs on scroll)
   - headlamp light in the cave, reveal on scroll
   Text: each piece of text has data-en and data-ja attributes in index.html.
   ========================================================== */
(function () {
  "use strict";

  // ===== Settings you can change =====
  var CONFIG = {
    MINER_URL: "",   // address of your Unity WebGL build (itch.io or GitHub Pages)
    EMAIL: "",       // a public email, for example "name@example.com"
    LINKEDIN: "",    // full address of your LinkedIn profile
    RESUME_EN: "",   // for example "files/resume-en.pdf"
    RESUME_JA: "",   // for example "files/resume-ja.pdf"
    EXTRA_LINKS: []  // for example [{ label: "Zenn", url: "https://zenn.dev/yourname" }]
  };
  // ===================================

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  var lang = "en";

  function safeUrl(u) {
    return /^(https?:\/\/|[\w\-.\/]+$)/i.test(u) ? u : "";
  }

  /* ---------- diagram details ---------- */
  var LABELS = {
    does: { en: "What it does: ", ja: "役割：" },
    open: { en: "What went wrong or is still open: ", ja: "うまくいかなかったこと、まだ残っていること：" },
    idle: { en: "Select a box in the diagram.", ja: "図の四角を選んでください。" }
  };
  var DETAILS = {
    phone: {
      t: { en: "Phone or PC", ja: "スマートフォンまたはPC" },
      does: { en: "Connects with the Tailscale app. The services are meant to open only while Tailscale is on.", ja: "Tailscaleアプリで接続します。サービスはTailscaleがオンのときだけ開くように設計しています。" },
      open: { en: "ComfyUI gave \"access denied\" on my phone through the https address, so I use the plain Tailscale address for it. I have not yet tested Samba from a phone or PC.", ja: "ComfyUIはスマートフォンからhttpsのアドレスだと「アクセス拒否」になったため、通常のTailscaleアドレスで使っています。Sambaをスマートフォンやパソコンから試すのは、まだです。" }
    },
    pi: {
      t: { en: "Raspberry Pi, unlock helper", ja: "Raspberry Pi（ロック解除の中継）" },
      does: { en: "The server's disk is encrypted, so it waits for a password after a reboot. From my phone I SSH to the Pi, then from the Pi into the server's boot environment, and type the disk password.", ja: "サーバーのディスクは暗号化されているため、再起動後はパスワードを待ちます。スマートフォンからPiにSSHで接続し、Piからサーバーの起動環境に入って、ディスクのパスワードを入力します。" },
      open: { en: "It needs the server on Ethernet, the Pi powered, and both on the same router. Wake-on-LAN from a full shutdown does not work on this laptop, so a cold start needs the power button.", ja: "サーバーが有線LANに接続され、Piの電源が入っていて、同じルーターにつながっている必要があります。このノートPCでは完全なシャットダウンからのWake-on-LANが動かないため、冷えた状態からの起動には電源ボタンが必要です。" }
    },
    fw: {
      t: { en: "ufw firewall", ja: "ファイアウォール（ufw）" },
      does: { en: "Denies all incoming traffic and allows only the Tailscale interface.", ja: "外部からの通信をすべて拒否し、Tailscaleのインターフェースだけを許可します。" },
      open: { en: "Docker's published ports skip ufw rules, so ufw alone was not enough for containers. That is why I bind them to localhost.", ja: "Dockerが公開するポートはufwの規則を通過するため、コンテナにはufwだけでは不十分でした。そのため、コンテナはlocalhostに限定しています。" }
    },
    ts: {
      t: { en: "tailscale serve", ja: "tailscale serve" },
      does: { en: "Shares local services over HTTPS inside my private Tailscale network only. I never use Funnel, because it would publish a service to the internet.", ja: "ローカルのサービスを、自分のTailscaleネットワークの中だけでHTTPS公開します。サービスがインターネットに公開されてしまうため、Funnelは使いません。" },
      open: { en: "I run tailscale serve status often. Every line must say tailnet only.", ja: "tailscale serve status をよく実行して確認します。すべての行に「tailnet only」と出ている必要があります。" }
    },
    docker: {
      t: { en: "Docker services", ja: "Dockerのサービス" },
      does: { en: "Runs the photo backup (Immich), the password manager (Vaultwarden) and the local AI chat (Open WebUI). Immich and Vaultwarden listen on localhost only.", ja: "写真のバックアップ（Immich）、パスワード管理（Vaultwarden）、ローカルAIチャット（Open WebUI）を動かしています。ImmichとVaultwardenはlocalhostだけで待ち受けます。" },
      open: { en: "The Vaultwarden backup is on the same SSD, so it is not a real second copy, and I have not tested a restore.", ja: "Vaultwardenのバックアップは同じSSDにあるため本当の二重化ではなく、復元テストもまだ行っていません。" }
    },
    mon: {
      t: { en: "Netdata, code-server, Samba", ja: "Netdata、code-server、Samba" },
      does: { en: "Netdata shows CPU temperature and load. code-server is VS Code in the browser. Samba is a file share limited to Tailscale addresses.", ja: "NetdataはCPU温度と負荷を表示します。code-serverはブラウザで使えるVS Codeです。SambaはTailscaleのアドレスに限定したファイル共有です。" },
      open: { en: "I have not yet tested code-server from an iPad. I still want to add a heat alert in Netdata.", ja: "code-serverをiPadから試すのは、まだです。Netdataに発熱の警告を追加したいと考えています。" }
    },
    ai: {
      t: { en: "Ollama and ComfyUI", ja: "OllamaとComfyUI" },
      does: { en: "Runs local language models and image generation.", ja: "ローカルの言語モデルと画像生成を動かします。" },
      open: { en: "The GPU has only 6 GB of memory, so I run one heavy job at a time. In long tests the CPU goes over 95 °C and I have not fixed that.", ja: "GPUのメモリは6GBしかないため、重い処理は一度に一つだけ実行しています。長時間のテストではCPUが95℃を超えますが、まだ解決していません。" }
    }
  };
  var NODE_NAMES = {
    phone: { en: "Phone or PC", ja: "スマートフォンまたはPC" },
    pi: { en: "Raspberry Pi, unlock helper", ja: "Raspberry Pi、ロック解除の中継" },
    fw: { en: "ufw firewall", ja: "ファイアウォール ufw" },
    ts: { en: "tailscale serve", ja: "tailscale serve" },
    docker: { en: "Docker services", ja: "Dockerのサービス" },
    mon: { en: "Netdata, code-server, Samba", ja: "Netdata、code-server、Samba" },
    ai: { en: "Ollama and ComfyUI", ja: "OllamaとComfyUI" }
  };

  var detail = document.getElementById("detail");
  var nodesSvg = document.querySelectorAll(".node");
  var selected = null;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text) { e.textContent = text; }
    return e;
  }

  function renderDetail() {
    detail.textContent = "";
    if (!selected) {
      detail.appendChild(el("p", "idle", "$ " + LABELS.idle[lang]));
      return;
    }
    var d = DETAILS[selected];
    detail.appendChild(el("h3", "", d.t[lang]));
    var p1 = el("p");
    p1.appendChild(el("span", "lab", LABELS.does[lang]));
    p1.appendChild(document.createTextNode(d.does[lang]));
    var p2 = el("p");
    p2.appendChild(el("span", "lab", LABELS.open[lang]));
    p2.appendChild(document.createTextNode(d.open[lang]));
    detail.appendChild(p1);
    detail.appendChild(p2);
  }

  function selectNode(key) {
    selected = key;
    for (var i = 0; i < nodesSvg.length; i++) {
      nodesSvg[i].setAttribute("aria-pressed", nodesSvg[i].getAttribute("data-key") === key ? "true" : "false");
    }
    renderDetail();
  }

  for (var n = 0; n < nodesSvg.length; n++) {
    (function (node) {
      node.addEventListener("click", function () { selectNode(node.getAttribute("data-key")); });
      node.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectNode(node.getAttribute("data-key")); }
      });
    })(nodesSvg[n]);
  }

  /* ---------- language ---------- */
  var textNodes = document.querySelectorAll("[data-en]");
  var altNodes = document.querySelectorAll("[data-alt-en]");
  var btnEn = document.getElementById("btn-en");
  var btnJa = document.getElementById("btn-ja");

  var LAYER_NAMES = {
    surface: { en: "Surface", ja: "地上" },
    l1: { en: "Layer 1: Home server", ja: "第1層：ホームサーバー" },
    l2: { en: "Layer 2: Phone tracker", ja: "第2層：Phone Tracker" },
    l3: { en: "Layer 3: Miner game", ja: "第3層：採掘ゲーム" },
    bed: { en: "Bedrock: path and contact", ja: "岩盤：歩みと連絡先" }
  };
  var currentLayer = "surface";
  var gLayer = document.getElementById("g-layer");
  var jumpLinks = document.querySelectorAll(".jump a");  // links in the fixed bar
  var hudLabel = document.getElementById("hud-label");

  function setLang(l) {
    lang = l;
    root.lang = l;
    for (var i = 0; i < textNodes.length; i++) {
      var t = textNodes[i].getAttribute("data-" + l);
      if (t) { textNodes[i].textContent = t; }
    }
    for (var j = 0; j < altNodes.length; j++) {
      var a = altNodes[j].getAttribute("data-alt-" + l);
      if (a) { altNodes[j].setAttribute("alt", a); }
    }
    for (var k = 0; k < nodesSvg.length; k++) {
      var key = nodesSvg[k].getAttribute("data-key");
      nodesSvg[k].setAttribute("aria-label", NODE_NAMES[key][l]);
    }
    gLayer.textContent = LAYER_NAMES[currentLayer][l];
    hudLabel.textContent = l === "ja" ? "深さ" : "Depth";
    btnEn.setAttribute("aria-pressed", l === "en" ? "true" : "false");
    btnJa.setAttribute("aria-pressed", l === "ja" ? "true" : "false");
    renderDetail();
    try { localStorage.setItem("lang", l); } catch (e) {}
  }

  /* ---------- optional images (photo, screenshots) ---------- */
  function watchImage(img, box) {
    function ok() { box.classList.add("has-img"); }
    if (img.complete && img.naturalWidth > 0) { ok(); }
    img.addEventListener("load", ok);
  }
  watchImage(document.querySelector("#avatar img"), document.getElementById("avatar"));
  watchImage(document.querySelector("#tracker-screen > img"), document.getElementById("tracker-screen"));
  watchImage(document.querySelector("#viewport > img"), document.getElementById("viewport"));

  /* ---------- playable game (when MINER_URL is set) ---------- */
  var playBtn = document.getElementById("play");
  var soon = document.getElementById("soon");
  var viewport = document.getElementById("viewport");
  var minerUrl = safeUrl(CONFIG.MINER_URL);
  if (minerUrl) {
    playBtn.disabled = false;
    soon.hidden = true;
    playBtn.addEventListener("click", function () {
      var frame = document.createElement("iframe");
      frame.src = minerUrl;
      frame.title = "Underground Survival Miner";
      frame.setAttribute("allow", "fullscreen; autoplay");
      viewport.appendChild(frame);
      playBtn.disabled = true;
    });
  }

  /* ---------- contact items that appear when you fill in CONFIG ---------- */
  function showLink(liId, aId, url, text) {
    var safe = safeUrl(url);
    if (!safe) { return; }
    var a = document.getElementById(aId);
    a.href = safe;
    if (text) { a.textContent = text; }
    document.getElementById(liId).hidden = false;
  }
  if (CONFIG.EMAIL && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONFIG.EMAIL)) {
    var ea = document.getElementById("c-email-a");
    ea.href = "mailto:" + CONFIG.EMAIL;
    ea.textContent = CONFIG.EMAIL;
    document.getElementById("c-email").hidden = false;
  }
  showLink("c-linkedin", "c-linkedin-a", CONFIG.LINKEDIN, "");
  showLink("c-res-en", "c-res-en-a", CONFIG.RESUME_EN, "");
  showLink("c-res-ja", "c-res-ja-a", CONFIG.RESUME_JA, "");
  var extra = document.getElementById("c-extra");
  CONFIG.EXTRA_LINKS.forEach(function (item) {
    var safe = safeUrl(item.url);
    if (!safe || !item.label) { return; }
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = safe; a.textContent = item.label;
    li.appendChild(a); extra.appendChild(li);
  });

  /* ---------- depth sign, layers, path, strata ---------- */
  var gDepth = document.getElementById("g-depth");
  var hudDepth = document.getElementById("hud-depth");
  var hudGold = document.getElementById("hud-gold");
  var hudSilver = document.getElementById("hud-silver");
  var layerEls = [
    { id: "layer-1", key: "l1" },
    { id: "layer-2", key: "l2" },
    { id: "layer-3", key: "l3" },
    { id: "bedrock", key: "bed" }
  ].map(function (o) { o.el = document.getElementById(o.id); return o; });
  var pathList = document.getElementById("path-list");
  var pathItems = pathList.querySelectorAll("li");
  var lamp = document.createElement("span");
  lamp.className = "lamp";
  lamp.setAttribute("aria-hidden", "true");
  pathList.appendChild(lamp);
  var lastDepth = -1;
  var ticking = false;

  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var max = root.scrollHeight - vh;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    var depth = Math.round(p * 300);
    if (!reduce) { root.style.setProperty("--sy", window.scrollY); }
    if (depth !== lastDepth) {
      lastDepth = depth;
      gDepth.textContent = depth;
      hudDepth.textContent = depth;
      hudGold.textContent = Math.floor(depth / 15);
      hudSilver.textContent = Math.floor(depth / 25);
    }
    // fade each layer in as it enters the screen and out as it leaves
    for (var f = 0; f < layerEls.length; f++) {
      var fr = layerEls[f].el.getBoundingClientRect();
      var inT = Math.min(1, Math.max(0, (vh - fr.top) / (vh * 0.5)));
      var outT = Math.min(1, Math.max(0, fr.bottom / (vh * 0.5)));
      layerEls[f].el.style.setProperty("--in", reduce ? "1" : Math.min(inT, outT).toFixed(3));
    }
    var key = "surface";
    for (var i = 0; i < layerEls.length; i++) {
      if (layerEls[i].el.getBoundingClientRect().top <= vh * 0.4) { key = layerEls[i].key; }
    }
    if (key !== currentLayer) { markLayer(key); }
    // path: the line and lamp follow the scroll
    var pr = pathList.getBoundingClientRect();
    var prog = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.62 - pr.top) / pr.height));
    pathList.style.setProperty("--p", prog.toFixed(3));
    for (var j = 0; j < pathItems.length; j++) {
      var on = reduce || pathItems[j].getBoundingClientRect().top <= vh * 0.62;
      pathItems[j].classList.toggle("on", on);
    }
  }
  // show which layer is current: depth sign, bar links
  function markLayer(key) {
    currentLayer = key;
    gLayer.textContent = LAYER_NAMES[key][lang];
    if (!reduce) { gLayer.classList.remove("swap"); void gLayer.offsetWidth; gLayer.classList.add("swap"); }
    for (var m = 0; m < jumpLinks.length; m++) {
      var on = jumpLinks[m].getAttribute("data-layer") === key;
      jumpLinks[m].classList.toggle("on", on);
      if (on) { jumpLinks[m].setAttribute("aria-current", "true"); }
      else { jumpLinks[m].removeAttribute("aria-current"); }
    }
  }
  function onScroll() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- headlamp in the cave ---------- */
  var cave = document.getElementById("layer-3");
  var tex = cave.querySelector(".cave-tex");
  cave.addEventListener("pointermove", function (e) {
    var r = cave.getBoundingClientRect();
    tex.style.setProperty("--mx", (e.clientX - r.left) + "px");
    tex.style.setProperty("--my", (e.clientY - r.top) + "px");
  });

  /* ---------- reveal on scroll (light) ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    for (var r = 0; r < reveals.length; r++) { reveals[r].classList.add("in"); }
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    for (var q = 0; q < reveals.length; q++) { io.observe(reveals[q]); }
  }

  /* ---------- reduced motion: stop the map markers ---------- */
  if (reduce) {
    var svgs = document.querySelectorAll("svg");
    for (var s = 0; s < svgs.length; s++) {
      if (svgs[s].pauseAnimations) { svgs[s].pauseAnimations(); }
    }
  }

  /* ---------- start ---------- */
  var saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  var start = saved || ((navigator.language || "").toLowerCase().indexOf("ja") === 0 ? "ja" : "en");
  btnEn.addEventListener("click", function () { setLang("en"); });
  btnJa.addEventListener("click", function () { setLang("ja"); });
  setLang(start);
  markLayer(currentLayer);
  update();
})();
