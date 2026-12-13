# 回款管理 · 计划与台账（第 1 批）

四川维海科技有限公司 · 维海 · 智能化信息平台

本模块唯一业务：**我方作为收款方，向甲方客户收取销售合同款项**，覆盖计划 → 应收 → 到账 → 核销 → 逾期 → 对账。合同一律以 `HT-2026-0088（引用 合同管理）` 呈现，不存在无合同回款。

## 1. 目录与入口

```
docs/oa/collection/
├── index.html        本批 6 屏合并入口（目录 / 批次进度 / 年度口径）
├── part1-plan.html   第 1 批 6 屏单文件原型（唯一外壳 + 共享三层）
└── README.md         本文件（屏清单 · 批次进度 · 共享清单表 · Cursor 落地卡）
```

- 在线入口：`https://yangqianwei8-sudo.github.io/doubao/oa/collection/index.html`
- 单屏直达：`https://yangqianwei8-sudo.github.io/doubao/oa/collection/part1-plan.html#v-01` ~ `#v-06`（hash 路由，切换视图同步 `data-view` 与面包屑）

## 2. 屏清单

| 屏 | 视图 | 容器 id | 主要对象 | 关键只读引用 | 直达 |
|---|---|---|---|---|---|
| 01 | 回款工作台 | `#v-01` | 应收 ￥42,860,000.00 / 已回 ￥24,120,000.00 / 逾期 ￥6,100,000.00、待认领 3 笔 | 合同管理 · 客户管理 | `#v-01` |
| 02 | 回款计划列表 | `#v-02` | HKJH-2026-0088-01 等 10 期（筛选 + 表尾合计） | HT-2026-0088（合同管理） | `#v-02` |
| 03 | 回款计划编制 | `#v-03` | HKJH-2026-0102-01 · HT-2026-0102 · 5 期 ￥1,286,000.00 | JS-2027-0001~0030（结算管理）· SP-2026-0092（审批管理） | `#v-03` |
| 04 | 应收台账 | `#v-04` | YS-2026-0241 等 12 笔（账龄 / 回款状态） | JS-2026-0186（结算管理）· FP-20261118-0038（财务管理） | `#v-04` |
| 05 | 回款台账 | `#v-05` | HK-2026-0241 等 12 笔（认领 / 核销） | PZ-2026-1142（财务管理）· ****8821 基本户 | `#v-05` |
| 06 | 合同回款全景 | `#v-06` | HT-2026-0088 五期回款 + 3 笔流水 + 关键节点 | KH-2024-0007（客户管理）· JS-2026-0186（结算管理） | `#v-06` |

## 3. 批次进度

| 批次 | 范围 | 屏 | 文件 | 状态 |
|---|---|---|---|---|
| 第 1 批 | 计划与台账 | v-01 ~ v-06 | `part1-plan.html` | 已交付 |
| 第 2 批 | 到账与核销 | v-07 ~ v-12 | `part2-settle.html` | 待开发 |
| 第 3 批 | 逾期催收 | v-13 ~ v-18 | `part3-dun.html` | 待开发 |
| 第 4 批 | 对账与分析 | v-19 ~ v-24 | `part4-report.html` | 待开发 |
| 第 5 批 | 配置与审计 | v-25 ~ v-30 | `part5-config.html` | 待开发 |

## 4. 共享三层（物理位置，后四批只引用）

| 层 | 位置 | 规则 |
|---|---|---|
| ① 令牌层 | `part1-plan.html` 唯一 `<style>` 内 `:root`（第 24–46 行） | 颜色 / 间距 / 圆角 / 阴影 / 字号 / 行高全部变量化；后批禁止写死色值 |
| ② 组件层 | 同一 `<style>` 第 48–450 行（编号 2.1 ~ 2.23） | 按钮 / 标签 / 徽标 / 表格 / 页签 / 字段 / 卡片 / 时间轴 / 进度条 / 金额单元 / 提示条；后批只加类名不改样式 |
| ③ 工具层 | 唯一 `<script>` 第 1364–1434 行（`③-1` ~ `③-8` + DOM 小工具） | 7 个共享函数 + `checkClosure`；后批直接调用不得重写 |

