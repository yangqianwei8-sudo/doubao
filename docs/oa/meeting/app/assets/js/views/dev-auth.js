/* #dev-auth 权限矩阵页 · 不进导航 */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});
  VH.views = VH.views || {};

  var ACTION_LABEL = {
    "meeting.create": "申请会议",
    "meeting.book": "预定会议室",
    "meeting.checkin": "签到",
    "meeting.live": "进入会中执行台",
    "minute.edit": "纪要生成/编制",
    "minute.audit": "签发纪要",
    "decision.push": "推送清单",
    "decision.close": "决议闭环",
    "config.write": "改配置",
    "log.view": "看日志与归档",
    "export.secret": "导出机密内容"
  };

  function countNavRendered() {
    return VH.qsa("#nav .nav-i").length;
  }

  function buildViewMatrix() {
    var roles = ["boss", "head", "admin", "staff"];
    var views = VH.auth.ALL_VIEWS;
    var wrap = VH.el("div", { className: "pm-scroll" });
    var table = VH.el("table", { className: "pm-matrix" });
    var thead = VH.el("thead");
    var hr = VH.el("tr");
    hr.appendChild(VH.el("th", { text: "角色 \\ 屏" }));
    views.forEach(function (v) {
      hr.appendChild(VH.el("th", { text: v }));
    });
    hr.appendChild(VH.el("th", { text: "操作" }));
    thead.appendChild(hr);
    table.appendChild(thead);

    var tbody = VH.el("tbody");
    var cur = VH.auth.role();
    roles.forEach(function (rk) {
      var tr = VH.el("tr", { className: rk === cur ? "pm-row-on" : "" });
      var visible = VH.auth.visibleCount(rk);
      tr.appendChild(VH.el("th", {
        text: VH.auth.roleName(rk) + "（" + visible + "）"
      }));
      views.forEach(function (v) {
        var ok = VH.auth.asRole(rk, function () {
          return VH.auth.canView(v);
        });
        tr.appendChild(VH.el("td", {
          className: ok ? "pm-ok" : "pm-no",
          text: ok ? "✓" : "—"
        }));
      });
      var tdOp = VH.el("td");
      tdOp.appendChild(VH.ui.btn("切换到此角色", {
        tone: rk === cur ? "p" : "s",
        onClick: function () {
          VH.auth.setRole(rk);
          VH.router.go("dev-auth");
        }
      }));
      tr.appendChild(tdOp);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    return wrap;
  }

  function buildMaskPanel() {
    var roles = ["boss", "head", "admin", "staff"];
    var meeting = VH.db.get("meetings", "HY-2026-0196");
    var grid = VH.el("div", { className: "pm-mask-grid" });
    roles.forEach(function (rk) {
      var title = VH.auth.asRole(rk, function () {
        return VH.auth.maskTitle(meeting || "HY-2026-0196");
      });
      grid.appendChild(VH.el("div", { className: "pm-mask-card" }, [
        VH.el("div", { className: "pm-mask-role", text: VH.auth.roleName(rk) }),
        VH.el("div", { className: "pm-mask-val", text: title }),
        VH.el("div", { className: "mask-note", text: "HY-2026-0196" })
      ]));
    });

    var phones = [
      { raw: "13812345678", label: "联系人甲" },
      { raw: "13987654321", label: "联系人乙" },
      { raw: "18600001111", label: "外部联系人" }
    ];
    var phoneBox = VH.el("div", { className: "pm-phone-list" });
    phones.forEach(function (p) {
      phoneBox.appendChild(VH.el("div", { className: "pm-phone-row" }, [
        VH.el("span", { text: p.label + "：" }),
        VH.el("code", { text: p.raw }),
        VH.el("span", { className: "mask-note", text: " → " }),
        VH.el("code", { text: VH.auth.maskPhone(p.raw) })
      ]));
    });

    return VH.el("div", { className: "stack" }, [
      VH.el("div", { className: "stack-h", text: "机密标题脱敏 · HY-2026-0196" }),
      grid,
      VH.el("div", { className: "stack-h", text: "手机号脱敏（3+4+4）" }),
      phoneBox
    ]);
  }

  function buildActionMatrix() {
    var roles = ["boss", "head", "admin", "staff"];
    var actions = VH.auth.ACTIONS;
    var wrap = VH.el("div", { className: "pm-scroll" });
    var table = VH.el("table", { className: "pm-matrix pm-action" });
    var thead = VH.el("thead");
    var hr = VH.el("tr");
    hr.appendChild(VH.el("th", { text: "动作" }));
    roles.forEach(function (rk) {
      hr.appendChild(VH.el("th", { text: VH.auth.roleName(rk) }));
    });
    thead.appendChild(hr);
    table.appendChild(thead);

    var tbody = VH.el("tbody");
    actions.forEach(function (act) {
      var tr = VH.el("tr");
      tr.appendChild(VH.el("th", {
        text: (ACTION_LABEL[act] || act) + "（" + act + "）"
      }));
      roles.forEach(function (rk) {
        var ok = VH.auth.asRole(rk, function () {
          return VH.auth.canDo(act, {});
        });
        tr.appendChild(VH.el("td", {
          className: ok ? "pm-ok" : "pm-no",
          text: ok ? "✓" : "—"
        }));
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    return wrap;
  }

  function buildGuardDemo() {
    var targets = ["v-17", "v-18", "v-04"];
    var btns = [];
    var resultEl = VH.el("div", {
      className: "pm-guard-result mask-note",
      text: "点下方按钮查看当前角色（" + VH.auth.roleName() + "）下的守卫结果"
    });
    targets.forEach(function (id) {
      btns.push(VH.ui.btn("#" + id, {
        tone: "s",
        onClick: function () {
          var ok = VH.auth.canView(id);
          resultEl.textContent = ok
            ? ("#" + id + " → 可进入（" + VH.auth.roleName() + "）")
            : ("#" + id + " → 无权卡（" + VH.auth.roleName() + "）");
          VH.router.go(id);
        }
      }));
    });
    return VH.el("div", { className: "stack" }, [
      VH.el("div", { className: "btns" }, btns),
      resultEl
    ]);
  }

  VH.views.devAuth = {
    title: "权限矩阵",
    mount: function (root) {
      var stack = VH.el("div", { className: "stack" });
      stack.appendChild(VH.ui.page({
        title: "权限矩阵",
        sub: "VH.auth · 角色可见性 / 脱敏 / 动作 / 守卫 · 不进导航"
      }));

      stack.appendChild(VH.el("div", { className: "card" }, [
        VH.el("div", { className: "card-h", text: "屏幕可见性（4 × 24）" }),
        VH.el("div", { className: "card-b" }, [buildViewMatrix()]),
        VH.el("div", { className: "card-b" }, [
          VH.el("div", {
            className: "mask-note",
            id: "pm-nav-count",
            text: "导航实际渲染项数：" + countNavRendered() +
              " · 当前角色 " + VH.auth.roleName() +
              "（期望 " + VH.auth.visibleCount() + "）"
          })
        ])
      ]));

      stack.appendChild(VH.el("div", { className: "card" }, [
        VH.el("div", { className: "card-h", text: "字段脱敏对照" }),
        VH.el("div", { className: "card-b" }, [buildMaskPanel()])
      ]));

      stack.appendChild(VH.el("div", { className: "card" }, [
        VH.el("div", { className: "card-h", text: "动作权限（11 × 4）" }),
        VH.el("div", { className: "card-b" }, [buildActionMatrix()])
      ]));

      stack.appendChild(VH.el("div", { className: "card" }, [
        VH.el("div", { className: "card-h", text: "守卫演示" }),
        VH.el("div", { className: "card-b" }, [buildGuardDemo()])
      ]));

      root.appendChild(stack);
    },
    unmount: function () { /* no timers */ }
  };
})(window);
