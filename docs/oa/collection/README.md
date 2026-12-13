# 回款管理 · 计划与台账 · 到账与核销 · 逾期催收 · 对账与分析 · 配置与审计（第 1~5 批，共 30 屏）

四川维海科技有限公司 · 维海 · 智能化信息平台

本模块唯一业务：**我方作为收款方，向甲方客户收取销售合同款项**，覆盖计划 → 应收 → 到账 → 认领 → 核销 → 冲销 → 逾期 → 对账 → 分析。合同一律以 `HT-2026-0088（引用 合同管理）` 呈现，不存在无合同回款。

第 2 批核心不变式：**流水先入池，认领才成单**（未认领流水不得计入已回款）；**认领 ≠ 核销**（认领解决「这笔钱是谁的」，核销解决「对应哪一期」，两步分开留痕）；**冲销不删原单**（生成负数冲销单并关联原单号）。
第 3 批核心不变式：**逾期分级驱动动作**（账龄四级 → 四套催收动作与升级路径，不允许一个动作打天下）；**每次催收必有记录**（时间 / 方式 / 对象 / 内容 / 客户反馈 / 下次计划缺一不可，提交后只可补充不可改）；**承诺必须被跟踪**（承诺金额 / 日期 / 是否兑现，到期未兑现次日自动置违约并升级）；**函件必须留底**（只登记编号 / 名称 / 状态，正文与用章在外部流程）；**坏账必须审批**（依据清单 5 项齐备方可提交，认定后保留追索、不生成凭证）。
第 4 批核心不变式：**对账双边可核**（我方账面 vs 客户账面、业务账 vs 财务账，两两比对，差额必须落到可解释的差异类型）；**分析必须能下钻**（任一汇总数字点击后可看到构成明细，四件套＝指标卡 + 明细表 + 纯 CSS 图形 + 下钻）；**预测必须有算式**（加权金额 = 应收金额 × 兑现概率，算式与参数同屏可见）；**考核只出完成率与排名**（不折算任何金额，奖惩在薪酬模块）；**代付必须可追溯**（实际付款人与合同甲方分列，确认依据 4 项齐备方可确认）。
第 5 批核心不变式：**配置可配但不可删历史**（阈值 / 分级 / 概率可调，调整仅对新数据生效，历史口径与已生成单据不变，强制项带锁不可改）；**权限落到四态**（可见 / 可编辑 / 脱敏 / 隐藏，银行账号、金额、甲方联系方式必须可脱敏，未授权格显示 `• • • •` 并带锁）；**提醒必须可关可调**（规则 / 触发条件 / 对象 / 提前量 / 渠道可见可改，提醒只发消息不改业务状态）；**日志不可编辑不可删除**（只追加，仅查询与审批后导出，导出内容脱敏留痕）；**归档前凭证必须对得上**（5 项校验未全通过时提交按钮禁用并列出未通过项，归档后只读、不进逾期统计）。
第 5 批边界：角色定义与权限体系在**系统管理**（本模块只做回款数据可见范围与字段脱敏）；菜单结构在**全局菜单管理**（本模块只登记菜单项）；凭证生成与记账在**财务管理**（本模块只推送回款单并接收凭证号回执）；正式档案在**档案管理**（本模块归档只做数据冻结与索引，引用 `DA-2026-0201（引用 档案管理）`）；审批走**审批引擎**（`SP-2026-0092（引用 审批管理）`）。

## 1. 目录与入口

```
docs/oa/collection/
├── index.html        累计 30 屏合并入口（五批同壳，唯一共享三层 / 唯一导航 30 项）
├── part1-plan.html   第 1 批 6 屏（v-01~v-06，data-group="plan"）
├── part2-recv.html   第 2 批 6 屏（v-07~v-12，data-group="recv"）
├── part3-dun.html    第 3 批 6 屏（v-13~v-18，data-group="dun"）
├── part4-rpt.html    第 4 批 6 屏（v-19~v-24，data-group="rpt"）
├── part5-cfg.html    第 5 批 6 屏（v-25~v-30，data-group="cfg"）
└── README.md         本文件（屏清单 · 批次进度 · 共享清单表 · 30 条 Cursor 落地卡）
```

- 在线入口：`https://yangqianwei8-sudo.github.io/doubao/oa/collection/`（`index.html` 为最终合并版，30 屏同一外壳内切换，无跨文件跳转）
- 单批入口：`index.html#v-01` ~ `#v-30`；单批独立文件 `part1-plan.html#v-01` ~ `part5-cfg.html#v-30`（hash 路由，切换视图同步 `data-view`、`.on`、面包屑与滚动复位）
- 导航：`index.html` 五组共 30 项按 plan → recv → dun → rpt → cfg 顺序排列（计划与台账 / 到账与核销 / 逾期催收 / 对账与分析 / 配置与审计，每组 6 项），共享层（`:root`、组件区、工具区）各只出现一次；单批文件内导航为跨文件 `<a href="partN-xxx.html#v-0X">` 回跳，本批 `cfg` 组 6 项为同文件 `data-view`（默认 `#v-25`）

## 2. 屏清单

| 屏 | 视图 | 容器 id | 主要对象 | 关键只读引用 | 直达 |
|---|---|---|---|---|---|
| 01 | 回款工作台 | `#v-01` | 应收 ￥42,860,000.00 / 已回 ￥24,120,000.00 / 逾期 ￥6,100,000.00、待认领 3 笔 | 合同管理 · 客户管理 | `#v-01` |
| 02 | 回款计划列表 | `#v-02` | HKJH-2026-0088-01 等 10 期（筛选 + 表尾合计） | HT-2026-0088（合同管理） | `#v-02` |
| 03 | 回款计划编制 | `#v-03` | HKJH-2026-0102-01 · HT-2026-0102 · 5 期 ￥1,286,000.00 | JS-2027-0001~0030（结算管理）· SP-2026-0092（审批管理） | `#v-03` |
| 04 | 应收台账 | `#v-04` | YS-2026-0241 等 12 笔（账龄 / 回款状态） | JS-2026-0186（结算管理）· FP-20261118-0038（财务管理） | `#v-04` |
| 05 | 回款台账 | `#v-05` | HK-2026-0241 等 12 笔（认领 / 核销） | PZ-2026-1142（财务管理）· ****8821 基本户 | `#v-05` |
| 06 | 合同回款全景 | `#v-06` | HT-2026-0088 五期回款 + 3 笔流水 + 关键节点 | KH-2024-0007（客户管理）· JS-2026-0186（结算管理） | `#v-06` |
| 07 | 银行流水导入 | `#v-07` | LS-2026-0486 等 10 笔流水 · 3 个导入批次 · 待认领池 4 笔 ￥886,000.00 | HT-2026-0088 / 0098 / 0077（合同管理 · 匹配建议） | `#v-07` |
| 08 | 到账登记（列表 + 新建） | `#v-08` | HK-2026-0241 等 10 张回款单 · 新建 HK-2026-0268（￥500,000.00 分 2 期） | KH-2024-0007（客户管理）· ****8821 基本户（财务管理） | `#v-08` |
| 09 | 到账认领（三栏核心） | `#v-09` | LS-2026-0486 ￥500,000.00 拆至 YS-2026-0256 ￥224,000.00 + YS-2026-0261 ￥276,000.00 | 应收台账（本模块）· 流水池（本模块） | `#v-09` |
| 10 | 回款核销（列表 + 新建） | `#v-10` | HK-2026-0258 可核销 ￥220,000.00（本次 168,000 + 52,000） | PZ-2026-1213（财务管理 · 凭证号回写） | `#v-10` |
| 11 | 核销冲销（申请 + 执行） | `#v-11` | CX-2026-0008 关联 HK-2026-0258 冲销 ￥220,000.00 | SP-2026-0092（审批管理）· 红冲凭证（财务管理） | `#v-11` |
| 12 | 开票回款匹配 | `#v-12` | HT-2026-0088 等 10 期三单匹配 · 差异 4 笔（合计 ￥248,200.00） | FP-（财务管理 · 只读发票号）· JS-2026-0186（结算管理） | `#v-12` |
| 13 | 逾期监控 | `#v-13` | 逾期 12 期 ￥6,100,000.00 · 四级分级 5/3/2/2 期（￥2,860,000 / 1,680,000 / 980,000 / 580,000）· 12 行明细 | SS-2026-0008（诉讼管理）· FX-2026-0021（风险管理）· 信用等级（客户管理 · 只读） | `#v-13` |
| 14 | 催收任务 | `#v-14` | CS-2026-0186 等 10 条 · 本月生成 42 / 完成 28 / 进行中 10 / 升级 4 | 应收台账（本模块）· 逾期级别由账龄自动判定 | `#v-14` |
| 15 | 催收记录（时间轴 + 新建） | `#v-15` | YS-2026-0188 4 条记录（含 1 条系统提醒）· 新建记录子屏 | CJ-2026-0028（函件 · 本模块）· CS-2026-0175（任务 · 本模块） | `#v-15` |
| 16 | 还款承诺（列表 + 兑现登记） | `#v-16` | CN-2026-0026 等 8 条 · 待兑现 3 / 已兑现 3 / 已违约 2 · 兑现率 60.0% | 到账与核销（本模块 · 实际到账后处理） | `#v-16` |
| 17 | 催收函件 | `#v-17` | CJ-2026-0031 等 8 份 · 本月 12 / 签收 6 / 未签收 5 / 退回 1 · 签收率 54.5% | 仅登记编号 / 名称 / 状态 · 正文与用章在外部流程 | `#v-17` |
| 18 | 坏账认定（申请 + 认定表单） | `#v-18` | HZ-2026-0006 等 6 笔 · 本年认定 2 笔 ￥138,000.00 · 坏账率 0.3% | SP-2026-0092 / 0098 / 0102（审批管理）· 账务核销（财务管理） | `#v-18` |
| 19 | 客户对账单 | `#v-19` | 某建设集团 KH-2024-0007 · 8 期 · 期初 ￥0.00 / 本期应收 ￥1,120,000.00 / 本期已回 ￥560,000.00 / 期末未回 ￥560,000.00 · 差额 ￥0.00 | KH-2024-0007（客户管理 · 只读）· FP-（财务管理 · 发票号只读）· 应收台账 / 回款台账（本模块为源） | `#v-19` |
| 20 | 内部对账（业务账 + 差异明细） | `#v-20` | 12 期 · 业务 ￥24,120,000.00 vs 财务 ￥24,116,000.00 · 差额 ￥4,000.00 · 差异 1 笔待处理 | 财务凭证额（财务管理 · 只读比对）· CY-2026-0026 / 0024（本模块差异登记） | `#v-20` |
| 21 | 回款分析（四段可下钻） | `#v-21` | 回款率 56.3% / 逾期率 14.2% / 平均回款周期 42 天 / 对计划完成率 96.8% / 承兑占比 7.7% / 坏账率 0.3% · Top8 甲方 + 类型 5 行 + 方式 4 行 + 12 月双色柱 | 口径与台账一致（T+1）· 客户 / 合同类型只读引用 | `#v-21` |
| 22 | 回款预测（概率加权） | `#v-22` | 12 期 ￥12,640,000.00 · 加权 ￥10,124,000.00（80.1%）· 30/60/90 天 ￥3,860,000 / 6,240,000 / 8,860,000 · 已承诺 ￥531,800.00 | 配置中心 `forecast_prob`（参数可配、调整须审批）· 还款承诺（本模块） | `#v-22` |
| 23 | 回款考核（只出完成率与排名） | `#v-23` | 8 人 · 应回 ￥7,358,000.00 / 实回 ￥6,638,000.00 / 完成率 90.2% / 逾期率 18.6% · 评级阈值 95 / 85 / 75 | 奖惩规则在薪酬模块（本模块不涉及）· 考核口径以核销完成为准 | `#v-23` |
| 24 | 代付与关联方（登记 + 确认） | `#v-24` | DF-2026-0008 / 0007 / 0006 / 0005 / 0004 / 0003 六笔 · 合计 ￥960,800.00 · 待确认 2 / 已确认 3 / 已拒绝 1 | HT-2026-0088 / 0071 / 0077 / 0092 / 2025-0042（合同管理 · 只读）· 关联方交易备案（财务管理） | `#v-24` |
| 25 | 配置中心（四页签） | `#v-25` | 规则 16 项（强制 7 / 可配 9）· 预测参数 6 项 · 字段 18 项 · 字典 6 类 28 项 · 变更记录 6 条上限 | 系统管理（角色 / 参数归属）· 财务管理（凭证号只读）· 附录「配置仅对新数据生效」 | `#v-25` |
| 26 | 回款权限（三段四态） | `#v-26` | 角色 10 个（当前 回款专员 陈静）· 数据范围 5 选 1（本人负责回款）· 操作 14 项（删除回款禁用 / 冲销·申请坏账未勾选）· 敏感字段 8 × 角色 3 四态 | 系统管理（角色定义 · 只引用不新建）· 账号脱敏规则（保留后 4 位） | `#v-26` |
| 27 | 提醒与待办（两页签） | `#v-27` | 提醒规则 R-01~R-10（站内 / 待办 / 邮件 / 企业微信）· 我的待办 10 项（今日到期 2 / 已逾期 1）· 免打扰 22:00–08:00 · 每日汇总 08:30 | 责任人 / 部门负责人（组织架构 · 只读）· 无业务状态写入 | `#v-27` |
| 28 | 操作日志 | `#v-28` | 今日操作 386 / 回款新增 12 / 核销 18 / 导出 2 · 日志 10 行（1 失败 / 2 敏感 / 1 导出）· 导出记录 3 行 · 关键变更审计 4 条 | 审计留痕（只追加）· 导出审批（审批引擎）· IP 与账号脱敏 | `#v-28` |
| 29 | 回款归档 | `#v-29` | 8 份（已归档 6 · 待归档 2 · 凭证缺失 1）· 归档校验 5 项（示例 HT-2026-0077 未通过 2 项）· 保管期限 10 年 | `DA-2025-0186` / `DA-2026-0198` / `DA-2026-0201（引用 档案管理）` · 归档动作在档案管理执行 | `#v-29` |
| 30 | 凭证推送与核对（两页签） | `#v-30` | 待推送 3 / 推送成功 122 / 推送失败 2 / 未回写 1 / 平均回写 2.6 分钟 · 推送队列 10 行 · 核对差异 4 笔（待处理 2） | 凭证号 `PZ-20261118-0086` 等（财务管理 · 只读回执）· 结账期间（财务管理） | `#v-30` |

## 3. 批次进度

