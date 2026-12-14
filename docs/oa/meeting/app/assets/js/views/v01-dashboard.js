/* v-01 会议工作台 · 本条仅占位；业务在第 28 条实现 */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});
  VH.views = VH.views || {};

  var KPI_LABELS = ["今日会议", "待确认", "待签到", "待出纪要", "决议未闭环", "本月场次"];

  VH.views.v01 = {
    title: "会议工作台",
    mount: function (root) {
      var kpis = VH.el("div", { className: "kpis" }, KPI_LABELS.map(function (lab) {
        return VH.el("div", { className: "kpi" }, [
          VH.el("div", { className: "lab", text: lab }),
          VH.el("div", { className: "val", text: "—" }),
          VH.el("div", { className: "sub", text: "待接入" })
        ]);
      }));

      var card = VH.el("div", { className: "card ph-card" }, [
        VH.el("div", { className: "card-h" }, [
          VH.el("div", { className: "card-t", text: "会议工作台" })
        ]),
        VH.el("div", { className: "card-b" }, [
          VH.el("div", { className: "ph-title", text: "会议工作台 · 将在第 28 条实现" }),
          VH.el("div", { className: "ph-sub", text: "本条只搭外壳与路由。指标数值统一为「—」，不写业务数据。" })
        ])
      ]);

      root.appendChild(VH.el("div", { className: "vhead" }, [
        VH.el("div", null, [
          VH.el("h1", { text: "会议工作台" }),
          VH.el("p", { className: "vsub", text: "外壳就绪 · 业务屏未开工" })
        ])
      ]));
      root.appendChild(kpis);
      root.appendChild(card);
    },
    unmount: function () {
      /* 会中计时器必须在此清理（第 10+ 条接入） */
    }
  };
})(window);