唯一外壳：`aside.side`（240px，`#sideNav`）＋ `header.topbar`（56px）＋ `#scrollArea`（内容区自滚动），`min-width:1280px / min-height:800px`，无整页横向滚动。

## 5. 共享清单表

### 5.1 令牌（50 项，唯一 `:root`）

| 变量 | 值 | 用途 |
|---|---|---|
| `--c-shell` | #EDE9E0 | 应用外壳底色 |
| `--c-page` | #F5F2EC | 页面 / 侧栏底色 |
| `--c-card` | #FFFFFF | 卡片、表体 |
| `--c-card2` | #FAF8F4 | 次级面、表尾、行 hover |
| `--c-text` | #22272B | 主文字 |
| `--c-text2` | #3D444A | 次文字、图标描边 |
| `--c-text3` | #8A8A82 | 辅助文字、标签 |
| `--c-disabled` | #9CA3AF | 禁用文字 |
| `--c-brass` | #B08A5A | 主色（铜）：按钮、进度、页签 |
| `--c-brass-d` | #8B6A3F | 主色深：编号、链接 |
| `--c-border` | #E3DDD1 | 边框 |
| `--c-divide` | #EDE9E0 | 分割线 / 表内横线 |
| `--c-thead` | #FAF8F4 | 表头底色 |
| `--c-ok` | #5B7C63 | 已回款 / 已收 / 已核销 |
| `--c-warn` | #B08A5A | 部分回款 / 草稿 / 进行中 |
| `--c-todo` | #3D444A | 未到期 / 待办 |
| `--c-danger` | #A34A3A | 逾期 / 坏账 |
| `--c-off` | #9CA3AF | 已作废 / 停用 |
| `--c-brass-l` | #FBF7F0 | 铜浅底（草稿行） |
| `--c-brass-b` | #DCC9AC | 铜描边 |
| `--c-brass-h` | #F7F0E6 | 铜底 hover |
| `--c-ok-l` | #F3F7F4 | 绿浅底（已回款分期块） |
| `--c-ok-b` | #BCCDBF | 绿描边 |
| `--c-danger-l` | #FBF2F0 | 红浅底（逾期行） |
| `--c-danger-l2` | #F7E7E3 | 红中底（90 天以上） |
| `--c-danger-h` | #F3DDD8 | 红底 hover |
| `--c-danger-b` | #D9B7B0 | 红描边 |
| `--c-danger-d` | #8E3A2C | 红深（逾期金额加粗） |
| `--c-ag1` | #E8DFCD | 账龄色带 1（未到期） |
| `--c-ag2` | #DCC9AC | 账龄色带 2（1–30 天） |
| `--c-ag3` | #CBAE86 | 账龄色带 3（31–60 天） |
| `--c-sel` | #EADFCC | 文本选中底 |
| `--c-scroll` | #D8D2C5 | 滚动条滑块 |
| `--c-todo-b` | #C9CDD1 | 灰描边 |
| `--c-hover` | #EFEBE2 | 导航 hover 底 |
| `--r-sm` | 4px | 小圆角（控件、标签） |
| `--r-md` | 6px | 卡片圆角 |
| `--sd-1` | 0 1px 2px rgba(34,39,43,.06) | 卡片投影 |
| `--fs-title` | 16px | 视图标题 |
| `--fs-group` | 14px | 分组标题 |
| `--fs-body` | 13px | 正文 |
| `--fs-th` | 13px | 表头 |
| `--fs-aux` | 12px | 辅助、字段标签 |
| `--lh` | 1.6 | 全局行高 |
| `--sp-1` | 4px | 间距 1 |
| `--sp-2` | 8px | 间距 2 |
| `--sp-3` | 12px | 间距 3 |
| `--sp-4` | 16px | 间距 4 |
| `--sp-5` | 20px | 间距 5 |
| `--sp-6` | 24px | 间距 6 |

### 5.2 组件类名

