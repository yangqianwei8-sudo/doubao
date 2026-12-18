# 发文管理 · 第 2 批 签发与印发（12 / 30 屏）

四川维海科技有限公司 · 维海智能化信息平台 · 发文管理模块

本模块唯一业务：**公司全部对外发文与对内行文的全过程**，覆盖 拟稿 → 核稿 → 会签 → 签发 → 编号 → 用印 → 印制 → 分发 → 送达（签收 / 回执）→ 督办 → 作废更正 → 归档。本模块是**公文的唯一出口**：合同、会议、收文、用印、档案等模块只提供引用编号，其业务一律不在本模块办理（用印只引用 `用印管理 · YY-2026-0086`，归档只回填档号 `档案管理 · DA-2026-FW-0128`）。

第 1 批核心不变式：**编号唯一、正文冻结、送达有据**。第 2 批把这三个不变式落成三个不可逆动作：

1. **签发不可逆**——签发后正文冻结，只能出更正，不能改原件（`doc_draft.content_locked = true`）。
2. **编号不可回退**——号一旦分配即占用，作废保留号位，不得复用、不得跳号（`doc_number` 唯一索引 + 行锁）。
3. **送达必须有据**——内部签收、外部回执，没有凭证不算送达（`doc_ack.valid_flag`）。

另加一条：**用印只做衔接，不在本模块办理用印申请**（`.sealref` 只显示用印单号与状态）。

本模块**只做发文**：不出现收文登记、会议纪要编辑、合同起草审批、用印申请流程、档案著录上架、公告发布、快递下单、邮件客户端、短信发送、印章图形。

## 1. 目录与入口

```
docs/oa/dispatch/
├── part1-base.html   第 1 批 6 屏（v-01~v-06，data-group="base"）
├── part2-sign.html   第 2 批 6 屏（v-07~v-12，data-group="sign"，仅追加，不改批一）
├── index.html        累计合并入口（v-01~v-12，导航两组共 12 项，共用一套共享层）
└── README.md         本文件（用途 · 屏清单 · 批次进度 · 落地卡 · 共享清单 · 数据契约 · 硬约束）
```

- 在线入口：`https://yangqianwei8-sudo.github.io/doubao/oa/dispatch/`（`index.html`，12 屏同一外壳内切换）
- 分册入口：`part1-base.html`（v-01~v-06）/ `part2-sign.html`（v-07~v-12），均为页内 `data-view` 切换，无跨文件跳转
- 外壳：顶栏 56px（模块名 / 全局搜索 / 期间 本年·本季·本月 / 待签发徽标 4 / 用户 杨乾维 总经理）+ 左导航 240px（`data-group="base"` 6 项 + `data-group="sign"` 6 项；`track` / `comp` / `close` 三组本批不渲染、不留空标题）+ 内容区自身滚动
- 外壳 `min-width:1280px`，内容区滚动，无整页横向滚动；超宽表格在 `.tbl-wrap` 内横向滚动
- 演示基准日 `TODAY = 2026-12-18`（`const TODAY`，接入后改服务端时间），`daysLeft` 全部据此确定性渲染

## 2. 屏清单

