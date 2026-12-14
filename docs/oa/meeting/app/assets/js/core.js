/* VH 命名空间 · DOM 工具 · toast · fmt（无 ES Module） */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }
  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === "className") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "html") node.innerHTML = v;
        else if (k === "style" && typeof v === "object") {
          Object.keys(v).forEach(function (sk) { node.style[sk] = v[sk]; });
        } else if (k.slice(0, 2) === "on" && typeof v === "function") {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else {
          node.setAttribute(k, v === true ? "" : String(v));
        }
      });
    }
    if (children != null) {
      var list = Array.isArray(children) ? children : [children];
      list.forEach(function (c) {
        if (c == null) return;
        if (typeof c === "string") node.appendChild(document.createTextNode(c));
        else node.appendChild(c);
      });
    }
    return node;
  }
  function on(target, type, handler, opts) {
    if (!target) return function () {};
    target.addEventListener(type, handler, opts || false);
    return function () { target.removeEventListener(type, handler, opts || false); };
  }
  function off(target, type, handler, opts) {
    if (!target) return;
    target.removeEventListener(type, handler, opts || false);
  }

  var toastTimer = null;
  function toast(msg, ms) {
    var box = qs("#toast");
    if (!box) {
      box = el("div", { id: "toast" });
      document.body.appendChild(box);
    }
    box.textContent = msg == null ? "" : String(msg);
    box.classList.add("on");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      box.classList.remove("on");
      toastTimer = null;
    }, ms || 2200);
  }

  function pad2(n) { return n < 10 ? "0" + n : String(n); }
  var fmt = {
    date: function (d) {
      if (!d) return "—";
      var x = d instanceof Date ? d : new Date(d);
      if (isNaN(x.getTime())) return "—";
      return x.getFullYear() + "-" + pad2(x.getMonth() + 1) + "-" + pad2(x.getDate());
    },
    time: function (d) {
      if (!d) return "—";
      var x = d instanceof Date ? d : new Date(d);
      if (isNaN(x.getTime())) return "—";
      return pad2(x.getHours()) + ":" + pad2(x.getMinutes());
    },
    min: function (n) {
      if (n == null || n === "" || isNaN(Number(n))) return "—";
      var m = Math.round(Number(n));
      var h = Math.floor(m / 60);
      var r = m % 60;
      if (h <= 0) return r + " 分";
      return h + " 时" + (r ? r + " 分" : "");
    },
    pct: function (n, digits) {
      if (n == null || n === "" || isNaN(Number(n))) return "—";
      var d = digits == null ? 0 : digits;
      return (Number(n) * 100).toFixed(d) + "%";
    },
    no: function (n) {
      if (n == null || n === "") return "—";
      return String(n);
    }
  };

  VH.qs = qs;
  VH.qsa = qsa;
  VH.el = el;
  VH.on = on;
  VH.off = off;
  VH.toast = toast;
  VH.fmt = fmt;
})(window);
