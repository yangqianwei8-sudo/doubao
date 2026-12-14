/* v-04 会议室资源与占用日历 · 第 8 条
 * 房间、会议、空闲一律来自 VH.db / VH.rule.freeSlots，不在本屏写区间重叠。
 */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});
  VH.views = VH.views || {};

  var AXIS0 = 8 * 60;
  var AXIS1 = 20 * 60;
  var AXIS = AXIS1 - AXIS0;
  var WEEK = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

  var rootRef = null;
  var sideHost = null;
  var axisHost = null;
  var heatHost = null;
  var freeHost = null;
  var confirmEl = null;
  var fitTimer = null;
  var onResize = null;
  var state = { roomNo: "", date: "" };

  function pad2(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function ymd(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function todayStr() {
    return ymd(new Date());
  }

  function parseYmd(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3]);
  }

  function addDays(s, n) {
    var d = parseYmd(s);
    if (!d) return s;
    d.setDate(d.getDate() + n);
    return ymd(d);
  }

  function toMin(t) {
    var p = String(t || "00:00").split(":");
    return (+p[0] || 0) * 60 + (+p[1] || 0);
  }

  function clearNode(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  function canWriteConfig() {
    return !!(VH.auth && VH.auth.canDo && VH.auth.canDo("config.write"));
  }

  function canCreate() {
    return !!(VH.auth && VH.auth.canDo && VH.auth.canDo("meeting.create"));
  }

  /* 占位场次：草稿、已取消不占，与 roomConflict / freeSlots 一致 */
  function occupyList(roomNo, date) {
    return VH.db.all("meetings", function (m) {
      if (roomNo && m.roomNo !== roomNo) return false;
      if (date && m.date !== date) return false;
      if (m.status === "已取消" || m.status === "草稿") return false;
      return true;
    });
  }

  function roomByNo(no) {
    return VH.db.get("rooms", no);
  }

  function firstUsable(rooms) {
    var i;
    for (i = 0; i < rooms.length; i++) {
      if (rooms[i].status !== "维护") return rooms[i].no;
    }
    return rooms.length ? rooms[0].no : "";
  }

  function closeConfirm() {
    if (confirmEl && confirmEl.parentNode) confirmEl.parentNode.removeChild(confirmEl);
    confirmEl = null;
  }

  /* 只做二次确认，不写库（写库留给配置屏） */
  function askToggle(room) {
    closeConfirm();
    var next = room.status === "维护" ? "可用" : "维护";
    var mask = VH.el("div", { className: "v04-mask" });
    var box = VH.el("div", { className: "v04-dialog" }, [
      VH.el("div", { className: "v04-dialog-t", text: "切换会议室状态" }),
      VH.el("div", {
        className: "v04-dialog-b",
        text: "确认将「" + (room.name || room.no) + "」从「" + room.status + "」切换为「" + next + "」？本屏只做确认，不写入数据，落库留待配置中心。"
      }),
      VH.el("div", { className: "v04-dialog-f" }, [
        VH.ui.btn("取消", { onClick: closeConfirm }),
        VH.ui.btn("确认", {
          tone: "p",
          onClick: function () {
            closeConfirm();
            VH.toast("已确认切换意向，写库留待配置中心");
          }
        })
      ])
    ]);
    mask.appendChild(box);
    VH.on(mask, "click", function (e) {
      if (e.target === mask) closeConfirm();
    });
    confirmEl = mask;
    document.body.appendChild(mask);
  }

  function buildRoomCard(room) {
    var maint = room.status === "维护";
    var on = !maint && room.no === state.roomNo;
    var n = occupyList(room.no, todayStr()).length;
    var card = VH.el("div", {
      className: "v04-room" + (on ? " is-on" : "") + (maint ? " is-maint" : ""),
      "data-room": room.no
    });
    var hit = VH.el("button", {
      type: "button",
      className: "v04-room-hit",
      "aria-pressed": on ? "true" : "false"
    });
    if (maint) {
      hit.disabled = true;
      hit.setAttribute("aria-disabled", "true");
    } else {
      VH.on(hit, "click", function () {
        state.roomNo = room.no;
        paint();
      });
    }
    var top = VH.el("div", { className: "v04-room-top" }, [
      VH.el("span", { className: "v04-room-name", text: room.name || room.no }),
      VH.ui.badge(room.status || "", room.status === "可用" ? "ok" : "bad"),
      VH.el("span", { className: "v04-room-today", text: "今日 " + n + " 场", "data-today": String(n) })
    ]);
    var meta = VH.el("div", {
      className: "v04-room-meta",
      text: (room.floor || "") + " · " + (room.seats != null ? room.seats : "—") + " 座"
    });
    var chips = VH.el("div", { className: "v04-chips" });
    (room.devices || []).forEach(function (d) {
      chips.appendChild(VH.el("span", { className: "v04-chip", text: d }));
    });
    hit.appendChild(top);
    hit.appendChild(meta);
    hit.appendChild(chips);
    card.appendChild(hit);
    if (canWriteConfig()) {
      var label = maint ? "启用" : "设为维护";
      var sw = VH.ui.btn(label, {
        tone: "s",
        onClick: function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
          askToggle(room);
        }
      });
      sw.className = (sw.className || "") + " v04-swbtn";
      card.appendChild(sw);
    }
    return card;
  }

  function buildAxis(room) {
    var name = room ? room.name : "—";
    var maint = room && room.status === "维护";
    var dateInp = VH.ui.input({
      type: "date",
      value: state.date,
      oninput: function (v) {
        if (!v) return;
        state.date = v;
        paint();
      }
    });
    VH.on(dateInp, "change", function () {
      if (!dateInp.value || dateInp.value === state.date) return;
      state.date = dateInp.value;
      paint();
    });
    var nav = VH.el("div", { className: "v04-nav" }, [
      VH.ui.btn("前一天", {
        tone: "s",
        onClick: function () {
          state.date = addDays(state.date, -1);
          paint();
        }
      }),
      VH.ui.btn("今天", {
        tone: "s",
        onClick: function () {
          state.date = todayStr();
          paint();
        }
      }),
      VH.ui.btn("后一天", {
        tone: "s",
        onClick: function () {
          state.date = addDays(state.date, 1);
          paint();
        }
      }),
      dateInp
    ]);

    var scale = VH.el("div", { className: "v04-scale" });
    var h;
    for (h = 8; h <= 20; h++) {
      var tick = VH.el("span", {
        className: "v04-tick" + (h === 8 ? " is-first" : "") + (h === 20 ? " is-last" : ""),
        text: pad2(h) + ":00"
      });
      tick.style.left = ((h * 60 - AXIS0) / AXIS * 100) + "%";
      scale.appendChild(tick);
    }

    var track = VH.el("div", { className: "v04-track" + (maint ? " is-maint" : "") });
    var c;
    for (c = 0; c < 24; c++) {
      track.appendChild(VH.el("div", { className: "v04-cell" }));
    }
    if (!maint && room) {
      var list = occupyList(room.no, state.date).slice().sort(function (a, b) {
        return toMin(a.startAt) - toMin(b.startAt);
      });
      list.forEach(function (m) {
        var a = toMin(m.startAt);
        var b = toMin(m.endAt);
        if (!(b > a) || b <= AXIS0 || a >= AXIS1) return;
        var s = a < AXIS0 ? AXIS0 : a;
        var e = b > AXIS1 ? AXIS1 : b;
        var title = VH.auth && VH.auth.maskTitle ? VH.auth.maskTitle(m) : (m.title || "");
        var blk = VH.el("button", {
          type: "button",
          className: "v04-blk",
          title: title + " · " + (m.startAt || "") + "-" + (m.endAt || "") + " · " + (m.host || ""),
          "data-meeting": m.no,
          "data-start": m.startAt || "",
          "data-end": m.endAt || ""
        });
        blk.style.left = ((s - AXIS0) / AXIS * 100).toFixed(4) + "%";
        blk.style.width = ((e - s) / AXIS * 100).toFixed(4) + "%";
        blk.appendChild(VH.el("b", { text: m.no }));
        blk.appendChild(VH.el("span", { className: "v04-blk-t", text: title }));
        VH.on(blk, "click", function () {
          location.hash = "#v-02";
        });
        track.appendChild(blk);
      });
    }

    var legend = VH.el("div", { className: "v04-legend" }, [
      VH.el("span", { className: "v04-lg" }, [
        VH.el("i", { className: "v04-sw busy" }),
        document.createTextNode("铜=已占用")
      ]),
      VH.el("span", { className: "v04-lg" }, [
        VH.el("i", { className: "v04-sw free" }),
        document.createTextNode("空=空闲")
      ]),
      VH.el("span", { className: "v04-lg" }, [
        VH.el("i", { className: "v04-sw maint" }),
        document.createTextNode("斜纹=维护")
      ])
    ]);

    var body = VH.el("div", null, [scale, track, legend]);
    return VH.ui.card({
      title: name + " · " + state.date + " · 占用时间轴",
      extra: nav,
      body: body
    });
  }

  function heatLevel(n) {
    if (n >= 3) return 3;
    if (n === 2) return 2;
    if (n === 1) return 1;
    return 0;
  }

  function buildHeat(rooms) {
    var days = [];
    var i;
    for (i = 0; i < 7; i++) days.push(addDays(todayStr(), i));
    var table = VH.el("table", { className: "v04-heat" });
    var thead = VH.el("thead");
    var hr = VH.el("tr");
    hr.appendChild(VH.el("th", { className: "rn", text: "会议室" }));
    days.forEach(function (day) {
      var d = parseYmd(day);
      var lab = day.slice(5);
      var wk = d ? WEEK[d.getDay()] : "";
      var th = VH.el("th");
      th.appendChild(document.createTextNode(lab));
      th.appendChild(VH.el("small", { text: wk }));
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = VH.el("tbody");
    rooms.forEach(function (room) {
      var tr = VH.el("tr", { "data-room": room.no });
      tr.appendChild(VH.el("th", { className: "rn", text: room.name || room.no }));
      days.forEach(function (day) {
        var n = occupyList(room.no, day).length;
        var cur = room.no === state.roomNo && day === state.date;
        var td = VH.el("td", {
          className: "v04-h" + heatLevel(n) + (cur ? " is-cur" : ""),
          "data-date": day,
          "data-count": String(n)
        });
        var btn = VH.el("button", {
          type: "button",
          className: "v04-heat-btn",
          text: String(n),
          title: (room.name || room.no) + " " + day + " " + n + " 场"
        });
        VH.on(btn, "click", function () {
          state.roomNo = room.no;
          state.date = day;
          paint();
        });
        td.appendChild(btn);
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    return VH.ui.card({
      title: "未来 7 天占用热力",
      sub: days[0].slice(5) + " 起",
      body: VH.el("div", { className: "v04-heat-wrap" }, [table])
    });
  }

  function buildFree(room) {
    var name = room ? room.name : "—";
    var slots = [];
    if (room) slots = VH.rule.freeSlots(room.no, state.date, "08:00", "20:00") || [];
    var body;
    if (!slots.length) {
      body = VH.el("div", { className: "v04-full", text: "当日已排满" });
    } else {
      var list = VH.el("div", { className: "v04-slots" });
      slots.forEach(function (slot) {
        var row = VH.el("div", {
          className: "v04-slot",
          "data-start": slot.startAt,
          "data-end": slot.endAt
        });
        row.appendChild(VH.el("span", {
          className: "v04-slot-t",
          text: slot.startAt + "-" + slot.endAt + " · " + slot.min + " 分钟"
        }));
        if (canCreate()) {
          row.appendChild(VH.ui.btn("用此房间建会", {
            tone: "s",
            onClick: function () {
              try {
                sessionStorage.setItem("vh.mtg.prefill", JSON.stringify({
                  roomNo: room.no,
                  date: state.date,
                  startAt: slot.startAt,
                  endAt: slot.endAt
                }));
              } catch (e) { /* 会话不可用时仍跳转 */ }
              location.hash = "#v-03";
            }
          }));
        }
        list.appendChild(row);
      });
      body = list;
    }
    return VH.ui.card({
      title: name + " · " + state.date + " · 可用时段",
      body: body
    });
  }

  function fitTitles() {
    if (!axisHost) return;
    var nodes = axisHost.querySelectorAll(".v04-blk");
    var i;
    for (i = 0; i < nodes.length; i++) {
      if (nodes[i].offsetWidth >= 72) nodes[i].classList.add("is-wide");
      else nodes[i].classList.remove("is-wide");
    }
  }

  function scheduleFit() {
    fitTitles();
    if (fitTimer) clearTimeout(fitTimer);
    fitTimer = setTimeout(function () {
      fitTimer = null;
      fitTitles();
    }, 0);
  }

  function paint() {
    if (!sideHost) return;
    var rooms = VH.db.all("rooms");
    if (!state.roomNo) state.roomNo = firstUsable(rooms);
    if (!state.date) state.date = todayStr();
    var room = roomByNo(state.roomNo);
    clearNode(sideHost);
    rooms.forEach(function (r) { sideHost.appendChild(buildRoomCard(r)); });
    clearNode(axisHost);
    axisHost.appendChild(buildAxis(room));
    clearNode(heatHost);
    heatHost.appendChild(buildHeat(rooms));
    clearNode(freeHost);
    freeHost.appendChild(buildFree(room));
    scheduleFit();
  }

  function buildHd(rooms) {
    var maint = 0;
    rooms.forEach(function (r) {
      if (r.status === "维护") maint += 1;
    });
    return VH.el("div", { className: "v04-hd" }, [
      VH.el("div", null, [
        VH.el("h1", { text: "会议室资源" }),
        VH.el("p", {
          className: "v04-sub",
          text: rooms.length + " 间会议室 · 可用 " + (rooms.length - maint) + " 间 · 维护中 " + maint + " 间"
        })
      ])
    ]);
  }

  VH.views.v04 = {
    title: "会议室资源",
    mount: function (root) {
      rootRef = root;
      var rooms = VH.db.all("rooms");
      state.roomNo = firstUsable(rooms);
      state.date = todayStr();
      var page = VH.el("div", { id: "v-04", className: "v04-root" });
      page.appendChild(buildHd(rooms));
      var cols = VH.el("div", { className: "cols" });
      sideHost = VH.el("aside", { className: "v04-side" });
      var main = VH.el("div", { className: "colmain" });
      axisHost = VH.el("div");
      heatHost = VH.el("div");
      freeHost = VH.el("div");
      main.appendChild(axisHost);
      main.appendChild(heatHost);
      main.appendChild(freeHost);
      cols.appendChild(sideHost);
      cols.appendChild(main);
      page.appendChild(cols);
      page.appendChild(VH.el("p", {
        className: "v04-foot",
        text: "相邻会议之间自动预留 10 分钟清场机动"
      }));
      root.appendChild(page);
      paint();
      onResize = function () { fitTitles(); };
      VH.on(window, "resize", onResize);
    },
    unmount: function () {
      closeConfirm();
      if (fitTimer) {
        clearTimeout(fitTimer);
        fitTimer = null;
      }
      if (onResize) {
        window.removeEventListener("resize", onResize);
        onResize = null;
      }
      rootRef = null;
      sideHost = null;
      axisHost = null;
      heatHost = null;
      freeHost = null;
    }
  };
})(window);