| 屏 | 视图 | 容器 id | 导航分组 | 主要对象 | 关键只读引用 | 直达 |
|---|---|---|---|---|---|---|
| 01 | 发文工作台 | `#v-01` | base | 6 指标（286 / 12 / 4 / 1 / 2 / 24）+ 文种分布 9 行 + 近 6 月纯 CSS 柱与在办折线 + 环节积压 6 行 + 待我处理 6 行 + 时效达成 6 行 + 最近动态 6 条 + 右栏健康度 6 项与快捷入口 8 个 | 维海发〔2026〕86 号 · 88 号 · 维海函〔2026〕128 号 · 130 号 | `#v-01` |
| 02 | 发文台账 | `#v-02` | base | 15 列主表 12 行（文号至操作）+ 10 项筛选 + 合计行即时重算 + 按部门 / 密级 / 紧急程度三分布 + 台账口径 5 条 | 编号以编号分配为准，作废件保留原号 | `#v-02` |
| 03 | 拟稿 | `#v-03` | base | 完整新建子屏：`.dochead` 要素 12 项 + `.docbody` 正文 6 段（字数 862）+ 附件清单 2 项 + `.doctail` 5 项 + 合规校验 8 条 + 4 动作 | SW-2026-0186（收文）· HT-2026-0088（合同）· SC-2026-0188（生产） | `#v-03` |
| 04 | 文种与模板 | `#v-04` | base | 文种定义 10 行（9 启用 + 1 停用）+ 模板库 12 卡 + 模板要素配置 8 行 + 模板变更记录 4 条 + 4 动作 | 文种决定编号序列与审批链 | `#v-04` |
| 05 | 核稿 | `#v-05` | base | 待核稿 4 行 + `.dochead` 只读 + 正文摘要 200 字 + 附件 2 项 + 检查项 7 条（可点勾）+ 意见 / 结论 / 退回原因 + 核稿记录 3 行 + 修改痕迹 3 行 | 秘密级正文不预览 | `#v-05` |
| 06 | 会签 | `#v-06` | base | 会签中 4 行 + 会签部门与进度 5 行 + 意见汇总 3 条 + 会签结论 4 项 + 会签记录 6 条 + `.urgecard` 催办卡 + `.signbox` 签发区 | 会签不影响编号分配 | `#v-06` |
| 07 | 签发 | `#v-07` | sign | 4 指标（待签发 4 / 今日超期 1 / 本月已签发 26 / 平均签发 2.6 天）+ 待签发清单 6 行（340px，含 1 行超期）+ 签发台（摘要 / 权限校验 5 行 / 签发信息 / 签发记录 3 行 / 签发后动作 4 项）+ 右栏签发规则 | 编号未预留（灰）· 会签 4/4 | `#v-07` |
| 08 | 编号登记 | `#v-08` | sign | 4 指标（已编号 274 / 作废 4 / 待编号 1 / 号段异常 0）+ `.noticeno` 编号分配（序列三行状态表）+ 发文登记 10 要素 + 号段校验 4 行 + 作废号登记 4 行 + 右栏编号规则 | 拟分配 维海发〔2026〕第 105 号 | `#v-08` |
| 09 | 用印衔接 | `#v-09` | sign | 4 指标（待用印 1 / 本月 24 / 异常 0 / 平均 0.6 天）+ 用印衔接 6 行（印章类型·份数·位置·单号·状态）+ 用印需求登记 + 用印状态回填 + 用印异常 2 行 + 右栏衔接规则 | 用印管理 YY-2026-0092 / 0084 / 0086 | `#v-09` |
| 10 | 印制装订 | `#v-10` | sign | 4 指标（待印制 1 / 本月 24 / 份数合计 286 / 差错 0）+ 印制任务 6 行 + 印制登记 + 印制校验 6 条 + 印制差错 2 行 + 右栏印制规则 | 秘密级不得外送印制 | `#v-10` |
| 11 | 分发送达 | `#v-11` | sign | 4 指标（待分发 1 / 本年 274 / 外部送达 86 / 未送达 1）+ 分发清单 10 行（对象 10 / 份数 12）+ 分发设置 + 电子送达 + 送达跟踪 5 行 + 右栏送达规则 | 密级限制 · 单号仅登记 | `#v-11` |
| 12 | 签收回执 | `#v-12` | sign | 4 指标（应签 286 / 已签 282 · 98.6% / 回执 83 · 96.5% / 未回执 3）+ 页签 3（内部签收 10 行 / 外部回执 8 行 / 未回执催办 3 行）+ 回执归档 + 齐全率 4 行 + 右栏回执规则 | HH-2026-0086 · DA-2026-FW-0128 | `#v-12` |

## 3. 批次进度

| 批次 | 范围 | 视图 | 屏数 | 状态 |
|---|---|---|---|---|
| 批一 | 起草与审核 | v-01 ~ v-06 | 6 | ✅ 已交付（`part1-base.html`） |
| 批二 | 签发与印发 | v-07 ~ v-12 | 6 | ✅ 本批交付（`part2-sign.html`，只追加不改批一） |
| 批三 | 督办与查阅 | v-13 ~ v-18 | 6 | 待开发（引用本批三层，不改名不重定义） |
| 批四 | 合规与异常 | v-19 ~ v-24 | 6 | 待开发 |
| 批五 | 归档与分析 | v-25 ~ v-30 | 6 | 待开发 |

## 4. Cursor 落地卡索引

