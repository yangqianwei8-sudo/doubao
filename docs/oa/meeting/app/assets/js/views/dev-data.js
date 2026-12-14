/* #dev-data 数据层调试页 · 不进导航 */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});
  VH.views = VH.views || {};

  function countRows() {
    return [
      ["meetings", VH.db.all("meetings").length],
      ["agendas", VH.db.all("agendas").length],
      ["marks", VH.db.all("marks").length],
      ["segments", VH.db.all("segments").length],
      ["decisions", VH.db.all("decisions").length],
      ["minutes", VH.db.all("minutes").length],
      ["tracks", VH.db.all("tracks").length],
      ["rooms", VH.db.all("rooms").length],
      ["people", VH.db.all("people").length],
      ["logs", VH.db.all("logs").length],
      ["meta", VH.db.all("meta").length]
    ];
  }

  function pre(obj) {
    return VH.el("pre", {
      className: "code-block",
      text: JSON.stringify(obj, null, 2)
    });
  }

  function lsInfo() {
    var raw = "";
    try { raw = localStorage.getItem("vh.mtg.v1") || ""; } catch (e) { raw = ""; }
    var kb = raw ? (raw.length / 1024) : 0;
    var ver = null;
    try { ver = JSON.parse(raw).version; } catch (e2) { ver = null; }
    return { key: "vh.mtg.v1", version: ver, bytes: raw.length, kb: Math.round(kb * 100) / 100 };
  }

  VH.views.devData = {
    title: "数据层调试",
    mount: function (root) {
      var stack = VH.el("div", { className: "stack" });
      stack.appendChild(VH.ui.page({
        title: "数据层调试",
        sub: "VH.db / VH.rule · 不进导航",
        actions: [
          VH.ui.btn("reset", {
            tone: "p",
            onClick: function () {
              VH.db.reset();
              VH.toast("已重置种子");
              VH.router.go("dev-data");
            }
          }),
          VH.ui.btn("追加测试会议", {
            tone: "s",
            onClick: function () {
              try {
                var m = VH.db.insert("meetings", {
                  title: "调试追加会议",
                  type: "专题会",
                  host: "孙倩",
                  dept: "信息管理部",
                  roomNo: "R-08",
                  date: "2026-12-20",
                  startAt: "10:00",
                  endAt: "11:00",
                  status: "草稿",
                  secrecy: "内部",
                  attendeeIds: ["P-01"],
                  agendaIds: [],
                  minuteNo: null
                });
                VH.toast("已追加 " + m.no);
                VH.router.go("dev-data");
              } catch (e) {
                VH.toast(String(e.message || e));
              }
            }
          }),
          VH.ui.btn("导出 JSON", {
            tone: "s",
            onClick: function () {
              var raw = localStorage.getItem("vh.mtg.v1") || "{}";
              var blob = new Blob([raw], { type: "application/json" });
              var a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = "vh-mtg-v1.json";
              document.body.appendChild(a);
              a.click();
              setTimeout(function () {
                URL.revokeObjectURL(a.href);
                a.parentNode.removeChild(a);
              }, 0);
            }
          })
        ]
      }));

      var counts = countRows();
      stack.appendChild(VH.ui.card({
        title: "各表条数（实测）",
        body: VH.ui.table({
          cols: [
            { key: 0, label: "集合", width: "40%", render: function (r) { return r[0]; } },
            { key: 1, label: "条数", width: "20%", align: "right", render: function (r) { return r[1]; } },
            { label: "说明", width: "40%", render: function () { return "VH.db.all(...).length"; } }
          ],
          rows: counts
        })
      }));

      var info = lsInfo();
      stack.appendChild(VH.ui.card({
        title: "localStorage",
        body: VH.ui.kv([
          ["键名", info.key],
          ["version", String(info.version)],
          ["体量", info.kb + " KB（" + info.bytes + " B）"]
        ])
      }));

      var tr = VH.db.trace("JY-2026-0096");
      stack.appendChild(VH.ui.card({
        title: "trace('JY-2026-0096')",
        body: pre(tr)
      }));

      var dReady = VH.rule.decisionReady("JY-2026-0096");
      var arch = VH.rule.canArchive("HY-2026-0178");
      var conflicts = VH.rule.roomConflict("R-01", "2026-12-14", "09:20", "10:20");
      var push = VH.rule.trackPushable("T-0008");

      stack.appendChild(VH.ui.card({
        title: "门禁实测",
        body: VH.el("div", { className: "stack" }, [
          VH.el("div", { className: "stack-h", text: "decisionReady('JY-2026-0096')" }),
          pre(dReady),
          VH.el("div", { className: "stack-h", text: "canArchive('HY-2026-0178')" }),
          pre(arch),
          VH.el("div", { className: "stack-h", text: "roomConflict(R-01, 2026-12-14, 09:20-10:20) → 期望命中 0186" }),
          pre(conflicts.map(function (m) { return { no: m.no, title: m.title, startAt: m.startAt, endAt: m.endAt }; })),
          VH.el("div", { className: "stack-h", text: "trackPushable('T-0008')" }),
          pre(push)
        ])
      }));

      stack.appendChild(VH.ui.note(
        "刷新页面后 seed 幂等：有数据不再插入。可用 reset 回到基线条数。",
        { tone: "cu" }
      ));

      root.appendChild(stack);
    },
    unmount: function () {}
  };
})(window);