| 批次 | 范围 | 屏 | 文件 | 状态 |
|---|---|---|---|---|
| 第 1 批 | 计划与台账 | v-01 ~ v-06 | `part1-plan.html` | 已交付 |
| 第 2 批 | 到账与核销 | v-07 ~ v-12 | `part2-recv.html` | 已交付（屏数累计 12） |
| 第 3 批 | 逾期催收 | v-13 ~ v-18 | `part3-dun.html` | 已交付（屏数累计 18） |
| 第 4 批 | 对账与分析 | v-19 ~ v-24 | `part4-rpt.html` | 已交付（屏数累计 24） |
| 第 5 批 | 配置与审计 | v-25 ~ v-30 | `part5-cfg.html` | 已交付（屏数累计 30，模块闭环） |

## 4. 共享三层（物理位置，后四批只引用）

| 层 | 位置 | 规则 |
|---|---|---|
| ① 令牌层 | `part1-plan.html` 唯一 `<style>` 内 `:root`（第 24–46 行） | 颜色 / 间距 / 圆角 / 阴影 / 字号 / 行高全部变量化；后批禁止写死色值 |
| ② 组件层 | 同一 `<style>` 第 48–450 行（编号 2.1 ~ 2.23） | 按钮 / 标签 / 徽标 / 表格 / 页签 / 字段 / 卡片 / 时间轴 / 进度条 / 金额单元 / 提示条；后批只加类名不改样式 |
| ③ 工具层 | 唯一 `<script>` 第 1364–1434 行（`③-1` ~ `③-8` + DOM 小工具） | 7 个共享函数 + `checkClosure`；后批直接调用不得重写 |

唯一外壳：`aside.side`（240px，`#sideNav`）＋ `header.topbar`（56px）＋ `#scrollArea`（内容区自滚动），`min-width:1280px / min-height:800px`，无整页横向滚动。

第 2 批文件内的同源物理位置（`part2-recv.html`，共 1,859 行）：

| 层 | 行号 | 说明 |
|---|---|---|
| ① 令牌层 | 35 起（唯一 `:root`） | 与 part1 逐字一致，未增删任何变量 |
| ② 组件层 2.1~2.23 | 44 – 423 | 逐字复用，类名与样式均未改动 |
| ② 组件层 2.24（批二新增） | 424 – 510 | 仅新增类名：`.threecol` `.srcgrid` `.srcopt` `.poollist` `.pc` `.conf` `.ck` `.mini` `.att` `.g3` `.head-dtl` `.tbl.fix/.dense/.xs` `.tbl tr.bad` |
| ③ 工具层 | 1,251 起（唯一 `<script>`），函数 1,257 – 1,310 | `fmtMoney` `fmtPct` `dateDiff` `maskPhone` `maskIp` `statusClass` `sumBy` `checkClosure` 逐字复用，未重写 |
| 批二辅助（非共享） | 1,306 – 1,318 | `badge2` `parseAmt` `fmtNum` `pctOf` `confCls/confTxt` `CUST_SHORT`，仅本批调用 |
第 3 批文件内的同源物理位置（`part3-dun.html`，共 2,009 行）：

| 层 | 行号 | 说明 |
|---|---|---|
| ① 令牌层 | 36 起（唯一 `:root`） | 与 part1 / part2 逐字一致，未增删任何变量 |
| ② 组件层 2.1~2.23 | 45 – 423 | 逐字复用，类名与样式均未改动 |
| ② 组件层 2.24（批二） | 424 – 511 | 逐字复用批二新增段，未改动 |
| ② 组件层 2.25（批三新增） | 512 – 571 | 仅新增类名：`.lv4` `.lvcard` `.loggrid` `.g4` `.g5` `.statbox` `.tbl.t11` `.tbl.t12` `.ops2` 及行状态色 `.lv-hi/.lv-mid/.lv-lo/.off/.okrow` |
| ③ 工具层 | 1,330 起（唯一 `<script>`），函数 1,336 – 1,376 | `fmtMoney` `fmtPct` `dateDiff` `maskPhone` `maskIp` `statusClass` `sumBy` `checkClosure` `el` `qsa` 逐字复用，未重写 |
| 批三辅助（非共享） | 1,378 – 1,393 | `SC3/badge3` `levelOf` `shortHt` `pctOf` `fmtNum` `parseAmt`，仅本批调用 |

第 4 批文件内的同源物理位置（`part4-rpt.html`，共 1,895 行）：

| 层 | 行号 | 说明 |
|---|---|---|
| ① 令牌层 | 35 起（唯一 `:root`） | 与 part1 / part2 / part3 逐字一致，未增删任何变量 |
| ② 组件层 2.1~2.23 | 44 – 425 | 逐字复用，类名与样式均未改动 |
| ② 组件层 2.24（批二） | 426 – 439 | 逐字复用批二新增段，未改动 |
| ② 组件层 2.25（批三） | 440 – 573 | 逐字复用批三新增段，未改动 |
| ② 组件层 2.26（批四新增） | 575 – 587 | 仅新增类名：`.split2` `.trendnote` `.drill`（`.dr` / `.m`）`.kpi[data-drill]` `.fc-calc` |
| ③ 工具层 | 1,231 起（唯一 `<script>`），函数 1,237 – 1,277 | `fmtMoney` `fmtPct` `dateDiff` `maskPhone` `maskIp` `statusClass` `sumBy` `checkClosure` `el` `qsa` 逐字复用，未重写 |
| 批二辅助（非共享） | 1,279 – 1,295 | `SC2/badge2` `pctOf` `fmtNum` `parseAmt` 逐字复用 |
| 批四辅助（非共享） | 1,297 – 1,324 | `BASE`（2026-12-13）`SC4/badge4` `twoId` `invHtml` `arHtml` `barHtml`，仅本批调用 |
| 数据区 | 1,326 – 1,446 | `CN`(1,329) `IR`(1,343) `DIFF`(1,358) `AN_CUST`(1,365) `AN_TYPE`(1,376) `AN_WAY`(1,384) `AN_TREND`(1,391) `FC`(1,406) `KS`(1,421) `DFP`(1,432) `DC_CK`(1,441) |
| 渲染区 | 1,448 – 1,758 | `renderCN` `renderIR` `renderDiff` `renderAN` `renderDrill` `renderFC` `renderKS` `renderDFP` `renderDC` |
| 路由与事件 | 1,760 – 1,895 | `showView`(1,772) `goTab`(1,782) + `data-*` 事件委托 + 哈希路由 |

第 5 批文件内的同源物理位置（`part5-cfg.html`，共 1,882 行）：

| 层 | 行号 | 说明 |
|---|---|---|
| ① 令牌层 | 24 起（唯一 `:root`） | 与 part1~part4 逐字一致，未增删任何变量 |
| ② 组件层 2.1~2.23 | 48 – 500 | 逐字复用，类名与样式均未改动 |
| ② 组件层 2.24 / 2.25 / 2.26 | 426 – 574 | 逐字复用批二 / 三 / 四新增段，未改动 |
| ② 组件层 2.27（批五新增） | 577 – 604 | 仅新增类名：`.cfgv`（`.cin` / `.u`）`.forcev`（`.tx`）`.bul` `.permcell` `.rolelist` `.rolecard`（`.l1` / `.l2`）`.chk` `.opts` `.cfgta` `.tbl td.wrap2` `.tbl .mini .lock` |
| ③ 工具层 | 1,170 – 1,213（唯一 `<script>` 顶层） | `fmtMoney` `fmtPct` `dateDiff` `maskPhone` `maskIp` `statusClass` `sumBy` `checkClosure` `el` `qsa` 逐字复用，未重写 |
| 批五辅助（非共享） | 1,220 – 1,252 | `SC2/badge2` `pctOf` `fmtNum` `parseAmt`（逐字复用批二）+ `BASE` `SC5/badge5` `lockIco`，仅本批调用 |
| 数据区 | 1,257 – 1,471 | `RULES`(1,257) `PROBS`(1,276) `FIELDS`(1,285) `DICTS`(1,306) `CFGLOG`(1,315) `C/ops`(1,326~1,344) `ROLES`(1,352) `FPERM`(1,365) `GATE`(1,375) `REM`(1,383) `TODO`(1,395) `LOGS`(1,411) `EXPORTS`(1,423) `AUDIT`(1,428) `ARC`(1,438) `PUSH`(1,454) `PDIFF`(1,466) |
| 渲染区 | 1,477 – 1,723 | `renderRules` `renderProbs` `renderFields` `renderDicts` `renderCfgLog` / `renderRoles` `renderMatrix` `renderFperm` / `renderRem` `renderTodo` / `renderLogs` `renderExports` `renderAudit` / `renderArc` `renderArcCard` / `renderPush` `renderPushKpi` `renderPdiff` |
| 路由与事件 | 1,728 – 1,879 | `showView`(1,737) `goTab`(1,752) + `.tabgroup` 绑定 + `click` / `change` 委托 + `#remSave` `#arcSubmit` + 哈希路由 |

最终合并入口 `index.html`（30 屏，共 7,066 行）：`<style>` 20 – 605（令牌 + 组件 2.1~2.27，`:root` 全文唯一）、外壳 606 – 686（`aside.side` + `#sideNav` 五组 30 项 + `header.topbar` + `#scrollArea`）、30 个 `<section class="view">` 687 – 3,3xx（v-01~v-30 顺序排列，仅 v-01 带 `active`）、唯一 `<script>` 内**一份**共享工具区 + 唯一 `window.ALLVIEWS`（30 条 `{g,t}`）+ 五个批次 IIFE（各自 `var VIEWS = window.ALLVIEWS;`）+ 外壳同步层（统一回写 `.view.active`、nav `.on`、面包屑、滚动复位与 `replaceState`）。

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

### 5.4 批二新增类名（第 2 批 2.24 段，只增不改）

| 类名 | 用途 | 状态 / 子类 |
|---|---|---|
| `.threecol` | 认领三栏（260 / 1fr / 324），屏内三栏同屏 | — |
| `.srcgrid` `.srcopt` | 流水导入三方式按钮位（横排 3 格，含说明字段） | `.on` 当前方式 |
| `.poollist` `.pc` | 待认领流水卡片列表、单张流水卡 | `.pc.on` 选中 |
| `.conf` | 匹配置信度标签 | `.hi` 高置信（绿）`.mid` 低置信（铜）`.no` 无法匹配（红） |
| `.ck` `.lock` | 候选行勾选框、已满额锁定 | `.ck.on` |
| `.mini` `.two` | 单元格内次行小字、双行单元格（主 + 次） | — |
| `.att` | 附件条（.chip 组容器） | — |
| `.g3` | 表单三列栅格（字段分组内部） | — |
| `.head-dtl` | 单头信息块（核销头 / 原单信息，label-值 4~6 项） | — |
| `.tbl.fix` `.tbl.dense` `.tbl.xs` | 固定列宽（配 `colgroup`）、紧凑行、超紧凑（右栏窄表） | — |
| `.tbl tr.bad` | 业务拦截行（超核销 / 超冲销）整体标红 | — |
### 5.5 批三新增类名（第 3 批 2.25 段，只增不改）

| 类名 | 用途 | 状态 / 子类 |
|---|---|---|
| `.lv4` `.lvcard` | 逾期分级四段卡栅格（4 列等宽）、单段卡 | `.lvcard.on` 当前筛选 / `.mid` 预警 / `.hi` 高危；内部 `.l1` 级别名 `.l2` 金额 `.l3` 占比与均值 `.l4` 处置要求 `.sw` 色标 `.n` 期数 |
| `.loggrid` | 催收记录页左栏（236px 应收池 + 1fr 时间轴） | — |
| `.g4` `.g5` | 表单四 / 五列栅格（字段分组内部） | — |
| `.statbox` | 字段型统计块（5 列 k-v，无图表） | `.v.dg` 红色数值 `.v.ok` 绿色数值 |
| `.tbl.t11` `.tbl.t12` | 11 列 / 12–13 列宽表的字号与内距档（11.5px / 11px，配 `colgroup` 定宽） | `@media (max-width:1399px)` 下再降 1px |
| `.tbl tr.lv-hi` `.lv-mid` `.lv-lo` | 行级账龄着色：高危（深红底 + 深红金额）/ 预警（红底）/ 关注（铜底） | 与 `.badge` 级别标签同色系 |
| `.tbl tr.off` `.tbl tr.okrow` | 已认定（灰字）/ 已兑现（灰绿底） | — |
| `.ops2` | 操作列上下两行链接（窄列宽下避免换行压线） | — |

**逾期分级着色规则（唯一口径）**：级别由 `levelOf(days)` 实时判定，行底色与级别标签同源，禁止按金额或人工标记决定颜色。

### 5.6 批四新增类名（第 4 批 2.26 段，只增不改）

| 类名 | 用途 | 状态 / 子类 |
|---|---|---|
| `.split2` | 主区两列栅格（1fr + 148px），右栏放「占比 / 环形 / 峰值标注」等窄块 | — |
| `.trendnote` | 趋势图下方标注条（峰值 / 谷值 / 均值，`b` 为数值加粗） | — |
| `.drill` `.drill .dr` `.drill .dr .m` | 下钻面板：条目竖排、每条名称与金额左右对齐（虚线分隔） | `.dr` 末行无边框 |
| `.kpi[data-drill]` | 可下钻指标卡（指针手型，点击展开构成明细） | — |
| `.fc-calc` | 预测/考核卡内算式行（等宽数字、辅助色，显示「金额 × 概率 = 加权」） | — |

**表格列宽铁律（批四定稿）**：11 列及以上宽表一律使用**百分比 `colgroup`（每表合计 100%）**，宽表宽度恒等于容器宽度；禁止用 px 定宽列，否则 1280 宽度下末列会被卡片裁掉或产生横向滚动。

**长编号两行渲染**：`twoId('DF-2026-0008')` → `DF-2026` / `0008`；`invHtml('FP-20260325-0012')` → 按最后一个 `-` 拆两行；`arHtml('HT-2026-0088 · 第 3 期')` → 合同号 / 期次两行。

### 5.7 批五新增类名（第 5 批 2.27 段，只增不改）

| 类名 | 用途 | 状态 / 子类 |
|---|---|---|
| `.cfgv` `.cfgv .cin` `.cfgv .u` | 配置值单元：可编辑输入（112px，右对齐）+ 单位后缀；只用于「可配」项 | `.cin` 为原生 `<input>`，`change` 时写变更记录 |
| `.forcev` `.forcev .tx` | 强制项只读值单元：前置锁图标 + 单行省略文本（`title` 悬浮显示全值） | 与 `.mini`「仅查看」配套，无编辑入口 |
| `.bul` | 未授权格占位符 `• • • •`（字符间距 2px，辅助色） | 与 `.lock` 同格出现 |
| `.permcell` `.permcell select` | 字段权限四态单元格：原生 `<select>`（可见 / 可编辑 / 脱敏 / 隐藏） | `select:disabled` 走 `--c-card2` 灰底 |
| `.rolelist` `.rolecard`（`.l1` / `.l2`） | 角色树卡片列表（240px 左栏）：名称 + 说明两行，`inset` 底部分隔线 | `.on` 为当前角色（铜底 + 铜边），`.l1 .tag.brass` 标注「当前」 |
| `.chk` `.chk input` | 权限矩阵勾选框（`accent-color` 铜色，13px） | 禁用行整体 `opacity:.45` + 锁图标 |
| `.opts` | 提醒设置多选项横排（8px / 14px 间距） | — |
| `.cfgta` | 配置说明多行文本域（52px 起，可纵向拉伸） | — |
| `.tbl td.wrap2` `.tbl .mini .lock` | 宽表单元格两行折行（`word-break:break-all`，顶对齐）+ 小字内嵌锁图标对齐 | 用于日志时间 / 对象 / 摘要与提醒方式列 |