| 类名 | 用途 | 状态 / 子类 |
|---|---|---|
| `.app` `.side` `.brand` `#sideNav` | 外壳、左导航 240px | — |
| `.navgroup` `.gtitle` `.navitem` | 导航分组 / 分组标题 / 导航项 | `.navitem.on` |
| `.main` `.topbar` `.crumb` `.topright` `.period` `.todobadge` `.iconbtn` `.usr` | 顶栏 56px、面包屑、期间位、待办徽标、用户 | — |
| `.pagehead` `.view` `.cols` `.cols3` `.stack` `.footbar` | 版式容器（内容区自滚动） | `.view.active` |
| `.card` `.ch` `.cb` `.right` | 卡片、卡头、卡体、卡头右槽 | — |
| `.btn` | 按钮 | `.pri` 铜色主按钮、`.sm` 小号 |
| `.tag` | 类型标签（描边） | `.ok` `.danger` `.brass` |
| `.badge` | 状态徽标（含圆点） | `.ok` `.warn` `.todo` `.danger` `.off` |
| `.chip` | 行内计数小胶囊 | — |
| `.tbl` `.tblwrap` `.money` `.sumrow` | 表格（行高 42px）、滚动容器、金额单元、表尾合计 | `.compact` `.edit` `.fixed` `.stick`；`.money.dg` |
| `.link` | 表内文字操作 | `.mute` `.dg` |
| `.two` | 单元格双行（主 + 次） | — |
| `.filters` `.f` `.range` `.acts` | 筛选区、字段、区间、按钮组 | — |
| `.fld` `.frm` `.cin` `.label` `.req` `.hint` | 字段（label 12px + 控件 34px）、行内编辑控件 | `.cin.sel` `.cin.r` `.pct` `.due` `.js` `.memo` `.nm` `.term` |
| `.kpi` `.kpis` | 指标卡（label/value/sub） | `.v.dg` |
| `.bar` `.prog` `.pbar` `.progwrap` | 进度条（6px 铜色） | — |
| `.progressring` | 纯 CSS 环形（conic-gradient，中心百分比） | `--p` 变量驱动 |
| `.planbar` `.pb` | 回款计划分期条（横向分期块，宽度按比例） | `.ok` `.bad` `.off` `.now` |
| `.recvpair` | 应收–已回配对行（96px / 1fr / 96px） | — |
| `.aging` `.aginglist` `.agv` | 账龄 5 段色带、段下金额与笔数、竖列表 | `i.s1~s5` |
| `.prlist` `.prrow` `.pl` `.pp` `.am` `.thd` `.hr` `.round` | 明细行、配对金额、比率 | — |
| `.tl` | 纵向时间轴 | `li.ok` `li.bad`（`.t`/`.h`/`.d`） |
| `.avatar` | 方形首字块 / 圆形人员 | `.round` |
| `.checklist` | 编制校验清单 | `li.no`；`.ic` `.i-ok` `.i-no` `.why` |
| `.lock` `.note` | 只读提示条、规则摘要条 | `.note.dg` |
| `.dtl` | 详情双列字段块（label 上 / value 下） | `.one` 单列；`.d.w2` 跨两列；`.v.num` `.v.dg` |
| `.contracthead` | 合同抬头（编号 / 名称 / 甲方 / 合同额 / 进度 / 状态） | `.meta b.dg` |
| `.tabgroup` `.tabs` `.tab` | 页签（作用域限定最近 `.tabgroup`） | `.tab.on` |
| `.legend` `.bars` `.bcol` `.blab` `.bval` `.bpair` | 图例、双色柱、柱标签与数值 | — |
| `.taskgrid` `.taskcol` `.taskrow` | 待我处理四列清单 | — |
| `.planstate` `.ops` `.stick` | 计划状态列宽、操作列、宽表冻结列（预留） | — |

### 5.3 工具函数（唯一 `<script>` 内，7 个共享 + 1 个闭合校验）

| 函数 | 签名 | 用途 |
|---|---|---|
| `fmtMoney` | `fmtMoney(n) → "￥1,234.56"` | 金额千分位 + 两位小数，负数前置 `-` |
| `fmtPct` | `fmtPct(v, d=1) → "56.3%"` | 百分比一位小数 |
| `dateDiff` | `dateDiff(a, b) → 天数` | 自然日差值（b − a），`T00:00:00` 解析，节假日不顺延 |
| `maskPhone` | `maskPhone(s) → "138****8888"` | 手机号掩码 |
| `maskIp` | `maskIp(s) → "10.1.*.*"` | IP 掩码 |
| `statusClass` | `statusClass(s) → 'ok'\|'warn'\|'todo'\|'danger'\|'off'` | 状态 → 徽标色类 |
| `sumBy` | `sumBy(arr, key) → 数值` | 按字段求和（表尾合计） |
| `checkClosure` | `checkClosure(total, paid, pending, overdue, bad) → bool` | 金额闭合强校验，差额 < 0.005 视为闭合 |

