/* v-03 会议申请 · 第 7 条
 * 入库只走 VH.db，时段冲突只走 VH.rule.roomConflict，权限只走 VH.auth.canDo。
 * 每次 mount 生成空白表单，不复用上次填写。
 */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});
  VH.views = VH.views || {};

  var CHECK_TITLE = "主题 4–40 字";
  var CHECK_TYPE = "类型已选";
  var CHECK_DATE = "日期不早于今天";
  var CHECK_TIME = "结束晚于开始且 ≥30 分钟";
  var CHECK_ROOM = "会议室未冲突";
  var CHECK_ATT = "参会 ≥2 人（含主持人）";
  var CHECK_AG = "议题 ≥1 条且每条标题非空";

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function ymd(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function todayStr() {
    return ymd(new Date());
  }

  function tomorrowStr() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    return ymd(d);
  }

  function trim(s) {
    return String(s == null ? "" : s).replace(/^\s+|\s+$/g, "");
  }

  function normTime(v) {
    var m = /^(\d{1,2}):(\d{2})/.exec(String(v || ""));
    if (!m) return "";
    var h = parseInt(m[1], 10);
    if (isNaN(h)) return "";
    return pad2(h) + ":" + m[2];
  }

  function toMin(t) {
    var m = /^(\d{1,2}):(\d{2})/.exec(String(t || ""));
    if (!m) return null;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }

  function clearNode(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  /* 枚举从已有会议里取，不在本屏写死类型/密级列表 */
  function distinct(field) {
    var seen = {};
    var out = [];
    VH.db.all("meetings").forEach(function (row) {
      var v = row[field];
      if (v == null || v === "" || seen[v]) return;
      seen[v] = true;
      out.push(v);
    });
    return out;
  }

  function secrecyOptions() {
    return distinct("secrecy").sort(function (a, b) {
      if (a < b) return -1;
      if (a > b) return 1;
      return 0;
    });
  }

  function planMinNum(v) {
    var n = parseInt(v, 10);
    if (isNaN(n) || n < 0) return 0;
    return n;
  }

  function durationMin(startAt, endAt) {
    var a = toMin(startAt);
    var b = toMin(endAt);
    if (a == null || b == null || b <= a) return null;
    return b - a;
  }

  function setEnabled(btn, on, titleText) {
    if (!btn) return;
    btn.disabled = !on;
    if (on) {
      btn.removeAttribute("disabled");
      btn.removeAttribute("aria-disabled");
    } else {
      btn.setAttribute("disabled", "disabled");
      btn.setAttribute("aria-disabled", "true");
    }
    if (titleText) btn.setAttribute("title", titleText);
    else btn.removeAttribute("title");
  }

  /* 从会议室日历带过来的房间/日期/时段，读一次就清掉 */
  function applyPrefill(state) {
    var raw = null;
    try { raw = sessionStorage.getItem("vh.mtg.prefill"); } catch (e0) { raw = null; }
    try { sessionStorage.removeItem("vh.mtg.prefill"); } catch (e1) { /* 清掉失败不阻断 */ }
    if (!raw) return;
    var data = null;
    try { data = JSON.parse(raw); } catch (e2) { data = null; }
    if (!data || typeof data !== "object") return;
    if (data.roomNo) state.roomNo = String(data.roomNo);
    if (data.date) state.date = String(data.date);
    if (data.startAt) state.startAt = normTime(data.startAt) || state.startAt;
    if (data.endAt) state.endAt = normTime(data.endAt) || state.endAt;
  }

  function mount(root) {
    var canCreate = VH.auth.canDo("meeting.create");
    var actor = VH.auth.actor() || {};
    var people = VH.db.all("people");
    var secs = secrecyOptions();
    var state = {
      title: "",
      type: "",
      secrecy: secs.indexOf("内部") >= 0 ? "内部" : (secs[0] || ""),
      dept: actor.dept || "",
      host: actor.name || "",
      date: tomorrowStr(),
      startAt: "09:00",
      endAt: "10:30",
      roomNo: "",
      hostId: "",
      selected: {},
      agendas: []
    };
    applyPrefill(state);
    var saving = false;
    var lastChecks = [];
    var rootRef = root;

    function personByName(name) {
      var i;
      for (i = 0; i < people.length; i++) {
        if (people[i].name === name) return people[i];
      }
      return null;
    }

    function personById(id) {
      var i;
      for (i = 0; i < people.length; i++) {
        if (people[i].id === id) return people[i];
      }
      return VH.db.get("people", id);
    }

    function ensureHost() {
      var p = personByName(state.host);
      state.hostId = p ? p.id : "";
      if (state.hostId) state.selected[state.hostId] = true;
    }

    function attendeeIds() {
      var ids = [];
      if (state.hostId && state.selected[state.hostId]) ids.push(state.hostId);
      people.forEach(function (p) {
        if (p.id !== state.hostId && state.selected[p.id]) ids.push(p.id);
      });
      return ids;
    }

    /* 未选齐会议室/日期/时段时不调用 roomConflict */
    function conflictView() {
      if (!state.roomNo || !state.date || !state.startAt || !state.endAt) {
        return { ready: false, text: "", tone: "", list: [] };
      }
      var list = VH.rule.roomConflict(state.roomNo, state.date, state.startAt, state.endAt) || [];
      if (!list.length) {
        return { ready: true, text: "会议室可用", tone: "ok", list: list };
      }
      var sorted = list.slice().sort(function (a, b) {
        var as = String(a.startAt || "");
        var bs = String(b.startAt || "");
        if (as < bs) return -1;
        if (as > bs) return 1;
        return 0;
      });
      var parts = [];
      sorted.forEach(function (m) {
        var room = VH.db.get("rooms", m.roomNo);
        var roomName = room && room.name ? room.name : "";
        parts.push(m.no + " " + m.startAt + "-" + m.endAt + "（" + roomName + "）");
      });
      return {
        ready: true,
        text: "与该会议冲突：" + parts.join("；"),
        tone: "bad",
        list: list
      };
    }

    function evalChecks() {
      ensureHost();
      var title = trim(state.title);
      var titleOk = title.length >= 4 && title.length <= 40;
      var typeOk = !!state.type;
      var dateOk = !!state.date && String(state.date) >= todayStr();
      var span = durationMin(state.startAt, state.endAt);
      var timeOk = span != null && span >= 30;
      var cv = conflictView();
      var roomOk = cv.ready && cv.list.length === 0;
      var attOk = attendeeIds().length >= 2;
      var agOk = state.agendas.length >= 1;
      var i;
      if (agOk) {
        for (i = 0; i < state.agendas.length; i++) {
          if (!trim(state.agendas[i].title)) {
            agOk = false;
            break;
          }
        }
      }
      return [
        { text: CHECK_TITLE, ok: titleOk },
        { text: CHECK_TYPE, ok: typeOk },
        { text: CHECK_DATE, ok: dateOk },
        { text: CHECK_TIME, ok: timeOk },
        { text: CHECK_ROOM, ok: roomOk },
        { text: CHECK_ATT, ok: attOk },
        { text: CHECK_AG, ok: agOk }
      ];
    }

    function failTexts(items) {
      var out = [];
      items.forEach(function (it) {
        if (!it.ok) out.push(it.text);
      });
      return out;
    }

    var durEl = VH.el("div", { className: "v03-dur", text: "时长：90 分钟" });
    var conflictEl = VH.el("div", { className: "v03-conflict" });
    var dateHint = VH.el("div", { className: "fh v03-date-hint" });
    var poolEl = VH.el("div", { className: "v03-chips" });
    var selEl = VH.el("div", { className: "v03-chips" });
    var countEl = VH.el("div", { className: "v03-count", text: "应到 0 人" });
    var sumEl = VH.el("div", { className: "v03-ag-sum" });
    var agBody = VH.el("tbody");
    var checkBox = VH.el("div");
    var draftBtn = null;
    var submitBtn = null;

    function paintDuration() {
      var n = durationMin(state.startAt, state.endAt);
      durEl.textContent = n == null ? "时长：— 分钟" : ("时长：" + n + " 分钟");
    }

    function paintConflict() {
      var cv = conflictView();
      conflictEl.textContent = cv.text;
      conflictEl.className = "v03-conflict" + (cv.tone ? " " + cv.tone : "");
    }

    function paintDateHint() {
      if (!state.date) {
        dateHint.textContent = "";
        return;
      }
      if (String(state.date) < todayStr()) dateHint.textContent = "日期不能早于今天";
      else dateHint.textContent = "";
    }

    function paintSum() {
      var x = 0;
      state.agendas.forEach(function (row) { x += planMinNum(row.planMin); });
      var y = x + 10;
      sumEl.textContent = "议题合计 " + x + " 分钟 · 含机动 10 分钟，预计总时长 " + y + " 分钟";
    }

    function paintCount() {
      countEl.textContent = "应到 " + attendeeIds().length + " 人";
    }

    function paintChecks() {
      lastChecks = evalChecks();
      clearNode(checkBox);
      /* VH.ui.checklist 未通过是「!」，条文要求「✗」 */
      checkBox.appendChild(VH.ui.checklist(lastChecks));
      var marks = checkBox.querySelectorAll(".ck.no .mk");
      var i;
      for (i = 0; i < marks.length; i++) marks[i].textContent = "✗";
      paintButtons();
    }

    function paintButtons() {
      if (!draftBtn || !submitBtn) return;
      var title = trim(state.title);
      var fails = failTexts(lastChecks);
      setEnabled(draftBtn, !saving && title.length > 0, title.length ? "" : "请填写会议主题");
      setEnabled(
        submitBtn,
        !saving && fails.length === 0,
        fails.length ? ("未通过：" + fails.join("、")) : ""
      );
    }

    function paintChips() {
      ensureHost();
      clearNode(poolEl);
      clearNode(selEl);
      people.forEach(function (p) {
        var on = !!state.selected[p.id];
        var locked = p.id === state.hostId;
        var chip = VH.el("button", {
          type: "button",
          className: "v03-chip" + (on ? " on" : "") + (locked ? " lock" : ""),
          text: p.name
        });
        if (!canCreate) {
          chip.disabled = true;
        } else if (locked) {
          chip.setAttribute("title", "主持人不可移除");
        } else {
          VH.on(chip, "click", function () {
            if (state.selected[p.id]) delete state.selected[p.id];
            else state.selected[p.id] = true;
            ensureHost();
            paintChips();
            paintCount();
            paintChecks();
          });
        }
        poolEl.appendChild(chip);
      });
      attendeeIds().forEach(function (id) {
        var p = personById(id);
        var name = p && p.name ? p.name : id;
        var locked = id === state.hostId;
        var chip = VH.el("span", {
          className: "v03-chip on" + (locked ? " lock" : ""),
          text: locked ? (name + " · 主持") : name
        });
        if (!locked && canCreate) {
          var x = VH.el("button", {
            type: "button",
            className: "v03-chip-x",
            text: "×",
            title: "移除"
          });
          VH.on(x, "click", function () {
            delete state.selected[id];
            ensureHost();
            paintChips();
            paintCount();
            paintChecks();
          });
          chip.appendChild(x);
        }
        selEl.appendChild(chip);
      });
      paintCount();
    }

    function paintAgendas() {
      clearNode(agBody);
      state.agendas.forEach(function (row, idx) {
        var titleInp = VH.ui.input({
          value: row.title,
          placeholder: "议题标题",
          disabled: !canCreate,
          oninput: function (v) {
            state.agendas[idx].title = v;
            paintSum();
            paintChecks();
          }
        });
        var repSel = VH.ui.select({
          value: row.reporter,
          disabled: !canCreate,
          options: [{ value: "", label: "请选择" }].concat(people.map(function (p) {
            return { value: p.name, label: p.name };
          })),
          onchange: function (v) {
            state.agendas[idx].reporter = v;
          }
        });
        var minInp = VH.ui.input({
          type: "number",
          value: row.planMin,
          disabled: !canCreate,
          oninput: function (v) {
            state.agendas[idx].planMin = v;
            paintSum();
          }
        });
        minInp.setAttribute("min", "0");
        minInp.setAttribute("step", "1");
        var tr = VH.el("tr");
        var tdSeq = VH.el("td", { className: "num", text: String(idx + 1) });
        var tdTitle = VH.el("td");
        tdTitle.appendChild(titleInp);
        var tdRep = VH.el("td");
        tdRep.appendChild(repSel);
        var tdMin = VH.el("td");
        tdMin.appendChild(minInp);
        var tdDel = VH.el("td");
        var delBtn = VH.ui.btn("删除", { tone: "link" });
        if (!canCreate) {
          delBtn.disabled = true;
        } else {
          VH.on(delBtn, "click", function () {
            state.agendas.splice(idx, 1);
            paintAgendas();
            paintSum();
            paintChecks();
          });
        }
        tdDel.appendChild(delBtn);
        tr.appendChild(tdSeq);
        tr.appendChild(tdTitle);
        tr.appendChild(tdRep);
        tr.appendChild(tdMin);
        tr.appendChild(tdDel);
        agBody.appendChild(tr);
      });
    }

    function addAgenda() {
      if (!canCreate) return;
      state.agendas.push({
        title: "",
        reporter: state.host || "",
        planMin: ""
      });
      paintAgendas();
      paintSum();
      paintChecks();
    }

    function missingForInsert() {
      var miss = [];
      if (!trim(state.title)) miss.push("会议主题");
      if (!state.type) miss.push("会议类型");
      if (!state.host) miss.push("主持人");
      if (!state.date) miss.push("日期");
      if (!state.startAt) miss.push("开始时间");
      if (!state.endAt) miss.push("结束时间");
      return miss;
    }

    function persistDraft() {
      ensureHost();
      var created = VH.db.insert("meetings", {
        title: trim(state.title),
        type: state.type,
        host: state.host,
        dept: trim(state.dept),
        roomNo: state.roomNo,
        date: state.date,
        startAt: state.startAt,
        endAt: state.endAt,
        status: "草稿",
        secrecy: state.secrecy,
        attendeeIds: attendeeIds(),
        agendaIds: []
      });
      var ids = [];
      state.agendas.forEach(function (row, idx) {
        var ag = VH.db.insert("agendas", {
          meetingNo: created.no,
          seq: idx + 1,
          title: trim(row.title),
          reporter: row.reporter || "",
          planMin: planMinNum(row.planMin),
          actMin: 0,
          status: "未开"
        });
        ids.push(ag.no);
      });
      VH.db.update("meetings", created.no, { agendaIds: ids });
      return created;
    }

    function resetScreen() {
      if (!rootRef) return;
      rootRef.innerHTML = "";
      mount(rootRef);
    }

    function onSave(doSubmit) {
      if (saving || !canCreate) return;
      var items = evalChecks();
      if (!doSubmit && !trim(state.title)) return;
      if (doSubmit && failTexts(items).length) return;
      var miss = missingForInsert();
      if (miss.length) {
        VH.toast("请先补全：" + miss.join("、"));
        return;
      }
      saving = true;
      lastChecks = items;
      paintButtons();
      var created = null;
      try {
        created = persistDraft();
      } catch (e) {
        saving = false;
        paintButtons();
        VH.toast(e && e.message ? e.message : "保存失败");
        return;
      }
      if (!doSubmit) {
        VH.toast("草稿已保存 " + created.no);
        resetScreen();
        return;
      }
      if (!VH.rule.transition("meetings", "草稿", "待审批")) {
        VH.toast("草稿已保存 " + created.no + "，当前不可提交审批");
        resetScreen();
        return;
      }
      try {
        VH.db.update("meetings", created.no, { status: "待审批" });
      } catch (e2) {
        saving = false;
        paintButtons();
        VH.toast(e2 && e2.message ? e2.message : "提交失败");
        return;
      }
      VH.toast("已提交审批");
      try { sessionStorage.setItem("vh.mtg.focus", created.no); } catch (e3) { /* 会话存储不可用时仍跳回列表 */ }
      location.hash = "#v-02";
    }

    var titleInp = VH.ui.input({
      value: state.title,
      placeholder: "例：2027 年产值预算专题会",
      disabled: !canCreate,
      oninput: function (v) {
        state.title = v;
        paintChecks();
      }
    });
    var typeSel = VH.ui.select({
      value: state.type,
      disabled: !canCreate,
      options: [{ value: "", label: "请选择" }].concat(distinct("type").map(function (t) {
        return { value: t, label: t };
      })),
      onchange: function (v) {
        state.type = v;
        paintChecks();
      }
    });
    var radioBox = VH.el("div", { className: "v03-radios" });
    secs.forEach(function (name) {
      var inp = VH.el("input", { type: "radio", name: "v03-secrecy", value: name });
      if (!canCreate) inp.disabled = true;
      if (name === state.secrecy) inp.checked = true;
      VH.on(inp, "change", function () {
        if (!inp.checked) return;
        state.secrecy = name;
        paintRadios();
      });
      var lab = VH.el("label", {
        className: "v03-radio" + (name === state.secrecy ? " on" : "")
      }, [inp, name]);
      radioBox.appendChild(lab);
    });

    function paintRadios() {
      var labs = radioBox.querySelectorAll(".v03-radio");
      var i;
      for (i = 0; i < labs.length; i++) {
        var inp = labs[i].querySelector("input");
        if (inp && inp.value === state.secrecy) labs[i].classList.add("on");
        else labs[i].classList.remove("on");
      }
    }

    var deptInp = VH.ui.input({
      value: state.dept,
      disabled: !canCreate,
      oninput: function (v) { state.dept = v; }
    });
    var hostSel = VH.ui.select({
      value: state.host,
      disabled: !canCreate,
      options: people.map(function (p) {
        return { value: p.name, label: p.name + " · " + (p.dept || "") };
      }),
      onchange: function (v) {
        state.host = v;
        ensureHost();
        paintChips();
        paintChecks();
      }
    });
    var dateInp = VH.ui.input({
      type: "date",
      value: state.date,
      disabled: !canCreate,
      oninput: function (v) { onDate(v); }
    });
    VH.on(dateInp, "change", function () { onDate(dateInp.value); });
    function onDate(v) {
      state.date = v;
      paintDateHint();
      paintConflict();
      paintChecks();
    }
    var startInp = VH.ui.input({
      type: "time",
      value: state.startAt,
      disabled: !canCreate,
      oninput: function (v) { onStart(v); }
    });
    startInp.setAttribute("step", "1800");
    VH.on(startInp, "change", function () { onStart(startInp.value); });
    function onStart(v) {
      state.startAt = normTime(v);
      paintDuration();
      paintConflict();
      paintChecks();
    }
    var endInp = VH.ui.input({
      type: "time",
      value: state.endAt,
      disabled: !canCreate,
      oninput: function (v) { onEnd(v); }
    });
    endInp.setAttribute("step", "1800");
    VH.on(endInp, "change", function () { onEnd(endInp.value); });
    function onEnd(v) {
      state.endAt = normTime(v);
      paintDuration();
      paintConflict();
      paintChecks();
    }

    var roomOpts = [{ value: "", label: "请选择" }];
    VH.db.all("rooms").forEach(function (r) {
      if (r.status !== "可用") return;
      roomOpts.push({
        value: r.no,
        label: r.name + " · " + r.floor + " · " + r.seats + " 座"
      });
    });
    var roomSel = VH.ui.select({
      value: state.roomNo,
      disabled: !canCreate,
      options: roomOpts,
      onchange: function (v) {
        state.roomNo = v;
        paintConflict();
        paintChecks();
      }
    });

    var dateField = VH.ui.field({
      label: "日期",
      required: true,
      control: dateInp
    });
    dateField.appendChild(dateHint);

    var basic = VH.ui.card({
      title: "① 基本信息",
      body: VH.el("div", { className: "formgrid" }, [
        VH.el("div", { className: "v03-span" }, [
          VH.ui.field({ label: "会议主题", required: true, control: titleInp })
        ]),
        VH.ui.field({ label: "会议类型", required: true, control: typeSel }),
        VH.el("div", { className: "v03-span" }, [
          VH.ui.field({ label: "密级", control: radioBox })
        ]),
        VH.ui.field({ label: "主办部门", control: deptInp }),
        VH.ui.field({ label: "主持人", required: true, control: hostSel })
      ])
    });

    var whenCard = VH.ui.card({
      title: "② 时间与地点",
      body: VH.el("div", { className: "formgrid" }, [
        dateField,
        VH.ui.field({ label: "开始", required: true, control: startInp }),
        VH.ui.field({ label: "结束", required: true, control: endInp }),
        VH.el("div", { className: "v03-span" }, [
          VH.ui.field({ label: "会议室", required: true, control: roomSel })
        ]),
        VH.el("div", { className: "fld" }, [
          VH.el("div", { className: "fl", text: "\u00a0" }),
          durEl
        ]),
        VH.el("div", { className: "v03-span" }, [conflictEl])
      ])
    });

    var peopleCard = VH.ui.card({
      title: "③ 参会人员",
      body: [
        VH.el("div", { className: "v03-hint", text: "点选加入或移除；主持人自动加入且不可移除" }),
        poolEl,
        VH.el("div", { className: "v03-picked" }, [
          VH.el("div", { className: "v03-picked-h", text: "已选" }),
          selEl,
          countEl
        ])
      ]
    });

    var table = VH.el("table", { className: "tbl v03-ag" });
    var cg = VH.el("colgroup");
    [8, 40, 24, 16, 12].forEach(function (w) {
      var col = VH.el("col");
      col.style.width = w + "%";
      cg.appendChild(col);
    });
    table.appendChild(cg);
    var thead = VH.el("thead");
    var hr = VH.el("tr");
    ["序号", "议题标题", "汇报人", "预计分钟", "删除"].forEach(function (lab) {
      hr.appendChild(VH.el("th", { text: lab }));
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    table.appendChild(agBody);

    var addBtn = VH.ui.btn("+ 添加议题", { tone: "s" });
    if (!canCreate) addBtn.disabled = true;
    else VH.on(addBtn, "click", addAgenda);

    var agendaCard = VH.ui.card({
      title: "④ 议题",
      body: [
        VH.el("div", { className: "v03-table-host" }, [table]),
        VH.el("div", { className: "v03-ag-ops" }, [addBtn]),
        sumEl
      ]
    });

    var checkCard = VH.ui.card({ title: "校验清单", body: checkBox });
    checkCard.classList.add("v03-check");

    var cancelBtn = VH.ui.btn("取消", {
      onClick: function () { location.hash = "#v-02"; }
    });
    var actions = [cancelBtn];
    if (canCreate) {
      draftBtn = VH.ui.btn("保存草稿", {});
      submitBtn = VH.ui.btn("提交审批", { tone: "p" });
      VH.on(draftBtn, "click", function () { onSave(false); });
      VH.on(submitBtn, "click", function () { onSave(true); });
      actions.push(draftBtn, submitBtn);
    }

    var page = VH.el("div", { id: "v-03", className: "v03-root" });
    page.appendChild(VH.el("div", { className: "v03-hd" }, [
      VH.el("div", null, [
        VH.el("h1", { text: "会议申请" }),
        VH.el("p", { className: "v03-sub", text: "草稿可直接保存，提交后进入审批流程" })
      ]),
      VH.el("div", { className: "v03-hd-r" }, actions)
    ]));
    if (!canCreate) {
      var banner = VH.ui.note("当前角色无会议申请权限（需要角色：会议管理员）", { tone: "bad" });
      banner.classList.add("v03-banner");
      page.appendChild(banner);
    }

    var form = VH.el("fieldset", { className: "v03-form" });
    if (!canCreate) {
      form.disabled = true;
      form.setAttribute("disabled", "disabled");
    }
    form.appendChild(basic);
    form.appendChild(whenCard);
    form.appendChild(peopleCard);
    form.appendChild(agendaCard);

    var cols = VH.el("div", { className: "cols" });
    var main = VH.el("div", { className: "colmain" });
    main.appendChild(form);
    var side = VH.el("aside", { className: "colside" });
    side.appendChild(checkCard);
    cols.appendChild(main);
    cols.appendChild(side);
    page.appendChild(cols);
    root.appendChild(page);

    ensureHost();
    paintDuration();
    paintConflict();
    paintDateHint();
    paintSum();
    paintChips();
    paintAgendas();
    paintChecks();
  }

  VH.views.v03 = {
    title: "会议申请",
    mount: function (root) { mount(root); },
    unmount: function () {
      /* 本屏无计时器 */
    }
  };
})(window);
