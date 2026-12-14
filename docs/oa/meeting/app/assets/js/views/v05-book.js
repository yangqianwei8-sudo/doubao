/* v-05 会议室预定与改期 · 第 9 条
 * 写库只走 VH.db，冲突只走 VH.rule.roomConflict，空档只走 VH.rule.freeSlots。
 * 按钮只看 VH.auth.canDo('meeting.book')，本屏不写角色判断，也不自己比时间区间。
 */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});
  VH.views = VH.views || {};

  var pageEl = null;
  var uiState = {
    selectedNo: "",
    editing: false,
    hint: "",
    form: { roomNo: "", date: "", startAt: "", endAt: "" },
    els: null
  };

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function nowStr() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()) +
      " " + pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }

  function clearNode(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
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

  function canBook() {
    return !!(VH.auth && VH.auth.canDo && VH.auth.canDo("meeting.book"));
  }

  function roomOf(no) {
    if (!no || !VH.db) return null;
    return VH.db.get("rooms", no);
  }

  function roomName(no) {
    var r = roomOf(no);
    return r && r.name ? r.name : (no || "—");
  }

  /* 同一份会议列表拆三组，页头和左栏共用这一次结果 */
  function splitMeetings() {
    var all = VH.db.all("meetings");
    var pending = [];
    var booked = [];
    var drafts = [];
    all.forEach(function (m) {
      if (m.status === "待审批") pending.push(m);
      else if (m.status === "已排期") booked.push(m);
      else if (m.status === "草稿") drafts.push(m);
    });
    return { pending: pending, booked: booked, drafts: drafts };
  }

  function occText() {
    var n = Number(VH.rule.kpi("roomOccupancy"));
    if (isNaN(n)) n = 0;
    return Math.round(n * 100) + "%";
  }

  function meetingByNo(no) {
    if (!no) return null;
    return VH.db.get("meetings", no);
  }

  function hitsOf(m) {
    if (!m || !m.roomNo || !m.date || !m.startAt || !m.endAt) return [];
    return VH.rule.roomConflict(m.roomNo, m.date, m.startAt, m.endAt, m.no) || [];
  }

  function conflictText(list) {
    if (!list || !list.length) return "";
    var sorted = list.slice().sort(function (a, b) {
      var as = String(a.startAt || "");
      var bs = String(b.startAt || "");
      if (as < bs) return -1;
      if (as > bs) return 1;
      if (String(a.no) < String(b.no)) return -1;
      if (String(a.no) > String(b.no)) return 1;
      return 0;
    });
    var parts = [];
    sorted.forEach(function (m) {
      parts.push(m.no + " " + (m.startAt || "") + "-" + (m.endAt || "") + "（" + roomName(m.roomNo) + "）");
    });
    return "与该会议冲突：" + parts.join("；");
  }

  function secrecyTone(s) {
    if (s === "机密") return "bad";
    if (s === "公开") return "ok";
    if (s === "内部") return "cu";
    return "gray";
  }

  function durText(start, end) {
    var a = toMin(start);
    var b = toMin(end);
    if (a == null || b == null || b <= a) return "—";
    return (b - a) + " 分钟";
  }

  function maskedTitle(m) {
    if (VH.auth && VH.auth.maskTitle) return VH.auth.maskTitle(m);
    return m && m.title ? m.title : "—";
  }

  function readForm() {
    var els = uiState.els;
    if (!els || !els.room) return;
    uiState.form.roomNo = els.room.value || "";
    uiState.form.date = els.date ? els.date.value : "";
    uiState.form.startAt = els.start ? normTime(els.start.value) : "";
    uiState.form.endAt = els.end ? normTime(els.end.value) : "";
  }

  /* 改期面板的冲突文案：先读当前控件，再交给 roomConflict */
  function formConflictText() {
    var f = uiState.form;
    if (!f.roomNo || !f.date || !f.startAt || !f.endAt) return "请补全房间与时段";
    var a = toMin(f.startAt);
    var b = toMin(f.endAt);
    if (a == null || b == null || b <= a) return "结束须晚于开始";
    var m = meetingByNo(uiState.selectedNo);
    if (!m) return "";
    var hits = VH.rule.roomConflict(f.roomNo, f.date, f.startAt, f.endAt, m.no) || [];
    return conflictText(hits);
  }

  function paintFormConflict() {
    var el = uiState.els && uiState.els.conflict;
    if (!el) return;
    var text = formConflictText();
    el.textContent = text;
    el.className = "v05-conflict" + (text ? " bad" : "");
  }

  function syncForm() {
    readForm();
    paintFormConflict();
  }

  function selectMeeting(no) {
    if (uiState.selectedNo !== no) {
      uiState.editing = false;
      uiState.hint = "";
    }
    uiState.selectedNo = no;
    paint();
  }

  function book(m) {
    if (!canBook() || !m || m.status !== "待审批") return;
    if (!VH.rule.transition("meetings", "待审批", "已排期")) return;
    var hits = hitsOf(m);
    if (hits.length) {
      VH.toast("房间时段冲突，先改期");
      uiState.selectedNo = m.no;
      paint();
      return;
    }
    var bookingNo = VH.db.nextNo("YY");
    var bookedAt = nowStr();
    try {
      VH.db.update("meetings", m.no, {
        status: "已排期",
        bookingNo: bookingNo,
        bookedAt: bookedAt
      });
    } catch (err) {
      VH.toast(err && err.message ? err.message : "预定失败");
      return;
    }
    uiState.selectedNo = m.no;
    uiState.editing = false;
    uiState.hint = "";
    VH.toast("已预定 " + bookingNo);
    paint();
  }

  function openShift(m) {
    if (!canBook() || !m || m.status !== "已排期") return;
    uiState.selectedNo = m.no;
    uiState.editing = true;
    uiState.hint = "";
    uiState.form = {
      roomNo: m.roomNo || "",
      date: m.date || "",
      startAt: m.startAt || "",
      endAt: m.endAt || ""
    };
    paint();
  }

  function cancelShift() {
    uiState.editing = false;
    paint();
  }

  function saveShift() {
    readForm();
    var m = meetingByNo(uiState.selectedNo);
    if (!canBook() || !m || m.status !== "已排期") return;
    var text = formConflictText();
    if (text) {
      paintFormConflict();
      return;
    }
    try {
      VH.db.update("meetings", m.no, {
        roomNo: uiState.form.roomNo,
        date: uiState.form.date,
        startAt: uiState.form.startAt,
        endAt: uiState.form.endAt
      });
    } catch (err) {
      VH.toast(err && err.message ? err.message : "改期失败");
      return;
    }
    uiState.editing = false;
    uiState.hint = "v-04 占用日历已更新";
    VH.toast("已改期，房间与时段已同步");
    paint();
  }

  function release(m) {
    if (!canBook() || !m || m.status !== "已排期") return;
    if (!VH.rule.transition("meetings", "已排期", "草稿")) return;
    var name = roomName(m.roomNo);
    var slot = (m.startAt || "") + "-" + (m.endAt || "");
    try {
      VH.db.update("meetings", m.no, { status: "草稿", bookingNo: null });
    } catch (err) {
      VH.toast(err && err.message ? err.message : "释放失败");
      return;
    }
    uiState.selectedNo = m.no;
    uiState.editing = false;
    uiState.hint = "";
    VH.toast("已释放 " + name + " " + slot);
    paint();
  }

  function stop(e) {
    if (e && e.stopPropagation) e.stopPropagation();
  }

  function buildRow(m, kind) {
    var on = m.no === uiState.selectedNo;
    var hits = kind === "booked" ? hitsOf(m) : [];
    var tip = hits.length ? conflictText(hits) : maskedTitle(m);
    var row = VH.el("div", {
      className: "v05-row" + (on ? " is-on" : "") + (kind === "draft" ? " is-draft" : ""),
      title: tip,
      "data-meeting": m.no,
      "data-kind": kind
    });
    if (hits.length) {
      row.appendChild(VH.el("i", { className: "v05-dot", title: tip }));
    }
    row.appendChild(VH.el("span", { className: "v05-no", text: m.no || "" }));
    if (kind === "booked") {
      row.appendChild(VH.el("span", {
        className: "v05-bookno",
        text: m.bookingNo || "—"
      }));
    }
    row.appendChild(VH.el("span", { className: "v05-title", text: maskedTitle(m) }));
    row.appendChild(VH.ui.badge(m.type || "—", "gray"));
    row.appendChild(VH.el("span", { className: "v05-room", text: roomName(m.roomNo) }));
    row.appendChild(VH.el("span", { className: "v05-date", text: m.date || "" }));
    row.appendChild(VH.el("span", { className: "v05-time", text: (m.startAt || "") + "-" + (m.endAt || "") }));
    row.appendChild(VH.ui.badge(m.secrecy || "—", secrecyTone(m.secrecy)));

    var ops = VH.el("span", { className: "v05-ops" });
    if (canBook() && kind === "pending") {
      var blocked = hitsOf(m).length > 0;
      var bookBtn = VH.ui.btn("通过并预定", {
        tone: "p",
        disabled: blocked,
        title: blocked ? conflictText(hitsOf(m)) : "",
        onClick: function (e) {
          stop(e);
          book(m);
        }
      });
      bookBtn.className = (bookBtn.className || "") + " v05-book";
      bookBtn.setAttribute("data-action", "book");
      ops.appendChild(bookBtn);
    } else if (canBook() && kind === "booked") {
      var shiftBtn = VH.ui.btn("改期", {
        tone: "link",
        onClick: function (e) {
          stop(e);
          openShift(m);
        }
      });
      shiftBtn.setAttribute("data-action", "shift");
      var freeBtn = VH.ui.btn("释放", {
        tone: "link",
        onClick: function (e) {
          stop(e);
          release(m);
        }
      });
      freeBtn.setAttribute("data-action", "release");
      ops.appendChild(shiftBtn);
      ops.appendChild(freeBtn);
    }
    row.appendChild(ops);
    VH.on(row, "click", function () { selectMeeting(m.no); });
    return row;
  }

  function buildGroup(title, count, rows, extra) {
    var body = VH.el("div", { className: "v05-group" });
    if (!rows.length) body.appendChild(VH.ui.empty("暂无"));
    rows.forEach(function (node) { body.appendChild(node); });
    if (extra) body.appendChild(extra);
    return VH.ui.card({
      title: title,
      sub: count + " 场",
      flush: true,
      body: body
    });
  }

  function buildList(g) {
    var list = VH.el("div", { className: "v05-list" });
    var pendingRows = g.pending.map(function (m) { return buildRow(m, "pending"); });
    var draftBox = VH.el("div", { className: "v05-drafts" });
    draftBox.appendChild(VH.el("div", {
      className: "v05-draft-note",
      text: "草稿 " + g.drafts.length + " 场 · 未进入预定"
    }));
    g.drafts.forEach(function (m) { draftBox.appendChild(buildRow(m, "draft")); });
    var pendingCard = buildGroup("待预定", g.pending.length, pendingRows, draftBox);
    pendingCard.setAttribute("data-group", "pending");
    var bookedRows = g.booked.map(function (m) { return buildRow(m, "booked"); });
    var bookedCard = buildGroup("已预定", g.booked.length, bookedRows, null);
    bookedCard.setAttribute("data-group", "booked");
    list.appendChild(pendingCard);
    list.appendChild(bookedCard);
    return list;
  }

  function roomOptions() {
    var rooms = VH.db.all("rooms", function (r) { return r.status === "可用"; });
    return rooms.map(function (r) {
      return {
        value: r.no,
        label: (r.name || r.no) + " · " + (r.floor || "")
      };
    });
  }

  function buildShift(m) {
    var roomSel = VH.ui.select({
      value: uiState.form.roomNo,
      options: roomOptions(),
      onchange: function () { syncForm(); }
    });
    roomSel.setAttribute("aria-label", "房间");
    var dateInp = VH.ui.input({
      type: "date",
      value: uiState.form.date,
      oninput: function () { syncForm(); }
    });
    dateInp.setAttribute("aria-label", "日期");
    VH.on(dateInp, "change", syncForm);
    var startInp = VH.ui.input({
      type: "time",
      value: uiState.form.startAt,
      oninput: function () { syncForm(); }
    });
    startInp.setAttribute("step", "1800");
    startInp.setAttribute("aria-label", "开始");
    VH.on(startInp, "change", syncForm);
    var endInp = VH.ui.input({
      type: "time",
      value: uiState.form.endAt,
      oninput: function () { syncForm(); }
    });
    endInp.setAttribute("step", "1800");
    endInp.setAttribute("aria-label", "结束");
    VH.on(endInp, "change", syncForm);

    var conflictEl = VH.el("div", { className: "v05-conflict" });
    var saveBtn = VH.ui.btn("保存改期", {
      tone: "p",
      onClick: function (e) {
        stop(e);
        saveShift();
      }
    });
    saveBtn.setAttribute("data-action", "save-shift");
    var cancelBtn = VH.ui.btn("取消", {
      onClick: function (e) {
        stop(e);
        cancelShift();
      }
    });
    cancelBtn.setAttribute("data-action", "cancel-shift");

    uiState.els = {
      room: roomSel,
      date: dateInp,
      start: startInp,
      end: endInp,
      conflict: conflictEl
    };

    var box = VH.el("div", { className: "v05-shift" }, [
      VH.el("div", { className: "v05-h", text: "改期" }),
      VH.el("div", { className: "v05-form" }, [
        VH.ui.field({ label: "房间", control: roomSel }),
        VH.ui.field({ label: "日期", control: dateInp }),
        VH.ui.field({ label: "开始", control: startInp }),
        VH.ui.field({ label: "结束", control: endInp })
      ]),
      conflictEl,
      VH.el("div", { className: "v05-form-ops" }, [saveBtn, cancelBtn])
    ]);
    /* 初次展开就按当前表单算一次，不改原行 */
    var text = formConflictText();
    conflictEl.textContent = text;
    if (text) conflictEl.className = "v05-conflict bad";
    return box;
  }

  function buildDetail() {
    var m = meetingByNo(uiState.selectedNo);
    if (!m || (m.status !== "待审批" && m.status !== "已排期" && m.status !== "草稿")) {
      return VH.ui.card({
        title: "会议详情",
        body: VH.el("div", { className: "v05-ph", text: "选择左侧一场会议" })
      });
    }
    var room = roomOf(m.roomNo);
    var roomLine = roomName(m.roomNo);
    if (room) {
      roomLine = (room.name || room.no) + " · " + (room.floor || "—") + " · " +
        (room.seats != null ? room.seats : "—") + " 座";
    }
    var n = (m.attendeeIds && m.attendeeIds.length) ? m.attendeeIds.length : 0;
    var basic = [
      ["编号", m.no || "—"],
      ["主题", maskedTitle(m)],
      ["类型", m.type || "—"],
      ["密级", m.secrecy || "—"],
      ["主责人", m.host || "—"],
      ["部门", m.dept || "—"],
      ["参会人数", n + " 人"],
      ["预定单号", m.bookingNo || "—"]
    ];
    if (m.bookedAt) basic.push(["预定时间", m.bookedAt]);

    var hits = hitsOf(m);
    var hitText = conflictText(hits);
    var conflictEl = VH.el("div", {
      className: "v05-conflict" + (hitText ? " bad" : ""),
      text: hitText
    });

    var slots = [];
    if (m.roomNo && m.date && VH.rule.freeSlots) {
      slots = VH.rule.freeSlots(m.roomNo, m.date, "08:00", "20:00") || [];
    }
    var slotBox = VH.el("div", { className: "v05-slots" });
    if (!slots.length) {
      slotBox.appendChild(VH.el("div", { className: "v05-full", text: "当日已排满" }));
    } else {
      slots.forEach(function (s) {
        slotBox.appendChild(VH.el("div", {
          className: "v05-slot",
          text: s.startAt + "-" + s.endAt + " · " + s.min + " 分钟"
        }));
      });
    }

    var body = VH.el("div", { className: "v05-detail-b" });
    if (uiState.hint) {
      body.appendChild(VH.el("div", { className: "v05-hint", text: uiState.hint }));
    }
    body.appendChild(VH.el("div", { className: "v05-h", text: "基本信息" }));
    body.appendChild(VH.ui.kv(basic));
    body.appendChild(VH.el("div", { className: "v05-h", text: "房间与时段" }));
    body.appendChild(VH.ui.kv([
      ["房间", roomLine],
      ["日期", m.date || "—"],
      ["起止", (m.startAt || "—") + "-" + (m.endAt || "—")],
      ["时长", durText(m.startAt, m.endAt)]
    ]));
    body.appendChild(VH.el("div", { className: "v05-h", text: "当日空档" }));
    body.appendChild(slotBox);
    body.appendChild(VH.el("div", { className: "v05-h", text: "冲突提示" }));
    body.appendChild(conflictEl);
    if (canBook() && uiState.editing && m.status === "已排期") {
      body.appendChild(buildShift(m));
    }

    var card = VH.ui.card({
      title: "会议详情",
      sub: m.no,
      body: body
    });
    card.setAttribute("data-detail", m.no);
    return card;
  }

  function paint() {
    if (!pageEl) return;
    uiState.els = null;
    var g = splitMeetings();
    clearNode(pageEl);
    var sub = "待预定 " + g.pending.length + " 场 · 已预定 " + g.booked.length + " 场 · 本周房间占用率 " + occText();
    pageEl.appendChild(VH.ui.page({ title: "会议室预定", sub: sub }));
    pageEl.setAttribute("data-pending", String(g.pending.length));
    pageEl.setAttribute("data-booked", String(g.booked.length));
    pageEl.setAttribute("data-draft", String(g.drafts.length));
    var cols = VH.el("div", { className: "v05-cols" });
    cols.appendChild(buildList(g));
    var detail = VH.el("div", { className: "v05-detail" });
    detail.appendChild(buildDetail());
    cols.appendChild(detail);
    pageEl.appendChild(cols);
  }

  VH.views.v05 = {
    title: "会议室预定",
    mount: function (root) {
      uiState.editing = false;
      uiState.hint = "";
      uiState.els = null;
      pageEl = VH.el("div", { id: "v-05", className: "v05-root" });
      root.appendChild(pageEl);
      paint();
    },
    unmount: function () {
      uiState.els = null;
      pageEl = null;
    }
  };
})(window);