辅助：`el(id)` / `qsa(s, root)` / `badge(text)` 为 DOM 小工具，同属工具区。

## 6. 口径与强校验

| 项 | 值 |
|---|---|
| 应收总额 | ￥42,860,000.00（186 笔） |
| 已回款 | ￥24,120,000.00（56.3%，128 笔） |
| 未到期 | ￥12,640,000.00 |
| 逾期未回 | ￥6,100,000.00（14.2%） |
| 坏账 | ￥0.00 |
| 30 天内到期 | ￥3,860,000.00 |
| 本月到账 | ￥4,286,000.00（42 笔） |
| 账龄五段 | 12,640,000.00 + 2,860,000.00 + 1,680,000.00 + 980,000.00 + 580,000.00 = ￥18,740,000.00（＝应收 − 已回） |

**强校验（处处成立）**：`应收总额 = 已回款 + 未到期 + 逾期 + 坏账`，差额 ￥0.00 时渲染「闭合」。账龄口径覆盖未收金额，故五段合计等于未收 ￥18,740,000.00。

## 7. Cursor 落地卡索引

| 卡 | 屏 | 视图 | 锚点 |
|---|---|---|---|
| C1 | 回款工作台 | v-01 | `#c1` |
| C2 | 回款计划列表 | v-02 | `#c2` |
| C3 | 回款计划编制 | v-03 | `#c3` |
| C4 | 应收台账 | v-04 | `#c4` |
| C5 | 回款台账 | v-05 | `#c5` |
| C6 | 合同回款全景 | v-06 | `#c6` |

## 8. Cursor 落地卡

> 共同约定：共享三层见 §4；金额字段一律 `*_cent`（int，分，必填），原型常量以元书写、落库 ×100；`应收台账`数据来源＝**生效回款计划**（`plan.status = ACTIVE`）；`应收总额 = 已回 + 未到期 + 逾期` 为强校验（`checkClosure`）；账龄按自然日（`dateDiff`）。

### C1 回款工作台（v-01）

1. **组件与路由**：`<section class="view" id="v-01">`，`showView('v-01')`，导航 `data-view="v-01"`；组件 `.kpi`×6（可下钻）、`.progressring`（`--p:56.3`）、`.aging`+`.aginglist`、`.taskgrid`/`.taskcol`/`.taskrow`、`.tbl`、`.bars`/`.bcol`。
2. **数据模型**：`kpi_total_cent`、`kpi_paid_cent`、`kpi_pending_cent`、`kpi_overdue_cent`、`kpi_bad_cent`、`kpi_within30_cent`、`kpi_month_cent`（int，必填）；`aging[k].label/text`、`aging[k].amount_cent`、`aging[k].cnt`；`todo[kind, no, amount_cent, customer]`；`due[contract_no, customer, term, amount_cent, due_date, left_days, status]`。
3. **状态机**：只读聚合，不落状态；下钻按 `ar.status`（PENDING / PARTIAL / PAID / OVERDUE / BAD）过滤。
4. **字段级校验**：`checkClosure(total, paid, pending, overdue, bad)` 必须为 true，否则指标卡下方显示差额；`sum(aging.amount_cent) == total − paid`。
5. **按钮与交互**：点击指标卡 → 带筛选条件跳 `v-04`/`v-05`；「待认领」→ `v-05` 且 `claim_status=UNCLAIMED`；「逾期待催」→ `v-04` 且 `status=OVERDUE`；「计划待编」→ `v-03`。
6. **禁止项**：不得出现付款 / 应付 / 报销 / 供应商 / 工资 / 税费 / 保证金；不得生成凭证、不得编辑合同、不得折算提成。

### C2 回款计划列表（v-02）