**批五表格宽度铁律**：归档清单（12 列）与推送队列（10 列）一律**表占满整行**（不使用 `.cols` 并排右栏），`.cols` 只承载「校验卡 / 规则块 / note」等内容块，否则 1280 宽度下金额列会被右栏挤压截断。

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

**强校验（处处成立）**：`应收总额 = 已回款 + 未到期 + 逾期 + 坏账`，差额 ￥0.00 时渲染「闭合」。账龄口径覆盖未收金额，故五段合计等于未收 ￥18,740,000.00。| 逾期分级四段 | 关注 1–30 天 5 期 ￥2,860,000.00 / 预警 31–60 天 3 期 ￥1,680,000.00 / 严重 61–90 天 2 期 ￥980,000.00 / 高危 90+ 2 期 ￥580,000.00（四段合计 ￥6,100,000.00 · 12 期） |
| 逾期均值 | 平均逾期 46 天（12 期天数合计 552）· 平均催收 4.2 次（12 期次数合计 50） |
| 本月逾期变动 | 新增 3 期 ￥924,000.00 · 收回 ￥180,000.00 |
| 催收任务 | 本月 42 / 已完成 28 / 进行中 10 / 已升级 4 · 平均处理 2.6 天 |
| 还款承诺 | 5 个（已兑现 3 / 已违约 2 / 兑现率 60.0%）· 承诺总额 ￥1,613,800.00 |
| 催收函件 | 本月 12 份（已签收 6 / 未签收 5 / 退回 1）· 签收率 54.5% |
| 坏账 | 本年认定 2 笔 ￥138,000.00（HZ-2026-0004 ￥46,000 + HZ-2026-0006 待审批 ￥92,000）· 坏账率 0.3% |
| 客户对账 | 某建设集团 KH-2024-0007 · 2026-01-01 至 2026-12-13 · 期初 ￥0.00 / 本期应收 ￥1,120,000.00 / 本期已回 ￥560,000.00 / 期末未回 ￥560,000.00 · 差额 ￥0.00（8 期：HT-2026-0088 五期 × ￥112,000.00 + HT-2026-0071 第 3/4 期 × ￥224,000.00 + HT-2025-0088 第 5 期 ￥112,000.00） |
| 内部对账 | 本年 12 期 · 业务 ￥24,120,000.00 / 财务 ￥24,116,000.00 / 差额 ￥4,000.00 / 差异 1 笔（2026-09 手续费未入业务账）· 11 期平 1 期有差异 |
| 回款分析 | 回款率 56.3% · 逾期率 14.2% · 平均回款周期 42 天 · 对计划完成率 96.8% · 承兑占比 7.7% · 坏账率 0.3%；Top8 甲方应收 ￥40,860,600.00（占全年 95.3%）；类型 5 行合计 ￥42,860,000.00 / ￥24,120,000.00；方式 4 行 ￥21,860,000 + ￥1,860,000 + ￥360,000 + ￥40,000 = ￥24,120,000.00；逾期最集中类型＝过程咨询 46.9%（2,860,000 / 6,100,000） |
| 回款预测 | 12 期应收 ￥12,640,000.00 / 加权 ￥10,124,000.00（综合兑现率 80.1%）· 30/60/90 天 ￥3,860,000 / ￥6,240,000 / ￥8,860,000 · 已承诺 ￥531,800.00 · 可信度加权 ￥3,246,000.00 |
| 回款考核 | 本期应回 ￥7,358,000.00 / 实回 ￥6,638,000.00 / 完成率 90.2% / 逾期率 18.6% · 8 人（陈静 96.9% 第 1 优 … 周敏 65.8% 第 5 待改进）· 部门 4 行合计与表尾一致 |
| 代付 | 6 笔合计 ￥960,800.00（DF-2026-0008 ￥224,000 / 0007 ￥105,000 / 0006 ￥145,800 / 0005 ￥386,000 / 0004 ￥20,000 / 0003 ￥80,000）· 待确认 2 / 已确认 3 / 已拒绝 1 |
| 配置 | 规则 16 项（强制 7：账龄分段 / 逾期分级阈值 / 计划比例合计 / 计划金额合计 / 核销后推送凭证 / 坏账申请门槛 / 坏账最少催收次数；可配 9）· 预测参数 6 项（90 / 70 / 50 / 30 / 15 / 60%）· 字段 18 项（必填 8 / 只读 3：合同编号·发票号·凭证号）· 字典 6 类 28 项（回款方式 5 / 逾期级别 4 / 催收方式 6 / 承诺状态 4 / 函件类型 4 / 差异类型 5）· 变更记录 6 条按时间倒序 |
| 权限 | 角色 10 个（系统管理员 / 总经理 / 商务负责人 / 回款专员 / 财务主管 / 财务人员 / 合同管理员 / 项目负责人 / 审计员 / 普通员工，定义在系统管理）· 数据范围 5 档 · 操作 14 项（回款专员 11 项：仅「冲销」「申请坏账」未勾选，「删除回款」一律禁用）· 字段四态 8 字段 × 3 角色（收款账户全号 脱敏/可见/隐藏、到账金额 可见/可见/脱敏、代付方 脱敏/可见/隐藏） |
| 提醒 | 规则 10 条（R-01 应收到期 / R-02 逾期首日 / R-03 逾期 30 天升级 / R-04 流水未认领 / R-05 核销未完成 / R-06 承诺到期 / R-07 承诺违约 / R-08 函件未签收 / R-09 对账未完成 / R-10 坏账审批超时）· 渠道 4 种 · 我的待办 10 项（今日到期 2 / 已逾期 1 / 剩余 1–7 天 7） |
| 日志 | 今日操作 386 / 回款新增 12 / 核销 18 / 导出 2 · 明细 10 行（成功 9 / 失败 1：核销 HK-2026-0248 应收已结清）· 导出记录 3 行（已审批 2 / 审批中 1）· 关键变更审计 4 条 · 保留 3 年 |
| 归档 | 8 份（已归档 6：DA-2025-0186 / 0194 / 0209 / 0233 / 0251 + DA-2026-0198；待归档 2：HT-2026-0088 全通过 → 可提交、HT-2026-0077 未通过 2 项）· 凭证缺失 1 份（HK-2026-0252 未回写）· 保管期限 10 年 · 归档时限 年度结束后 90 天 |
| 凭证推送 | 待推送 3 / 推送成功 122 / 推送失败 2（会计期间已关闭 / 收款账户未匹配会计科目）/ 未回写 1（HK-2026-0258 已推送未回写）/ 平均回写 2.6 分钟 · 核对差异 4 笔（待处理 2：PD-2026-0009 金额不符 ￥180,000 vs ￥179,000、PD-2026-0008 凭证未生成 ￥105,000；已处理 2） |

**批四补充校验（页面内实时重算，不在渲染时硬编码）**：① 对账单汇总四格 = 明细表合计（`sumBy(detail,'due')` 与 `sumBy(detail,'paid')`，差额 ≠ 0 时「差异原因」必填）；② 内部对账差额 = 业务额 − 财务凭证额，表尾差额 = Σ逐期差额，差异笔数 = 差异明细行数；③ 预测加权合计 = Σ(金额 × 概率)，按概率档筛选后重算并同步显示综合兑现率；④ 考核完成率 = 实回 ÷ 应回，按完成率降序排名、评级随阈值自动着色；⑤ 代付确认依据 4 项未齐时「提交确认」保持 `disabled`。

**批五补充校验（配置 / 权限 / 归档 / 推送四类硬约束）**：

1. **配置生效范围**：`rule.must === true` 的 7 项无编辑入口（`.forcev` + 锁 + 「仅查看」），后端与前端均拒绝写入；可配项写入后**仅对新数据生效**，历史行按落库时的 `rule_version` 复算，不得回溯重算；每次变更生成 `config_change` 记录（变更项 / 前后值 / 变更人 / 时间）并同时写入操作日志。
2. **四态权限判定优先级**：`隐藏 > 脱敏 > 可见`，`可编辑` 单独判定（须先满足「可见」）。判定顺序为 `if(隐藏) 不返回字段 → else if(脱敏) 按规则渲染 → else 可见`；`可编辑` 仅在「可见」且具备对应操作权限（`GATE[field] = 操作码`）时成立，否则降级为可见只读。未授权格统一渲染 `• • • •` + 锁图标。
3. **日志只追加**：`audit_log` 表无 `update` / `delete` 接口，仅 `insert` 与 `select`；导出必须先建审批单（`export_request`）并写入导出记录，导出内容对银行账号（保留后 4 位）与甲方联系方式（中间 4 位）脱敏。
4. **归档校验函数**：`arcCheck(rec) = ['回款已全部核销','凭证已全部回写','无未认领流水','无在途冲销或坏账','对账已确认'].map((k,i) => rec.ck[i] === '1')`，`arcCheck.every(Boolean) === false` 时「提交归档」`disabled` 并列出未通过项（含原因，如 `HK-2026-0252 凭证未回写`）；归档后 `locked = true`，回款数据只读、不进逾期统计。
5. **凭证推送幂等与重试**：幂等键 `idempotency_key = recv_no + ':' + writeoff_batch_no`（回款单号 + 核销批次），同键重复推送直接返回首次结果；失败自动重试 3 次、间隔 10 分钟，3 次失败转人工并置 `推送失败`；**凭证号回写后锁定字段** `voucher_no / voucher_date / writeoff_cent / status`，再次推送被拒绝（`E_VOUCHER_LOCKED`）。
6. **两条硬约束（全模块）**：**禁止删除回款单**（`DELETE` 操作码在任何角色下均 `disabled`，只可冲销或归档）；**禁止在本模块生成凭证**（本模块只推送回款单并接收凭证号回执，凭证生成与记账在财务管理）。

## 7. Cursor 落地卡索引

| 卡 | 屏 | 视图 | 锚点 |
|---|---|---|---|
| C1 | 回款工作台 | v-01 | `#c1` |
| C2 | 回款计划列表 | v-02 | `#c2` |
| C3 | 回款计划编制 | v-03 | `#c3` |
| C4 | 应收台账 | v-04 | `#c4` |
| C5 | 回款台账 | v-05 | `#c5` |
| C6 | 合同回款全景 | v-06 | `#c6` |
| C7 | 银行流水导入 | v-07 | `#c7` |
| C8 | 到账登记（列表 + 新建） | v-08 | `#c8` |
| C9 | 到账认领（三栏核心） | v-09 | `#c9` |
| C10 | 回款核销（列表 + 新建） | v-10 | `#c10` |
| C11 | 核销冲销（申请 + 执行） | v-11 | `#c11` |
| C12 | 开票回款匹配 | v-12 | `#c12` |
| C13 | 逾期监控 | v-13 | `#c13` |
| C14 | 催收任务 | v-14 | `#c14` |
| C15 | 催收记录（时间轴 + 新建） | v-15 | `#c15` |
| C16 | 还款承诺（列表 + 兑现登记） | v-16 | `#c16` |
| C17 | 催收函件 | v-17 | `#c17` |
| C18 | 坏账认定（申请 + 认定表单） | v-18 | `#c18` |
| C19 | 客户对账单 | v-19 | `#c19` |
| C20 | 内部对账（业务账 + 差异明细） | v-20 | `#c20` |
| C21 | 回款分析（四段可下钻） | v-21 | `#c21` |
| C22 | 回款预测（概率加权） | v-22 | `#c22` |
| C23 | 回款考核（完成率与排名） | v-23 | `#c23` |
| C24 | 代付与关联方（登记 + 确认子屏） | v-24 | `#c24` |
| C25 | 配置中心（四页签） | v-25 | `#c25` |
| C26 | 回款权限（三段四态） | v-26 | `#c26` |
| C27 | 提醒与待办（两页签） | v-27 | `#c27` |
| C28 | 操作日志 | v-28 | `#c28` |
| C29 | 回款归档 | v-29 | `#c29` |
| C30 | 凭证推送与核对（两页签） | v-30 | `#c30` |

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

> 第 2 批共同约定（C7~C12 全部适用）：共享三层见 §4，金额一律 `*_cent`（int，分，必填，落库 = 原型元值 ×100，运算只用整数分）；账户只存掩码后 4 位（`acct_masked`），IP 走 `maskIp`；状态色一律 `statusClass()` 派生，禁止硬编码色值。
>
> **三条硬约束（不可绕过）**
> 1. `未认领不得计入已回款` —— `ar.paid_cent` 只由已 `POSTED` 的 `writeoff_line` 汇总，流水/回款单未认领时对 `ar` 零影响。
> 2. `核销金额不得超可核销余额` —— 单行 `write_cent ≤ ar.amount_cent − ar.verified_cent`；合计 `≤ receipt.amount_cent − receipt.verified_cent`；两处任一越界即 `tr.bad` + 提交按钮 `disabled`。
> 3. `原回款单禁止删除` —— 冲销只追加负数 `reversal` 与 `reversal_line`，`UPDATE` 原单仅允许写 `reversed_cent / status`，禁止 `DELETE`、禁止改 `amount_cent`。
>
> **关系与函数（Code 落地基线）**
> - 流水 → 回款单：**1:N**（`bank_flow.flow_no` 1 —— `receipt.flow_no` N）。认领动作负责「生成或挂接回款单」，`receipt.source = CLAIM|MANUAL`，手工登记的回款单 `flow_no` 可空并标 `PENDING_FLOW 待补流水`。
> - 回款单 → 应收：**M:N**，关系表 `writeoff_line(wo_no, ar_id, term_no, write_cent, ar_balance_after_cent, settled)`；唯一键 `(wo_no, ar_id)`；同一 `ar_id` 的 `sum(write_cent where wo.status='POSTED') ≤ ar.amount_cent`。
> - 拆分合计校验（认领与登记共用）：
>   ```
>   function checkAlloc(totalCent, lines){
>     const sum = lines.reduce((t, l) => t + (l.allocCent | 0), 0);
>     const left = totalCent - sum;
>     return { sum, left, ok: left === 0, over: left < 0,
>              pre  : lines.reduce((t, l) => t + Math.max(0, (l.allocCent|0) - l.openCent), 0) };
>   }
>   ```
> - 超核销拦截：`canPost = lines.every(l => l.writeCent >= 0 && l.writeCent <= l.arOpenCent) && sumWrite <= receiptAvailCent && sumWrite > 0`；`sumWrite` 与 `receiptAvailCent` 均以分比较，禁止浮点。
> - 冲销生成负数单 + 回退：`reversal.rev_cent = -|revCent|`；执行时 `ar.verified_cent -= revCent`、`ar.paid_cent -= revCent`、`ar.status = 按 (amount−paid, due_date, today) 重算`（`paid=0 && due<today → OVERDUE`，`0<paid<amount → PARTIAL`，`paid=amount → PAID`），并重算 `aging_days`。
> - 凭证号回写：核销 `POSTED` 后 `receipt.voucher_no = PZ-YYYY-NNNN`（由财务管理返回，本模块只写字段不生成凭证）；冲销执行后 `reversal.voucher_red_no = PZ-…-R`（红冲号）。