| 卡 | 屏 | 组件与路由 | 数据表 | 权限点 |
|---|---|---|---|---|
| 卡 01 | 发文工作台 | `#v-01` / `go('v-01')` | 由 `doc_draft` + `doc_countersign` 聚合只读 | `dispatch.ledger.view` |
| 卡 02 | 发文台账 | `#v-02` / `applyLedger()` | `doc_draft`（+ `doc_type`、`doc_template`） | `dispatch.ledger.view` |
| 卡 03 | 拟稿 | `#v-03` / `initDraft()` / `bodyStat()` | `doc_draft`、`doc_draft_attach` | `doc.create`、`doc.submit` |
| 卡 04 | 文种与模板 | `#v-04` | `doc_type`、`doc_template`、`doc_template_field` | `template.config` |
| 卡 05 | 核稿 | `#v-05` / `initReview()` | `doc_review` | `review` |
| 卡 06 | 会签 | `#v-06` / `initCS()` | `doc_countersign`、`doc_countersign_op` | `countersign`、`countersign.urge` |
| 卡 07 | 签发 | `#v-07` / `initSign()` / `sgApply()` / `s2Days()` | `doc_sign`、`doc_sign_op`（+ `doc_draft.content_locked`） | `issue.sign` |
| 卡 08 | 编号登记 | `#v-08` / `initNumBook()` / `nbCheck()` | `doc_number`、`doc_number_void` | `issue.number` |
| 卡 09 | 用印衔接 | `#v-09` / `initSealRef()` | `doc_seal_ref`（+ 用印管理 `seal_apply` 只读） | `issue.seal.ref` |
| 卡 10 | 印制装订 | `#v-10` / `initPrintJob()` / `prSync()` | `doc_print`、`doc_print_err` | `issue.print` |
| 卡 11 | 分发送达 | `#v-11` / `initDispatch()` | `doc_dispatch`、`doc_dispatch_item` | `issue.dispatch` |
| 卡 12 | 签收回执 | `#v-12` / `initAckSheet()` / `render()` | `doc_ack`、`doc_ack_urge` | `issue.ack` |

## 5. 共享清单表（批一建立，批二起只引用）

### ① 令牌层（唯一 `:root`，色值与前序 16 个模块同值）

| 组 | 变量 | 值 |
|---|---|---|
| 底色 | `--c-shell` / `--c-page` / `--c-card` / `--c-card2` | `#EDE9E0` / `#F5F2EC` / `#FFFFFF` / `#FAF8F4` |
| 文字 | `--c-text` / `--c-text2` / `--c-text3` / `--c-disabled` | `#22272B` / `#3D444A` / `#8A8A82` / `#9CA3AF` |
| 铜与线 | `--c-brass` / `--c-brass-d` / `--c-border` / `--c-divide` / `--c-thead` | `#B08A5A` / `#8B6A3F` / `#E3DDD1` / `#EDE9E0` / `#FAF8F4` |
| 状态 | `--c-ok` / `--c-warn` / `--c-todo` / `--c-danger` / `--c-off` | `#5B7C63` / `#B08A5A` / `#3D444A` / `#A34A3A` / `#9CA3AF` |
| 圆角阴影 | `--r-sm` / `--r-md` / `--sd-1` | `4px` / `6px` / `0 1px 2px rgba(34,39,43,.06)` |
| 字号行高 | `--fs-title` / `--fs-group` / `--fs-body` / `--fs-th` / `--fs-aux` / `--lh` | `16px` / `14px` / `13px` / `13px` / `12px` / `1.6` |
| 本模块专用 | `--sp-1`~`--sp-6` / `--h-top` / `--w-side` / `--w-rail` / `--row-h` / `--font` | `4/8/12/16/20/24px` / `56px` / `240px` / `320px` / `40px` / `system-ui, PingFang SC` |

### ② 组件层