1. **组件与路由**：`#v-02`；`.filters`（8 字段）+ `.tbl.compact` + `.sumrow` + 右侧 320px `.dtl` + `.note`；「新建计划」按钮 `data-go="v-03"`。
2. **数据模型**：`plan`（`id` HKJH-YYYY-NNNN-PP、`contract_id`→HT-2026-0088、`customer_id`、`term_no`、`term_name`、`amount_cent`、`due_date`、`paid_cent`、`status`、`owner_id`、`updated_at`）；金额字段 int 分、必填。
3. **状态机**：`DRAFT 草稿 → SUBMITTED 已提交 → ACTIVE 已生效 → ADJUSTED 已调整 → VOID 已作废`；允许 `DRAFT→SUBMITTED`、`SUBMITTED→ACTIVE`、`ACTIVE→ADJUSTED`、`DRAFT/SUBMITTED→VOID`；`ADJUSTED` 由调整单产生，不得回退到 `DRAFT`。
4. **字段级校验**：`amount_cent > 0`；`due_date` 为 `YYYY-MM-DD`；同一 `contract_id` 下 `term_no` 唯一且连续；`sum(amount_cent) = contract.amount_cent`（一期一计划）；逾期行 `days = dateDiff(due_date, today) > 0`。
5. **按钮与交互**：查询 / 重置后表尾 `.sumrow` 同步重算（期数、计划金额、已回、未回、逾期）；行内「查看 / 编辑 / 调整」跳 `v-03`（调整须留痕）；导出为对账口径 CSV。
6. **禁止项**：不得就地修改合同金额或收款节点；不得出现付款 / 应付 / 报销；不得删除已生效计划（只能作废）。

### C3 回款计划编制（v-03，独立子屏）

1. **组件与路由**：`#v-03`，由 `v-02`「新建计划 / 编辑」进入，独立 `<section class="view">`，非弹窗非侧滑；`.contracthead` + `.dtl`（只读基础信息）+ `.tbl.edit.fixed`（分期表，`colgroup` 9 列）+ `.sumrow` + `.checklist` + `.planbar` + `.footbar`。
2. **数据模型**：`plan`：`contract_id`、`customer_id`、`contract_amount_cent`、`sign_date`、`service_from`、`service_to`、`pay_mode`、`settle_rule_no`、`status`、`maker_id`、`created_at`；`plan_term`：`seq`、`name`、`pct`(number 2,1)、`amount_cent`、`due_date`、`trigger_type`(SIGN / NODE_CHECK / SETTLE_SUBMIT / DELIVERY / ALL_DONE)、`settle_no`、`memo`；金额 int 分、必填。
3. **状态机**：`DRAFT → SUBMITTED（提交生效）→ ACTIVE`；`DRAFT → VOID（作废）`；`ACTIVE → ADJUSTED`（走计划调整）；校验未通过时 `SUBMITTED` 按钮 `disabled`。
4. **字段级校验**（8 项，实时）：期次连续自 1 不跳号；`sum(pct) = 100.0%`（强制）；`sum(amount_cent) = contract_amount_cent`（强制）；`due_date` 逐期递增；每期 `trigger_type` 非空；每期 `settle_no` 非空；首期 `pct ≤ 40`；尾期 `pct ≥ 5`。
5. **按钮与交互**：改比例 → 金额、比例合计、金额合计、`.checklist`、`.planbar` 实时重算；增行 / 删除行重排 `seq`；「提交生效」铜色，未通过时禁用并显示未通过项数；「保存草稿」描边；「作废」描边。
6. **禁止项**：不得编辑合同（合同名称 / 金额 / 节点只读）；不得在此编制结算单或开票；不得出现付款 / 应付 / 报销 / 凭证；不得跳过审批直接置 `ACTIVE`（引用 SP-2026-0092）。

### C4 应收台账（v-04）

1. **组件与路由**：`#v-04`；`.filters`（8 字段）+ `.tbl.compact`（14 列）+ `.sumrow` + 右侧 320px `.aging` 汇总 + `.note`。
2. **数据模型**：`ar`：`id`（YS-YYYY-NNNN）、`plan_id`（来源＝生效回款计划）、`contract_id`、`customer_id`、`term_no`、`amount_cent`、`paid_cent`、`due_date`、`aging_days`、`status`、`settle_no`、`invoice_no`、`owner_id`；金额 int 分、必填。
3. **状态机**：`PENDING 未到期 → OVERDUE 逾期 → PAID 已收`；`PENDING/OVERDUE → PARTIAL 部分收 → PAID`；`OVERDUE → BAD 坏账`（业务认定，诉讼在诉讼管理）；`PAID` 不可回退。
4. **字段级校验**：`amount_cent = plan.amount_cent`；`paid_cent ≤ amount_cent`；`aging_days = max(0, dateDiff(due_date, today))`；`status = PAID` 时 `paid_cent = amount_cent` 且 `invoice_no` 非空；`settle_no` 必填。
5. **按钮与交互**：账龄 / 金额区间 / 状态筛选后表尾重算（笔数、应收、已回、未收、其中逾期）；账龄 > 90 天行加深红（`tr.deep`）；「查看」跳合同回款全景，「催收」置催收任务（批三）。
6. **禁止项**：不得在此开票或作废发票（只读引用 FP 号）；不得生成凭证；不得出现付款 / 应付 / 报销；不得修改合同与结算单。