### C7 银行流水导入（v-07）

1. **组件与路由**：`<section class="view" id="v-07">`，`showView('v-07')`，导航 `data-group="recv"` 第 1 项；组件 `.srcgrid/.srcopt`（三种导入方式横排）、`.tbl.fix.dense`（待入池流水，11 列 + `colgroup` 固定列宽）、`.conf`（置信度）、`.tbl`（导入记录 9 列）、`.cols` 右侧 340px 匹配规则块 + `.note`、`.footbar`。
2. **数据模型**：`bank_flow`：`flow_no`(str,PK,必填) `recv_date`(date,必填) `payer_name`(str,必填) `payer_acct_masked`(char4,必填) `payee_acct_masked`(char4,必填) `amount_cent`(int,必填,>0) `memo`(str,必填) `match_contract_no`(str,可空) `match_term_no`(str,可空) `match_conf`(tinyint,0~100) `pool_status`(enum,必填) `batch_no`(str,必填) `dedup_hash`(char40,唯一) `imported_at`(datetime)；`import_batch`：`batch_no` `way`(BANK_LINK/FILE/MANUAL) `imported_at` `total` `ok_cnt` `dup_cnt` `fail_cnt` `status` `operator_id`。
3. **状态机**：`PENDING 待认领 → CLAIMED 已认领`、`PENDING → IGNORED 已忽略`、`PENDING → ABNORMAL 异常（30 天未认领，定时任务置位）`；`CLAIMED / IGNORED` 为终态，回退只能由冲销反向生成新流水记录。批次：`RUNNING → SUCCESS | PART_FAIL | FAIL`。
4. **字段级校验**：必填 6 列（流水号 / 到账日期 / 付款方 / 金额 / 收款账户 / 用途摘要）缺一即入 `fail_cnt` 并标红行；`dedup_hash = sha1(flow_no + amount_cent + recv_date)` 命中唯一键入 `dup_cnt`，不重复入池；`match_conf ≥ 80` 高置信（`.conf.hi`，「建议认领」）、`50 ≤ conf < 80` 低置信（`.conf.mid`）、`< 50` 或空为无法匹配（`.conf.no`，「无法匹配」）。
5. **按钮与交互**：银企直连「立即同步」→ 新建批次（每日 08:00 / 12:00 / 18:00 三档，展示最近同步时间与笔数）；「上传文件」→ 解析预览 + 失败行标红（模板 v3，xlsx/csv）；「手工录入」→ `data-go="v-08"`；行内「认领」→ 跳 `v-09` 并带 `flow_no`；「忽略」→ 二次确认 + 原因必填写 `IGNORED` 留痕；「批量认领」需勾选 ≥ 1 行（未勾选禁用）；「导入模板下载」描边按钮。
6. **禁止项**：不建银行账户、不读余额、不做对账（账户与余额在财务管理，本屏只读掩码）；不生成凭证；不得展示完整账号；不得出现付款 / 应付 / 报销 / 供应商；不得让未认领流水进入任何「已回款」口径。

### C8 到账登记（v-08，列表 + 新建同屏双态）

1. **组件与路由**：同一 `#v-08` 内 `.tabs` 两态 `data-scope="list" | "new"`（非弹窗、非新窗口）；列表 `.tbl` 11 列 + `.sumrow`；新建 `.fld` 四段（基本信息 / 票据信息 / 关联信息 / 附件）+ `.tbl.edit`（拆分 2 行）+ `.sumrow` + `.checklist` 6 项 + `.cols` 右侧 340px 登记口径。
2. **数据模型**：`receipt`：`no`(HK-YYYY-NNNN,PK) `recv_date`(date,必填) `customer_id`(必填) `amount_cent`(int,必填) `pay_way`(enum TRANSFER/ACPT_BANK/ACPT_COMM/CASH/OFFSET,必填) `account_masked`(char4,必填) `flow_no`(str,可空) `source`(CLAIM/MANUAL,必填) `status`(DRAFT/POSTED,必填) `claim_status`(UNCLAIMED/CLAIMED/PART_CLAIMED) `verify_status`(UNVERIFIED/PART_VERIFIED/VERIFIED) `claim_cent` `verified_cent`(int,默认 0) `bill_no` `bill_issue_date` `bill_due_date` `drawer` `acceptor` `discountable`(bool) `contract_id` `memo`；`receipt_alloc`：`receipt_no` `ar_id` `term_no` `alloc_cent`(int)；票据字段仅 `ACPT_*` 时持久化。
3. **状态机**：`DRAFT → POSTED（确认到账）`；`POSTED` 后金额不可改（改走冲销）；`claim_status`：`UNCLAIMED → PART_CLAIMED → CLAIMED`；`verify_status`：`UNVERIFIED → PART_VERIFIED → VERIFIED`；`source=MANUAL && flow_no is null` → 展示「待补流水」标记，补到流水后置 `CLAIMED`。
4. **字段级校验**：`recv_date ≤ today`；`amount_cent > 0`；`pay_way` 必填；`account_masked` 必须取自财务管理账户（只读，禁自建）；`ACPT_*` 时 `bill_no / bill_due_date / drawer / acceptor` 必填且 `bill_due_date > recv_date`；`checkAlloc(amount_cent, receipt_alloc).ok` 为真才允许「确认到账」，否则显示差额并禁用；`contract_id` 必须存在（只读引用合同管理）；附件 ≥ 1（本屏示例 1 项未通过：附件已上传）。
5. **按钮与交互**：选承兑汇票 → 票据段展开，`bill_due_date` 同步进「现金流预测标注」；拆分表输入 → 合计 / 差额 / `.checklist` 实时重算；「保存草稿」不校验合计；「确认到账」校验通过才可点，成功后生成 `receipt(POSTED)` 并进入 `v-10` 待核销池。
6. **禁止项**：到账**只生成回款单，不核销**（核销在 v-10）；不生成凭证、不开票、不算税；不改合同 / 结算金额；不出现付款 / 应付 / 报销；不展示完整账号。

### C9 到账认领（v-09，三栏核心）

1. **组件与路由**：`#v-09`，`.threecol` 三栏同屏（左 260px 流水池 / 中 `1fr` 应收候选 / 右 324px 拆分认领）；左 `.poollist .pc`，中 `.tbl.compact.dense`（8 列，`.ck` 勾选、已满额 `.lock`），右 `.tbl.xs`（4 列）+ `.sumrow` + 「确认认领」/「标记无法匹配」；底部已认领记录 `.tbl`；`.note` 说明「认领只建立关联，不改应收状态」。
2. **数据模型**：`claim`：`claim_no`(PK) `flow_no`(FK bank_flow,必填) `ar_id`(FK,必填) `term_no` `claim_cent`(int,必填,≥0) `claim_by` `claim_at` `type`(CLAIM/SPLIT)；`bank_flow.pool_status` 由 `sum(claim_cent) = amount_cent` 派生；`ar` 只读引用（`amount_cent / paid_cent / due_date / status`）。**流水 1:N 认领记录、认领记录 N:1 应收**；一笔流水可拆多笔应收（本屏 0486 → 0256 ￥224,000.00 + 0261 ￥276,000.00）。
3. **状态机**：`PENDING → PART_CLAIMED（已分配 < 到账额）→ CLAIMED（已分配 = 到账额）`；`PENDING → IGNORED`（无法匹配，原因必填）；`ar.status` **不因认领变化**（认领 ≠ 核销）；`CLAIMED` 流水如需改归属须先冲销认领记录（留痕，不物理删除）。
4. **字段级校验**：`sum(claim_cent) == flow.amount_cent`（右栏 `待分配 = 0.00`，否则「确认认领」`disabled`）；单行 `claim_cent ≥ 0`；`claim_cent > 未回款` 允许（预收）但必须提示「含预收 ￥X」而非报错；`amount_cent − paid_cent = 0` 的行不可勾选（`.lock`）；至少勾选 1 行、拆分行 ≤ 20。
5. **按钮与交互**：点左侧流水卡切换上下文（`CUR_FLOW`），中栏按该流水甲方过滤候选并预勾选高置信匹配行；勾选 → 右栏加行（未回款预填）；改右栏金额 → `已分配 / 待分配 / 占比` 实时重算，`待分配 ≠ 0` 时按钮禁用；「确认认领」→ 写 `claim` + 生成/挂接 `receipt(source=CLAIM, claim_status=CLAIMED)` + 流水置 `CLAIMED`，底部已认领记录追加；「标记无法匹配」需填原因。
6. **禁止项**：不得改 `ar.paid_cent / ar.status`（核销才改）；不得超分配（`待分配 < 0` 必须拦截）；不得跨甲方混拆（跨甲方须先登记回款单再认领）；不得删除 `claim` 记录；不出现核销 / 凭证 / 开票入口；不展示完整账号。

### C10 回款核销（v-10，列表 + 新建核销）

1. **组件与路由**：`#v-10`，`.tabs` 两态 `data-scope="list" | "new"`；列表 `.filters`（3 字段 + 查询/重置）+ `.tbl`（10 列）+ `.sumrow`；新建含 `.head-dtl` 核销头（6 项）、`.tbl.edit` 明细（8 列，可增行 / 移除）、`.sumrow`、说明 / 日期 / 核销人 / 附件 `.chip`、双按钮、右侧 340px 核销规则、底部「核销后联动」4 项。
2. **数据模型**：`writeoff`：`wo_no`(PK) `receipt_no`(FK,必填) `write_date` `write_by` `memo` `voucher_no`(回写,可空) `status`(DRAFT/POSTED)；`writeoff_line`：`wo_no` `ar_id` `term_no` `write_cent`(int,必填) `ar_amount_cent` `ar_verified_before_cent` `ar_balance_after_cent` `settled`(bool)；`receipt.verified_cent = sum(writeoff_line.write_cent where status=POSTED)`；`ar.verified_cent` 同源。
3. **状态机**：`writeoff` `DRAFT → POSTED`（`POSTED` 后只读，变更须走 C11 冲销）；`ar`：`PENDING/OVERDUE → PARTIAL → PAID`；`receipt.verify_status`：`UNVERIFIED → PART_VERIFIED → VERIFIED`（`verified_cent = amount_cent` 时）。**禁止 `POSTED → DRAFT`**。
4. **字段级校验**：逐行 `0 ≤ write_cent ≤ ar.amount_cent − ar.verified_cent`（越界 → `tr.bad` + 顶部提示「单行核销超应收余额」）；`sum(write_cent) > 0`；`sum(write_cent) ≤ receipt.amount_cent − receipt.verified_cent`（可核销）；差额 = 可核销 − 本次合计，`≠ 0` 时「提交核销」`disabled` 并显示差额；全部按分整数比较；`ar_balance_after_cent = max(0, ar_amount − ar_verified_before − write_cent)`，`settled = (raw ≤ 0)`。
5. **按钮与交互**：增行从候选池选（已满额行带 `.lock` 不可选）；移除行即时重算合计；输入 `本次核销金额` → 核销后余额、是否结清、`.sumrow`、按钮状态实时联动；「提交核销」→ 写 `writeoff(POSTED)` + `writeoff_line` + 更新 `ar.verified_cent/paid_cent/status` + `receipt.verify_status` + **回写 `voucher_no`（PZ-2026-1213，财务管理返回）** + 底部联动（应收状态 / 回款单状态 / 合同回款率 69.6%）同步刷新。
6. **禁止项**：不生成凭证、不开票、不做税（只写 `voucher_no`）；不得超可核销余额；不得修改 `POSTED` 核销单（须走冲销）；不改合同 / 结算单；不出现付款 / 应付 / 报销；不得让核销金额出现小数分误差。

### C11 核销冲销（v-11，申请 + 执行）

1. **组件与路由**：`#v-11`，`.tabs` 两态 `data-scope="list" | "new"`；列表 `.tbl`（10 列）+ `.sumrow`；执行页含 `.head-dtl` 原单信息（6 项）、`.tbl` 冲销明细（6 列）、`.sumrow`、原因下拉 + 说明、冲销日期、附件 `.chip`、「提交冲销」、`.note`、右侧 340px 冲销规则 5 条 + 「冲销留痕」3 项。
2. **数据模型**：`reversal`：`rev_no`(CX-YYYY-NNNN,PK) `origin_receipt_no`(FK,必填) `origin_wo_no` `origin_write_date` `rev_cent`(int,**负数存**,必填) `reason`(BANK_RETURN/AMOUNT_ERR/OWNER_ERR/DUP_WRITE/OTHER) `apply_by` `apply_at` `sp_no`(引用审批管理) `status` `executed_at` `voucher_red_no`；`reversal_line`：`rev_no` `ar_id` `origin_write_cent` `rev_cent`(负) `ar_balance_after_cent` `ar_status_after`。
3. **状态机**：`PENDING_APPROVAL → APPROVED → EXECUTED`、`PENDING_APPROVAL → REJECTED`；仅 `APPROVED`（`sp_no` 审批已批准）可执行；`EXECUTED` 不可撤销、不可编辑；应收回退：`PAID → PARTIAL | OVERDUE | PENDING`、`PARTIAL → OVERDUE | PENDING`（按 `paid` 与 `due_date` 重算）。
4. **字段级校验**：`|rev_cent| ≤ receipt.amount_cent − receipt.reversed_cent`（可冲销）；`|rev_cent| ≤ 对应 writeoff_line.write_cent`；跨月冲销须次月 5 日前完成（`dateDiff(期末, today) ≤ 5`，否则拦截并提示）；`reason = OTHER` 时说明必填；`sp_no` 必填且审批状态为已批准；冲销后余额 `≥ 0`。
5. **按钮与交互**：选原单 → 明细带出可冲销余额，输入本次冲销额 → 「冲销后应收余额」「应收状态回退为」实时联动（如 ￥220,000.00 → ￥224,000.00 回退为逾期）；「提交冲销」→ 生成 `reversal(rev_cent 为负)` 并关联原单号 + 回写 `ar` 状态与金额 + `receipt.reversed_cent` 累加 + 原单标「部分冲销 / 已冲销」（原单记录保留）+ 红冲凭证号回写。
6. **禁止项**：**原回款单禁止删除**（只追加负数单，`amount_cent` 不得 `UPDATE`）；不得改历史 `writeoff_line`；不生成凭证（只引用红冲号）；不得跨已结账月份倒改；不出现付款 / 应付 / 报销；不得出现印章图形。

