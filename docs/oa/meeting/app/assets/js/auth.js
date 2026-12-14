/* VH.auth · 角色可见性 / 动作权限 / 字段脱敏 / 路由守卫 · 第 4 条 */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});

  var ROLE_KEY = "vh.mtg.role";
  var ROLES = {
    boss: { key: "boss", name: "总经理" },
    head: { key: "head", name: "部门负责人" },
    admin: { key: "admin", name: "会议管理员" },
    staff: { key: "staff", name: "普通员工" }
  };

  /* 角色 → 隐藏屏 */
  var HIDE = {
    boss: [],
    admin: [],
    head: ["v-17", "v-18"],
    staff: ["v-13", "v-16", "v-17", "v-18"]
  };

  /* 调试角色对应的当前人（用于主办部门 / 主持人 / 责任人判定） */
  var ACTOR = {
    boss: { id: "P-02", name: "王强", dept: "经营管理部" },
    head: { id: "P-10", name: "黄磊", dept: "综合办公室" },
    admin: { id: "P-01", name: "孙倩", dept: "信息管理部" },
    staff: { id: "P-07", name: "杨帆", dept: "项目管理部" }
  };

  var ALL_VIEWS = [
    "v-01", "v-02", "v-03", "v-04", "v-05", "v-06",
    "v-07", "v-08", "v-09", "v-10", "v-11", "v-12",
    "v-19", "v-20", "v-21", "v-22", "v-23", "v-24",
    "v-13", "v-14", "v-15", "v-16", "v-17", "v-18"
  ];

  var ACTIONS = [
    "meeting.create", "meeting.book", "meeting.checkin", "meeting.live",
    "minute.edit", "minute.audit", "decision.push", "decision.close",
    "config.write", "log.view", "export.secret"
  ];

  var currentRole = "admin";

  function loadRole() {
    var r = null;
    try { r = global.localStorage.getItem(ROLE_KEY); } catch (e) { r = null; }
    if (r && ROLES[r]) currentRole = r;
    else currentRole = "admin";
  }

  function saveRole(key) {
    try { global.localStorage.setItem(ROLE_KEY, key); } catch (e) { /* ignore */ }
  }

  function actor() {
    return ACTOR[currentRole] || ACTOR.admin;
  }

  function personByName(name) {
    if (!VH.db) return null;
    var list = VH.db.all("people", function (p) { return p.name === name; });
    return list.length ? list[0] : null;
  }

  function meetingOf(ctx) {
    ctx = ctx || {};
    if (!VH.db) return null;
    if (ctx.meetingNo) return VH.db.get("meetings", ctx.meetingNo);
    if (ctx.decisionNo) {
      var d = VH.db.get("decisions", ctx.decisionNo);
      return d ? VH.db.get("meetings", d.meetingNo) : null;
    }
    return null;
  }

  function decisionOf(ctx) {
    ctx = ctx || {};
    if (!VH.db) return null;
    if (ctx.decisionNo) return VH.db.get("decisions", ctx.decisionNo);
    return null;
  }

  function role() {
    return currentRole;
  }

  function roleName(key) {
    var k = key || currentRole;
    return (ROLES[k] && ROLES[k].name) || k;
  }

  function canView(viewId) {
    if (!viewId) return false;
    if (String(viewId).indexOf("dev-") === 0) return true;
    var hide = HIDE[currentRole] || [];
    return hide.indexOf(viewId) < 0;
  }

  function rolesThatCanView(viewId) {
    return Object.keys(ROLES).filter(function (k) {
      return (HIDE[k] || []).indexOf(viewId) < 0;
    }).map(function (k) { return ROLES[k].name; });
  }

  function canDo(action, ctx) {
    ctx = ctx || {};
    var r = currentRole;
    var me = actor();
    var m = meetingOf(ctx);
    var d = decisionOf(ctx);

    try {
      if (action === "view.secret") {
        if (r === "boss" || r === "admin") return true;
        if (r === "head" && m && me && m.dept === me.dept) return true;
        return false;
      }
      if (action === "meeting.create" || action === "meeting.book" || action === "meeting.checkin") {
        return r === "boss" || r === "head" || r === "admin";
      }
      if (action === "meeting.live") {
        if (!(r === "boss" || r === "head" || r === "admin")) return false;
        if (!m) return r === "boss" || r === "head" || r === "admin";
        if (r === "admin") return true;
        if (m.host && me && m.host === me.name) return true;
        return false;
      }
      if (action === "minute.edit") {
        if (!(r === "boss" || r === "head" || r === "admin")) return false;
        if (!m) return true;
        return m.status === "已结束" || m.status === "已归档";
      }
      if (action === "minute.audit") {
        return r === "boss" || r === "admin";
      }
      if (action === "decision.push") {
        /* 总经理可推送，不要求是主持人 */
        if (r === "boss" || r === "admin") return true;
        if (!m) return false;
        return !!(me && m.host === me.name);
      }
      if (action === "decision.close") {
        if (r === "boss") return true;
        var ownerName = (d && d.owner) || ctx.ownerId || "";
        if (me && ownerName && me.name === ownerName) return true;
        if (r === "head" && ownerName) {
          var op = personByName(ownerName);
          if (op && me && op.dept === me.dept) return true;
        }
        return false;
      }
      if (action === "config.write") return r === "admin";
      if (action === "log.view" || action === "export.secret") {
        return r === "boss" || r === "admin";
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  function maskPhone(phone) {
    var s = String(phone == null ? "" : phone).replace(/\s/g, "");
    if (s.length < 7) return s;
    return s.slice(0, 3) + "****" + s.slice(-4);
  }

  function maskTitle(meeting) {
    var m = meeting;
    if (typeof meeting === "string") m = VH.db ? VH.db.get("meetings", meeting) : null;
    if (!m) return "—";
    if (m.secrecy !== "机密") return m.title || "";
    if (canDo("view.secret", { meetingNo: m.no })) return m.title || "";
    return "●●● 机密会议";
  }

  function denied(viewId) {
    var need = rolesThatCanView(viewId);
    var box = VH.el("div", { className: "card pm-denied" }, [
      VH.el("div", { className: "card-b" }, [
        VH.el("div", { className: "ph-title", text: "无权访问该页面" }),
        VH.el("div", { className: "ph-sub", text: "当前角色：" + roleName() }),
        VH.el("div", { className: "ph-sub", text: "需要角色：" + (need.length ? need.join(" / ") : "—") }),
        VH.el("div", { className: "btns", style: { marginTop: "12px" } }, [
          VH.ui.btn("返回工作台", {
            tone: "p",
            onClick: function () { VH.router.go("v-01"); }
          })
        ])
      ])
    ]);
    return box;
  }

  function guard(viewId) {
    if (canView(viewId)) return true;
    var wrap = VH.qs("#view-root") || VH.qs(".wrap");
    if (wrap) {
      wrap.innerHTML = "";
      wrap.appendChild(denied(viewId));
    }
    var crumb = VH.qs("#crumb");
    if (crumb) crumb.textContent = "无权访问";
    return false;
  }

  function writeRoleLog(nameZh) {
    if (!VH.db || !VH.db.insert) return;
    try {
      VH.db.insert("logs", {
        at: (function () {
          var d = new Date();
          function p(n) { return n < 10 ? "0" + n : String(n); }
          return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
        })(),
        actor: actor().name,
        action: "切换操作角色",
        objectNo: nameZh,
        result: "成功",
        ip: "1**.***.***"
      });
    } catch (e) {
      /* 日志失败不阻断切换 */
    }
  }

  function setRole(key) {
    if (!ROLES[key]) return;
    currentRole = key;
    saveRole(key);
    writeRoleLog(ROLES[key].name);
    if (VH.app && typeof VH.app.renderNav === "function") VH.app.renderNav();
    if (VH.app && typeof VH.app.syncRoleSwitch === "function") VH.app.syncRoleSwitch();
    var cur = VH.router && VH.router.current ? VH.router.current() : null;
    if (cur && VH.router && VH.router.go) {
      VH.router.go(cur);
    }
  }

  function visibleCount(roleKey) {
    var hide = HIDE[roleKey || currentRole] || [];
    return ALL_VIEWS.filter(function (v) { return hide.indexOf(v) < 0; }).length;
  }

  /* 探测用：临时切角色执行 fn，不写 LS / 日志 / 导航 */
  function asRole(key, fn) {
    if (!ROLES[key]) return fn(currentRole);
    var prev = currentRole;
    currentRole = key;
    try {
      return fn(key);
    } finally {
      currentRole = prev;
    }
  }

  loadRole();

  VH.auth = {
    ROLES: ROLES,
    ACTIONS: ACTIONS,
    ALL_VIEWS: ALL_VIEWS,
    HIDE: HIDE,
    role: role,
    roleName: roleName,
    setRole: setRole,
    canView: canView,
    canDo: canDo,
    guard: guard,
    maskTitle: maskTitle,
    maskPhone: maskPhone,
    denied: denied,
    actor: actor,
    visibleCount: visibleCount,
    rolesThatCanView: rolesThatCanView,
    asRole: asRole
  };
})(window);