### C5 回款台账（v-05）

1. **组件与路由**：`#v-05`；`.filters`（8 字段）+ `.tbl.compact`（13 列）+ `.sumrow` + 右侧 320px 回款方式分布（`.agv`）+ `.note`。
2. **数据模型**：`rec`：`no`（HK-YYYY-NNNN）、`recv_date`、`customer_id`、`amount_cent`、`pay_way`(TRANSFER / ACCEPT_BILL / CASH / OFFSET)、`account_masked`、`contract_id`、`claim_cent`、`verified_cent`、`status`、`operator_id`、`memo`（承兑到期日）；**关联字段**：`rec.ar_id` → `ar.id`（核销时必填），`rec.contract_id` → 合同（认领前可空）。
3. **状态机**：`UNCLAIMED 未认领 → CLAIMED 已认领 / PART_CLAIMED 部分认领`；`CLAIMED → UNVERIFIED 未核销 → PART_VERIFIED 部分核销 → VERIFIED 已核销`；未认领不得置已核销。
4. **字段级校验**：`amount_cent > 0`；`claim_cent ≤ amount_cent`；`verified_cent ≤ claim_cent`；`pay_way = ACCEPT_BILL` 时 `memo` 必填到期日；账户只存掩码（后 4 位）；未认领时 `contract_id` 允许为空、`claim_cent = 0`。
5. **按钮与交互**：筛选后表尾重算（到账、已核销、未核销、未认领笔数与金额）；「核销」进入核销（批二）；承兑到期前 7 天提示。
6. **禁止项**：不得在此生成凭证（凭证由财务管理回写 PZ 号）；不得出现付款 / 应付 / 报销 / 供应商；不得修改已核销金额；不得删除到账记录。

### C6 合同回款全景（v-06）

1. **组件与路由**：`#v-06`；`.contracthead` + `.planbar`（5 期）+ 期次明细 `.tbl` + 回款流水 `.tbl` + `.tl` 时间轴 + 右侧 340px `.dtl.one` + `.note`；底部「发起催收」「导出对账单」。
2. **数据模型**：聚合 `contract_id`、`amount_cent`、`settled_cent`、`invoiced_cent`、`paid_cent`、`unpaid_cent`、`overdue_cent`、`pay_rate`、`avg_cycle_days`；明细 `plan_term` + `rec`（按 `ar_id` 挂接）。
3. **状态机**：只读聚合；合同回款状态由 `ar.status` 派生：全 `PAID`→已回款、含 `OVERDUE`→部分回款（逾期）、全 `PENDING`→未到期。
4. **字段级校验**：`paid_cent = sum(ar.paid_cent)`；`overdue_cent = sum(ar.amount_cent − ar.paid_cent) where status=OVERDUE`；`pay_rate = fmtPct(paid_cent / amount_cent)`；`planbar` 块宽 = `term.amount_cent / contract.amount_cent`。
5. **按钮与交互**：点分期块定位到期次明细行；「发起催收」创建催收任务（批三）；「导出对账单」按合同 + 期次导出（含发票号、凭证号只读列）。
6. **禁止项**：不得编辑合同或发起变更；不得在此生成结算单、发票、凭证；不得出现付款 / 应付 / 报销；不得展示诉讼程序界面（诉讼在诉讼管理）。

## 9. 提交

```
git add docs/oa/collection/part1-plan.html docs/oa/collection/index.html docs/oa/collection/README.md
git commit -m "feat(collection): 第1批 计划与台账 6屏"
git push origin main
```