### C12 开票回款匹配（v-12）

1. **组件与路由**：`#v-12`，`.tabs` 两态 `data-scope="list" | "diff"`；三单匹配 `.tbl`（11 列）+ `.sumrow`；差异处理 `.tbl`（9 列）+ `.sumrow`；右侧 340px 匹配规则 4 条 + `.note`（开票与红冲在财务管理）。
2. **数据模型**：`match_view`（派生视图，不落库）：`contract_no` `term_no` `ar_amount_cent` `invoiced_cent`(只读，财务) `paid_cent` `gap_cent = invoiced_cent − paid_cent` `invoice_status` `recv_status` `match_result`；`diff`：`diff_no`(CY-YYYY-NNNN,PK) `contract_no` `term_no` `diff_type`(TICKET_GT/PAY_GT) `diff_cent` `reason` `handle`(REISSUE/RED_REISSUE/ADJUST_WRITEOFF/NONE) `status`(PENDING/DONE/VOID) `operator` `created_at`。
3. **状态机**：`diff PENDING → DONE`（已处理）、`PENDING → VOID`（差异消失自动作废）；`match_result` 为计算值（一致 / 票大于款 / 款大于票 / 均未发生），**不持久化**；`invoice_status` 由 `invoiced_cent` 派生（0 未开票 / < 应收 部分开票 / = 应收 已开票）。
4. **字段级校验**：`gap_cent = invoiced_cent − paid_cent`（按分）；`|gap_cent| / ar_amount_cent > 1%` 且 `ar_amount_cent > 0` 时自动生成差异（幂等键 `contract_no + term_no + diff_type`）；`paid_cent > 0 && invoiced_cent = 0` → 「款大于票（先款后票）」必须登记备案标红；`handle = NONE` 仅在 `diff_cent = 0` 时可选。
5. **按钮与交互**：差额自动着色（`gap > 0` 铜 · 票大于款；`gap < 0` 红 · 款大于票；`= 0` 绿 · 一致）；行内「查看」→ 跳 `v-06` 合同全景（只读）；差异「处理」→ 选处理方式留痕并置 `DONE`，实际开票 / 红冲跳转财务管理不在本模块。
6. **禁止项**：**不开票、不红冲、不做税**（只引用发票号与差异登记）；不得修改 `ar` 或 `invoiced_cent`；不得出现付款 / 应付 / 报销 / 供应商；不得出现开票界面或发票打印界面；不展示完整银行账号与完整 IP。

### C13 逾期监控（v-13）

1. **组件与路由**：`<section class="view" id="v-13">`，导航 `data-group="dun"` + `data-view="v-13"`，`showView('v-13')`；`.kpis`（6 张指标卡）＋`.aging` 扩四段 `.lv4/.lvcard`（`.on/.mid/.hi`、内部 `.l1/.l2/.l3/.l4/.sw/.n`）＋`.tbl.t11.fix.compact`（12 列，`colgroup` 定宽）＋`.sumrow`＋右侧 320px `.dtl`（分级处置规则）＋`.note`；底部 Top5 `.tbl` + `.bar`。
2. **数据模型**：`ar_dun{ id:string(YS-YYYY-NNNN,PK), contract_no:string, customer_id:string, term_no:int, amount_cent:int 必填, due_date:date 必填, days:int 派生, level:enum 派生, owner_id:string 必填, last_dun_date:date, dun_cnt:int 必填默认0, status:enum }`；指标与四段汇总为派生视图，不落库。
3. **状态机**：`level` 由 `levelOf(days)` 每日 00:05 重算：`1–30 WATCH(关注) / 31–60 WARN(预警) / 61–90 SEVERE(严重) / >90 HIGH(高危)`，`days<=0` 为未逾期。`status: COLLECTING 催收中 → PROMISED 已承诺 → ESCALATING 拟升级 → LITIGATION 已转诉讼`；允许 `COLLECTING→PROMISED/ESCALATING`、`PROMISED→ESCALATING`（承诺违约）、`ESCALATING→LITIGATION`；`LITIGATION` 只读，不得回退。
4. **字段级校验**：`levelOf(d)` 为**唯一判定函数**（按自然日分段，不做人工改写）；`days = dateDiff(due_date, today)`（次日起算）；`sum(amount_cent) = 610000000`（分，即 ￥6,100,000.00）；四段期数合计 `= 12`；四段金额合计须等于逾期总额，否则表尾标红。
5. **按钮与交互**：`data-lv` 点击级别页签 → 表格按 `level` 过滤并同步 `.lvcard.on`，再点「全部」复位；行内「催收」→ `v-14` 打开/生成对应任务，「查看」→ `v-15` 时间轴；`data-go` 跳转同步面包屑。
6. **禁止项**：不出现起诉状 / 开庭 / 判决等诉讼界面（只显示「已转诉讼（引用 诉讼管理 SS-2026-0008）」）；不建风险台账（只引用 `FX-2026-0021（引用 风险管理）`）；不回写、不计算客户信用等级；不修改合同状态、不发暂停履约通知；不出现付款 / 应付 / 报销 / 工资 / 供应商；无印章与红章图样。

### C14 催收任务（v-14）

1. **组件与路由**：`#v-14`；`.filters`（逾期级别 / 责任人 / 任务状态 / 截止日期区间 / 甲方）＋`.tbl.t12.fix.compact`（12 列，生成与截止合为双行单元格）＋`.sumrow`；右侧 340px 任务处理卡（任务信息 `.head-dtl` + 处理结果单选 + 处理说明 textarea + 下次行动与日期 + 1 个 `.chip` + 「提交处理」铜色按钮 + 「转派」描边按钮 + `.note`）；底部 `.statbox` 5 格。
2. **数据模型**：`dun_task{ no:string(CS-YYYY-NNNN,PK), ar_id:string 必填, contract_no:string, customer_id:string, amount_cent:int 必填, days:int, type:enum(电话跟进/书面催收/上门拜访/高层沟通/法务函/对账确认), owner_id:string 必填, gen_date:date 必填, due_date:date 必填, status:enum, priority:enum(高/中/低), result:enum, memo:text, next_action:string, next_date:date, atts:array }`。
3. **状态机**：`PENDING 待处理 → DOING 进行中 → DONE 已完成`；`PENDING/DOING → ESCALATED 已升级`；`DONE` 终态不可回退；`ESCALATED → DOING` 仅主管可操作并留痕。**任务自动生成规则**：应收 `due_date` **次日 00:05** 由定时任务生成 CS 单，类型按级别映射——`WATCH→电话跟进`、`WARN→书面催收`、`SEVERE→催收函`、`HIGH→法务函`；幂等键 `ar_id + gen_date + type`，同日同类型不重复生成。
4. **字段级校验**：`due_date >= gen_date`；`剩余时长 = dateDiff(today, due_date)`，`<0` 显示「已逾期 N 天」标红、`=0` 显示「今日到期」标铜；`priority` 与 `level` 联动（HIGH 级别不得为「低」）；提交处理必须选 `result` 且填 `memo`（≥10 字）。
5. **按钮与交互**：列表默认按「剩余时长升序 + 优先级降序」排序；`data-task` 选中行 → 右栏卡片加载；「提交处理」写回任务状态并自动生成一条 `v-15` 催收记录（双向关联）；「转派」选人后改 `owner_id` 并留转移记录；筛选变更同步 `.sumrow` 与底部统计。
6. **禁止项**：**不发起暂停履约、不改合同状态**（严重级别只显示「催收函 + 暂停履约建议（引用 合同管理 HT-2026-0088）」）；不生成函件正文与印章；不出现付款 / 应付 / 报销 / 工资 / 供应商；不出现提成 / 奖金 / 绩效系数。

### C15 催收记录（v-15，含新建记录子屏）

1. **组件与路由**：`#v-15`，`.tabs` 两态 `data-scope="list" | "new"`；列表态 `.loggrid`（236px 应收池 `.pc` + 1fr 时间轴 `.tl`）；新建态 `.g3` 表单（关联应收只读 / 催收日期 / 催收方式 / 催收对象姓名+职务 / 对方反馈 / 客户态度 / 催收结论 / 承诺金额 / 承诺日期 / 下次跟进日期 / 2 个 `.chip`）+「保存记录」铜色按钮；底部 `.statbox` 6 格；右栏 340px 记录规则 5 条 + `.note`。
2. **数据模型**：`dun_log{ id:string(DL-YYYY-NNNN,PK), ar_id:string 必填, ts:datetime 必填, way:enum(电话/邮件/微信/上门/书面函件/会议/系统提醒), obj_name:string, obj_title:string, content:text 必填, feedback:text, attitude:enum(积极/中立/推诿/拒付), conclusion:enum(继续跟进/已承诺/需升级/建议转法务), promise_cent:int, promise_date:date, next_date:date, atts:array, operator_id:string 必填, created_at:datetime, append_of:string }`。
3. **状态机**：记录为 **append-only**：`ACTIVE`（已提交）→ 只允许新增 `SUPPLEMENT`（补充记录，`append_of` 指向原记录），不存在编辑与删除；`attitude=拒付` 触发任务 `priority` 升级；同一 `ar_id` 连续 3 条 `无人接听/未联系上` 自动置任务 `ESCALATED` 并转书面催收。
4. **字段级校验**：六项必填（时间 / 方式 / 对象 / 内容 / 客户反馈 / 下次计划），缺一不可提交；`promise_cent <= ar.amount_cent - ar.paid_cent`；`promise_date >= 催收日期`；`next_date >= 催收日期`；`conclusion=已承诺` 时 `promise_cent` 与 `promise_date` 必填；系统提醒类记录 `operator` 固定为「系统」且不可编辑。
5. **按钮与交互**：`data-logsel` 切换应收池选中项 → 时间轴与底部统计按 `ar_id` 重算（催收次数 / 最近一次 / 平均间隔 / 累计承诺 / 承诺兑现 / 逾期金额）；「新建催收记录」→ 子屏；「保存记录」写库并回写任务状态、刷新时间轴；「返回时间轴」不清空已填内容（草稿保留）。
6. **禁止项**：不修改、不删除历史记录（只可补充）；本页不新建承诺（承诺统一在 `v-16` 登记跟踪）；不写财务核销、不生成凭证；不出现付款 / 应付 / 报销 / 工资 / 供应商；不出现印章与红章。

### C16 还款承诺（v-16，含兑现登记子屏）

1. **组件与路由**：`#v-16`，`.tabs` 两态 `data-scope="list" | "fulfil"`；列表 `.tbl.t11.fix.compact`（11 列，承诺编号双行）＋`.sumrow`；兑现登记 `.head-dtl`（承诺信息只读）＋实际到账金额 / 实际到账日期 / 到账流水号 / 差额 / 兑现说明 / 1 个 `.chip` ＋「确认兑现」铜色按钮 +「标记违约」描边按钮（需填违约原因与后续动作）；右侧 340px 承诺规则 5 条 + 兑现率字段块 + `.note`。
2. **数据模型**：`promise{ no:string(CN-YYYY-NNNN,PK), ar_id:string 必填, customer_id:string, promise_cent:int 必填, promise_date:date 必填, promisor:string, way:enum(口头/书面/邮件), reg_date:date 必填, status:enum, actual_cent:int, actual_date:date, flow_no:string, gap_cent:int 派生, memo:text, break_reason:text, next_action:string, atts:array }`。
3. **状态机**：`PENDING 待兑现 → FULFILLED 已兑现 / PARTIAL 部分兑现 / BROKEN 已违约`；`PARTIAL → FULFILLED`（补足差额后）；`BROKEN` 终态，只能新建承诺重新跟踪。**承诺违约自动判定**：到期日次日 00:10 批处理把 `status=PENDING` 且 `promise_date < today` 的记录置 `BROKEN`，同时把关联任务置 `ESCALATED`、优先级升为「高」，并生成一条系统催收记录。
4. **字段级校验**：`promise_cent <= ar.amount_cent - ar.paid_cent`（不得超应收余额）；`promise_date >= reg_date`；有效期默认 **30 天**（`promise_date - reg_date <= 30`，超出需说明）；同一 `ar_id` 最多存在 1 个有效承诺（部分唯一索引 `where status in ('PENDING','PARTIAL')`）；`actual_cent <= promise_cent`；`gap_cent = promise_cent - actual_cent`。
5. **按钮与交互**：列表「兑现登记」→ 子屏并带出承诺信息；输入实际到账金额自动算差额（`#pfAmt` → `#pfDiff`）；「确认兑现」置 `FULFILLED/PARTIAL` 并刷新兑现率；「标记违约」必须填原因与后续动作，置 `BROKEN` 并升级；`data-prom` 切换行、`data-default2` 快捷筛「今日到期 / 已违约」。
6. **禁止项**：**承诺登记不改变应收状态**（真实到账仍走 `v-08` 到账登记 / `v-10` 核销）；本页不做账务处理、不生成凭证；不得出现付款 / 应付 / 报销 / 工资 / 供应商；不出现提成 / 奖金 / 绩效系数；无印章图形。

### C17 催收函件（v-17）

