/* #dev-ui 组件样张页 · 不进导航 · 中性假数据验收 */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});
  VH.views = VH.views || {};

  function demoRows() {
    var rows = [];
    var projects = ["项目 A", "项目 B", "项目 C", "项目 A", "项目 B", "项目 C", "项目 A", "项目 B"];
    var i;
    for (i = 0; i < 8; i++) {
      rows.push({
        no: i + 1,
        code: "EX-" + (1001 + i),
        name: "示例 " + (i + 1),
        project: projects[i],
        owner: "成员 " + ((i % 3) + 1),
        time: "09:41:0" + (i % 10),
        qty: 12 + i * 2,
        rate: (0.34 + i * 0.03).toFixed(2),
        status: i % 2 === 0 ? "进行中" : "已完成",
        note: "说明文字用于省略号演示 " + (i + 1),
        _rowClass: i === 2 ? "hot" : (i === 5 ? "sel" : "")
      });
    }
    return rows;
  }

  function buildTable() {
    var W = VH.ui.colWidth;
    /* 10 列：含时间码 ≥66、操作列 ≥96，table-layout:fixed 由 VH.ui.table 固化 */
    var cols = [
      { key: "no", label: "序", width: W("序"), align: "center" },
      { key: "code", label: "编号", width: 90, cls: "code" },
      { key: "name", label: "名称", width: "14%" },
      { key: "project", label: "所属项目", width: W("所属项目") },
      { key: "owner", label: "负责人", width: W("负责人") },
      { key: "time", label: "时间码", width: Math.max(W("时间码", { timeCode: true }), 72), cls: "code" },
      { key: "qty", label: "数量", width: W("数量"), align: "right" },
      { key: "rate", label: "占比", width: W("占比"), align: "right" },
      { key: "status", label: "状态", width: W("状态中"), render: function (r) {
        return VH.ui.badge(r.status, r.status === "已完成" ? "ok" : "run");
      } },
      { label: "操作", width: W("操作", { ops: true }), ops: true, render: function () {
        return VH.el("div", { className: "ops" }, [
          VH.ui.btn("查看", { tone: "link" }),
          VH.ui.btn("编辑", { tone: "link" })
        ]);
      } }
    ];
    var rows = demoRows();
    var sumQty = 0;
    rows.forEach(function (r) { sumQty += r.qty; });
    return VH.ui.table({
      cols: cols,
      rows: rows,
      dense: true,
      rowClass: function (r) { return r._rowClass || ""; },
      sumRow: {
        cells: ["合计", "", "", "", "", "", String(sumQty), "", "", ""]
      }
    });
  }

  VH.views.devUi = {
    title: "组件样张",
    mount: function (root) {
      var stack = VH.el("div", { className: "stack" });

      stack.appendChild(VH.ui.page({
        title: "组件样张",
        sub: "VH.ui 验收页 · 中性示例 · 不进导航",
        actions: [
          VH.ui.btn("主按钮", { tone: "p", onClick: function () { VH.toast("样张主按钮"); } }),
          VH.ui.btn("次按钮", { tone: "s" })
        ]
      }));

      stack.appendChild(VH.ui.kpis([
        { label: "指标一", value: 12, sub: "示例" },
        { label: "指标二", value: 34, tone: "cu", sub: "铜色强调" },
        { label: "指标三", value: 56, tone: "bad", sub: "异常示意" },
        { label: "指标四", value: "—", sub: "空态 idle" },
        { label: "指标五", value: 8, unit: "项", sub: "带单位" },
        { label: "指标六", value: "—", sub: "空态 idle" }
      ]));

      stack.appendChild(VH.el("div", { className: "stack-h", text: "10 列 × 8 行表格（含合计 · hot/sel）" }));
      stack.appendChild(VH.ui.card({
        title: "示例表格",
        sub: "10 列",
        flush: true,
        body: buildTable()
      }));

      stack.appendChild(VH.el("div", { className: "stack-h", text: "空态表格" }));
      stack.appendChild(VH.ui.card({
        title: "空数据",
        flush: true,
        body: VH.ui.table({
          cols: [
            { key: "a", label: "列 A", width: "33%" },
            { key: "b", label: "列 B", width: "33%" },
            { key: "c", label: "列 C", width: "34%" }
          ],
          rows: [],
          empty: "暂无数据"
        })
      }));

      stack.appendChild(VH.el("div", { className: "stack-h", text: "徽标与按钮" }));
      stack.appendChild(VH.ui.card({
        title: "徽标 / 按钮",
        body: VH.el("div", { className: "stack" }, [
          VH.el("div", { className: "btns" }, [
            VH.ui.badge("异常", "bad"),
            VH.ui.badge("强调", "cu"),
            VH.ui.badge("通过", "ok"),
            VH.ui.badge("进行", "run"),
            VH.ui.badge("中性", "gray")
          ]),
          VH.el("div", { className: "btns" }, [
            VH.ui.btn("主按钮", { tone: "p" }),
            VH.ui.btn("次按钮", { tone: "s" }),
            VH.ui.btn("默认", { tone: "" }),
            VH.ui.btn("链接", { tone: "link" }),
            VH.ui.btn("禁用", { tone: "p", disabled: true })
          ])
        ])
      }));

      stack.appendChild(VH.el("div", { className: "stack-h", text: "表单区" }));
      stack.appendChild(VH.ui.card({
        title: "表单控件",
        body: VH.el("div", { className: "formgrid" }, [
          VH.ui.field({
            label: "名称",
            required: true,
            control: VH.ui.input({ placeholder: "请输入名称", value: "示例 1" })
          }),
          VH.ui.field({
            label: "类型",
            control: VH.ui.select({
              value: "b",
              options: [
                { value: "", label: "请选择" },
                { value: "a", label: "类型 A" },
                { value: "b", label: "类型 B" },
                { value: "c", label: "类型 C" }
              ]
            })
          }),
          VH.ui.field({
            label: "备注",
            hint: "可选",
            control: VH.ui.textarea({ rows: 3, placeholder: "多行说明", value: "中性示例文本" })
          })
        ])
      }));

      stack.appendChild(VH.el("div", { className: "stack-h", text: "提示条" }));
      stack.appendChild(VH.ui.note("铜色提示：用于一般说明与引导。", { tone: "cu" }));
      stack.appendChild(VH.ui.note("异常提示：用于校验失败或风险提示。", { tone: "bad" }));

      stack.appendChild(VH.el("div", { className: "stack-h", text: "校验清单" }));
      stack.appendChild(VH.ui.card({
        title: "校验清单",
        body: VH.ui.checklist([
          { text: "基础信息完整", ok: true },
          { text: "关键字段已填", ok: true },
          { text: "附件已上传", ok: true },
          { text: "时间码格式正确", ok: true },
          { text: "必填项未齐", ok: false, hint: "请补全名称" },
          { text: "类型未选择", ok: false, hint: "请选择类型" }
        ], { title: "提交前检查" })
      }));

      stack.appendChild(VH.el("div", { className: "stack-h", text: "页签" }));
      var tabA = VH.el("div", { className: "ph-sub", text: "页签 A 内容：概况说明。" });
      var tabB = VH.el("div", { className: "ph-sub", text: "页签 B 内容：明细列表占位。" });
      var tabC = VH.el("div", { className: "ph-sub", text: "页签 C 内容：设置与参数占位。" });
      var tabs = VH.ui.tabs([
        { key: "a", label: "概况", content: tabA },
        { key: "b", label: "明细", content: tabB },
        { key: "c", label: "设置", content: tabC }
      ], "a");
      stack.appendChild(VH.ui.card({ title: "页签切换", body: tabs.el }));

      stack.appendChild(VH.el("div", { className: "stack-h", text: "进度条" }));
      stack.appendChild(VH.ui.card({
        title: "进度",
        body: VH.el("div", { className: "stack" }, [
          VH.ui.bar(0.72, { tone: "ok", withLabel: true }),
          VH.ui.bar(0.35, { tone: "bad", withLabel: true }),
          VH.ui.bar(0.5, { tone: "gray", withLabel: true })
        ])
      }));

      stack.appendChild(VH.el("div", { className: "stack-h", text: "键值区 / 规则块" }));
      var cols2 = VH.el("div", { style: { display: "grid", gridTemplateColumns: "minmax(0,1fr) 320px", gap: "14px" } }, [
        VH.ui.card({
          title: "只读键值",
          body: VH.ui.kv([
            ["示例编号", "EX-1001"],
            ["所属项目", "项目 A"],
            ["数量", "12"],
            ["状态", "进行中"]
          ])
        }),
        VH.ui.rule("规则说明", [
          "表格统一 table-layout:fixed，禁止自设 min-width。",
          "时间码列宽不得小于 66px。",
          "操作列宽度至少 96px，允许按钮换行。",
          "空数据只显示空态，不留空表头。"
        ])
      ]);
      stack.appendChild(cols2);

      root.appendChild(stack);
    },
    unmount: function () {
      /* 样张页无定时器 */
    }
  };
})(window);