| 类别 | 类名 |
|---|---|
| 外壳 | `.app` `.side` `.side-hd` `.avatar` `.brand-tx` `.nav-wrap` `.nav-grp` `.nav-item`（`.active`）`.nav-ft` `.main` `.topbar` `.search` `.seg` `.seg-btn` `.warn-badge` `.user` `.user-nm` `.user-role` `.content` `.view` |
| 卡片 | `.card` `.card-hd` `.card-ti` `.card-tl` `.card-bd` `.card-ft` `.sec-ti` `.tail` `.mt1`~`.mt3` |
| 指标 | `.kpis`（`.k4` `.k5`）· `.kpi` `.kpi-lb` `.kpi-v` `.kpi-sub` |
| 表格 | `.tbl` `.tbl-wrap` `.tbl-sm` `.tbl.wrap` `.tbl.sticky` `.tbl.tb-x` `.num` `.dash` `.pager` |
| 标签徽标 | `.badge`（`ok/warn/danger/todo/off/brass`）· `.dot` · `.chip` `.chipset` `.x` · `.lawref` · `.drilllink` · `.tab` `.tabs` |
| 进度条与柱图 | `.bar` · `.barrow` `.bl` `.bv` `.wnum` · `.mchart` `.mcols` `.mcol` `.m-bar` `.mline` `.mlabels` `.m-num` `.peak` `.legend` |
| 时间轴 | `.tl` `.tl-h` `.tl-b` `.tl-o` |
| 按钮 | `.btn` `.btn-pri` `.btn-ghost` `.btn-sm` `.btn-danger` `.btn[disabled]` · `.actbar` |
| 表单 | `.field` `.flb` `.cnt` `.req` `.fin` `.fld-read` `.radios` `.two-col` `.three-col` `.fgrid` |
| 阶段条 | `.routebar` `.rb-node`（`done/cur/todo`）`.rb-dot` `.rb-lb` `.rb-tm` · `.rb-detail` |
| 清单与字段块 | `.vlist` `.vrow`（`ok/warn/no`）`.ic` · `.fbrow` `.fbk` `.fbv` · `.note` `.mini-note` |
| 公文专用件（批一新增 12） | `.dochead` `.dh-top` `.dh-org` `.dh-ti` `.dh-grid` `.dh-row` `.dh-k` `.dh-v` · `.docmeta` · `.docbody` `.docbody-edit` `.wordcount` · `.doctail` `.dt-row` `.dt-k` `.dt-v` · `.signbox` `.sb-hd` `.sb-meta` `.sb-op` `.sb-opinion` · `.noticeno` `.nn-no` `.nn-flag` `.nn-meta` · `.dispatchlist` · `.acklist` · `.compliancerow` `.cr-ic` `.cr-res` `.cr-note` · `.urgecard` `.uc-hd` `.uc-obj` `.uc-grid` · `.sealref` · `.chkrow` `.ck` `.cq` `.cr` `.cn` · `.paranav` `.pn-i` `.pn-ti` · `.volbox` `.volgrid` `.vb-hd` `.vb-nm` `.vb-meta` |
| 栅格与布局 | `.split340` `.split320` `.rail` `.layout` `.g2` `.g3` `.fx` `.fx-between` `.fx-end` `.stack` `.tight` |

> 批二**未新增任何类名**：签发台 / 编号分配 / 用印衔接 / 印制 / 分发 / 回执六屏全部复用上表（表格状态列用 `.badge`、剩余时间用 `.badge` + `daysLeft`、字段块用 `.fgrid`/`.field`、规则块用 `.vlist`/`.vrow`、衔接提示用 `.note`、校验用 `.compliancerow`）。

### ③ 工具层（唯一 `<script>` 共用 7 函数 + 批二 6 个 init）

| 函数 | 签名 | 说明 |
|---|---|---|
| `fmtMoney` | `(v) => string` | 金额千分位，两位小数 |
| `fmtNum` | `(v) => string` | 计数千分位 |
| `fmtDate` | `(v) => string` | 统一 `YYYY-MM-DD` |
| `dateDiff` | `(a, b) => number` | 两日期相差天数 |
| `statusClass` | `(s) => string` | 状态 → `ok/warn/danger/todo/off` |
| `sumBy` | `(arr, key) => number` | 按字段求和 |
| `daysLeft` | `(due) => number` | 距期限天数：`≤3` 铜、`≤0` 红（基准日 `TODAY = 2026-12-18`） |

批二新增的仅是本模块业务函数（不改上面 7 个）：`s2E` `s2Int` `s2Pad3` `s2Fbv` `s2Days` `sgApply` / `initSign` `initNumBook` `initSealRef` `initPrintJob` `initDispatch` `initAckSheet`。

## 6. 数据契约表（五批一致，一个数字不改）