1. **组件与路由**：`#v-17`；`.tbl.t11.fix.compact`（11 列，函件编号双行）＋`.sumrow`＋底部 `.footbar`（导出函件台账 / 查看催收记录）；右侧 340px 函件详情（编号 / 类型 / 关联应收 / 甲方 / 金额 / 应收日期 / 逾期天数 / 生成日期 / 发出方式 / 签收状态 / 函件文件 `.chip` / 模板版本 / 经办人）＋「重新发送」「登记签收」描边按钮＋`.note`；`.statbox` 5 格月度统计。
2. **数据模型**：`letter{ no:string(CJ-YYYY-NNNN,PK), type:enum(催款函/对账函/律师函建议/付款提醒), ar_id:string 必填, contract_no:string, customer_id:string, amount_cent:int 必填, gen_date:date 必填, way:enum(邮寄/邮件/当面送达), send_date:date, sign_status:enum, signer:string, file_name:string, tpl_ver:string, operator_id:string, memo:text }`。
3. **状态机**：`DRAFT 未发出 → SENT 已发出 → SIGNED 已签收`；`SENT → RETURNED 已退回`；`RETURNED → SENT`（重新发送，累加 `resend_cnt` 并保留退回原因）。`SIGNED` 终态。
4. **字段级校验**：`send_date >= gen_date`；`SENT/SIGNED/RETURNED` 三者 `send_date` 必填；`RETURNED` 必须填 `memo`（退回原因，如「地址错误」）；`SIGNED` 必填 `signer`；签收率 `= SIGNED / (SIGNED + 未签收)`，分母不含退回与未发出。
5. **按钮与交互**：`data-ltr` 选中行 → 右栏详情；`data-sign` 置「已签收」后**月度统计同步**（已签收 +1、未签收 −1、签收率重算）；`data-resend` 走 `RETURNED/DRAFT → SENT` 并刷新行状态；附件仅展示文件名 `.chip`（如 `CJ-2026-0031.pdf`），点击为下载占位。
6. **禁止项**：**函件只呈现编号、名称与状态**；**不渲染印章、红章、盖章效果，不生成函件正文与 PDF**（正文与用章由对应外部流程处理）；不出现律师函正文与诉讼界面；不出现付款 / 应付 / 报销 / 工资 / 供应商；不展示完整银行账号与完整 IP。

### C18 坏账认定（v-18，含认定表单子屏）

1. **组件与路由**：`#v-18`，`.tabs` 两态 `data-scope="list" | "form"`；列表 `.tbl.t12.fix.compact`（13 列，认定编号与审批单双行）＋`.sumrow`；认定表单（关联应收只读 / 逾期天数 / 逾期金额 / 已催收次数与最近催收 / 认定类型 / 认定金额 / 认定原因多选+说明 / 依据清单 `.checklist` 5 项 / 后续追索安排 / 3 个 `.chip` /「提交认定」铜色按钮）；右侧 340px 坏账规则 5 条 + 坏账统计 + `.note`；底部 `.footbar` 导出坏账明细 + `.note`。
2. **数据模型**：`bad_debt{ no:string(HZ-YYYY-NNNN,PK), ar_id:string 必填, contract_no:string, customer_id:string, amount_cent:int 必填, days:int 必填, type:enum(部分坏账/全额坏账/暂缓认定), bad_cent:int, reason_codes:array(客户失联/经营异常/已破产/司法执行未果/金额过小成本不经济/其他), reason_text:text, dun_cnt:int 必填, applicant_id:string, apply_date:date, sp_no:string(审批管理), status:enum, checks:array[5], track_plan:enum(继续追索/委托第三方/转诉讼/放弃追索), atts:array }`。
3. **状态机**：`PENDING 待审批 → APPROVED 已批准 → RECOGNIZED 已认定`；`PENDING → REJECTED 已驳回`（可修改后重新提交）；审批动作全部在审批引擎完成，本模块只读 `sp_no` 与结果；`RECOGNIZED` 终态，不提供撤销（追回走冲销回退）。
4. **字段级校验**：**坏账认定依据校验函数** `badCheck(checks)`：`checks.length === 5 && checks.every(c => c.ok)` 为 `true` 才允许提交，否则「提交认定」`disabled` 并在 `#bfFlag` 列出未通过项（本原型缺「法务意见」）。5 项为：① 催收记录 ≥ 3 次 ② 客户失联或经营异常证明 ③ 法务意见 ④ 诉讼结果或执行裁定（如已诉讼）⑤ 管理层确认。另：`days >= 180` 方可申请；`type=部分坏账` 时 `0 < bad_cent < amount_cent`；`type=全额坏账` 时 `bad_cent = amount_cent`。
5. **按钮与交互**：`data-badsel` 行「查看」→ 表单态带出数据；`data-ck` 勾选依据项实时联动按钮可用性与 `#bfFlag` 文案；「提交认定」写 `PENDING` 并生成审批单引用（`SP-2026-0102`）；认定通过后**应收状态联动**：`ar.status = BAD`、从逾期口径剔除、`bad_cent` 计入坏账，保留 3 年追索权。
6. **禁止项**：**坏账只做业务认定，不生成凭证、不做账务核销**（核销在财务管理）；**不得出现付款与报销**；不出现诉讼界面（只引用 `SS-2026-0008`）与风险台账（只引用 `FX-2026-0021`）；不修改合同状态；不出现供应商 / 工资；无印章与红章图样。

### C19 客户对账单（v-19）

1. **组件与路由**：`<section class="view" id="v-19">`（rpt 组默认视图，`data-group="rpt"` 首项 `.on`）；`.pagehead`＋`.cols`（主区 `.stack` + 右侧 340px 规则栏）；生成区 `.card>.cb` 四字段栅格（甲方 `#cnCust` / 期间双输入 / 维度 `#cnDim` / 「生成对账单」`#cnGen` `.btn.pri`）；对账单 `.head-dtl` 汇总四格（`#cnAr` `#cnPaid` `#cnLeft`）＋`.tbl.compact.dense.t11.fix`（11 列，百分比 `colgroup`，`#cnBody` / `#cnSum`）＋差异说明区（`.g3` 四字段）＋对账结论（状态 / 确认人 / 确认日期 / 异议说明 / `.att` 两个 `.chip`）；底部 `.footbar`：「发送对账」`#cnSend` 描边 +「登记客户确认」`#cnConfirm` 铜色 + `.note`。
2. **数据模型**：`cn_stmt{ id:string(PK), customer_id:string 必填(KH-2024-0007), period_from:date 必填, period_to:date 必填, dim:enum(CONTRACT/PERIOD) 必填, open_cent:int 必填, ar_cent:int 必填, paid_cent:int 必填, left_cent:int 必填, my_total_cent:int 必填, cust_total_cent:int 必填, diff_cent:int 必填, diff_reason:text(非零必填), status:enum, confirm_by:string, confirm_date:date, objection:text, atts:array[{name,url}], gen_at:datetime }`；明细 `cn_line{ seq:int, contract_no:string 必填, term:int 必填, due_date:date 必填, due_cent:int 必填, paid_cent:int, left_cent:int, invoice_no:string(FP-，财务管理只读), recv_date:date, days:int, status:enum }`。
3. **状态机**：`DRAFT 未生成/未发送 → SENT 已发送待确认 → CONFIRMED 已确认 → ARCHIVED 已归档`；`SENT → OBJECTED 有异议`，`OBJECTED → SENT`（修订后重发，`version +1`）；`CONFIRMED` 才可归档，归档后同客户同期间旧版本置 `VOID`。允许转移：`DRAFT→SENT`、`SENT→CONFIRMED|OBJECTED`、`OBJECTED→SENT`、`CONFIRMED→ARCHIVED`；`ARCHIVED` 终态。
4. **字段级校验**：**对账单汇总与明细一致性校验函数** `cnCheck(lines)`：`sumBy(lines,'due') === ar_cent && sumBy(lines,'paid') === paid_cent && (ar_cent - paid_cent) === left_cent && open_cent + ar_cent - paid_cent === left_cent`，任一不成立则该行标红并禁止「发送对账」；`my_total_cent = ar_cent`、`cust_total_cent` 可填、`diff_cent = my_total_cent − cust_total_cent`，`diff_cent !== 0` 时 `diff_reason` 必填且不得为空串；`period_from <= period_to` 且期间不与同客户已 `CONFIRMED` 的对账单重叠；`status ∈ {SENT,CONFIRMED,OBJECTED}` 时 `atts.length >= 1`；`CONFIRMED` 必填 `confirm_by` 与 `confirm_date`；异议回复时限 7 日（`confirm_date` 超期则 `days` 标红）。
5. **按钮与交互**：`#cnGen` 按客户 + 期间 + 维度重算四格与 8 行明细（汇总与表尾同步刷新，`#genStamp` 显示生成时间）；`#cnSend` 置 `SENT` 并生成附件 `对账单 v1.pdf`；`#cnConfirm` 置 `CONFIRMED` 并写入确认人与日期；行点击「查看」展开该期到账流水（下钻至本模块回款台账）；确认后该客户本期应收不再进入催收列表，除非再次逾期（逾期由 `dateDiff` 重新判定）。
6. **禁止项**：**不得开具发票、不得修改发票号**（发票号只读引用 `FP-` 财务管理）；**不得生成凭证、不做账**；不出现付款 / 应付 / 报销 / 工资 / 供应商；不出现印章与红章图样；不对客户做信用评分（信用等级在客户管理）。

### C20 内部对账（v-20，业务账 + 差异明细双页签）

1. **组件与路由**：`#v-20`；`[data-tabscope]` + `.tabs` 两页签 `data-tab="list" | "new"`（正文 `data-scope="list" | "new"`）；业务账页 `.filters`（期间范围 `#irRange` / 对账状态 `#irStatus` / 查询 `#irQuery` 重置 `#irReset`）＋`.tbl.compact.dense.t11.fix`（`#irBody` / `#irSum`）；差异明细页 `.tbl.compact.dense.t11.fix`（`#diffBody`）；右侧 340px 对账规则 5 条 + `.note`。
2. **数据模型**：`ir_month{ period:string(YYYY-MM,PK) 必填, biz_paid_cent:int 必填（本模块回款台账）, fin_voucher_cent:int 必填（财务管理凭证额，只读）, diff_cent:int 计算, diff_cnt:int 计算, reason_cat:enum(—/手续费/跨期/凭证未生成/重复记账/账户错记), status:enum(平/有差异/待核查) }`；`ir_diff{ no:string(CY-YYYY-NNNN,PK) 必填, period:string 必填, recv_no:string(HK-/LS-, 必填), biz_cent:int 必填, fin_cent:int 必填, diff_cent:int 计算, type:enum(手续费/跨期/凭证未生成/重复记账/账户错记) 必填, owner_id:string 必填, handle_status:enum(待处理/处理中/已平账), over_days:int 计算 }`。
3. **状态机**：月度 `平 / 有差异 / 待核查` —— `待核查 → 平`（差异全部 `已平账`）或 `待核查 → 有差异`（存在未平差异）；差异单 `待处理 → 处理中 → 已平账`，`已平账` 终态，不允许删除（重开需新建差异单并关联原单）。超 5 个工作日未处理 → 行标红并升级至财务主管。
4. **字段级校验**：**业务账与财务账比对的数据来源字段**：业务侧取 `ir_month.biz_paid_cent`（= 本模块回款台账 `recv.paid_cent` 按月汇总，仅统计已核销），财务侧取 `ir_month.fin_voucher_cent`（= 财务管理按 `recv_no` 回写的凭证金额汇总，只读，本模块不写入）；`diff_cent = biz_paid_cent − fin_voucher_cent`，`diff_cnt = count(ir_diff where period=period && handle_status<>'已平账')`；表尾 `Σbiz / Σfin / Σdiff / Σcnt` 必须逐项等于逐期求和（筛选期间后重算）；`diff_cent !== 0` 时 `reason_cat !== '—'`；差异单 `diff_cent = biz_cent − fin_cent` 且 `diff_cent !== 0`；`type=凭证未生成` 时 `fin_cent` 必须为 0；差异单 `period` 必须存在于 `ir_month`。
5. **按钮与交互**：`#irQuery` 按期间范围 + 状态过滤后**重算表尾差额与差异笔数**；页签「差异明细」`goTab` 切换；行「查看差异」跳差异页并按 `period` 预筛；差异单「处理」置 `处理中`，录入处理说明与关联凭证号后置 `已平账`，月度状态自动回写；`.note` 常驻说明「本模块只做比对与差异登记」。
6. **禁止项**：**不得生成凭证、不得做总账调整、不得红冲**（全部在财务管理）；不展示科目、借贷方向、余额表；不出现付款 / 应付 / 报销 / 工资 / 供应商；不得把差异金额直接改写业务台账金额（只登记差异，不改原单）。

### C21 回款分析（v-21，四段可下钻）

1. **组件与路由**：`#v-21`；`.pagehead`（`chip 可下钻 甲方 / 类型 / 方式`）；`.kpis` 6 张（回款率 / 逾期率 / 平均回款周期 / 对计划完成率 / 承兑占比 / 坏账率，前两张带 `data-drill="rate" | "od"`）；`.cols` 主区 `.stack`＝① 按甲方 Top8 表（`.tbl.compact.dense.t11.fix`，含 `.pbar` 回款率条）② 按合同类型 5 行表 ③ 按回款方式 4 行表 + `.split2` 右侧纯 CSS 环形（`--p:90.6`，2.21 环形组件）④ 12 月双色柱（2.24 `.bars`/`.bcol`）+ `.trendnote` 峰值 / 谷值标注；下钻面板 `.drill`；右侧 340px 关键结论 4 条 + `.note`；底部 `.footbar`「导出分析报表」描边按钮。
2. **数据模型**：`an_kpi{ key:enum(PAY_RATE/OD_RATE/CYCLE/PLAN_RATE/ACCEPT_RATE/BAD_RATE), value:number, num_cent:int, den_cent:int }`；`an_cust{ customer_id, contract_cent:int, ar_cent:int, paid_cent:int, rate:number, od_cent:int, cycle_days:int }`；`an_type{ type:enum(施工图审图/结构优化/过程咨询/结果优化/组合服务), contract_cent, paid_cent, rate }`；`an_way{ way:enum(银行转账/承兑汇票/抵扣/现金), amount_cent, cnt:int, ratio:number }`；`an_trend{ month:string, paid_cent:int, od_cent:int }`。
3. **状态机**：只读分析，不落业务状态；视图内仅两个交互态：`展开下钻 / 收起下钻`（`.kpi[data-drill]` 与「点击行下钻」共享同一 `renderDrill(key,name)` 渲染器，同一时刻只展开一个）。
4. **字段级校验**：`Σan_type.contract_cent = 42,860,000.00`、`Σan_type.paid_cent = 24,120,000.00`；`Σan_way.amount_cent = 24,120,000.00` 且 `Σan_way.ratio = 100%`；`rate = paid_cent / ar_cent`（一位小数，与台账 `pctOf` 同源）；`cycle_days` 无到账记录时为 `—` 而非 0；`an_trend` 12 组 `paid + od` 与月度台账一致；Top8 表尾标注「占全年应收 95.3%」，不强行等于全年口径。
5. **按钮与交互**：点击指标卡「回款率 / 逾期率」展开 `.drill` 构成明细（分子分母 + 分项）；点击甲方行、类型行、方式行分别下钻到该类合同 / 该方式回款清单（只展示构成金额与笔数，不改台账）；「导出分析报表」为占位按钮（导出走审批，不在原型内落文件）。
6. **禁止项**：不出现凭证 / 总账 / 报表模板设计；不出现付款 / 应付 / 报销 / 工资 / 供应商；不做信用评分与客户画像；不出现提成、奖金、绩效系数；不得只给一张图——四件套（指标卡 + 明细表 + 纯 CSS 图形 + 下钻）缺一不可。

