/* v-01 会议工作台 · 本条仅占位；业务在第 28 条实现 */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});
  VH.views = VH.views || {};

  VH.views.v01 = {
    title: "会议工作台",
    mount: function (root) {
      root.appendChild(VH.ui.page({
        title: "会议工作台",
        sub: "外壳就绪 · 业务屏未开工"
      }));
      root.appendChild(VH.ui.kpis([
        { label: "今日会议", value: "—", sub: "待接入" },
        { label: "待确认", value: "—", sub: "待接入" },
        { label: "待签到", value: "—", sub: "待接入" },
        { label: "待出纪要", value: "—", sub: "待接入" },
        { label: "决议未闭环", value: "—", sub: "待接入" },
        { label: "本月场次", value: "—", sub: "待接入" }
      ]));
      root.appendChild(VH.ui.card({
        title: "会议工作台",
        body: VH.el("div", { className: "ph-card" }, [
          VH.el("div", { className: "ph-title", text: "会议工作台 · 将在第 28 条实现" }),
          VH.el("div", { className: "ph-sub", text: "本条只搭外壳与路由。指标数值统一为「—」，不写业务数据。" })
        ])
      }));
    },
    unmount: function () {
      /* 会中计时器必须在此清理（第 10+ 条接入） */
    }
  };
})(window);