| 口径 | 数值 |
|---|---|
| 本年登记 / 已印发 / 在办 | 286 / 274 / 12（拟稿 3 · 待核稿 2 · 待会签 2 · 待签发 4 · 已签发待印发 1） |
| 作废 / 更正 | 4 / 2 |
| 文种分布（合计 286） | 函 86 · 通知 68 · 决定 12 · 报告 42 · 请示 18 · 批复 14 · 意见 16 · 制度 18 · 公告 12 |
| 密级 | 公开 186 · 内部 86 · 秘密 14 |
| 紧急程度 | 特急 12 · 加急 42 · 普通 232 |
| 时效（实际 / 时限，工作日） | 全流程 5.8；拟稿 1.2/3 · 核稿 0.8/1 · 会签 1.4/2 · 签发 2.6/2 · 用印 0.6/1 · 印发 0.8/1 |
| 质量 | 退回率 6.3% · 超期未签发 1 件 · 会签超时 1 件 |
| 送达 | 内部签收 应签 286 / 已签 282；外部送达 86（快递 62 · 邮件 18 · 专人 6）；回执齐全率 96.5% · 未回执 3 件 |
| 督办 | 18 项（已完成 14 · 进行中 2 · 逾期 2）· 催办 6 次 |
| 查阅 | 应确认 186 / 已确认 162 / 未确认 24（12.9%，确认率 87.1%） |
| 环节时限 | 拟稿 3 · 核稿 1 · 会签 2 · 签发 2 · 用印 1 · 印发 1 · 外部送达 3 · 内部签收 1（工作日） |

### 6.1 第 2 批六类数据（新增口径，与上表自洽）

| 类型 | 口径 |
|---|---|
| 签发 | 待签发 4 件 · 今日超期 1 件（维海函〔2026〕130 号，超 3 天）· 本月已签发 26 件 · 平均签发 2.6 天 / 时限 2 天（超 0.6） |
| 编号 | 本年已编号（号位占用）274 = 维海发 104 + 维海函 128 + 维海办 42；作废保留号位 4（维海办 42 · 维海发 83 · 维海函 97 · 维海发 56）；待编号 1 件（维海发〔2026〕第 105 号）；号段异常 0。`286 登记 = 274 已印发（已占号位）+ 12 在办（未编号）` |
| 用印 | 待用印 1 件 · 本月用印 24 件 · 异常 0 · 平均 0.6 天 / 时限 1 天；用印份数合计 34 · 已用印 26 份；单号 0084 / 0086 / 0080 / 0078 / 0076 已用印，0092 待用印 |
| 印制 | 待印制 1 件 · 本月印制 24 件 · 本年印制份数合计 286 份（正本 286 / 副本 0）· 差错 0；份数合计 34 · 已完成 26 |
| 分发 | 待分发 1 件 · 本年分发 274 件 · 外部送达 86 件（快递 62 · 邮件 18 · 专人 6）· 未送达 1 件；每件对象 10 / 份数 12 |
| 回执 | 内部应签 286 · 已签 282（98.6%）· 外部回执 83 / 应回 86（96.5%）· 未回执 3；组合齐全率 365/372 = 98.1% |

### 6.2 第 2 批六张表（字段级契约）

| 表 | 主键 | 关键字段 | 唯一 / 约束 |
|---|---|---|---|
| `doc_sign` 签发 | `id` | `draft_id` `seq` `signer_id` `signer_post` `sign_op` `sign_type`(同意签发/修改后签发/暂缓/退回重拟) `sign_date` `joint_flag` `joint_signers` `result` `sign_at` | `(draft_id, seq)` 唯一；`sign_type='同意签发'` 时 `sign_op` 必填且 ≤200 字 |
| `doc_number` 编号簿 | `id` | `serial`(发/函/办) `year` `seq_no` `doc_no` `draft_id` `assigned_at` `assigned_by` `void_flag` `void_reason` `void_at` `manual_flag` `manual_reason` | `(serial, year, seq_no)` 唯一；`doc_no` 唯一；`void_flag=1` 记录保留不复用 |
| `doc_seal_ref` 用印引用 | `id` | `doc_id` `seal_type` `seal_copies` `cross_seal` `seal_pos` `attach_seal` `apply_by` `apply_date` `seal_no`（用印管理返回，只读） `seal_status`(待用印/已用印/部分用印/已退回) `seal_done_date` `diff_note` `backfill_at` `backfill_by` | `seal_no` 唯一且**单向只读**；`seal_copies ≤ doc_print.copies` |
| `doc_print` 印制 | `id` | `doc_id` `need_copies` `main_copies` `copy_copies` `media`(纸质/纸质+电子) `bind_type` `paper_spec` `sec_mark_req` `plan_date` `printer_id` `act_copies` `print_done_date` `print_mode` `with_attach` `check_copies` `sec_mark_ok` `no_printed` `sample_kept` `status` | `act_copies = doc_seal_ref.seal_copies`；`security_level='秘密'` 时 `print_mode ≠ 外送印制` |
| `doc_dispatch` 分发 | `id` | `doc_id` `scope`(全员/指定部门/指定人员) `need_ack` `need_read_confirm` `copies` `e_dispatch` `level_limit` `dispatch_at` `dispatch_by` | `Σ doc_dispatch_item.copies = doc_print.act_copies`；分发对象数 ≤ 印制份数 |
| `doc_ack` 签收回执 | `id` | `doc_id` `item_id` `ack_kind`(内部签收/外部回执) `recv_org` `recv_name` `copies` `ack_at` `ack_way`(系统勾选/纸质签字/快递签收单/邮件回执/签收单扫描件) `ack_no` `ack_form_ok` `valid_flag` `urge_cnt` `last_urge_at` `archive_no` | `(doc_id, item_id)` 唯一；`valid_flag` 由判定规则计算，`valid_flag=1` 才计入已送达 |