### C22 回款预测（v-22，概率加权）

1. **组件与路由**：`#v-22`；`.pagehead`（基准日 2026-12-13）；`.kpis` 5 张（30/60/90 天、已承诺、可信度加权）；`.cols3` 主区 `.stack`＝预测明细 `.tbl.compact.dense.t11.fix`（`#fcBody` / `#fcSum`，概率筛选 `#fcProb`）+ `.fc-calc` 算式行；右侧 340px 预测模型 5 条 + `.note`；底部 `.footbar`「导出预测表」描边 + `.note`。
2. **数据模型**：`fc_row{ contract_no:string 必填, customer:string 必填, term:int 必填, amount_cent:int 必填, due_date:date 必填, status:enum(未到期/逾期) 计算, days:int 计算, prob:number 必填, weighted_cent:int 计算, basis:enum(计划/已承诺/催收中) 必填, owner_id:string 必填 }`；参数 `forecast_prob{ not_due:0.90, od_1_30:0.70, od_31_60:0.50, od_61_90:0.30, od_90p:0.15, promise_factor:0.60 }`。
3. **状态机**：只读预测，不落业务状态；行状态由基准日与 `due_date` 计算（`dateDiff(BASE,due_date) < 0 → 未到期`，否则 `逾期`）；概率档由账龄自动映射，人工不得在行上改概率（改参数须走配置中心审批）。
4. **字段级校验**：**预测加权计算函数** `fcWeighted(row) = Math.round(row.amount_cent * row.prob)`，`Σweighted_cent = Σ(amount_cent × prob)`；`prob` 取值只能来自 `forecast_prob` 六个档位；`Σamount_cent = 12,640,000.00`（= 未到期口径）、`Σweighted_cent = 10,124,000.00`（综合兑现率 80.1%）；`basis=已承诺` 时 `prob = promise_factor`（60%）；承兑汇票按 `due_date`（票据到期日）计入，不按到账日。**参数存储位置**：配置中心 `forecast.prob` 表（`key` / `value` / `effective_from` / `approved_by`），原型以顶部注释常量 `PROB` 模拟，页面不提供直接编辑入口。
5. **按钮与交互**：`#fcProb` 按概率档筛选后**加权合计与综合兑现率实时重算**，每行「加权金额」列显示两行算式（上行 `1,050,000 × 70%`，下行 `= ￥735,000.00`）；表尾 `.sumrow` 显示应收合计 / 加权合计 / 综合兑现率；「导出预测表」占位按钮。
6. **禁止项**：**预测不得作为考核依据**（须在页面 `.note` 明示）；不生成凭证、不调整台账；不出现付款 / 应付 / 报销 / 工资 / 供应商；不出现提成与奖金；不得给出无算式的汇总数字（每个加权金额必须可展开为「金额 × 概率」）。

### C23 回款考核（v-23，只出完成率与排名）

1. **组件与路由**：`#v-23`；`.pagehead`（`chip 本期`）；`.filters` 四列（期间 `#ksRange` / 部门 `#ksDept` / 责任人 `#ksOwner` / 查询 `#ksQuery` 重置 `#ksReset`）；`.cols3` 主区 `.stack`＝责任人表 `.tbl.compact.dense.t11.fix`（11 列，`#ksBody` / `#ksSum`）+ 部门汇总 4 行小表（`.pbar` 完成率条）；右侧 340px 考核规则 5 条 + `.note`；底部 `.note`（考核结果可导出，导出须审批）。
2. **数据模型**：`ks_row{ owner_id:string 必填, dept:string 必填, contract_cnt:int 必填, plan_cent:int 必填（本期应收计划）, paid_cent:int 必填（已核销）, rate:number 计算, od_cent:int, od_rate:number 计算, cycle_days:int, rank:int 计算, grade:enum(优/良/合格/待改进) 计算 }`；`ks_dept{ dept, plan_cent, paid_cent, rate }`；阈值常量 `GRADE = {优:95, 良:85, 合格:75}`。
3. **状态机**：只读统计，不落考核状态；排序态固定为「完成率降序」，并列时按 `od_rate` 升序再按 `cycle_days` 升序；筛选变更即重排、重算排名与部门汇总。
4. **字段级校验**：`rate = paid_cent / plan_cent`；**考核评级函数** `gradeOf(rate) = rate >= 95 ? '优' : rate >= 85 ? '良' : rate >= 75 ? '合格' : '待改进'`（评级只决定标签颜色，不产生任何金额）；`rank` 由排序后序号生成、连续不跳号；`plan_cent = 0` 时 `rate` 显示 `—`、评级显示 `—`、不参与排名；表尾 `Σplan_cent / Σpaid_cent / Σpaid/Σplan / Σod_cent` 必须等于页内行求和；部门 4 行合计必须等于表尾。
5. **按钮与交互**：`#ksQuery` 过滤后重算排名、评级与部门汇总；行内不提供任何「计算奖金 / 折算金额 / 生成提成」入口；「导出」仅占位（导出须审批，页面只提示）。
6. **禁止项**：**考核不得计算奖惩金额**（不出现提成、奖金、绩效系数、金额折算、奖惩建议）；不出现工资 / 报销 / 付款 / 应付 / 供应商；不引用人事绩效结果、不写回薪酬；不生成凭证。

### C24 代付与关联方（v-24，登记 + 确认子屏）

1. **组件与路由**：`#v-24`；`[data-tabscope]` 两页签 `data-tab="list" | "new"`（代付登记 / 代付确认，正文 `data-scope="list" | "new"`）；登记页 `.tbl.compact.dense.t12.fix`（12 列，`#dfpBody`，编号 `twoId` 双行、关联应收 `arHtml` 双行）；确认页表单（关联应收只读 / 合同甲方 / 实际付款方 / 付款方类型 / 代付金额 / 到账流水·回款单 / 代付原因 / `.checklist` 4 项 / 确认结论 / 说明 / 1 个 `.chip`）+「提交确认」`#dcSubmit` `.btn.pri`；右侧 340px 代付规则 5 条 + `.note`。
2. **数据模型**：`df_pay{ no:string(DF-YYYY-NNNN,PK) 必填, ar_id:string 必填, contract_no:string 必填, contract_party:string 必填（合同甲方，只读）, payer_name:string 必填（实际付款方）, payer_type:enum(甲方本部/甲方关联方/甲方指定第三方/个人/其他) 必填, reason:text 必填, amount_cent:int 必填, recv_date:date 必填, recv_no:string(HK-/LS-) 必填, letter_att:string（代付确认函）, status:enum(待确认/已确认/已拒绝), reject_reason:text, confirm_by:string, confirm_date:date, checks:array[4] }`。
3. **状态机**：`待确认 → 已确认`；`待确认 → 已拒绝`（必填 `reject_reason`）；`已确认` 才可核销；`已拒绝` 终态，重新登记须新建编号并关联原单；`已确认` 不允许改付款方（变更须新建代付并冲销原记录）。允许转移：`待确认→已确认|已拒绝`，其余禁止。
4. **字段级校验**：**代付唯一性约束** `UNIQUE(ar_id, recv_no)` + `UNIQUE(recv_no)`（同一笔到账流水只能登记一次代付，防止重复核销同一笔款）；`payer_type=个人` 时 `letter_att` 必填（须甲方书面委托）；`payer_name !== '某某'`/非空且 `payer_type !== '甲方本部'` 时必须有 `reason`；`amount_cent` 必须等于该期未回金额或到账金额（不得超付）；**确认依据 4 项** `dcCheck(checks)`：`checks.length === 4 && checks.every(c => c.ok)`，未齐时「提交确认」`disabled` 并列出未通过项（原型缺「代付确认函已上传」）；`contract_party` 只读、不得被 `payer_name` 覆盖。
5. **按钮与交互**：行「查看」→ 确认页带出只读字段与 4 项依据（未通过项标红）；`.checklist` 勾选联动按钮可用性；「提交确认」置 `已确认` 并回写回款单付款人字段；「已拒绝」需填原因（原型 DF-2026-0004 因「无委托付款证明」拒绝）；代付确认只改变付款人记录，应收归属仍为合同甲方。
6. **禁止项**：**不得改变应收归属**（甲方仍是合同甲方）；**不得生成凭证、不做账**（关联方交易信息在财务管理备案，本模块只写备注）；不出现付款申请 / 应付 / 报销 / 工资 / 供应商；不出现印章图形；不展示完整银行账号（用 `****8821`）与完整 IP（`maskIp`）。

### C25 配置中心（v-25，四页签）

1. **组件与路由**：`#v-25`；`[data-tabscope]` 四页签 `data-tab="rule" | "prob" | "field" | "dict"`（正文 `data-scope` 同名）；规则页 `.tbl.compact`（`#cfgRuleBody`，6 列：规则项 / 规则值 / 适用范围 / 是否强制 / 状态 / 操作）+ `.cfgv .cin`（可配）/ `.forcev` + `lockIco()`（强制）；预测页 `.tbl`（`#cfgProbBody`）；字段页 `.tbl.compact.dense`（`#cfgFieldBody`，8 列）；字典页 `.tbl`（`#cfgDictBody`，`rowspan` 合并字典类型）；右侧 340px `.tl`（`#cfgLog` 变更记录）+ `.note`；页头 chip `#cfgChgN`（本次变更数）。
2. **数据模型**：`cfg_rule{ id:uuid PK, key:string 必填, name:string 必填, value:string 必填, unit:string, scope:string 必填, must:boolean 必填, status:enum(生效/停用) 必填, rule_version:int 必填 }`；`cfg_prob{ key:string 必填, label:string 必填, prob:int 必填（0–100）, memo:string, status:enum 必填 }`；`cfg_field{ field_key:string 必填, label:string 必填, data_type:enum(文本/整数/金额（分）/日期/字典/引用/账号（脱敏）/引用（只读）) 必填, required:boolean 必填, editable:boolean 必填, position:string 必填, status:enum 必填 }`；`cfg_dict{ dict_type:string 必填, item_name:string 必填, code:string 必填（UNIQUE(dict_type,code)）, sort:int 必填, status:enum 必填 }`；`cfg_change{ id:uuid PK, changed_at:datetime 必填, operator_id:string 必填, target:enum(规则/预测参数/字段/字典) 必填, key:string 必填, before:string, after:string, effect_scope:string 必填（默认「仅新数据生效」）}`；金额类字段统一 `*_cent int`。
3. **状态机**：规则 / 字典项 `生效 ⇄ 停用`（停用不影响历史，仅不再用于新单）；配置项本身无删除态，`must = true` 的 7 项**不可迁移**（只能查看）；`cfg_change` 只追加，无更新 / 删除。
4. **字段级校验**：`prob BETWEEN 0 AND 100` 且为整数；`计划比例合计 = 100`、`计划金额合计 = 合同额`、`核销后推送凭证 = 是`、`坏账申请门槛 ≥ 180 天`、`坏账最少催收次数 ≥ 3` 为强制项，`editable = false`；`sum(plan_term.pct) = 100` 与 `sum(plan_term.amount_cent) = contract.amount_cent` 在编制时复用同参数；字段页 `bank_acct / invoice_no / voucher_no` 恒 `editable = false`（只读）；`required = true` 的 8 个字段在后端做 NOT NULL；字典编码 `^[A-Z][A-Z_]{1,15}$` 且 `UNIQUE(dict_type, code)`。
5. **按钮与交互**：`.cin` 失焦 `change` → 值变化时追加一条 `cfg_change`（时间 / 变更人王敏 / 变更项 / `旧值 → 新值`）、`#cfgChgN` 自增、`.tl` 顶部插入并保留 6 条；「编辑」链接聚焦对应输入框；强制项无编辑入口（锁 + 「仅查看」+ `title` 悬浮全值）；页签切换用 `goTab`，不重渲染数据。
6. **禁止项**：**不得删除或改写历史口径**（配置变更仅对新数据生效，历史单据按 `rule_version` 复算）；不得修改强制项；不出现「新增 / 删除」按钮；不得在本页建角色、改菜单、改凭证规则；不出现付款 / 应付 / 报销 / 工资 / 供应商；不得展示完整银行账号。

### C26 回款权限（v-26，三段四态）

1. **组件与路由**：`#v-26`；左 260px `.rolelist`（`#roleList`，10 个 `.rolecard`，当前 `回款专员` 高亮 + `.tag.brass`「当前」）；右侧四段：① `.srcgrid .srcopt`（`#scopeGrid` 5 选 1 单选）② `.tbl.compact`（`#permBody`，14 行交叉表：操作 / 勾选 / 对象 / 规则说明）③ `.tbl.compact.dense`（`#fpermBody`，8 敏感字段 × 3 角色，格内 `.permcell select` 四态）④ 共享与脱敏规则字段块（`.dtl` 五格）；底部 `.note`。
2. **数据模型**：`role_ref{ role_code:string PK, role_name:string 必填, source:string 必填（固定 `系统管理`）, data_scope:enum(全部回款/本部门回款/本人负责回款/本人参与回款/指定合同) 必填 }`（**只读引用，本模块不新增角色**）；`recv_permission{ role_code:string 必填, op_code:string 必填, granted:boolean 必填, disabled:boolean 必填（DELETE 恒 true）, UNIQUE(role_code, op_code) }`；`field_permission{ role_code:string 必填, field_key:string 必填, state:enum(可见/可编辑/脱敏/隐藏) 必填, UNIQUE(role_code, field_key) }`；`mask_policy{ bank_keep_tail:int 必填（4）, amount_threshold_cent:int 必填（100000000）, export_approve_rows:int 必填（500）}`。
3. **状态机**：字段权限四态 `可见 ⇄ 可编辑 ⇄ 脱敏 ⇄ 隐藏` 可互转，但受闸门约束：`GATE[field] = 操作码`（`bank_acct_full / voucher_no / payer_name → VIEW_RECV`、`paid_cent → CLAIM`、`cust_contact / overdue_cent → VIEW_AR`、`promise_cent → PROMISE`、`bad_cent → BAD`），对应操作未勾选时该格**强制 `隐藏` 并灰化**；操作权限 `勾选 ⇄ 取消`，`DELETE` 不可勾选；数据范围 5 档单选互斥。
4. **字段级校验**：四态判定优先级 **`隐藏 > 脱敏 > 可见`**，`可编辑` 单独判定且须先满足可见；`收款账户全号` 对回款专员 `脱敏`、对普通员工 `隐藏`；`到账金额` 对普通员工 `脱敏`；`代付方` 对普通员工 `隐藏`；未授权格渲染 `• • • •` + 锁；银行账号脱敏规则固定「保留后 4 位」（`****8821`）；金额脱敏阈值 `≥ ￥1,000,000.00` 显示为区间；导出 `≥ 500` 行须审批。
5. **按钮与交互**：点击角色卡 → 重渲染数据范围选中态、14 项矩阵、8×3 四态表；勾选 / 取消操作 → 立即重算 `GATE` 并启用或灰化对应字段格（未勾选 `申请坏账` → `坏账金额` 对回款专员变 `• • • •`）；四态下拉可逐格修改；数据范围单选即时生效；所有改动写日志。
6. **禁止项**：**不得在本模块建角色 / 改角色定义 / 改角色继承**（角色在系统管理，本页只引用）；不得开放「删除回款」；不得展示完整银行账号；不出现付款 / 应付 / 报销 / 工资 / 供应商；不出现提成 / 奖金 / 绩效系数；不出现印章图形。

