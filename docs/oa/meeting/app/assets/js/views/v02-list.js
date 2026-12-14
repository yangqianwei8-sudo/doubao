/* v-02 会议列表 · 第一块真业务屏 */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});
  VH.views = VH.views || {};

  var STATUS_TONE = {
    "草稿": "gray",
    "待审批": "cu",
    "已排期": "ok",
    "进行中": "run",
    "已结束": "gray",
    "已归档": "gray"
  };

  var filterState = {
    keyword: "",
    type: "",
    status: "",
    dateFrom: "",
    dateTo: "",
    host: "",
    roomNo: "",
    mine: false
  };

  var debounceTimer = null;
  var drawerEl = null;
  var maskEl = null;
  var escHandler = null;
  var focusMeetingNo = null;
  var focusTimer = null;
  var rootRef = null;
  var tableHost = null;
  var subEl = null;
  var miniEl = null;

  function actorId() {
    var a = VH.auth.actor();
    return a && a.id ? a.id : "";
  }

  function roomName(no) {
    var r = VH.db.get("rooms", no);
    return r ? r.name : (no || "—");
  }

  function decisionCount(meetingNo) {
    return VH.db.all("decisions", { meetingNo: meetingNo }).length;
  }

  function statusRank(st) {
    if (st === "进行中") return 0;
    if (st === "已排期") return 1;
    if (st === "待审批" || st === "草稿") return 2;
    if (st === "已结束") return 3;
    if (st === "已归档") return 4;
    return 5;
  }

  function sortMeetings(list) {
    return list.slice().sort(function (a, b) {
      var ra = statusRank(a.status);
      var rb = statusRank(b.status);
      if (ra !== rb) return ra - rb;
      if (a.status === "已排期" || a.status === "待审批" || a.status === "草稿") {
        if (a.date !== b.date) return String(a.date).localeCompare(String(b.date));
        return String(a.startAt).localeCompare(String(b.startAt));
      }
      if (a.status === "已结束" || a.status === "已归档" || a.status === "进行中") {
        if (a.date !== b.date) return String(b.date).localeCompare(String(a.date));
        return String(b.startAt).localeCompare(String(a.startAt));
      }
      return String(b.date).localeCompare(String(a.date));
    });
  }

  function matchFilter(m) {
    var kw = String(filterState.keyword || "").trim().toLowerCase();
    if (kw) {
      var blob = (m.no + " " + m.title).toLowerCase();
      if (blob.indexOf(kw) < 0) return false;
    }
    if (filterState.type && m.type !== filterState.type) return false;
    if (filterState.status && m.status !== filterState.status) return false;
    if (filterState.host && m.host !== filterState.host) return false;
    if (filterState.roomNo && m.roomNo !== filterState.roomNo) return false;
    if (filterState.dateFrom && String(m.date) < filterState.dateFrom) return false;
    if (filterState.dateTo && String(m.date) > filterState.dateTo) return false;
    if (filterState.mine) {
      var me = actorId();
      var a = VH.auth.actor();
      var inAtt = (m.attendeeIds || []).indexOf(me) >= 0;
      var isHost = a && m.host === a.name;
      if (!inAtt && !isHost) return false;
    }
    return true;
  }

  /* 唯一过滤入口：合计 / 已出纪要 / 表格共用 */
  function filteredMeetings() {
    return sortMeetings(VH.db.all("meetings").filter(matchFilter));
  }

  function minuteStats(list) {
    var withM = 0;
    var without = 0;
    list.forEach(function (m) {
      if (m.minuteNo) withM += 1;
      else without += 1;
    });
    return { withM: withM, without: without };
  }

  function pendingMinuteCount(list) {
    var src = list || VH.db.all("meetings");
    var n = 0;
    src.forEach(function (m) {
      if (m.status === "已结束" && !m.minuteNo) n += 1;
    });
    return n;
  }

  function runningCount() {
    return VH.db.all("meetings", { status: "进行中" }).length;
  }

  function awaitConfirmCount() {
    var me = actorId();
    return VH.db.all("meetings", function (m) {
      return m.status === "已排期" && (m.attendeeIds || []).indexOf(me) >= 0;
    }).length;
  }

  function uniq(arr) {
    var seen = {};
    var out = [];
    arr.forEach(function (x) {
      if (!x || seen[x]) return;
      seen[x] = true;
      out.push(x);
    });
    return out;
  }

  function statusBadge(st) {
    return VH.ui.badge(st, STATUS_TONE[st] || "gray");
  }

  function denyTitle(action) {
    var map = {
      "meeting.create": "需总经理 / 部门负责人 / 会议管理员",
      "meeting.checkin": "需总经理 / 部门负责人 / 会议管理员",
      "meeting.live": "需主持人或会议管理员",
      "minute.edit": "需总经理 / 部门负责人 / 会议管理员，且会议已结束",
      "export.secret": "需总经理 / 会议管理员",
      "decision.push": "需总经理 / 会议管理员 / 该场主持人"
    };
    return map[action] || "当前角色无权";
  }

  function gatedBtn(label, action, ctx, onClick, tone) {
    var ok = VH.auth.canDo(action, ctx || {});
    return VH.ui.btn(label, {
      tone: tone || "link",
      disabled: !ok,
      title: ok ? "" : denyTitle(action),
      onClick: function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        if (onClick) onClick(e);
      }
    });
  }

  function closeDrawer() {
    if (escHandler) {
      document.removeEventListener("keydown", escHandler);
      escHandler = null;
    }
    if (maskEl && maskEl.parentNode) maskEl.parentNode.removeChild(maskEl);
    if (drawerEl && drawerEl.parentNode) drawerEl.parentNode.removeChild(drawerEl);
    maskEl = null;
    drawerEl = null;
    document.body.classList.remove("lock-scroll");
    if (focusMeetingNo && rootRef) {
      var row = rootRef.querySelector('tr[data-meeting="' + focusMeetingNo + '"]');
      if (row && typeof row.focus === "function") {
        try { row.focus(); } catch (e) { /* ignore */ }
      }
    }
  }

  function pushedTrackCount(meetingNo) {
    var decNos = {};
    VH.db.all("decisions", { meetingNo: meetingNo }).forEach(function (d) {
      decNos[d.no] = true;
    });
    return VH.db.all("tracks", function (t) {
      return decNos[t.decisionNo] && t.status === "已推送";
    }).length;
  }

  function openDrawer(m) {
    closeDrawer();
    focusMeetingNo = m.no;
    document.body.classList.add("lock-scroll");

    var secret = m.secrecy === "机密";
    var canSeeSecret = VH.auth.canDo("view.secret", { meetingNo: m.no });
    var titleShow = VH.auth.maskTitle(m);
    var attendees = (m.attendeeIds || []).map(function (id) {
      return VH.db.get("people", id);
    }).filter(Boolean);
    var confirmed = attendees.filter(function (p) {
      return p.attendState === "已确认";
    }).length;
    var agendas = VH.db.all("agendas", { meetingNo: m.no }).slice().sort(function (a, b) {
      return (a.seq || 0) - (b.seq || 0);
    });
    var decisions = VH.db.all("decisions", { meetingNo: m.no });
    var minute = m.minuteNo ? VH.db.get("minutes", m.minuteNo) : null;
    var pushed = pushedTrackCount(m.no);

    maskEl = VH.el("div", { className: "v02-mask", id: "v02-mask" });
    VH.on(maskEl, "click", closeDrawer);

    var closeBtn = VH.ui.btn("×", {
      tone: "s",
      title: "关闭",
      onClick: closeDrawer
    });
    closeBtn.className = "btn btn-s v02-drawer-x";

    var head = VH.el("div", { className: "v02-drawer-h" }, [
      VH.el("div", null, [
        VH.el("div", { className: "v02-drawer-no code", text: m.no }),
        VH.el("div", { className: "v02-drawer-title", text: titleShow })
      ]),
      closeBtn
    ]);

    var bodyKids = [];
    bodyKids.push(VH.ui.kv([
      ["类型", m.type || "—"],
      ["密级", m.secrecy || "—"],
      ["主持人", m.host || "—"],
      ["部门", m.dept || "—"],
      ["会议室", roomName(m.roomNo)],
      ["日期时段", (m.date || "") + " " + (m.startAt || "") + "-" + (m.endAt || "")],
      ["状态", m.status || "—"]
    ]));

    if (secret && !canSeeSecret) {
      bodyKids.push(VH.el("div", {
        className: "mask-note",
        text: "机密会议 · 仅参会人可见详情"
      }));
    }

    bodyKids.push(VH.el("div", { className: "stack-h", text: "参会" }));
    bodyKids.push(VH.el("div", {
      className: "mask-note",
      text: "应到 " + attendees.length + " · 已确认 " + confirmed
    }));
    var attList = VH.el("div", { className: "v02-att-list" });
    attendees.forEach(function (p) {
      /* 手机号一律 3+4+4 脱敏 */
      var phone = VH.auth.maskPhone(p.phone || "");
      attList.appendChild(VH.el("div", {
        className: "v02-att-row",
        text: p.name + " · " + (p.dept || "") + " · " + phone + " · " + (p.attendState || "")
      }));
    });
    bodyKids.push(attList);

    bodyKids.push(VH.el("div", { className: "stack-h", text: "议题" }));
    if (!agendas.length) {
      bodyKids.push(VH.ui.empty("暂无议题"));
    } else {
      bodyKids.push(VH.ui.table({
        dense: true,
        cols: [
          { key: "seq", label: "序", width: 36, align: "center" },
          { key: "title", label: "标题", width: "40%" },
          { key: "reporter", label: "汇报人", width: 68 },
          { key: "planMin", label: "预计", width: 48, align: "right", render: function (r) {
            return (r.planMin != null ? r.planMin : "—") + "′";
          } },
          { key: "status", label: "状态", width: 56, render: function (r) {
            return statusBadge(r.status);
          } }
        ],
        rows: agendas
      }));
    }

    bodyKids.push(VH.el("div", { className: "stack-h", text: "纪要" }));
    if (minute) {
      bodyKids.push(VH.ui.kv([
        ["编号", minute.no],
        ["状态", minute.status || "—"],
        ["签发人", minute.signer || "—"]
      ]));
    } else {
      bodyKids.push(VH.el("div", { className: "mask-note", text: "尚未生成纪要" }));
    }

    bodyKids.push(VH.el("div", { className: "stack-h", text: "决议" }));
    bodyKids.push(VH.el("div", {
      className: "mask-note",
      text: "共 " + decisions.length + " 条"
    }));
    decisions.slice(0, 3).forEach(function (d, idx) {
      bodyKids.push(VH.el("div", {
        className: "v02-dec-line",
        text: (idx + 1) + ". " + (d.text || d.no)
      }));
    });

    var traceBits = [];
    if (m.minuteNo) traceBits.push("纪要 " + m.minuteNo);
    if (pushed) traceBits.push("已推送清单 " + pushed + " 条");
    if (!traceBits.length) traceBits.push("暂无追溯产物");
    bodyKids.push(VH.el("div", { className: "stack-h", text: "追溯" }));
    bodyKids.push(VH.el("div", { className: "mask-note", text: traceBits.join(" · ") }));

    var footBtns = [];
    var ctx = { meetingNo: m.no };
    if (m.status === "已排期") {
      footBtns.push(gatedBtn("签到", "meeting.checkin", ctx, function () {
        VH.router.go("v-07");
      }, "p"));
    }
    if (m.status === "进行中") {
      footBtns.push(gatedBtn("进入会中执行台", "meeting.live", ctx, function () {
        VH.router.go("v-19");
      }, "p"));
    }
    if (m.status === "已结束" && !m.minuteNo) {
      footBtns.push(gatedBtn("生成纪要", "minute.edit", ctx, function () {
        VH.router.go("v-22");
      }, "p"));
    }
    if (m.minuteNo) {
      footBtns.push(VH.ui.btn("看纪要", {
        tone: "s",
        onClick: function () { VH.router.go("v-10"); }
      }));
    }
    if (decisions.length) {
      footBtns.push(VH.ui.btn("看清单", {
        tone: "s",
        onClick: function () { VH.router.go("v-23"); }
      }));
    }
    var exportOk = VH.auth.canDo("export.secret", ctx);
    var exportDisabled = secret && !exportOk;
    footBtns.push(VH.ui.btn("导出", {
      tone: "s",
      disabled: exportDisabled,
      title: exportDisabled ? denyTitle("export.secret") : "",
      onClick: function () { VH.toast("演示环境不导出文件"); }
    }));

    drawerEl = VH.el("aside", {
      className: "v02-drawer",
      id: "v02-drawer",
      role: "dialog",
      "aria-label": "会议详情"
    }, [
      head,
      VH.el("div", { className: "v02-drawer-b stack" }, bodyKids),
      VH.el("div", { className: "v02-drawer-f btns" }, footBtns)
    ]);

    document.body.appendChild(maskEl);
    document.body.appendChild(drawerEl);
    requestAnimationFrame(function () {
      if (maskEl) maskEl.classList.add("on");
      if (drawerEl) drawerEl.classList.add("on");
    });

    escHandler = function (e) {
      if (e.key === "Escape" || e.keyCode === 27) {
        e.preventDefault();
        closeDrawer();
      }
    };
    document.addEventListener("keydown", escHandler);
  }

  function buildKpis() {
    var occ = VH.rule.kpi("roomOccupancy");
    var occPct = Math.round((Number(occ) || 0) * 100);
    var run = runningCount();
    var wait = awaitConfirmCount();
    var pend = pendingMinuteCount();
    return VH.ui.kpis([
      { label: "本年场次", value: VH.rule.kpi("yearMeetings"), unit: "场" },
      { label: "本月场次", value: VH.rule.kpi("monthMeetings"), unit: "场" },
      { label: "进行中", value: run, unit: "场", tone: run ? "cu" : "" },
      { label: "待我确认", value: wait, unit: "场" },
      { label: "待出纪要", value: pend, unit: "场", tone: pend ? "bad" : "" },
      { label: "会议室占用率", value: occPct, unit: "%" }
    ], { cls: "v02-kpis" });
  }

  function buildHd() {
    var canCreate = VH.auth.canDo("meeting.create");
    var createBtn = VH.ui.btn("新建会议", {
      tone: "p",
      disabled: !canCreate,
      title: canCreate ? "" : "需要角色：会议管理员",
      onClick: function () { location.hash = "#v-03"; }
    });
    createBtn.className = (createBtn.className || "btn btn-p") + " v02-create";
    var left = VH.el("div", { className: "v02-hd-l" }, [
      VH.el("h1", { text: "会议列表" }),
      VH.el("p", { className: "v02-sub", text: " " })
    ]);
    subEl = left.querySelector(".v02-sub");
    return VH.el("div", { className: "v02-hd" }, [
      left,
      VH.el("div", { className: "v02-hd-r" }, [createBtn])
    ]);
  }

  function buildFilterBar(onChange) {
    var types = uniq(VH.db.all("meetings").map(function (m) { return m.type; }));
    var hosts = uniq(VH.db.all("meetings").map(function (m) { return m.host; }));
    var rooms = VH.db.all("rooms");
    var statuses = ["草稿", "待审批", "已排期", "进行中", "已结束", "已归档"];

    function optAll(list) {
      return [{ value: "", label: "全部" }].concat(list.map(function (x) {
        return { value: x, label: x };
      }));
    }

    var kw = VH.ui.input({
      value: filterState.keyword,
      placeholder: "主题 / 编号",
      oninput: function (v) {
        filterState.keyword = v;
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(onChange, 200);
      }
    });
    var typeSel = VH.ui.select({
      value: filterState.type,
      options: optAll(types),
      onchange: function (v) { filterState.type = v; onChange(); }
    });
    var stSel = VH.ui.select({
      value: filterState.status,
      options: optAll(statuses),
      onchange: function (v) { filterState.status = v; onChange(); }
    });
    var fromInp = VH.ui.input({
      type: "date",
      value: filterState.dateFrom,
      oninput: function (v) { filterState.dateFrom = v; onChange(); }
    });
    var toInp = VH.ui.input({
      type: "date",
      value: filterState.dateTo,
      oninput: function (v) { filterState.dateTo = v; onChange(); }
    });
    var hostSel = VH.ui.select({
      value: filterState.host,
      options: optAll(hosts),
      onchange: function (v) { filterState.host = v; onChange(); }
    });
    var roomSel = VH.ui.select({
      value: filterState.roomNo,
      options: [{ value: "", label: "全部" }].concat(rooms.map(function (r) {
        return { value: r.no, label: r.name };
      })),
      onchange: function (v) { filterState.roomNo = v; onChange(); }
    });

    var mineLab = VH.el("label", { className: "v02-mine" });
    var mineChk = VH.el("input", { type: "checkbox" });
    mineChk.checked = !!filterState.mine;
    VH.on(mineChk, "change", function () {
      filterState.mine = !!mineChk.checked;
      onChange();
    });
    mineLab.appendChild(mineChk);
    mineLab.appendChild(document.createTextNode(" 只看与我相关"));

    var resetBtn = VH.ui.btn("重置", {
      tone: "s",
      onClick: function () {
        filterState = {
          keyword: "", type: "", status: "", dateFrom: "", dateTo: "",
          host: "", roomNo: "", mine: false
        };
        if (rootRef) remountFiltersAndTable();
      }
    });

    return VH.el("div", { className: "v02-filt" }, [
      VH.ui.field({ label: "关键字", control: kw }),
      VH.ui.field({ label: "会议类型", control: typeSel }),
      VH.ui.field({ label: "状态", control: stSel }),
      VH.ui.field({ label: "日期起", control: fromInp }),
      VH.ui.field({ label: "日期止", control: toInp }),
      VH.ui.field({ label: "主持人", control: hostSel }),
      VH.ui.field({ label: "会议室", control: roomSel }),
      VH.el("div", { className: "v02-filt-ops" }, [mineLab, resetBtn])
    ]);
  }

  function buildTableBlock(list) {
    var wrap = VH.el("div", { className: "v02-table-host" });
    if (!list.length) {
      var emptyBox = VH.el("div", { className: "empty-state v02-empty" }, [
        document.createTextNode("没有符合条件的会议"),
        VH.el("div", { className: "btns", style: { marginTop: "10px" } }, [
          VH.ui.btn("重置筛选", {
            tone: "p",
            onClick: function () {
              filterState = {
                keyword: "", type: "", status: "", dateFrom: "", dateTo: "",
                host: "", roomNo: "", mine: false
              };
              if (rootRef) remountFiltersAndTable();
            }
          })
        ])
      ]);
      wrap.appendChild(emptyBox);
      if (miniEl) miniEl.textContent = "";
      return wrap;
    }

    var ms = minuteStats(list);
    var decTotal = 0;
    list.forEach(function (m) { decTotal += decisionCount(m.no); });

    /* 10 列固定像素 + 主题列 auto，合计 812 + 剩余；禁止给主题列百分比 */
    var tbl = VH.ui.table({
      dense: true,
      cols: [
        { key: "no", label: "会议编号", width: 100, cls: "code" },
        {
          key: "title",
          label: "会议主题",
          width: "auto",
          render: function (r) {
            return VH.auth.maskTitle(r);
          }
        },
        { key: "type", label: "类型", width: 76 },
        { key: "host", label: "主持人", width: 68 },
        {
          key: "roomNo",
          label: "会议室",
          width: 80,
          render: function (r) { return roomName(r.roomNo); }
        },
        { key: "date", label: "日期", width: 84, cls: "code" },
        {
          label: "时段",
          width: 96,
          cls: "code",
          render: function (r) {
            return (r.startAt || "") + "-" + (r.endAt || "");
          }
        },
        {
          key: "status",
          label: "状态",
          width: 72,
          render: function (r) { return statusBadge(r.status); }
        },
        {
          label: "纪要",
          width: 96,
          cls: "code",
          render: function (r) { return r.minuteNo || "—"; }
        },
        {
          label: "决议",
          width: 44,
          align: "right",
          render: function (r) { return String(decisionCount(r.no)); }
        },
        {
          label: "操作",
          width: 96,
          ops: true,
          render: function (r) {
            var box = VH.el("div", { className: "ops" });
            var viewBtn = VH.ui.btn("查看", {
              tone: "link",
              onClick: function (e) {
                if (e && e.stopPropagation) e.stopPropagation();
                openDrawer(r);
              }
            });
            box.appendChild(viewBtn);
            if (r.status === "已排期") {
              box.appendChild(gatedBtn("签到", "meeting.checkin", { meetingNo: r.no }, function () {
                VH.router.go("v-07");
              }));
            } else if (r.status === "进行中") {
              box.appendChild(gatedBtn("会中", "meeting.live", { meetingNo: r.no }, function () {
                VH.router.go("v-19");
              }));
            } else if (r.status === "已结束" && !r.minuteNo) {
              box.appendChild(gatedBtn("纪要", "minute.edit", { meetingNo: r.no }, function () {
                VH.router.go("v-22");
              }));
            } else if (r.minuteNo) {
              box.appendChild(VH.ui.btn("纪要", {
                tone: "link",
                onClick: function (e) {
                  if (e && e.stopPropagation) e.stopPropagation();
                  VH.router.go("v-10");
                }
              }));
            }
            return box;
          }
        }
      ],
      rows: list,
      rowClass: function (r) {
        if (r.status === "进行中") return "is-live";
        if (r.status === "已归档") return "is-arch";
        return "";
      },
      onRowClick: function (r) { openDrawer(r); },
      sumRow: {
        colspan: 8,
        cells: [
          "合计（当前筛选 " + list.length + " 场）",
          ms.withM + " / " + list.length,
          String(decTotal),
          ""
        ]
      }
    });

    /* 给行挂 data-meeting 便于关闭抽屉回焦 */
    VH.qsa("tbody tr", tbl).forEach(function (tr, i) {
      if (list[i]) {
        tr.setAttribute("data-meeting", list[i].no);
        tr.setAttribute("tabindex", "-1");
      }
    });

    wrap.appendChild(tbl);
    if (miniEl) {
      miniEl.textContent = "其中已出纪要 " + ms.withM + " 场 / 未出纪要 " + ms.without + " 场";
    }
    return wrap;
  }

  /* 消费 v-03 写入的 vh.mtg.focus：高亮一行，1.5 秒后去掉，刷新不再重复 */
  function clearFocusTimer() {
    if (focusTimer) {
      clearTimeout(focusTimer);
      focusTimer = null;
    }
  }

  function highlightFocusedRow() {
    clearFocusTimer();
    if (!rootRef) return;
    var no = null;
    try { no = sessionStorage.getItem("vh.mtg.focus"); } catch (e0) { no = null; }
    if (!no) return;
    try { sessionStorage.removeItem("vh.mtg.focus"); } catch (e1) { /* 读到了就尽量清掉 */ }
    var rows = rootRef.querySelectorAll("tr[data-meeting]");
    var row = null;
    var i;
    for (i = 0; i < rows.length; i++) {
      if (rows[i].getAttribute("data-meeting") === no) { row = rows[i]; break; }
    }
    if (!row) return;
    row.classList.add("is-focus");
    try {
      row.scrollIntoView({ block: "center" });
    } catch (e2) {
      try { row.scrollIntoView(true); } catch (e3) { /* 旧环境忽略 */ }
    }
    focusTimer = setTimeout(function () {
      focusTimer = null;
      if (row && row.classList) row.classList.remove("is-focus");
    }, 1500);
  }

  function paintSub() {
    if (!subEl) return;
    var list = filteredMeetings();
    var n = list.length;
    var m = VH.rule.kpi("monthMeetings");
    var k = pendingMinuteCount(list);
    subEl.textContent = "共 " + n + " 场 · 本月 " + m + " 场 · 待出纪要 " + k + " 场";
  }

  function refreshTableOnly() {
    if (!tableHost) return;
    var list = filteredMeetings();
    tableHost.innerHTML = "";
    tableHost.appendChild(buildTableBlock(list));
    highlightFocusedRow();
    paintSub();
    if (rootRef) {
      var cnt = rootRef.querySelector("#v-02 .card-t .cnt");
      if (cnt) cnt.textContent = list.length + " 条";
    }
  }

  function remountFiltersAndTable() {
    /* 重置后整页重挂，保持控件与 state 一致 */
    if (!rootRef) return;
    var root = rootRef;
    VH.views.v02.unmount();
    root.innerHTML = "";
    VH.views.v02.mount(root);
  }

  function buildSide() {
    return VH.el("aside", { className: "colside" }, [
      VH.ui.rule("列表口径", [
        "数据一律来自 VH.db.meetings，禁止硬编码行。",
        "机密会议标题按角色脱敏（VH.auth.maskTitle）。",
        "筛选即时生效，合计与已出/未出纪要同源重算。"
      ]),
      VH.ui.rule("排序口径", [
        "进行中置顶。",
        "已排期按开始时间升序。",
        "已结束按开始时间倒序；已归档垫底。"
      ]),
      VH.ui.rule("跳转口径", [
        "已排期 → 签到。",
        "进行中 → 会中执行台。",
        "已结束无纪要 → 生成纪要；有纪要 → 看纪要。",
        "有决议时可看清单。"
      ])
    ]);
  }

  VH.views.v02 = {
    title: "会议列表",
    mount: function (root) {
      rootRef = root;
      closeDrawer();

      var page = VH.el("div", { id: "v-02", className: "v02-root" });
      page.appendChild(buildHd());
      paintSub();
      page.appendChild(buildKpis());

      var cols = VH.el("div", { className: "cols" });
      var main = VH.el("div", { className: "colmain" });

      main.appendChild(VH.ui.card({
        title: "筛选",
        body: buildFilterBar(refreshTableOnly)
      }));

      miniEl = VH.el("div", { className: "mini v02-mini" });
      tableHost = VH.el("div");
      tableHost.appendChild(buildTableBlock(filteredMeetings()));

      main.appendChild(VH.ui.card({
        title: "会议记录",
        sub: String(filteredMeetings().length) + " 条",
        body: [tableHost, miniEl],
        flush: true
      }));

      cols.appendChild(main);
      cols.appendChild(buildSide());
      page.appendChild(cols);
      root.appendChild(page);
      highlightFocusedRow();
    },
    unmount: function () {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      clearFocusTimer();
      closeDrawer();
      rootRef = null;
      tableHost = null;
      subEl = null;
      miniEl = null;
    }
  };
})(window);