### 6.3 状态机（第 2 批主链）

```
已签发 → 已编号 → 已用印 → 已印制 → 已分发 → 已送达
```

| 迁移 | 前置校验 | 不可逆点 |
|---|---|---|
| 待签发 → 已签发 | 签发权限矩阵通过 · 密级在权限内 · 会签齐全 · 核稿通过 · 签发意见非空 | **`doc_draft.content_locked = true`（正文永久锁定）**，改件只能出更正 |
| 已签发 → 已编号 | `content_locked = true` · 事务内取行锁 · 号值未被占用 / 非作废号 | **号位占用不可回退**，作废保留号位 |
| 已编号 → 已用印 | `doc_number` 已存在 · `seal_no` 已回填 · `seal_status = 已用印` | 无可用印单号不得进入印制 |
| 已用印 → 已印制 | `act_copies = seal_copies` · 密级标识齐 · 编号与登记一致 · 附件装订 · 秘密级双人核对 | 印制完成后份数不可改，差错走补印/重印 |
| 已印制 → 已分发 | 印制完成 · 分发对象数 ≤ 印制份数 · 秘密级不得普通邮件 | 分发清单落库即定稿，补发走追加 |
| 已分发 → 已送达 | 内部签收凭证或外部回执齐 · `valid_flag = 1` | **无凭证不得标记已送达** |

## 7. 硬约束

### 7.1 批一四条（继续有效）

1. **不得改写来源模块数据**：收文 `SW-2026-0186`、合同 `HT-2026-0088`、项目 `SC-2026-0188`、用印 `YY-2026-0086` 只读引用，本模块只回填 `doc_no` 与送达状态。
2. **不得实现用印流程**：`.sealref` 只显示用印单号与状态，无申请、无审批链、无印章图形。
3. **不得引入富文本编辑器**：正文为 `contenteditable="plaintext-only"` 的纯文本段落，落库 `doc_draft.body_text text`，禁存 HTML。
4. **秘密级正文不得预览**：`security_level = '秘密'` 时 `.docbody` 与正文摘要一律不渲染，只显示标题、密级与要素。

### 7.2 批二四条（本批新增）

1. **不得回退编号**：`doc_number` 分配为事务操作，`SELECT … FOR UPDATE` 行锁 + `(serial, year, seq_no)` 唯一索引双保险；作废只置 `void_flag`，号位保留不复用、不跳号。
2. **不得改写签发后正文**：`content_locked = true` 后 `doc_draft.body_text` 只读，服务层拒绝任何写入；修改一律新建更正件并保留原号引用。
3. **不得在无回执情况下标记已送达**：`doc_ack.valid_flag` 由凭证判定，`valid_flag = 0` 时 `doc_dispatch.status` 不得置 `已送达`。
4. **不得实现用印流程**：本模块只登记需求与结果，`seal_no` 由用印管理回填单向只读，无印章图形、无盖章动作、无审批。

## 8. 提交

```bash
git add docs/oa/dispatch/part2-sign.html docs/oa/dispatch/index.html docs/oa/dispatch/README.md
git commit -m "feat(dispatch): 第2批 签发与印发 6屏"
git push origin main
```