### C27 提醒与待办（v-27，两页签）

1. **组件与路由**：`#v-27`；`[data-tabscope]` 两页签 `data-tab="rule" | "todo"`（提醒规则 / 我的待办）；规则页 `.tbl.compact.dense`（`#remBody`，8 列：规则编号 / 规则名称 / 触发条件 / 提醒对象 / 提前量 / 提醒方式（`.wrap2`）/ 状态 / 操作）；待办页 `.tbl.compact.dense`（`#todoBody`，7 列）行状态 `.draft`（今日到期，铜）/ `.over`（已逾期，红）；右侧 340px 提醒设置卡（`.opts` 渠道多选 + 免打扰时段 + 合并推送开关 + 每日汇总时间）+ `#remSave` `.btn.pri` + `#remFlag` + `.note`。
2. **数据模型**：`reminder_rule{ code:string PK（R-01…R-10）必填, name:string 必填, trigger_expr:string 必填（如 `due_date - 7d`）, targets:array[string] 必填, lead_time:string 必填, channels:array[enum(站内/待办/邮件/企业微信)] 必填, enabled:boolean 必填, updated_at:datetime }`；`todo_item{ id:uuid PK, todo_type:enum(认领流水/核销/催收/承诺兑现/对账/坏账审批/差异处理) 必填, ref_no:string 必填, due_at:datetime 必填, left_text:string（派生，不落库）, priority:enum(高/中/低) 必填, status:enum(待处理/进行中/已逾期/已完成) 必填, target_view:string 必填 }`；`reminder_pref{ user_id:string PK, channels:array 必填, quiet_from:time 必填（22:00）, quiet_to:time 必填（08:00）, merge_push:boolean 必填, daily_digest_at:time 必填（08:30）}`。
3. **状态机**：`todo_item`：`待处理 → 进行中 → 已完成`；`待处理 / 进行中 → 已逾期`（`now > due_at` 且未完成时由定时任务置位，为**派生展示态**，可随完成回落到 `已完成`）；`已逾期` 不可回到 `待处理`（须先处理再完成）；`reminder_rule`：`启用 ⇄ 停用`，停用后不再产生新提醒，历史提醒与待办保持。
4. **字段级校验**：`channels` 至少 1 项且 `quiet_from < quiet_to`（跨零点按 22:00–08:00 合法处理）；`lead_time` 必须可解析为「前 N 天 / 次日 / 满 N 天 / 每月 N 日」之一；`priority = 高` 时 `due_at` 必填且不得为空；`left_text` 由 `dateDiff(today, due_at)` 实时派生（今日到期 / 剩余 N 天 / 已逾期 N 天），禁止人工录入；`ref_no` 必须能在对应业务表（`LS-` / `HK-` / `YS-` / `CY-` / `HZ-`）中查到。
5. **按钮与交互**：规则行「编辑」展开该条（时间 / 对象 / 渠道可调）；待办行「去处理」按 `target_view` 跳转（认领 → `v-09`、核销 → `v-10`、催收 → `v-14`、对账 → `v-19`、差异 → `v-20`、承诺 → `v-16`、坏账 → `v-18`）；渠道多选与免打扰可改，「保存」后 `#remFlag` 显示「已保存 · N 个渠道 · 免打扰 22:00–08:00」。
6. **禁止项**：**提醒不得改变业务状态**（只发消息，不自动认领 / 不自动核销 / 不自动催收）；提醒规则不得写死（时间、对象、渠道必须可配且可见）；不出现「删除提醒 / 删除待办」按钮；不出现付款 / 应付 / 报销 / 工资 / 供应商；不展示完整手机号（`maskPhone`）与完整银行账号。

### C28 操作日志（v-28）

1. **组件与路由**：`#v-28`；`.kpi`×4（今日操作 / 回款新增 / 核销 / 导出）+ `.filters`（时间范围 / 操作人 / 操作类型 / 合同编号 / 结果，`#lgRange #lgUser #lgType #lgRes`）+ `.tbl.compact.dense.t12`（`#logBody`，8 列）+ 导出记录小表（`#expBody`，5 列）+ 右侧 340px `.tl`（`#auditTl` 关键变更审计 4 条）+ `.note`；表头计数 `#lgCnt`。
2. **数据模型**：`audit_log{ id:bigint PK, occurred_at:datetime 必填（索引）, operator_id:string 必填, operator_name:string 必填, role_name:string 必填, action:enum(查看应收/新建回款/认领/核销/冲销/登记催收/登记承诺/发出函件/申请坏账/对账确认/导出/配置变更/提醒) 必填, object_no:string 必填, change_summary:text 必填（含变更前后值）, ip_masked:string 必填, result:enum(成功/失败) 必填, fail_reason:string }`；`export_record{ id:uuid PK, exported_at:datetime 必填, operator_id:string 必填, content:string 必填, row_count:int 必填, approve_status:enum(审批中/已审批/已驳回) 必填, approve_no:string（SP-…） }`。
3. **状态机**：`audit_log` **只追加**，无 `update` / `delete` 接口，无删除态；`export_record`：`审批中 → 已审批`（可下载）/ `审批中 → 已驳回`；`已审批` 终态，重导出须新建记录。
4. **字段级校验**：`ip_masked` 必须经 `maskIp()`（`10.12.•.62`）且不得存原始 IP；`change_summary` 对金额变更必须写成 `旧值 → 新值`；`result = 失败` 时 `fail_reason` 必填；`row_count ≥ 500` 时 `approve_status ≠ 已审批` 不得下载；导出内容对银行账号（保留后 4 位）与甲方联系方式（中间 4 位）脱敏；日志保留 `3 年`（`T+1095d` 归档）。
5. **按钮与交互**：KPI 不可下钻明细（仅计数）；筛选任意项 → 表格重算并更新 `#lgCnt`（N 条）；行内仅「查看」（无编辑 / 无删除）；「导出」走审批并写 `export_record`，同时在 `audit_log` 追加一条 `导出`；关键变更审计时间轴只读。
6. **禁止项**：**日志不可编辑、不可删除**（页面无编辑 / 删除入口，接口层无 update / delete）；不得展示完整 IP、完整银行账号、完整手机号；不出现付款 / 应付 / 报销 / 工资 / 供应商；不得在此页改配置或改权限。

### C29 回款归档（v-29）

1. **组件与路由**：`#v-29`；`.filters`（归档年度 `#arcYear`（含「全部」）/ 甲方 `#arcCust` / 合同编号 / 归档状态 `#arcSt` / 凭证核对 `#arcVou`）+ `.tbl.compact.dense.t12`（`#arcBody`，12 列，表占满整行）+ 归档校验卡（合同只读信息 `#arcHead` + `.checklist` 5 项 `#arcCk` + 归档说明 + 1 个 `.chip` + `#arcSubmit` `.btn.pri` + `#arcFlag`）+ 右侧 340px 归档规则字段块 + `.note`；底部「导出归档清单」`.btn`。
2. **数据模型**：`archive_rec{ id:uuid PK, contract_no:string 必填, customer_name:string 必填, contract_cent:int 必填, paid_cent:int 必填, recv_count:int 必填, last_recv_date:date, voucher_ready:boolean 必填, missing_cnt:int 必填（默认 0）, status:enum(待归档/已归档) 必填, archive_no:string（`DA-YYYY-NNNN`，`档案管理` 回写）, archived_at:date, retain_years:int 必填（10）, checks:array[5] 必填, locked:boolean 必填 }`；`archive_check_log{ contract_no, checked_at, failed_items:array, operator_id }`。
3. **状态机**：`待归档 → 已归档`（仅当 5 项校验全通过且有 `archive_no` 回写）；`已归档` 为终态且 `locked = true`，**不可撤回**（如需调整走档案管理流程）；`待归档` 期间可反复校验，不改变状态。
4. **字段级校验**：**归档校验函数** `arcCheck(rec) = ['回款已全部核销','凭证已全部回写','无未认领流水','无在途冲销或坏账','对账已确认'].every((k,i) => rec.checks[i] === '1')`，为 false 时 `#arcSubmit.disabled = true` 且 `#arcFlag` 列出未通过项与原因（`HT-2026-0077`：凭证已全部回写 → `HK-2026-0252 凭证未回写`；对账已确认 → 对账单已发送待确认）；`paid_cent ≤ contract_cent`；`voucher_ready === true` 必须有 `missing_cnt === 0`；`archived_at − contract_end ≥ 90 天`（归档时限）；`已归档` 记录 `locked = true` 且不参与逾期统计。
5. **按钮与交互**：筛选后重算 `#arcCnt`（N 份）与表体；行「归档」→ 校验卡带出该合同并重算 5 项，「查看」→ 只读详情；5 项全通过时按钮可用，提交后置 `已归档` 并回填 `archive_no`（`DA-2026-0201`）与 `archived_at`；「导出归档清单」为描边按钮（导出须审批）。
6. **禁止项**：**归档后数据只读**，不得在本页编辑回款数据；**不得撤回归档**（无撤销按钮）；**凭证未全部回写不得归档**；不得在此生成凭证、不做账、不生成正式档案（档案在档案管理）；不出现删除按钮；不出现付款 / 应付 / 报销 / 工资 / 供应商；不展示完整银行账号。

### C30 凭证推送与核对（v-30，两页签）

1. **组件与路由**：`#v-30`；`.kpi`×5（待推送 `#kPushWait` / 推送成功 122 / 推送失败 `#kPushFail` / 未回写凭证号 `#kPushNoV` / 平均回写 2.6 分钟）；`[data-tabscope]` 两页签 `data-tab="queue" | "diff"`（推送队列 / 核对差异）；队列 `.tbl.compact.dense.t12`（`#pushBody`，10 列，表占满整行）；差异 `.tbl.compact`（`#pdiffBody`，8 列）；`.cols` 左列「核对与结账」`.dtl` 8 项 + 右列推送规则字段块 6 条 + `.note`；底部「批量重推」`#pushRetryAll` + 「导出核对表」`#pushExport`（均 `.btn` 描边）。
2. **数据模型**：`voucher_push{ id:uuid PK, recv_no:string 必填, writeoff_batch_no:string 必填, writeoff_date:date 必填, amount_cent:int 必填, customer_name:string 必填, push_status:enum(待推送/已推送/推送失败/已回写/重推中) 必填, pushed_at:datetime, voucher_no:string（`财务管理` 回执，只读）, retry_cnt:int 必填（0–3）, fail_reason:string, idempotency_key:string 必填 UNIQUE（`recv_no + ':' + writeoff_batch_no`）}`；`voucher_diff{ no:string PK（PD-YYYY-NNNN）必填, recv_no:string 必填, biz_cent:int 必填, voucher_cent:int 必填, gap_cent:int（派生 = biz − voucher）, diff_type:enum(金额不符/科目不符/重复推送/凭证未生成) 必填, found_at:date 必填, status:enum(待处理/已处理) 必填, handle_memo:text }`。
3. **状态机**：`待推送 → 重推中 → 已推送 → 已回写`；`待推送 / 重推中 → 推送失败`（`retry_cnt` 达 3）；`推送失败 → 重推中`（人工重推，`retry_cnt` 不清零，累计 ≤ 3，超过转人工）；`已回写` 为终态并**锁定**字段 `voucher_no / voucher_date / writeoff_cent / push_status`；`voucher_diff`：`待处理 → 已处理`，`已处理` 终态。
4. **字段级校验**：`amount_cent = writeoff_cent > 0`；`push_status = 已回写` 时 `voucher_no` 必填且匹配 `^PZ-\d{8}-\d{4}$`；`push_status = 已推送` 且 `voucher_no IS NULL` 即「未回写」，计入 KPI `#kPushNoV`；`biz_cent = voucher_cent` 否则 `gap_cent ≠ 0` 必须生成 `voucher_diff`；`idempotency_key` 唯一（同键重推返回首次结果，不重复生成凭证）；`retry_cnt ≤ 3`，间隔 10 分钟；差异须在当月结账前处理完毕（`found_at` 所在月）。
5. **按钮与交互**：失败 / 待推送行「重推」→ 行状态短暂显示 `重推中`（badge + 「重推中…」）→ 1.1s 后置 `已推送`、`retry_cnt + 1`、`pushed_at` 更新并重算 KPI；`已回写 / 已推送` 行仅「查看」；差异行「处理」→ 置 `已处理` 并重算 KPI 与「差异 N 笔」副标题；「批量重推」对全部 `推送失败` 行批量执行（同样受幂等键与 3 次上限约束）；「导出核对表」走审批。
6. **禁止项**：**不得在本模块生成凭证**（凭证生成与记账在财务管理，本模块只推送与回写）；**不得编辑已回写凭证号**（回写后锁定）；不得删除推送记录或差异记录；不得手工改 `gap_cent`（由 `biz_cent − voucher_cent` 派生）；不出现付款 / 应付 / 报销 / 工资 / 供应商；不展示完整银行账号（`****8821`）与完整 IP。

## 9. 提交

```
# 第 1 批
git add docs/oa/collection/part1-plan.html docs/oa/collection/index.html docs/oa/collection/README.md
git commit -m "feat(collection): 第1批 计划与台账 6屏"
git push origin main

# 第 2 批
git add docs/oa/collection/part2-recv.html docs/oa/collection/index.html docs/oa/collection/README.md
git commit -m "feat(collection): 第2批 到账与核销 6屏"
git push origin main

# 第 3 批
git add docs/oa/collection/part3-dun.html docs/oa/collection/index.html docs/oa/collection/README.md
git commit -m "feat(collection): 第3批 逾期催收 6屏"
git push origin main

# 第 4 批
git add docs/oa/collection/part4-rpt.html docs/oa/collection/index.html docs/oa/collection/README.md
git commit -m "feat(collection): 第4批 对账与分析 6屏"
git push origin main

# 第 5 批（收尾：配置与审计 6 屏 + 最终合并入口）
git add docs/oa/collection/part5-cfg.html docs/oa/collection/index.html docs/oa/collection/README.md
git commit -m "feat(collection): 第5批 配置与审计 6屏 + 最终合并入口"
git push origin main
```
