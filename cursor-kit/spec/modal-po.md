# 新建货物采购订单 · 全屏工作台（`#poMask`）

位置：`.app` 之外，紧跟 `#stMask`，DOM 见 `spec/modal-po.html`；样式全部来自 `styles/base.css`（`.sheet / .sheet-hd / .sheet-bd / .sheet-main / .sheet-side / .card / .fields.f3 / .ro / .mini / .kvline / .cap / .tl / .chklist / .prog`），不得新增视觉样式。

## 外层
- `<div class="sheet" id="poMask" hidden>`；打开时给 `body` 加 `.masked`，关闭移除
- `.sheet-hd`：`← 返回订单`（`data-po-close`）+ 标题「新建货物采购订单」+ 副行 `草稿 PO-2026-0135 · 提交后走 部门负责人 → 采购主管 → 财务备案` + 右侧 `#poErr` 错误提示 / `badge` 草稿态 / `保存草稿` / `提交订单`（`btn pri`）
- `.sheet-bd` → `.sheet-main`（左，三卡 flex 列）+ `.sheet-side`（右，三卡）

## 左栏
1. `订单基本信息`：`fields f3` 九格（订单名称跨 2 格、备注跨 3 格）；采购类型为 `.ro` 只读；`#poContract` 选项来自 `#ctTable` 台账合同号，`#poSup` 只列在用供应商
2. `采购内容`：`table.tbl.dense#poItems`，列宽 `38 / auto / 200 / 58 / 66 / 100 / 78 / 100 / 52`；行内 `input.pi-name / input.pi-spec / input.pi-unit / input.pi-qty / input.pi-price / select.pi-tax / span.pi-amt / button.pi-del`；`tfoot` 首格 `colspan=7` 写「明细合计（含税）」
3. `交货与收货`：两列三行，付款方式为 `.ro`（`#poPayRo`），卡头右侧 `.mini` 写「约定到货日 +3 天未到即触发逾期预警」

## 右栏
1. `金额汇总`：`.kvline` 三行（不含税 / 税额 / 含税合计，合计加粗放大）、`.cap` 人民币大写、`框架额度占用 #poQuota`（非框架合同写 `—`）、`本单预付 #poPre`
2. `审批流`：`.tl` 三节点，首节点 `.done/.cur`，第三节点 `.tl-m` 写加签条件
3. `提交校验`：`.chklist` 六项 + 右上角 `#poChkCnt` 形如 `6/6`；未通过项 `.ck` 无 `.ok` 且前缀 `!`

## 行为契约
- 打开即重置：名称/备注空、日期 12-10 / 12-20、供应商与合同重填、明细两行、校验 3/6
- 合同变更 → 供应商、付款方式、明细（`TEMPLATES` 六份）、订单名称（品名 + 数量 + 单位）随之重算；取消合同回落到「预付 30% · 到货验收后付 70%」
- 明细改数量/单价/税率即时重算：含税 = 数量 × 单价；不含税 = 含税 /(1+税率)；税额 = 差；大写与预付同步
- 本单预付：付款方式含「预付 30%」或「分期」→ 含税 × 30%，其余 ￥0
- 保存草稿：只把页头徽章改「草稿已保存」并在 `#poErr` 提示 2.6s，不产生台账行
- 提交：6 项全过才写入；未过时 `#poErr` 显示该项的补全提示（如「请填写订单名称」）；校验由失败转全过时自动清除提示
