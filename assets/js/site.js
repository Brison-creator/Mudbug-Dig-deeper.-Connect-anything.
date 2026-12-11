/* Mudbug — site behaviour. Plain JavaScript, no dependencies. Settings come from config.js. */
(function () {
  "use strict";

  var CFG = window.MUDBUG || {};
  var LINKS = CFG.links || {};
  var TOOLS = CFG.tools || [];
  var doc = document;
  var root = doc.documentElement;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* live only if the switch is on AND at least one pay route is a usable https link */
  var LIVE = CFG.checkoutLive === true && (!!safeUrl(CFG.accountUrl || "") || (CFG.packs || []).some(function (p) { return !!payLink(p); }));
  if (CFG.checkoutLive === true && !LIVE && window.console) console.warn("Mudbug: checkoutLive is true but no usable https payment link was found; site left in pre-launch mode.");
  var FREE = (CFG.freeTrial && +CFG.freeTrial.amount) || 0;
  /* announcement: { prelaunch, live } picked by the checkout switch; a flat { text, ... } also works */
  var ANN = (function () {
    var a = CFG.announcement || {};
    if (a.prelaunch || a.live) return (LIVE ? a.live : a.prelaunch) || {};
    return a;
  })();
  root.classList.add("js");

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(sel, el) { return (el || doc).querySelector(sel); }
  function $$(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function money(n) {
    var cur = CFG.currency || "$";
    n = Number(n);
    if (!isFinite(n)) return "";
    if (Math.round(n) === n) return cur + n.toLocaleString("en-US");
    var cents = Math.round(n * 1000) / 10;
    return cur + n.toFixed(Math.round(cents) === cents ? 2 : 3);
  }
  /* a computed amount: always two decimals, three only when there is a fraction of a cent */
  function amt(n) {
    n = Math.round(n * 1000) / 1000;
    var cents = Math.round(n * 1000) / 10;
    return (CFG.currency || "$") + n.toFixed(Math.round(cents) === cents ? 2 : 3);
  }
  function tool(id) {
    for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === id) return TOOLS[i];
    return null;
  }
  /* {packs}, {dig}, {digSmall} and {free} in config text are filled in from the config numbers */
  function fill(s) {
    var dig = tool("dig"), packs = (CFG.packs || []).map(function (p) { return money(+p.amount); });
    var map = {
      dig: dig ? money(dig.price) : "",
      digSmall: dig && dig.smallPrice != null ? money(dig.smallPrice) : "",
      packs: packs.length > 1 ? packs.slice(0, -1).join(", ") + " or " + packs[packs.length - 1] : packs.join(""),
      free: money(FREE)
    };
    return String(s == null ? "" : s).replace(/\{(dig|digSmall|packs|free)\}/g, function (m, k) { return map[k]; });
  }
  function safeUrl(u, hostTest) {
    try {
      var p = new URL(u);
      if (p.protocol !== "https:") return null;
      if (hostTest && !hostTest.test(p.hostname)) return null;
      return p;
    } catch (e) { return null; }
  }
  /* a pack's Stripe Payment Link, or null unless it is a live https://buy.stripe.com/... link */
  function payLink(p) {
    var u = safeUrl((p && p.stripeLink) || "", /^buy\.stripe\.com$/);
    return u && u.pathname.length > 1 && !/^\/test_/.test(u.pathname) ? u : null;
  }
  function contactHref() {
    var m = (CFG.contactEmail || "").trim();
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) return "mailto:" + m + "?subject=" + encodeURIComponent("Mudbug");
    return "https://nohm.app/support";
  }
  function ext(href) { return /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ""; }

  var MARK = '<img class="mark" src="assets/img/mascot-96.png" width="28" height="28" alt="">';
  /* pixel icons for the four tools, drawn on the same grid as the mark */
  var TOOL_ICONS = {"find": "M2 0h5v1h-5zM1 1h1v1h-1zM7 1h1v1h-1zM0 2h1v1h-1zM8 2h1v1h-1zM0 3h1v1h-1zM8 3h1v1h-1zM0 4h1v1h-1zM8 4h1v1h-1zM0 5h1v1h-1zM8 5h1v1h-1zM0 6h1v1h-1zM8 6h1v1h-1zM1 7h1v1h-1zM7 7h1v1h-1zM2 8h7v1h-7zM8 9h2v1h-2zM9 10h2v1h-2zM10 11h2v1h-2z", "enrich": "M0 1h2v1h-2zM3 1h9v1h-9zM0 2h2v1h-2zM3 2h9v1h-9zM0 5h2v1h-2zM3 5h7v1h-7zM0 6h2v1h-2zM3 6h7v1h-7zM0 9h2v1h-2zM3 9h9v1h-9zM0 10h2v1h-2zM3 10h9v1h-9z", "dig": "M4 0h4v1h-4zM4 1h1v1h-1zM7 1h1v1h-1zM4 2h4v1h-4zM5 3h2v1h-2zM5 4h2v1h-2zM5 5h2v1h-2zM2 6h8v1h-8zM2 7h8v1h-8zM2 8h8v1h-8zM2 9h8v1h-8zM3 10h6v1h-6zM4 11h4v1h-4z", "tech": "M3 0h1v1h-1zM5 0h2v1h-2zM8 0h1v1h-1zM3 1h1v1h-1zM5 1h2v1h-2zM8 1h1v1h-1zM2 2h8v1h-8zM0 3h3v1h-3zM9 3h3v1h-3zM2 4h1v1h-1zM4 4h4v1h-4zM9 4h1v1h-1zM0 5h3v1h-3zM4 5h4v1h-4zM9 5h3v1h-3zM0 6h3v1h-3zM4 6h4v1h-4zM9 6h3v1h-3zM2 7h1v1h-1zM4 7h4v1h-4zM9 7h1v1h-1zM0 8h3v1h-3zM9 8h3v1h-3zM2 9h8v1h-8zM3 10h1v1h-1zM5 10h2v1h-2zM8 10h1v1h-1zM3 11h1v1h-1zM5 11h2v1h-2zM8 11h1v1h-1z"};
  function ticon(id) { return TOOL_ICONS[id] ? '<svg class="ticon" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="' + TOOL_ICONS[id] + '"/></svg>' : ""; }
  var CHEV = '<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5"/></svg>';
  var NE = '<svg viewBox="0 0 8 8" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M1.5 6.5 6.5 1.5M2.5 1.5h4v4"/></svg>';
  var ARROW = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4"/></svg>';

  /* ---------- header, announcement bar, mobile menu ---------- */
  var page = (doc.body && doc.body.getAttribute("data-page")) || "";
  function cur(name) { return page === name ? ' aria-current="page"' : ""; }

  function buildTop() {
    var ann = ANN;
    var dismissed = false;
    try { dismissed = sessionStorage.getItem("mb-bar") === ann.text; } catch (e) {}
    var showBar = !!ann.text && !dismissed;
    if (!showBar) root.classList.add("bar-off");

    var toolLinks = TOOLS.map(function (t) {
      return '<a class="has-icon" href="./#tool-' + esc(t.id) + '">' + ticon(t.id) + "<b>" + esc(t.name) + "</b><span>" + esc(t.desc) + "</span></a>";
    }).join("");
    var c = contactHref();

    var html =
      '<a class="skip" href="#main">Skip to content</a>' +
      '<header class="hdr" id="hdr"><div class="hdr-in">' +
        '<a class="brand" href="./" aria-label="Mudbug home">' + MARK + "<span>Mudbug</span></a>" +
        '<nav class="nav" aria-label="Main">' +
          '<div class="nav-item" data-menu>' +
            '<button class="nav-pill" type="button" aria-expanded="false" aria-controls="menu-tools">Tools ' + CHEV + "</button>" +
            '<div class="menu" id="menu-tools">' + toolLinks + "</div>" +
          "</div>" +
          '<a class="nav-pill" href="./#how">How it works</a>' +
          '<a class="nav-pill" href="pricing.html"' + cur("pricing") + ">Pricing</a>" +
          '<a class="nav-pill" href="./#faq">FAQ</a>' +
        "</nav>" +
        '<div class="hdr-right">' +
          '<a class="hdr-link" href="' + esc(c) + '"' + ext(c) + ">Contact</a>" +
          '<span class="hdr-sep" aria-hidden="true"></span>' +
          '<a class="hdr-link" href="' + esc(LINKS.nohm || "https://nohm.app") + '" target="_blank" rel="noopener">A NOHM product</a>' +
          '<a class="pill-cta" href="pricing.html#buy">Get started</a>' +
          '<button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mnav">' +
            '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 6.5h14M3 13.5h14"/></svg>' +
          "</button>" +
        "</div>" +
      "</div></header>";

    if (ann.text) {
      html +=
        '<div class="bar" id="bar" role="region" aria-label="Announcement">' +
          '<p><span class="long">' + esc(ann.text) + '</span><span class="short">' + esc(ann.short || ann.text) + "</span></p>" +
          (ann.cta && ann.href ? '<a class="bar-btn" href="' + esc(ann.href) + '">' + esc(ann.cta) + " &rarr;</a>" : "") +
          '<button class="bar-x" type="button" aria-label="Dismiss announcement">' +
            '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12"/></svg>' +
          "</button>" +
        "</div>";
    }

    html +=
      '<nav class="mnav" id="mnav" aria-label="Main" hidden>' +
        '<div class="mnav-label">Tools</div>' +
        TOOLS.map(function (t) {
          return '<a class="row has-icon" href="./#tool-' + esc(t.id) + '">' + ticon(t.id) + "<b>" + esc(t.name) + "</b><span>" + esc(t.fn) + "</span></a>";
        }).join("") +
        '<div class="mnav-label">Mudbug</div>' +
        '<a class="row" href="./#how"><b>How it works</b></a>' +
        '<a class="row" href="pricing.html"><b>Pricing</b></a>' +
        '<a class="row" href="./#faq"><b>FAQ</b></a>' +
        '<a class="row" href="' + esc(c) + '"' + ext(c) + "><b>Contact</b></a>" +
        '<a class="row" href="' + esc(LINKS.nohm || "https://nohm.app") + '" target="_blank" rel="noopener"><b>NOHM</b><span>Mudbug is a product of NOHM</span></a>' +
        '<a class="btn btn-block" href="pricing.html#buy">Get started</a>' +
      "</nav>";

    var mount = $("#top");
    if (mount) mount.outerHTML = html;
    else doc.body.insertAdjacentHTML("afterbegin", html);
  }

  function buildFooter() {
    var mount = $("#footer");
    if (!mount) return;
    var c = contactHref();
    var nohm = esc(LINKS.nohm || "https://nohm.app");
    function li(label, href, external) {
      return '<li><a href="' + esc(href) + '"' + (external ? ' target="_blank" rel="noopener"' : "") + ">" + esc(label) + (external ? NE : "") + "</a></li>";
    }
    mount.outerHTML =
      '<footer class="ftr"><div class="ftr-in">' +
        '<a class="brand" href="./" aria-label="Mudbug home">' + MARK + "<span>Mudbug</span></a>" +
        '<p class="ftr-tag">Lead research for AI assistants. A product of <a href="' + nohm + '" target="_blank" rel="noopener">NOHM</a>.</p>' +
        '<div class="ftr-cols">' +
          '<div class="ftr-col"><h2>Product</h2><ul>' +
            li("Tools", "./#tools") + li("How it works", "./#how") + li("Honest outcomes", "./#outcomes") +
            li("Pricing", "pricing.html") + li("FAQ", "./#faq") +
          "</ul></div>" +
          '<div class="ftr-col"><h2>Tools</h2><ul>' +
            TOOLS.map(function (t) { return li(t.name, "./#tool-" + t.id); }).join("") +
          "</ul></div>" +
          '<div class="ftr-col"><h2>Company</h2><ul>' +
            li("NOHM", LINKS.nohm || "https://nohm.app", true) +
            li("Contact", c, /^https?:/.test(c)) +
            (LINKS.github ? li("GitHub", LINKS.github, true) : "") +
          "</ul></div>" +
        "</div>" +
        '<div class="ftr-legal">' +
          "<span>&copy; " + new Date().getFullYear() + " NOHM LLC</span><i>&middot;</i>" +
          "<span>Mudbug is a product of NOHM</span>" +
          (LINKS.privacy ? '<i>&middot;</i><a href="' + esc(LINKS.privacy) + '" target="_blank" rel="noopener">Privacy</a>' : "") +
          (LINKS.terms ? '<i>&middot;</i><a href="' + esc(LINKS.terms) + '" target="_blank" rel="noopener">Terms</a>' : "") +
        "</div>" +
      "</div></footer>";
  }

  function wireTop() {
    var hdr = $("#hdr");
    function onScroll() { if (hdr) hdr.classList.toggle("scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* dropdown: hover on pointer devices, click and keyboard everywhere */
    $$("[data-menu]").forEach(function (item) {
      var btn = $("button", item);
      var closeT;
      function set(open) { item.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false"); }
      item.addEventListener("pointerenter", function (e) { if (e.pointerType !== "mouse") return; clearTimeout(closeT); set(true); });
      item.addEventListener("pointerleave", function (e) { if (e.pointerType !== "mouse") return; closeT = setTimeout(function () { set(false); }, 120); });
      btn.addEventListener("click", function (e) {
        /* a mouse click lands just after hover has opened the menu: keep it open. Keyboard and touch toggle. */
        var hoverOpened = e.detail !== 0 && window.matchMedia && window.matchMedia("(hover: hover)").matches;
        set(hoverOpened ? true : btn.getAttribute("aria-expanded") !== "true");
      });
      item.addEventListener("focusout", function (e) { if (!item.contains(e.relatedTarget)) set(false); });
      item.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); btn.focus(); } });
      doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") set(false); });
      $$("a", item).forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    });

    var bar = $("#bar");
    if (bar) {
      $(".bar-x", bar).addEventListener("click", function () {
        root.classList.add("bar-off");
        try { sessionStorage.setItem("mb-bar", ANN.text || ""); } catch (e) {}
      });
    }

    var burger = $(".burger"), mnav = $("#mnav");
    if (burger && mnav) {
      var setNav = function (open) {
        mnav.hidden = !open;
        burger.setAttribute("aria-expanded", open ? "true" : "false");
        burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        doc.body.style.overflow = open ? "hidden" : "";
        $$("#main, .ftr, #bar").forEach(function (el) { el.inert = open; });
      };
      burger.addEventListener("click", function () { setNav(mnav.hidden); });
      mnav.addEventListener("click", function (e) { if (e.target.closest("a")) setNav(false); });
      doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && !mnav.hidden) { setNav(false); burger.focus(); } });
      window.addEventListener("resize", function () { if (window.innerWidth > 900 && !mnav.hidden) setNav(false); });
    }
  }

  /* ---------- dithered contour texture (drawn, not an image) ---------- */
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (s + 0x6d2b79f5) >>> 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function drawDither(cv) {
    var box = cv.parentElement.getBoundingClientRect();
    var w = Math.round(box.width), h = Math.round(box.height);
    if (!w || !h) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = w * dpr; cv.height = h * dpr;
    var ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    var cell = +cv.getAttribute("data-cell") || 7;
    var dot = Math.max(2, cell - 2);
    var tone = cv.getAttribute("data-tone") || "light";
    var density = +cv.getAttribute("data-density") || 1;
    ctx.fillStyle = tone === "dark" ? "rgba(0,0,0,0.13)" : tone === "faint" ? "rgba(0,0,0,0.045)" : "rgba(0,0,0,0.085)";
    var rand = rng(+cv.getAttribute("data-seed") || 7);
    var n = Math.max(4, Math.round((w * h) / 150000 * density));
    var pts = [];
    for (var i = 0; i < n; i++) {
      pts.push({ x: rand() * w, y: rand() * h, r: 110 + rand() * 190, k: 13 + rand() * 9, p: rand() * 6.28 });
    }
    for (var gy = 0; gy * cell < h; gy++) {
      for (var gx = 0; gx * cell < w; gx++) {
        var x = gx * cell, y = gy * cell, f = 0;
        for (var j = 0; j < pts.length; j++) {
          var p = pts[j], dx = x - p.x, dy = (y - p.y) * 1.25, d = Math.sqrt(dx * dx + dy * dy);
          if (d > p.r * 2.4) continue;
          var fall = Math.exp(-(d * d) / (2 * p.r * p.r));
          f += fall * (0.5 + 0.5 * Math.cos(d / p.k + p.p));
        }
        if (f * 17 > BAYER[(gy & 3) * 4 + (gx & 3)] + 2.5) ctx.fillRect(x, y, dot, dot);
      }
    }
  }
  function initDither() {
    var all = $$("canvas.dither");
    if (!all.length) return;
    var t;
    function draw() { all.forEach(drawDither); }
    draw();
    window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(draw, 150); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(draw);
  }

  /* ---------- pricing, from config ---------- */
  function renderPricing() {
    $$("[data-price]").forEach(function (el) { var t = tool(el.getAttribute("data-price")); if (t) el.textContent = money(t.price); });
    $$("[data-unit]").forEach(function (el) { var t = tool(el.getAttribute("data-unit")); if (t) el.textContent = t.unit; });
    $$("[data-contact]").forEach(function (el) { var c = contactHref(); el.setAttribute("href", c); if (/^https?:/.test(c)) { el.target = "_blank"; el.rel = "noopener"; } });
    $$("[data-free-credit]").forEach(function (el) {
      if (FREE > 0) el.textContent = el.textContent.replace("{credit}", money(FREE));
      else el.hidden = true;
    });

    $$("[data-prelaunch]").forEach(function (el) { el.hidden = LIVE; });

    var list = $("[data-price-list]");
    if (list) {
      list.innerHTML = TOOLS.map(function (t) {
        return "<li><span>" + esc(t.name) + '</span><span class="amt">' + money(t.price) + "<small>" + esc(t.short || t.unit) + "</small></span></li>";
      }).join("") + '<li><span>Sites that cannot be read</span><span class="amt free">Free</span></li>';
    }

    var grid = $("[data-tool-grid]");
    if (grid) {
      grid.innerHTML = TOOLS.map(function (t) {
        return '<div class="pcell">' +
          '<div class="pcell-icon">' + ticon(t.id) + "</div>" +
          '<div class="pcell-top"><h3 class="pcell-name">' + esc(t.name) + "</h3></div>" +
          '<div class="pcell-fn">' + esc(t.fn) + "</div>" +
          '<div class="price"><b>' + money(t.price) + "</b><span>" + esc(t.unit) + "</span></div>" +
          '<p class="pcell-desc">' + esc(t.desc) + "</p>" +
          '<div class="cellchips">' + (t.chips || []).map(function (c) { return "<span>" + esc(c) + "</span>"; }).join("") + "</div>" +
          '<p class="pcell-note"><b>' + esc(fill(t.note)) + "</b></p>" +
        "</div>";
      }).join("");
    }

    var packs = $("[data-packs]");
    if (packs) {
      var live = LIVE;
      var wait = safeUrl(CFG.waitlistUrl || "");
      var offBtn = wait
        ? '<a class="btn btn-line btn-block" href="' + esc(wait.toString()) + '" target="_blank" rel="noopener">Join the waitlist</a>'
        : '<span class="btn btn-off btn-block">Opens soon</span>';
      var enrich = tool("enrich"), dig = tool("dig");
      var anyLive = false;
      packs.innerHTML = (CFG.packs || []).map(function (p) {
        var acct = live ? safeUrl(CFG.accountUrl || "") : null;
        var u = acct || (live ? payLink(p) : null);
        if (live && !acct && p.stripeLink && !u && window.console) console.warn("Mudbug: stripeLink for " + p.id + " is not a live buy.stripe.com Payment Link; button left off.");
        var btn;
        if (u) {
          anyLive = true;
          if (acct) u.searchParams.set("amount", String(p.amount));
          u.searchParams.set("utm_source", "mudbug_site");
          u.searchParams.set("utm_content", p.id);
          btn = '<a class="btn btn-block" href="' + esc(u.toString()) + '" rel="noopener">Add ' + money(p.amount) + " " + ARROW + "</a>";
        } else {
          btn = offBtn;
        }
        var buys = [];
        if (enrich && enrich.price > 0) buys.push("<b>" + Math.floor(p.amount / enrich.price + 1e-9).toLocaleString("en-US") + "</b> companies enriched");
        if (dig && dig.price > 0) buys.push("<b>" + Math.floor(p.amount / dig.price + 1e-9).toLocaleString("en-US") + "</b> full profiles");
        return '<div class="pcell">' +
          '<div class="pcell-top"><h3 class="pcell-name">' + esc(p.label) + "</h3>" + (p.badge ? '<span class="badge">' + esc(p.badge) + "</span>" : "") + "</div>" +
          '<div class="price"><b>' + money(p.amount) + "</b><span>one-time top-up</span></div>" +
          '<p class="pcell-desc">' + esc(p.blurb) + "</p>" +
          '<p class="pcell-note">' + (buys.length ? "Covers up to " + buys.join(" or ") + "." : "") + (p.note ? " " + esc(p.note) : "") + "</p>" +
          btn +
        "</div>";
      }).join("");
      if (FREE > 0) {
        var ft = CFG.freeTrial, facct = live ? safeUrl(CFG.accountUrl || "") : null;
        var fbtn = facct
          ? '<a class="btn btn-line btn-block" href="' + esc(facct.toString()) + '" rel="noopener">Start free</a>'
          : (live ? '<span class="btn btn-off btn-block">Added when you first connect</span>' : offBtn);
        packs.innerHTML =
          '<div class="pcell">' +
            '<div class="pcell-top"><h3 class="pcell-name">Free trial</h3><span class="badge badge-good">No card</span></div>' +
            '<div class="price"><b>' + money(FREE) + "</b><span>once per account</span></div>" +
            '<p class="pcell-desc">' + esc(ft.blurb || "") + "</p>" +
            '<p class="pcell-note">' + esc(ft.limits || "") + "</p>" +
            fbtn +
          "</div>" + packs.innerHTML;
      }
      var cells = packs.children.length;
      packs.className = "pgrid" + (cells === 3 ? " c3" : cells === 2 ? " c2" : "");
      var notice = $("[data-notice]");
      if (notice) notice.hidden = anyLive;
      $$("[data-when-live]").forEach(function (el) { el.hidden = !anyLive; });
    }

    var ex = $("[data-example]");
    if (ex && CFG.example) {
      var total = 0;
      var rows = (CFG.example.lines || []).map(function (l) {
        if (l.free) return "<li><span>" + esc(l.label) + '</span><span class="z">' + (CFG.currency || "$") + "0.00</span></li>";
        var t = tool(l.tool); if (!t) return "";
        var sub = Math.round(t.price * l.qty * 1000) / 1000; total += sub;
        return "<li><span>" + esc(l.label) + " &times; " + money(t.price) + "</span><span>" + amt(sub) + "</span></li>";
      }).join("");
      ex.innerHTML = "<h3>" + esc(CFG.example.title) + "</h3><ul>" + rows +
        '<li class="sum"><span>Total</span><span>' + amt(total) + "</span></li></ul>" +
        "<p>" + esc(CFG.example.note || "") + "</p>";
    }

    var faq = $("[data-faq]");
    if (faq && CFG.faq) {
      faq.innerHTML = CFG.faq.filter(function (f) { return FREE > 0 || !f.freeOnly; }).map(function (f, i) {
        return '<div class="faq-item"><button class="faq-q" type="button" aria-expanded="false" aria-controls="pfaq-' + i + '"><span>' + esc(f.q) +
          '</span><span class="pm" aria-hidden="true"></span></button><div class="faq-a" id="pfaq-' + i + '"><div><p>' + esc(fill(f.a)) + "</p></div></div></div>";
      }).join("");
    }
  }

  /* ---------- interactions ---------- */
  function initFaq() {
    $$(".faq-q").forEach(function (btn) {
      var panel = btn.nextElementSibling;
      function sync() { var open = btn.getAttribute("aria-expanded") === "true"; if (panel) { if (open) panel.removeAttribute("inert"); else panel.setAttribute("inert", ""); } }
      sync();
      btn.addEventListener("click", function () { btn.setAttribute("aria-expanded", btn.getAttribute("aria-expanded") === "true" ? "false" : "true"); sync(); });
    });
  }

  function inView(el, cb) {
    if (!("IntersectionObserver" in window)) { cb(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting); }); }, { threshold: 0.25 }).observe(el);
  }

  /* generic "one of N" switcher with optional auto-advance */
  function switcher(scope, opts) {
    if (!scope) return;
    var ids = opts.ids, i = 0, timer = null, auto = !reduced && opts.interval > 0, visible = false;
    function show(n, timed) {
      i = (n + ids.length) % ids.length;
      opts.groups.forEach(function (sel) {
        $$(sel, scope).forEach(function (el) {
          var on = el.getAttribute(opts.attr) === ids[i];
          el.classList.toggle("on", on);
          el.classList.toggle("timed", on && !!timed);
          if (el.hasAttribute("aria-selected")) el.setAttribute("aria-selected", on ? "true" : "false");
          if (el.hasAttribute("aria-expanded")) el.setAttribute("aria-expanded", on ? "true" : "false");
          if (el.hasAttribute("aria-pressed")) el.setAttribute("aria-pressed", on ? "true" : "false");
        });
      });
      if (opts.onShow) opts.onShow(ids[i]);
    }
    var hovering = false;
    function untime() { $$(".timed", scope).forEach(function (el) { el.classList.remove("timed"); }); }
    function tick() { clearTimeout(timer); if (!auto || !visible || hovering) return; timer = setTimeout(function () { show(i + 1, true); tick(); }, opts.interval); }
    function stop() { auto = false; clearTimeout(timer); untime(); if (opts.onStop) opts.onStop(); }
    /* never move content out from under someone: stop for good on keyboard focus, pause while pointed at */
    scope.addEventListener("focusin", function () { if (auto) stop(); });
    scope.addEventListener("pointerenter", function (e) { if (e.pointerType !== "mouse") return; hovering = true; clearTimeout(timer); untime(); });
    scope.addEventListener("pointerleave", function (e) { if (e.pointerType !== "mouse") return; hovering = false; if (auto && visible) { show(i, true); tick(); } });
    scope.addEventListener("click", function (e) {
      var t = e.target.closest("[" + opts.trigger + "]");
      if (!t || !scope.contains(t)) return;
      var n = ids.indexOf(t.getAttribute(opts.trigger));
      if (n > -1) { stop(); show(n, false); }
    });
    show(0, false);
    inView(scope, function (v) { visible = v; if (v && auto && !hovering) { show(i, true); tick(); } else { clearTimeout(timer); untime(); } });
    return { show: function (id) { var n = ids.indexOf(id); if (n > -1) { stop(); show(n, false); } } };
  }

  function initTools() {
    var scope = $("#tools");
    if (!scope) return;
    var ids = $$(".acc-item", scope).map(function (el) { return el.getAttribute("data-tool"); });
    $$(".acc-item", scope).forEach(function (el) { var b = $(".acc-btn", el); if (b) b.insertAdjacentHTML("afterbegin", ticon(el.getAttribute("data-tool"))); });
    var desc = $(".tab-desc", scope);
    var sw = switcher(scope, {
      ids: ids, attr: "data-tool", trigger: "data-go", interval: 7000,
      groups: [".acc-item", ".chat", ".tab"],
      onShow: function (id) {
        $$(".acc-item", scope).forEach(function (it) {
          var on = it.getAttribute("data-tool") === id, b = $(".acc-btn", it), p = $(".acc-panel", it);
          if (b) b.setAttribute("aria-expanded", on ? "true" : "false");
          if (p) { if (on) p.removeAttribute("inert"); else p.setAttribute("inert", ""); }
        });
        if (desc) desc.innerHTML = descHtml(id) || desc.innerHTML;
      }
    });
    /* reserve room for the longest description so auto-advance never moves the content below */
    function descHtml(id) {
      var src = $('.acc-item[data-tool="' + id + '"] .acc-panel p', scope), fn = $('.acc-item[data-tool="' + id + '"] .fn', scope);
      return src ? esc(src.textContent) + (fn ? "<code>" + esc(fn.textContent) + "</code>" : "") : "";
    }
    function fitDesc() {
      if (!desc) return;
      var keep = desc.innerHTML, max = 0;
      desc.style.minHeight = "0";
      ids.forEach(function (id) { desc.innerHTML = descHtml(id); max = Math.max(max, desc.offsetHeight); });
      desc.innerHTML = keep;
      desc.style.minHeight = max ? max + "px" : "";
    }
    fitDesc();
    window.addEventListener("resize", fitDesc);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitDesc);
    function fromHash() {
      var m = /^#tool-([a-z]+)$/.exec(location.hash);
      if (!m || ids.indexOf(m[1]) < 0) return;
      sw.show(m[1]);
      setTimeout(function () { scope.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); }, 60);
    }
    window.addEventListener("hashchange", fromHash);
    /* tapping a tool link whose hash is already in the address fires no hashchange */
    document.addEventListener("click", function (e) { var a = e.target.closest('a[href*="#tool-"]'); if (a && a.hash === location.hash && a.pathname === location.pathname) fromHash(); });
    fromHash();
  }

  function initSteps() {
    var scope = $("#dig-demo");
    if (!scope) return;
    var foot = $("[data-foot]", scope), count = $("[data-count]", scope);
    var labels = { "1": "Checking robots.txt and how the site responds", "2": "Reading the pages most likely to hold contact details", "3": "Extracting details, with the source page for each contact" };
    switcher(scope, {
      ids: ["1", "2", "3"], attr: "data-step", trigger: "data-step-go", interval: 4200,
      groups: [".step", ".scene"],
      onShow: function (id) { if (foot) foot.textContent = labels[id]; if (count) count.textContent = "step " + id + " of 3"; }
    });
  }

  function initRail() {
    var rail = $(".rail");
    if (!rail) return;
    var prev = $("[data-rail='prev']"), next = $("[data-rail='next']");
    function step() { var c = $(".pcard", rail); return c ? c.getBoundingClientRect().width + 16 : 320; }
    function sync() {
      if (prev) prev.setAttribute("aria-disabled", String(rail.scrollLeft < 4));
      if (next) next.setAttribute("aria-disabled", String(rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 4));
    }
    if (prev) prev.addEventListener("click", function () { rail.scrollBy({ left: -step(), behavior: reduced ? "auto" : "smooth" }); });
    if (next) next.addEventListener("click", function () { rail.scrollBy({ left: step(), behavior: reduced ? "auto" : "smooth" }); });
    rail.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  }

  function initReveal() {
    var els = $$(".rv");
    if (!els.length) return;
    if (reduced || !("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    els.forEach(function (el) { io.observe(el); });
  }

  function initMarquee() {
    var m = $(".marquee");
    if (!m) return;
    var track = $(".marquee-track", m);
    if (!track) return;
    var clone = track.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    m.appendChild(clone);
    var label = $(".strip-label");
    if (label && !reduced) {
      var b = doc.createElement("button");
      b.type = "button";
      b.className = "mq-toggle";
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", "Pause the scrolling list");
      b.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true"><path class="i-pause" d="M2 1h2v8H2zM6 1h2v8H6z"/><path class="i-play" d="M2.5 1 9 5 2.5 9z"/></svg>';
      b.addEventListener("click", function () {
        var off = m.classList.toggle("paused");
        b.setAttribute("aria-pressed", off ? "true" : "false");
      });
      label.appendChild(b);
    }
  }

  /* ---------- go ---------- */
  buildTop();
  wireTop();
  function ready() {
    /* one failing step (a mistyped value in config.js, say) must not stop the rest */
    [buildFooter, renderPricing, initFaq, initTools, initSteps, initRail, initMarquee, initDither, initReveal].forEach(function (fn) {
      try { fn(); } catch (e) { if (window.console) console.error(e); }
    });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
