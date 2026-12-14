/* VH.ui 组件工厂 · ES5 IIFE · 后续业务屏只准调用本层，不准各屏自拼表格 */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});

  function esc(s) {
    if (s == null) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* 列宽反算：中文表头 11.5px/字 + 左右内边距 20；时间码 ≥66；操作列 ≥96 */
  function colWidth(label, opts) {
    opts = opts || {};
    var per = opts.perChar != null ? opts.perChar : 11.5;
    var pad = opts.pad != null ? opts.pad : 20;
    var w = Math.ceil(String(label == null ? "" : label).length * per + pad);
    if (opts.timeCode) w = Math.max(w, 66);
    if (opts.ops) w = Math.max(w, 96);
    if (opts.min != null) w = Math.max(w, opts.min);
    return w;
  }

  function isDash(v) {
    return v == null || v === "" || v === "—" || v === "-";
  }

  function appendNode(parent, child) {
    if (child == null) return;
    if (typeof child === "string" || typeof child === "number") {
      parent.appendChild(document.createTextNode(String(child)));
    } else if (child.nodeType) {
      parent.appendChild(child);
    }
  }

  function setCell(td, val) {
    if (val == null || val === "") {
      td.textContent = "";
      return;
    }
    if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") {
      td.textContent = String(val);
      return;
    }
    if (val.nodeType) {
      td.appendChild(val);
      return;
    }
    td.textContent = String(val);
  }

  function page(opts) {
    opts = opts || {};
    var left = VH.el("div", null, [
      VH.el("h1", { text: opts.title || "" }),
      opts.sub ? VH.el("p", { className: "vsub", text: opts.sub }) : null
    ]);
    var actions = null;
    if (opts.actions) {
      actions = VH.el("div", { className: "vact" });
      var list = Array.isArray(opts.actions) ? opts.actions : [opts.actions];
      list.forEach(function (a) { appendNode(actions, a); });
    }
    return VH.el("div", { className: "vhead" }, [left, actions]);
  }

  function card(opts) {
    opts = opts || {};
    var children = [];
    if (opts.title || opts.sub || opts.extra) {
      var titleBits = [];
      if (opts.title) titleBits.push(document.createTextNode(String(opts.title)));
      if (opts.sub) titleBits.push(VH.el("span", { className: "cnt", text: String(opts.sub) }));
      var headKids = [VH.el("div", { className: "card-t" }, titleBits)];
      if (opts.extra) {
        var extra = VH.el("div", { className: "card-a" });
        if (Array.isArray(opts.extra)) opts.extra.forEach(function (x) { appendNode(extra, x); });
        else appendNode(extra, opts.extra);
        headKids.push(extra);
      }
      children.push(VH.el("div", { className: "card-h" }, headKids));
    }
    var bodyClass = "card-b" + (opts.flush ? " flush" : "");
    var body = VH.el("div", { className: bodyClass });
    if (opts.body != null) {
      if (Array.isArray(opts.body)) opts.body.forEach(function (b) { appendNode(body, b); });
      else appendNode(body, opts.body);
    }
    children.push(body);
    return VH.el("div", { className: "card" }, children);
  }

  function kpis(items, opts) {
    opts = opts || {};
    items = items || [];
    var wrap = VH.el("div", { className: "kpis" + (opts.cls ? " " + opts.cls : "") });
    items.forEach(function (it) {
      it = it || {};
      var tone = it.tone || "";
      var idle = isDash(it.value);
      var cls = "kpi" + (tone ? " " + tone : "") + (idle ? " idle" : "");
      var valKids = [document.createTextNode(idle ? "—" : String(it.value))];
      if (it.unit && !idle) valKids.push(VH.el("small", { text: String(it.unit) }));
      wrap.appendChild(VH.el("div", { className: cls }, [
        VH.el("div", { className: "lab", text: it.label || "" }),
        VH.el("div", { className: "val" }, valKids),
        it.sub ? VH.el("div", { className: "sub", text: String(it.sub) }) : null
      ]));
    });
    return wrap;
  }

  function badge(text, tone) {
    var map = { bad: "b-bad", cu: "b-cu", ok: "b-ok", run: "b-run", gray: "b-gray" };
    var cls = "badge " + (map[tone] || "b-gray");
    return VH.el("span", { className: cls, text: text == null ? "" : String(text) });
  }

  function btn(text, opts) {
    opts = opts || {};
    var tone = opts.tone || "";
    var cls = "btn";
    if (tone === "p") cls += " btn-p";
    else if (tone === "s") cls += " btn-s";
    else if (tone === "link") cls = "lnk";
    var tag = tone === "link" ? "button" : "button";
    var attrs = { className: cls, type: "button", title: opts.title || "" };
    if (opts.disabled) {
      attrs.disabled = true;
      attrs["aria-disabled"] = "true";
    }
    var node = VH.el(tag, attrs);
    if (opts.icon) {
      var ic = VH.el("span", { className: "btn-ic", "aria-hidden": "true" });
      ic.innerHTML = String(opts.icon);
      node.appendChild(ic);
    }
    node.appendChild(document.createTextNode(text == null ? "" : String(text)));
    if (opts.onClick && !opts.disabled) {
      VH.on(node, "click", opts.onClick);
    }
    return node;
  }

  function table(opts) {
    opts = opts || {};
    var cols = opts.cols || [];
    var rows = opts.rows || [];
    var wrap = VH.el("div", { className: "tblwrap" });

    if (!rows.length) {
      wrap.appendChild(empty(opts.empty || "暂无数据"));
      return wrap;
    }

    var tblCls = "tbl fixed";
    if (opts.dense) tblCls += " dense";
    if (opts.compact) tblCls += " compact";
    var tbl = VH.el("table", { className: tblCls });

    var cg = VH.el("colgroup");
    var n = cols.length || 1;
    cols.forEach(function (c) {
      c = c || {};
      var col = VH.el("col");
      if (c.width != null && c.width !== "") {
        if (typeof c.width === "number") col.style.width = c.width + "px";
        else col.style.width = String(c.width);
      } else {
        col.style.width = (100 / n).toFixed(4).replace(/\.?0+$/, "") + "%";
      }
      cg.appendChild(col);
    });
    tbl.appendChild(cg);

    var thead = VH.el("thead");
    var hr = VH.el("tr");
    cols.forEach(function (c) {
      c = c || {};
      var thCls = [];
      if (c.align === "right") thCls.push("num");
      if (c.align === "center") thCls.push("ctr");
      if (c.cls) thCls.push(c.cls);
      if (c.ops) thCls.push("ops");
      var th = VH.el("th", { className: thCls.join(" ") || undefined, text: c.label || "" });
      if (c.align === "right") th.style.textAlign = "right";
      if (c.align === "center") th.style.textAlign = "center";
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    tbl.appendChild(thead);

    var tbody = VH.el("tbody");
    rows.forEach(function (row, i) {
      var trCls = "";
      if (typeof opts.rowClass === "function") trCls = opts.rowClass(row, i) || "";
      else if (row && row._rowClass) trCls = row._rowClass;
      var tr = VH.el("tr", { className: trCls || undefined });
      cols.forEach(function (c) {
        c = c || {};
        var tdCls = ["ell"];
        if (c.align === "right") tdCls.push("num");
        if (c.align === "center") tdCls.push("ctr");
        if (c.cls) tdCls.push(c.cls);
        if (c.ops) {
          tdCls.push("ops");
          tdCls = tdCls.filter(function (x) { return x !== "ell"; });
        }
        var td = VH.el("td", { className: tdCls.join(" ") });
        if (c.align === "right") td.style.textAlign = "right";
        if (c.align === "center") td.style.textAlign = "center";
        var val;
        if (typeof c.render === "function") val = c.render(row, i);
        else if (c.key && row) val = row[c.key];
        else val = "";
        setCell(td, val);
        tr.appendChild(td);
      });
      if (typeof opts.onRowClick === "function") {
        tr.style.cursor = "pointer";
        VH.on(tr, "click", function () { opts.onRowClick(row, i); });
      }
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);

    if (opts.sumRow) {
      var sr = opts.sumRow;
      var tfoot = VH.el("tfoot", { className: "sumrow" });
      var fr = VH.el("tr");
      var cells = sr.cells || [];
      if (sr.text != null && !cells.length) {
        var td0 = VH.el("td", { className: "ell" });
        td0.colSpan = cols.length;
        td0.textContent = String(sr.text);
        fr.appendChild(td0);
      } else {
        cells.forEach(function (cell, idx) {
          var td = VH.el("td", { className: idx === 0 ? "" : "num ell" });
          if (idx === 0 && sr.colspan) td.colSpan = sr.colspan;
          if (cell && cell.nodeType) td.appendChild(cell);
          else td.textContent = cell == null ? "" : String(cell);
          fr.appendChild(td);
        });
      }
      tfoot.appendChild(fr);
      tbl.appendChild(tfoot);
    }

    wrap.appendChild(tbl);
    return wrap;
  }

  function field(opts) {
    opts = opts || {};
    var flKids = [document.createTextNode(opts.label || "")];
    if (opts.required) flKids.push(VH.el("span", { className: "req", text: " *" }));
    var kids = [VH.el("div", { className: "fl" }, flKids)];
    if (opts.control) kids.push(opts.control);
    if (opts.hint) kids.push(VH.el("div", { className: "fh", text: String(opts.hint) }));
    return VH.el("div", { className: "fld" }, kids);
  }

  function input(opts) {
    opts = opts || {};
    var node = VH.el("input", {
      className: "inp",
      type: opts.type || "text",
      value: opts.value == null ? "" : String(opts.value),
      placeholder: opts.placeholder || ""
    });
    if (opts.disabled) {
      node.disabled = true;
      node.setAttribute("aria-disabled", "true");
    }
    if (typeof opts.oninput === "function") {
      VH.on(node, "input", function () { opts.oninput(node.value, node); });
    }
    return node;
  }

  function select(opts) {
    opts = opts || {};
    var node = VH.el("select", { className: "inp" });
    if (opts.disabled) {
      node.disabled = true;
      node.setAttribute("aria-disabled", "true");
    }
    var options = opts.options || [];
    options.forEach(function (o) {
      var val, lab;
      if (o && typeof o === "object") {
        val = o.value;
        lab = o.label != null ? o.label : o.value;
      } else {
        val = o;
        lab = o;
      }
      var op = VH.el("option", { value: val == null ? "" : String(val), text: lab == null ? "" : String(lab) });
      if (String(val) === String(opts.value)) op.selected = true;
      node.appendChild(op);
    });
    if (typeof opts.onchange === "function") {
      VH.on(node, "change", function () { opts.onchange(node.value, node); });
    }
    return node;
  }

  function textarea(opts) {
    opts = opts || {};
    var node = VH.el("textarea", {
      className: "inp",
      rows: String(opts.rows || 3)
    });
    node.value = opts.value == null ? "" : String(opts.value);
    if (opts.placeholder) node.setAttribute("placeholder", opts.placeholder);
    if (opts.disabled) {
      node.disabled = true;
      node.setAttribute("aria-disabled", "true");
    }
    if (typeof opts.oninput === "function") {
      VH.on(node, "input", function () { opts.oninput(node.value, node); });
    }
    return node;
  }

  function note(text, opts) {
    opts = opts || {};
    var tone = opts.tone || "";
    var cls = "banner" + (tone === "cu" ? " cu" : tone === "bad" ? " bad" : "");
    var kids = [];
    if (opts.icon) {
      var ic = VH.el("span", { className: "banner-ic", "aria-hidden": "true" });
      ic.innerHTML = String(opts.icon);
      kids.push(ic);
    }
    kids.push(VH.el("div", { className: "banner-t", text: text == null ? "" : String(text) }));
    return VH.el("div", { className: cls }, kids);
  }

  function checklist(items, opts) {
    opts = opts || {};
    items = items || [];
    var box = VH.el("div", { className: "checklist" });
    if (opts.title) {
      box.appendChild(VH.el("div", { className: "checklist-h", text: String(opts.title) }));
    }
    items.forEach(function (it) {
      it = it || {};
      var ok = !!it.ok;
      var row = VH.el("div", { className: "ck " + (ok ? "ok" : "no") }, [
        VH.el("span", { className: "mk", text: ok ? "✓" : "!" }),
        VH.el("span", { className: "ck-t", text: it.text == null ? "" : String(it.text) }),
        (!ok && it.hint) ? VH.el("span", { className: "st", text: String(it.hint) }) : null
      ]);
      box.appendChild(row);
    });
    return box;
  }

  function tabs(items, activeKey, onChange) {
    items = items || [];
    var state = { key: activeKey != null ? activeKey : (items[0] && items[0].key) };
    var bar = VH.el("div", { className: "tabs", role: "tablist" });
    var panels = VH.el("div", { className: "tab-panels" });
    var btnMap = {};
    var panelMap = {};

    function paint() {
      items.forEach(function (it) {
        var on = it.key === state.key;
        if (btnMap[it.key]) {
          if (on) btnMap[it.key].classList.add("on");
          else btnMap[it.key].classList.remove("on");
          btnMap[it.key].setAttribute("aria-selected", on ? "true" : "false");
        }
        if (panelMap[it.key]) {
          panelMap[it.key].hidden = !on;
          if (on) panelMap[it.key].classList.add("on");
          else panelMap[it.key].classList.remove("on");
        }
      });
    }

    items.forEach(function (it) {
      var b = VH.el("button", {
        type: "button",
        className: "tab",
        role: "tab",
        "data-key": it.key,
        text: it.label || it.key
      });
      VH.on(b, "click", function () {
        if (state.key === it.key) return;
        state.key = it.key;
        paint();
        if (typeof onChange === "function") onChange(it.key);
      });
      btnMap[it.key] = b;
      bar.appendChild(b);

      var panel = VH.el("div", {
        className: "tab-panel",
        role: "tabpanel",
        "data-key": it.key
      });
      if (it.content != null) appendNode(panel, it.content);
      panelMap[it.key] = panel;
      panels.appendChild(panel);
    });

    paint();
    var el = VH.el("div", { className: "tabs-wrap" }, [bar, panels]);
    return {
      el: el,
      setActive: function (key) {
        state.key = key;
        paint();
      },
      getActive: function () { return state.key; }
    };
  }

  function bar(pct, opts) {
    opts = opts || {};
    var n = Number(pct);
    if (isNaN(n)) n = 0;
    if (n < 0) n = 0;
    if (n > 1 && n <= 100) n = n / 100;
    if (n > 1) n = 1;
    var tone = opts.tone || "";
    var track = VH.el("div", { className: "bar" + (tone ? " " + tone : "") });
    var fill = VH.el("i");
    fill.style.width = (n * 100).toFixed(1) + "%";
    track.appendChild(fill);
    if (opts.withLabel) {
      return VH.el("div", { className: "bar-row" }, [
        track,
        VH.el("span", { className: "pv", text: Math.round(n * 100) + "%" })
      ]);
    }
    return track;
  }

  function kv(pairs) {
    pairs = pairs || [];
    var box = VH.el("div", { className: "kv-list" });
    pairs.forEach(function (p) {
      var k = p && p[0] != null ? String(p[0]) : "";
      var v = p && p[1] != null ? p[1] : "";
      var row = VH.el("div", { className: "kv" }, [
        VH.el("span", { text: k }),
        VH.el("b", null, [
          (v && v.nodeType) ? v : document.createTextNode(String(v))
        ])
      ]);
      box.appendChild(row);
    });
    return box;
  }

  function rule(title, items) {
    items = items || [];
    var body = VH.el("div", { className: "rule-list" });
    items.forEach(function (t) {
      body.appendChild(VH.el("div", { className: "rule", text: t == null ? "" : String(t) }));
    });
    if (title) {
      return card({ title: title, body: body });
    }
    return body;
  }

  function tag(text) {
    return VH.el("span", { className: "tag", text: text == null ? "" : String(text) });
  }

  function empty(text) {
    return VH.el("div", { className: "empty-state", text: text == null ? "暂无数据" : String(text) });
  }

  function hr() {
    return VH.el("div", { className: "hr" });
  }

  VH.esc = esc;
  VH.ui = {
    esc: esc,
    colWidth: colWidth,
    page: page,
    card: card,
    kpis: kpis,
    badge: badge,
    btn: btn,
    table: table,
    field: field,
    input: input,
    select: select,
    textarea: textarea,
    note: note,
    checklist: checklist,
    tabs: tabs,
    bar: bar,
    kv: kv,
    rule: rule,
    tag: tag,
    empty: empty,
    hr: hr
  };
})(window);
