/* 启动入口：渲染导航、注册视图、首屏定位 · 不发起任何网络请求 */
(function (global) {
  "use strict";
  var VH = global.VH;

  var I = {
    grid: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    list: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M12 9v7M8.5 12.5h7"/></svg>',
    file: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V4a1 1 0 0 1 1-1h9l6 6v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M14 3v6h6"/><circle cx="12" cy="15" r="1.2"/></svg>',
    cal: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 15h3M14 15h2"/></svg>',
    bell: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4"/><path d="M8.5 14l2.5 2.5 4.5-5"/></svg>',
    folder: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a1 1 0 0 1 1-1h4l2 2h8a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M8 12h8M8 16h5"/></svg>',
    note: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h11l4 4v14H5z"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
    draft: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6M10 17h4"/></svg>',
    shield: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    pen: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4l10-10a2 2 0 0 0-3-3L5 17z"/><path d="M14 5l3 3"/><path d="M4 20h16"/></svg>',
    mic: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3M8 21h8"/></svg>',
    wave: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h2l2-6 3 13 3-17 3 11 2-4h3"/></svg>',
    funnel: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16l-6 7v6l-4 2v-8z"/></svg>',
    gen: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/></svg>',
    listgen: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h9l5 5v9H5z"/><path d="M8 11h4M8 15h7"/><path d="M15 3v6h5"/></svg>',
    pipe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h4v4H3zM10 7h4v4h-4zM17 7h4v4h-4z"/><path d="M7 9h3M14 9h3"/><path d="M5 15h14M5 19h9"/></svg>',
    ledger: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/><path d="M3 4h2M19 4h2"/></svg>',
    target: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4V2M12 22v-2M4 12H2M22 12h-2"/></svg>',
    cycle: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 0 1 13.6-5.7L20 8"/><path d="M20 12a8 8 0 0 1-13.6 5.7L4 16"/><path d="M20 4v4h-4M4 20v-4h4"/></svg>',
    chart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    cfg: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
    archive: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3D444A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9"/><path d="M10 13h4"/></svg>'
  };

  /* 四组顺序：发起 → 进行 → 生产 → 决议 */
  var NAV = [
    {
      title: "发起与排期 · 第 1 批",
      items: [
        { id: "v-01", label: "会议工作台", icon: I.grid },
        { id: "v-02", label: "会议列表", icon: I.list },
        { id: "v-03", label: "会议申请", icon: I.plus, badge: "新建" },
        { id: "v-04", label: "会议室资源", icon: I.file },
        { id: "v-05", label: "会议室预定", icon: I.cal },
        { id: "v-06", label: "通知与参会确认", icon: I.bell }
      ]
    },
    {
      title: "进行与纪要 · 第 2 批",
      items: [
        { id: "v-07", label: "会议签到", icon: I.check },
        { id: "v-08", label: "会前资料", icon: I.folder },
        { id: "v-09", label: "会议记录", icon: I.note },
        { id: "v-10", label: "纪要编制", icon: I.draft },
        { id: "v-11", label: "纪要审核", icon: I.shield },
        { id: "v-12", label: "纪要签收", icon: I.pen }
      ]
    },
    {
      title: "会议生产 · 第 4 批",
      items: [
        { id: "v-19", label: "会中执行台", icon: I.mic },
        { id: "v-20", label: "转写与校准", icon: I.wave },
        { id: "v-21", label: "结论与决议提炼", icon: I.funnel },
        { id: "v-22", label: "纪要生成", icon: I.gen },
        { id: "v-23", label: "跟踪清单生成", icon: I.listgen },
        { id: "v-24", label: "生产流水线与产能", icon: I.pipe }
      ]
    },
    {
      title: "决议与配置 · 第 3 批",
      items: [
        { id: "v-13", label: "决议台账", icon: I.ledger },
        { id: "v-14", label: "决议跟踪", icon: I.target },
        { id: "v-15", label: "决议闭环", icon: I.cycle },
        { id: "v-16", label: "会议分析", icon: I.chart },
        { id: "v-17", label: "配置中心", icon: I.cfg },
        { id: "v-18", label: "日志与归档", icon: I.archive }
      ]
    }
  ];

  function makeStub(id, title) {
    return {
      title: title,
      mount: function (root) {
        root.appendChild(VH.el("div", { className: "vhead" }, [
          VH.el("div", null, [
            VH.el("h1", { text: title }),
            VH.el("p", { className: "vsub", text: id + " · 占位" })
          ])
        ]));
        root.appendChild(VH.el("div", { className: "card ph-card" }, [
          VH.el("div", { className: "card-b" }, [
            VH.el("div", { className: "ph-title", text: "该屏施工中 · " + id }),
            VH.el("div", { className: "ph-sub", text: title + " 将在后续提示词中实现。外壳与路由已就绪。" })
          ])
        ]));
      },
      unmount: function () {
        /* 会中计时器必须在此清理（第 10+ 条接入） */
      }
    };
  }

  function renderNav() {
    var nav = VH.qs("#nav");
    if (!nav) return;
    nav.innerHTML = "";
    NAV.forEach(function (group) {
      var visible = group.items.filter(function (item) {
        return !VH.auth || VH.auth.canView(item.id);
      });
      if (!visible.length) return;
      nav.appendChild(VH.el("div", { className: "nav-g", text: group.title }));
      visible.forEach(function (item) {
        var a = VH.el("a", {
          className: "nav-i",
          href: "#" + item.id,
          "data-view": item.id
        });
        a.innerHTML = item.icon + " " + item.label + (item.badge ? '<span class="nw">' + item.badge + "</span>" : "");
        VH.on(a, "click", function (e) {
          e.preventDefault();
          VH.router.go(item.id);
        });
        nav.appendChild(a);
      });
    });
    var cur = VH.router && VH.router.current ? VH.router.current() : null;
    if (cur) {
      VH.qsa(".nav-i[data-view]").forEach(function (a) {
        if (a.getAttribute("data-view") === cur) a.classList.add("on");
        else a.classList.remove("on");
      });
    }
  }

  function syncRoleSwitch() {
    var sel = VH.qs("#role-switch");
    if (sel && VH.auth) sel.value = VH.auth.role();
    paintSideFoot();
  }

  function paintSideFoot() {
    var foot = VH.qs("#side-foot");
    if (!foot || !VH.auth) return;
    var a = VH.auth.actor();
    foot.innerHTML = VH.esc(a.name) + " · " + VH.esc(a.dept) + "<br>" +
      VH.esc(VH.auth.roleName()) + " · 会议管理";
  }

  function registerViews() {
    VH.views = VH.views || {};
    VH.router.register("v-01", VH.views.v01);
    if (VH.views.v02) {
      VH.router.register("v-02", VH.views.v02);
    }
    if (VH.views.v03) {
      VH.router.register("v-03", VH.views.v03);
    }
    if (VH.views.v04) {
      VH.router.register("v-04", VH.views.v04);
    }
    if (VH.views.v05) {
      VH.router.register("v-05", VH.views.v05);
    }
    /* 样张/调试：注册路由但不进 NAV */
    if (VH.views.devUi) {
      VH.router.register("dev-ui", VH.views.devUi);
    }
    if (VH.views.devData) {
      VH.router.register("dev-data", VH.views.devData);
    }
    if (VH.views.devAuth) {
      VH.router.register("dev-auth", VH.views.devAuth);
    }
    NAV.forEach(function (group) {
      group.items.forEach(function (item) {
        if (item.id === "v-01" || item.id === "v-02" || item.id === "v-03" || item.id === "v-04" || item.id === "v-05") return;
        var stub = makeStub(item.id, item.label);
        VH.views[item.id.replace("-", "")] = stub;
        VH.router.register(item.id, stub);
      });
    });
  }

  function bindChrome() {
    var btn = VH.qs("#btn-room-book");
    if (btn) {
      VH.on(btn, "click", function () {
        VH.router.go("v-05");
      });
    }
    var sel = VH.qs("#role-switch");
    if (sel && VH.auth) {
      sel.value = VH.auth.role();
      VH.on(sel, "change", function () {
        VH.auth.setRole(sel.value);
      });
    }
  }

  function paintTopKpis() {
    if (!VH.rule || !VH.rule.kpi) return;
    var y = VH.qs("#kpi-year");
    var m = VH.qs("#kpi-month");
    var s = VH.qs("#kpi-sign");
    if (y) y.textContent = "本年 " + VH.rule.kpi("yearMeetings") + " 场";
    if (m) m.textContent = "本月 " + VH.rule.kpi("monthMeetings") + " 场";
    if (s) s.textContent = "纪要均签 " + VH.rule.kpi("minuteSignAvgDays") + " 天";
  }

  function boot() {
    if (VH.db && VH.db.seed) VH.db.seed();
    renderNav();
    registerViews();
    bindChrome();
    paintSideFoot();
    paintTopKpis();
    VH.router.start();
  }

  VH.app = {
    renderNav: renderNav,
    syncRoleSwitch: syncRoleSwitch,
    navCount: function () { return VH.qsa("#nav .nav-i").length; }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
