/* 關西家族旅行 — 程式邏輯
   資料全部來自 js/data.js，這個檔案通常不用改。 */

(function () {
  "use strict";

  var T = window.TRIP;

  /* ---------- 小工具 ---------- */

  function $(sel) { return document.querySelector(sel); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function mdOf(dateStr) {
    var p = dateStr.split("-");
    return Number(p[1]) + "/" + Number(p[2]);
  }
  function longDateOf(dateStr) {
    var p = dateStr.split("-");
    return Number(p[1]) + "月" + Number(p[2]) + "日";
  }
  function mapsUrl(h) {
    var q = (h.nameJa || h.name) + " " + (h.addrJa || "");
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
  }

  var ICON = {
    cal: '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>',
    plane: '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M2 13l20-7-7 20-3-8-8-3z"/></svg>',
    bed: '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M3 21V7l9-4 9 4v14M9 21v-6h6v6"/></svg>',
    gear: '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="3.4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
    arrow: '<svg width="28" height="15" viewBox="0 0 30 16" fill="none" stroke="#9A948B" stroke-width="2.4" aria-hidden="true"><path d="M1 8h26M22 3l5 5-5 5"/></svg>',
    chev: '<svg class="chev" width="10" height="17" viewBox="0 0 11 18" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M2 2l7 7-7 7"/></svg>',
    back: '<svg width="10" height="17" viewBox="0 0 11 18" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M9 2L2 9l7 7"/></svg>',
    nav: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M20 4L3 11l7 3 3 7 7-17z"/></svg>',
    talk: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M21 12a8 8 0 01-8 8H7l-4 3v-6a8 8 0 018-9h2a8 8 0 018 8z"/></svg>',
    list: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M4 7h16v13H4zM9 7V4h6v3M9 13l2 2 4-4"/></svg>',
    phone: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M12 7v7M9 11l3 3 3-3"/></svg>',
    refresh: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><path d="M20.5 12a8.5 8.5 0 11-2.9-6.4M20.5 3.5v5h-5"/></svg>',
    tick: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" aria-hidden="true"><path d="M4 12l6 6L20 6"/></svg>'
  };

  /* ---------- 字級 ---------- */

  function applyScale(n) {
    document.documentElement.setAttribute("data-scale", String(n));
    try { localStorage.setItem("kt-scale", String(n)); } catch (e) {}
    var btns = document.querySelectorAll(".scale-btn");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", String(i + 1 === n));
    }
  }

  function initScale() {
    var n = 2;
    try {
      var v = Number(localStorage.getItem("kt-scale"));
      if (v >= 1 && v <= 3) { n = v; }
    } catch (e) {}
    applyScale(n);
    var btns = document.querySelectorAll(".scale-btn");
    for (var i = 0; i < btns.length; i++) {
      (function (k) {
        btns[k].addEventListener("click", function () { applyScale(k + 1); });
      })(i);
    }
  }

  /* ---------- 哪一天 ---------- */

  var dayIndex = 0;

  function realTodayIndex() {
    var t = todayStr();
    for (var i = 0; i < T.days.length; i++) {
      if (T.days[i].date === t) { return i; }
    }
    return -1;
  }

  function daysUntilStart() {
    var a = new Date(todayStr() + "T00:00:00");
    var b = new Date(T.days[0].date + "T00:00:00");
    return Math.round((b - a) / 86400000);
  }

  function nextEvent(day, isToday) {
    if (!day.events || !day.events.length) { return null; }
    if (!isToday) { return { e: day.events[0], t: null }; }
    var now = new Date();
    for (var i = 0; i < day.events.length; i++) {
      var p = day.events[i].time.split(":");
      var t = new Date();
      t.setHours(Number(p[0]), Number(p[1]), 0, 0);
      if (t > now) { return { e: day.events[i], t: t }; }
    }
    return null;
  }

  function countdownText(target) {
    var ms = target - new Date();
    if (ms <= 0) { return null; }
    var mins = Math.floor(ms / 60000);
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    if (h > 0 && m > 0) { return "還有 " + h + " 小時 " + m + " 分"; }
    if (h > 0) { return "還有 " + h + " 小時"; }
    if (m > 0) { return "還有 " + m + " 分"; }
    return "快到了";
  }

  /* ---------- 今天 ---------- */

  function renderToday() {
    var day = T.days[dayIndex];
    var rti = realTodayIndex();
    var isToday = rti === dayIndex;
    var html = "";

    /* 日期大色塊 */
    html += '<div class="hero">';
    html += '<div class="d">' + esc(longDateOf(day.date)) + "</div>";
    html += '<div class="w">星期' + esc(day.dow) + "・第 " + (dayIndex + 1) + " 天（共 " + T.days.length + " 天）</div>";
    html += '<div class="h">' + esc(day.headline) + "</div>";
    html += "</div>";

    /* 還沒出發 */
    if (rti === -1 && dayIndex === 0) {
      var n = daysUntilStart();
      if (n > 0) {
        html += '<div class="note-calm"><b>！</b><span>還沒出發，再 ' + n + " 天就要去日本了</span></div>";
      }
    }

    /* 接下來要做的事 */
    var nx = nextEvent(day, isToday);
    if (nx) {
      html += '<div class="card">';
      html += '<div class="label">' + (isToday ? "接下來要做的事" : "這天的第一件事") + "</div>";
      html += '<div class="next-row"><div class="next-time">' + esc(nx.e.time) + "</div>";
      html += '<div class="next-title">' + esc(nx.e.title) + "</div></div>";
      if (nx.e.note) { html += '<div class="next-note">' + esc(nx.e.note) + "</div>"; }
      if (nx.t) {
        var cd = countdownText(nx.t);
        if (cd) { html += '<div class="pill" id="cd">' + esc(cd) + "</div>"; }
      }
      html += "</div>";
    } else if (isToday && day.events && day.events.length) {
      html += '<div class="card"><div class="label">今天的行程</div>';
      html += '<div class="next-title" style="margin-top:.2rem">今天的事情都做完了</div></div>';
    }

    /* 今天住哪 */
    if (day.stay) {
      var h = T.hotels[day.stay];
      html += '<div class="card' + (day.away ? " flag" : "") + '">';
      html += '<div class="label">' + (isToday ? "今天晚上住這裡" : "這天晚上住這裡") + "</div>";
      html += '<div class="stay-name">' + esc(h.name) + "</div>";
      html += '<div class="stay-area">' + esc(h.area) + "</div>";
      if (day.luggage) {
        html += '<div class="warn"><b>！</b><span>' + esc(day.luggage) + "</span></div>";
      }
      html += '<button class="btn big" style="margin-top:.6rem" data-hotel="' + esc(day.stay) + '">看飯店地址</button>';
      html += "</div>";
    } else {
      html += '<div class="card flag"><div class="label">今天沒有住宿</div>';
      html += '<div class="stay-name">今天回台灣</div>';
      if (day.luggage) {
        html += '<div class="warn"><b>！</b><span>' + esc(day.luggage) + "</span></div>";
      }
      html += "</div>";
    }

    /* 前後天 */
    html += '<div class="day-nav">';
    html += '<button id="d-prev"' + (dayIndex === 0 ? " disabled" : "") + ">前一天</button>";
    if (rti >= 0 && rti !== dayIndex) {
      html += '<button id="d-today">回今天</button>';
    }
    html += '<button id="d-next"' + (dayIndex === T.days.length - 1 ? " disabled" : "") + ">後一天</button>";
    html += "</div>";

    $("#s-today").innerHTML = html;

    var p = $("#d-prev"), nn = $("#d-next"), tb = $("#d-today");
    if (p) { p.addEventListener("click", function () { dayIndex--; renderToday(); }); }
    if (nn) { nn.addEventListener("click", function () { dayIndex++; renderToday(); }); }
    if (tb) { tb.addEventListener("click", function () { dayIndex = realTodayIndex(); renderToday(); }); }
    var hb = $("#s-today [data-hotel]");
    if (hb) {
      hb.addEventListener("click", function () { openHotel(hb.getAttribute("data-hotel")); });
    }
  }

  /* ---------- 航班 ---------- */

  function renderFlights() {
    var html = '<h1 class="screen-title">航班</h1>';
    T.flights.forEach(function (f, i) {
      html += '<div class="card">';
      html += '<div class="fl-head"><span class="tag ' + (i === 0 ? "out" : "back") + '">' + esc(f.kind) + "</span>";
      html += '<span class="fl-date">' + esc(f.dateText) + "</span></div>";
      html += '<div class="fl-code">' + esc(f.airline) + " " + esc(f.code) + "</div>";
      html += '<div class="fl-times">';
      html += '<div class="col"><div class="t">' + esc(f.fromTime) + '</div><div class="c">' + esc(f.fromCity) + "</div></div>";
      html += ICON.arrow;
      html += '<div class="col r"><div class="t">' + esc(f.toTime) + '</div><div class="c">' + esc(f.toCity) + "</div></div>";
      html += "</div>";
      if (f.alert) {
        html += '<div class="fl-alert"><div class="a">' + esc(f.alert) + "</div>";
        if (f.alertNote) { html += '<div class="b">' + esc(f.alertNote) + "</div>"; }
        html += "</div>";
      }
      html += "</div>";
    });
    html += '<div class="note-calm"><b>✓</b><span>出門前確認：護照、登機證、常用藥</span></div>';
    $("#s-flights").innerHTML = html;
  }

  /* ---------- 住宿 ---------- */

  function renderHotels() {
    var html = '<h1 class="screen-title">住宿</h1>';
    html += '<div class="note-calm"><b>！</b><span>大行李整趟放在心齋橋飯店，出去住的兩晚只帶小包</span></div>';

    T.days.forEach(function (d) {
      if (!d.stay) { return; }
      var h = T.hotels[d.stay];
      html += '<button class="stay-row' + (d.away ? " move" : "") + '" data-hotel="' + esc(d.stay) + '">';
      html += '<span class="date"><span class="md">' + esc(mdOf(d.date)) + '</span><span class="dw">' + esc(d.dow) + "</span></span>";
      html += '<span class="body"><span class="n">' + esc(h.name) + "</span>";
      html += '<span class="a">' + esc(h.area) + "</span>";
      if (d.away) { html += '<span class="m">今晚睡外面・只帶小包</span>'; }
      else if (d.move) { html += '<span class="m calm">今晚回心齋橋</span>'; }
      html += "</span>" + ICON.chev + "</button>";
    });

    $("#s-hotels").innerHTML = html;
    var rows = $("#s-hotels").querySelectorAll("[data-hotel]");
    for (var i = 0; i < rows.length; i++) {
      (function (r) {
        r.addEventListener("click", function () { openHotel(r.getAttribute("data-hotel")); });
      })(rows[i]);
    }
  }

  /* ---------- 實用 ---------- */

  function renderTools() {
    var html = '<h1 class="screen-title">實用</h1>';

    html += '<div class="emg"><div class="t">緊急的時候按這裡</div><div class="row">';
    T.emergency.forEach(function (e) {
      html += '<a href="tel:' + esc(e.tel) + '"><span class="big">' + esc(e.big) + '</span><span class="small">' + esc(e.small) + "</span></a>";
    });
    html += '<a class="wide" href="tel:' + esc(T.office.tel) + '"><span class="big">' + esc(T.office.name) + '</span><span class="small">' + esc(T.office.sub) + "</span></a>";
    html += "</div></div>";

    function row(id, icon, name, sub, extra) {
      return '<button class="menu-row' + (extra || "") + '" data-go="' + id + '">' +
        '<span class="ic">' + icon + "</span>" +
        '<span class="tx"><span class="n">' + name + '</span><span class="s" data-sub="' + id + '">' + sub + "</span></span>" +
        (id === "update"
          ? '<span class="badge ok" id="up-badge">按一下</span>'
          : ICON.chev) +
        "</button>";
    }

    html += row("phrases", ICON.talk, "日文求助小卡", "指給店員或路人看");
    html += row("rate", "¥", "日幣換算表", "不用打字，直接看對照");
    html += row("check", ICON.list, "行李與藥品清單", "可以打勾，會記住");
    html += row("install", ICON.phone, "裝到手機桌面", "圖解教學，一步一步");
    html += row("update", ICON.refresh, "檢查更新", "目前版本 " + esc(T.version) + " ・ " + esc(T.updated), " hi");

    html += '<div class="foot">' + esc(T.title) + " ・ 版本 " + esc(T.version) + "</div>";

    $("#s-tools").innerHTML = html;

    var rows = $("#s-tools").querySelectorAll("[data-go]");
    for (var i = 0; i < rows.length; i++) {
      (function (r) {
        r.addEventListener("click", function () {
          var g = r.getAttribute("data-go");
          if (g === "phrases") { openPhrases(); }
          else if (g === "rate") { openRate(); }
          else if (g === "check") { openCheck(); }
          else if (g === "install") { openInstall(); }
          else if (g === "update") { checkUpdate(); }
        });
      })(rows[i]);
    }
  }

  /* ---------- 全螢幕頁 ---------- */

  function openSheet(theme, inner) {
    var s = $("#sheet");
    s.className = theme;
    s.innerHTML = '<div class="wrap">' +
      '<button class="back" id="sheet-back">' + ICON.back + " 返回</button>" +
      inner + "</div>";
    s.hidden = false;
    document.body.style.overflow = "hidden";
    $("#sheet-back").addEventListener("click", closeSheet);
    s.scrollTop = 0;
  }

  function closeSheet() {
    var s = $("#sheet");
    s.hidden = true;
    s.innerHTML = "";
    document.body.style.overflow = "";
  }

  function openHotel(key) {
    var h = T.hotels[key];
    var inner = "";
    inner += '<div style="background:#FDEFE5;border-radius:.8rem;padding:.6rem .75rem;margin-bottom:.6rem">';
    inner += '<div style="font-size:1rem;font-weight:900;color:#B3480F;line-height:1.4">把這一頁拿給司機或店員看</div></div>';

    inner += '<div class="namecard">';
    inner += '<div class="label">飯店名稱</div>';
    inner += '<div class="hotel-ja ja">' + esc(h.nameJa) + "</div>";
    inner += "<hr>";
    inner += '<div class="label">住所</div>';
    inner += '<div class="addr-ja ja">' + esc(h.addrJa) + "</div>";
    inner += "<hr>";
    inner += '<div class="say-ja ja">すみません、ここまでお願いします。</div>';
    inner += '<div class="say-zh">不好意思，麻煩載我到這裡。</div>';
    inner += "</div>";

    inner += '<a class="btn big" style="margin-top:.8rem" href="' + esc(mapsUrl(h)) + '" target="_blank" rel="noopener">' + ICON.nav + " 開地圖導航</a>";

    if (h.checkIn || h.checkOut) {
      inner += '<div class="darknote"><div>';
      if (h.checkIn) { inner += "入住 " + esc(h.checkIn); }
      if (h.checkIn && h.checkOut) { inner += " ・ "; }
      if (h.checkOut) { inner += "退房 " + esc(h.checkOut); }
      inner += "</div></div>";
    }

    openSheet("dark", inner);
  }

  function openPhrases() {
    var list = T.phrases.slice().sort(function (a, b) {
      return (b.urgent ? 1 : 0) - (a.urgent ? 1 : 0);
    });
    var inner = '<h2 class="sheet-h">日文求助小卡</h2>';
    inner += '<div class="sheet-sub">點一下放大，拿給對方看</div>';
    list.forEach(function (p, i) {
      inner += '<button class="phrase' + (p.urgent ? " urgent" : "") + '" data-p="' + i + '">';
      inner += '<span class="zh">' + esc(p.zh) + "</span>";
      inner += '<span class="ja">' + esc(p.ja) + "</span></button>";
    });
    openSheet("light", inner);

    var btns = $("#sheet").querySelectorAll("[data-p]");
    for (var i = 0; i < btns.length; i++) {
      (function (b) {
        b.addEventListener("click", function () {
          openPhraseBig(list[Number(b.getAttribute("data-p"))]);
        });
      })(btns[i]);
    }
  }

  function openPhraseBig(p) {
    var inner = '<div class="phrase-big">';
    inner += '<div class="zh">' + esc(p.zh) + "</div>";
    inner += '<div class="ja">' + esc(p.ja) + "</div>";
    if (p.say) { inner += '<div class="say">唸法：<b>' + esc(p.say) + "</b></div>"; }
    inner += "</div>";
    inner += '<button class="btn big light" id="back-list" style="margin-top:.9rem">回小卡清單</button>';
    openSheet("dark", inner);
    $("#back-list").addEventListener("click", openPhrases);
  }

  function openRate() {
    var amounts = [100, 500, 1000, 3000, 5000, 10000, 30000];
    var inner = '<h2 class="sheet-h">日幣換算表</h2>';
    inner += '<div class="sheet-sub">大約的金額，看看就好</div>';
    inner += '<table class="rate-table"><tr><th>日圓</th><th>約台幣</th></tr>';
    amounts.forEach(function (a) {
      var twd = Math.round(a * T.jpyToTwd);
      inner += "<tr><td>" + a.toLocaleString("zh-TW") + " 円</td><td>" + twd.toLocaleString("zh-TW") + " 元</td></tr>";
    });
    inner += "</table>";
    inner += '<div class="note-calm" style="margin-top:.8rem"><b>！</b><span>匯率用 1 円 ≈ ' + T.jpyToTwd + " 元台幣計算，只是大概</span></div>";
    openSheet("light", inner);
  }

  function openCheck() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem("kt-check") || "{}"); } catch (e) {}
    var inner = '<h2 class="sheet-h">行李與藥品清單</h2>';
    inner += '<div class="sheet-sub">收好的就點一下打勾</div>';
    T.checklist.forEach(function (item, i) {
      var on = !!saved[i];
      inner += '<button class="check" data-c="' + i + '" aria-pressed="' + on + '">';
      inner += '<span class="box">' + (on ? ICON.tick : "") + "</span>";
      inner += '<span class="tx">' + esc(item) + "</span></button>";
    });
    openSheet("light", inner);

    var btns = $("#sheet").querySelectorAll("[data-c]");
    for (var i = 0; i < btns.length; i++) {
      (function (b) {
        b.addEventListener("click", function () {
          var k = b.getAttribute("data-c");
          var on = b.getAttribute("aria-pressed") !== "true";
          b.setAttribute("aria-pressed", String(on));
          b.querySelector(".box").innerHTML = on ? ICON.tick : "";
          saved[k] = on;
          try { localStorage.setItem("kt-check", JSON.stringify(saved)); } catch (e) {}
        });
      })(btns[i]);
    }
  }

  function openInstall() {
    var inner = '<h2 class="sheet-h">裝到手機桌面</h2>';
    inner += '<div class="sheet-sub">裝好之後，沒有網路也打得開</div>';
    inner += '<div class="howto"><h3>iPhone（用 Safari 開）</h3><ol>';
    inner += "<li>按下面中間的「分享」圖示</li>";
    inner += "<li>往下找「加入主畫面」</li>";
    inner += "<li>按右上角「新增」</li></ol></div>";
    inner += '<div class="howto"><h3>Android（用 Chrome 開）</h3><ol>';
    inner += "<li>按右上角的三個點</li>";
    inner += "<li>選「加到主畫面」或「安裝應用程式」</li>";
    inner += "<li>按「安裝」</li></ol></div>";
    inner += '<div class="note-calm"><b>！</b><span>桌面上會多一個圖示，以後直接按那個就好</span></div>';
    openSheet("light", inner);
  }

  /* ---------- 檢查更新 ---------- */

  function setUpdateText(badge, sub) {
    var b = $("#up-badge");
    var s = document.querySelector('[data-sub="update"]');
    if (b) { b.textContent = badge; }
    if (s) { s.textContent = sub; }
  }

  /* 強制換到新版：
     1. 清掉 service worker 的快取
     2. 把 service worker 註銷
     3. 用 cache:"reload" 重抓每個檔案，順便蓋掉瀏覽器自己的 HTTP 快取
        （少了這一步，重新載入後還是會拿到舊檔）
     4. 重新載入 */
  var CORE_FILES = [
    "./index.html",
    "./css/style.css",
    "./js/data.js",
    "./js/app.js",
    "./manifest.json"
  ];

  async function hardRefresh() {
    try {
      if (window.caches) {
        var keys = await caches.keys();
        await Promise.all(keys.map(function (k) { return caches.delete(k); }));
      }
      if (navigator.serviceWorker) {
        var regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(function (r) { return r.unregister(); }));
      }
    } catch (e) {}

    try {
      await Promise.all(CORE_FILES.map(function (u) {
        return fetch(u, { cache: "reload" }).catch(function () {});
      }));
    } catch (e) {}

    location.reload();
  }

  async function checkUpdate() {
    setUpdateText("檢查中", "正在看看有沒有新版…");
    try {
      var res = await fetch("./js/data.js?t=" + Date.now(), { cache: "no-store" });
      var txt = await res.text();
      var m = txt.match(/version:\s*"([^"]+)"/);
      var remote = m ? m[1] : null;
      if (remote && remote !== T.version) {
        setUpdateText("更新中", "有新版，正在更新…");
        await hardRefresh();
        return;
      }
      setUpdateText("已最新", "已經是最新版 " + T.version + " ・ " + T.updated);
    } catch (e) {
      setUpdateText("沒網路", "現在沒有網路，等有網路再按一次");
    }
  }

  /* ---------- 切換畫面 ---------- */

  var SCREENS = ["today", "flights", "hotels", "tools"];

  function go(name) {
    SCREENS.forEach(function (s) {
      var el = $("#s-" + s);
      if (el) { el.classList.toggle("on", s === name); }
      var b = document.querySelector('#nav button[data-s="' + s + '"]');
      if (b) {
        if (s === name) { b.setAttribute("aria-current", "page"); }
        else { b.removeAttribute("aria-current"); }
      }
    });
    window.scrollTo(0, 0);
  }

  function initNav() {
    var items = [
      ["today", ICON.cal, "今天"],
      ["flights", ICON.plane, "航班"],
      ["hotels", ICON.bed, "住宿"],
      ["tools", ICON.gear, "實用"]
    ];
    var html = "";
    items.forEach(function (it) {
      html += '<button data-s="' + it[0] + '">' + it[1] + "<span>" + it[2] + "</span></button>";
    });
    $("#nav").innerHTML = html;
    var btns = $("#nav").querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      (function (b) {
        b.addEventListener("click", function () { go(b.getAttribute("data-s")); });
      })(btns[i]);
    }
  }

  /* ---------- 啟動 ---------- */

  function init() {
    $("#brand").textContent = T.title;
    initScale();
    initNav();

    var rti = realTodayIndex();
    if (rti >= 0) { dayIndex = rti; }
    else if (daysUntilStart() > 0) { dayIndex = 0; }
    else { dayIndex = T.days.length - 1; }

    renderToday();
    renderFlights();
    renderHotels();
    renderTools();
    go("today");

    /* 倒數每 30 秒更新一次 */
    setInterval(function () {
      if (realTodayIndex() === dayIndex) { renderToday(); }
    }, 30000);

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("./sw.js").catch(function () {});
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
