/*
 * Hash 路由与视图注册表
 * 切屏时必须调用上一屏 unmount() —— 会中计时器必须在此清理（第 10+ 条接入）。
 */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});
  var registry = {};
  var currentId = null;
  var currentView = null;
  var wrapEl = null;
  var crumbEl = null;
  var started = false;

  function normalize(hash) {
    var h = (hash || "").replace(/^#/, "").trim();
    if (!h) return "v-01";
    /* 样张/工具页：#dev-ui 等不以 v- 开头，不得强行加前缀 */
    if (h.indexOf("dev-") === 0) return h;
    if (h.charAt(0) === "v") return h;
    /* 纯数字短链：19 → v-19 */
    if (/^\d{1,2}$/.test(h)) {
      return "v-" + (h.length === 1 ? "0" + h : h);
    }
    return h;
  }

  function setNavActive(id) {
    VH.qsa(".nav-i[data-view]").forEach(function (a) {
      if (a.getAttribute("data-view") === id) a.classList.add("on");
      else a.classList.remove("on");
    });
  }

  function setCrumb(title) {
    if (!crumbEl) crumbEl = VH.qs("#crumb");
    if (crumbEl) crumbEl.textContent = title || "";
  }

  function go(id, opts) {
    opts = opts || {};
    id = normalize(id);
    if (!registry[id]) id = "v-01";
    var view = registry[id];
    if (!view) return;

    if (currentView && typeof currentView.unmount === "function") {
      try { currentView.unmount(); } catch (e) { console.error(e); }
    }

    if (!wrapEl) wrapEl = VH.qs("#view-root") || VH.qs(".wrap");
    if (wrapEl) {
      wrapEl.innerHTML = "";
      wrapEl.scrollTop = 0;
    }

    currentId = id;
    currentView = view;
    setNavActive(id);

    if (!opts.silentHash) {
      var want = "#" + id;
      if (location.hash !== want) {
        if (opts.replace) location.replace(want);
        else location.hash = id;
      }
    }

    /* 权限守卫：失权只渲染无权卡，不 mount 业务视图 */
    if (VH.auth && typeof VH.auth.guard === "function" && String(id).indexOf("dev-") !== 0) {
      if (!VH.auth.canView(id)) {
        setCrumb("无权访问");
        currentView = null;
        VH.auth.guard(id);
        return;
      }
    }

    setCrumb(view.title || id);
    if (typeof view.mount === "function") {
      view.mount(wrapEl);
    }
  }

  function onHash() {
    go(normalize(location.hash), { silentHash: true });
  }

  function start() {
    if (started) return;
    started = true;
    wrapEl = VH.qs("#view-root") || VH.qs(".wrap");
    crumbEl = VH.qs("#crumb");
    VH.on(window, "hashchange", onHash);
    go(normalize(location.hash), { silentHash: true, replace: true });
  }

  VH.router = {
    register: function (id, view) {
      registry[normalize(id)] = view;
    },
    go: function (id) { go(id); },
    current: function () { return currentId; },
    start: start
  };
})(window);
