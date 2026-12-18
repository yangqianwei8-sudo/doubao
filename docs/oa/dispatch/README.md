# 发文管理 · 第 4 批 合规与异常（24 / 30 屏）

四川维海科技有限公司 · 维海智能化信息平台 · 发文管理模块

本模块唯一业务：**公司全部对外发文与对内行文的全过程**，覆盖 拟稿 → 核稿 → 会签 → 签发 → 编号 → 用印 → 印制 → 分发 → 送达（签收 / 回执）→ 督办 → 作废更正 → 归档。本模块是**公文的唯一出口**：合同、会议、收文、用印、档案等模块只提供引用编号，其业务一律不在本模块办理（用印只引用 `用印管理 · YY-2026-0086`，归档只回填档号 `档案管理 · DA-2026-FW-0128`）。

第 1 批核心不变式：**编号唯一、正文冻结、送达有据**。第 2 批把这三个不变式落成三个不可逆动作：

1. **签发不可逆**——签发后正文冻结，只能出更正，不能改原件（`doc_draft.content_locked = true`）。
2. **编号不可回退**——号一旦分配即占用，作废保留号位，不得复用、不得跳号（`doc_number` 唯一索引 + 行锁）。
3. **送达必须有据**——内部签收、外部回执，没有凭证不算送达（`doc_ack.valid_flag`）。

另加一条：**用印只做衔接，不在本模块办理用印申请**（`.sealref` 只显示用印单号与状态）。

第 3 批核心不变式：**文件发出去，不等于事情办成了**。四个硬动作：

1. **督办从正文里抽出来**——文件里要求谁在什么时间前做什么，必须落成任务（文号 + 条款号 + 内容 + 责任人 + 期限），不靠人记。
2. **执行反馈要有佐证**——不能只填「已完成」，佐证材料数低于下限不得通过审核。
3. **催办要分级**——逾期 3 天到责任人、7 天到部门负责人、15 天到分管领导、30 天提请总经理约谈；催办 2 次未响应即升级。
4. **答复类文件必须挂收文**——一件事从接收到答复形成闭环；制度类文件必须查阅确认，谁看过、谁没看可查。

第 4 批核心不变式：**发文最怕的不是没发，是发错了收不回**。五个硬动作：

1. **作废不等于删除**——文件作废，编号、正文、分发记录、回执全部保留，只改状态（`doc_cancel` 只写状态，无 delete 接口）。
2. **更正必须出新号**——原文件不动，用 `-1` 号出更正件，并通知全部已收文单位（`nextCorrectNo(origNo)`）。
3. **密级是围栏**——秘密级谁能看、能看哪一屏，在接口层判定，可配、可拦、可查。
4. **格式合规要机器判**——文号格式、标题三要素、主送、密级标注，阻断项不合格不进入下一环节。
5. **版本要能对比**——V1 到 V4 改了什么，段落级 diff 可还原。

本模块**只做发文**：不出现收文登记、会议纪要编辑、合同起草审批、用印申请流程、档案著录上架、公告发布、快递下单、邮件客户端、短信发送、印章图形；督办不承接项目任务分解、甘特图、工时填报，也不做即时通讯、评论、@提醒。

## 1. 目录与入口

```
docs/oa/dispatch/
├── part1-base.html   第 1 批 6 屏（v-01~v-06，data-group="base"）
├── part2-sign.html   第 2 批 6 屏（v-07~v-12，data-group="sign"，仅追加，不改批一）
├── part3-track.html  第 3 批 6 屏（v-13~v-18，data-group="track"，仅追加，不改批一二）
├── part4-comp.html   第 4 批 6 屏（v-19~v-24，data-group="comp"，仅追加，不改批一二三）
├── index.html        累计合并入口（v-01~v-24，导航四组共 24 项，共用一套共享层）
└── README.md         本文件（用途 · 屏清单 · 批次进度 · 落地卡 · 共享清单 · 数据契约 · 硬约束）
```

- 在线入口：`https://yangqianwei8-sudo.github.io/doubao/oa/dispatch/`（`index.html`，24 屏同一外壳内切换）
- 分册入口：`part1-base.html`（v-01~v-06）/ `part2-sign.html`（v-07~v-12）/ `part3-track.html`（v-13~v-18）/ `part4-comp.html`（v-19~v-24），均为页内 `data-view` 切换
- 外壳：顶栏 56px（模块名 / 全局搜索 / 期间 本年·本季·本月 / 待办徽标 / 用户 杨乾维 总经理）+ 左导航 240px（`data-group="base"` 6 项 + `data-group="sign"` 6 项 + `data-group="track"` 6 项 + `data-group="comp"` 6 项，共 24 项；`close` 组本批不渲染、不留空标题）+ 内容区自身滚动
- 分册侧栏跨册跳转：base / sign / track 三组在 `part4-comp.html` 内用 `data-link="partN-xxx.html#v-0X"`，comp 组用 `data-view="v-19..v-24"`；`index.html` 内 24 项全部为 `data-view`
- 顶栏徽标：`index.html` 保持「待签发 4 件 → `#v-05`」，`part4-comp.html` 为「待处理 2 项 → `#v-24`」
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
| 13 | 督办任务 | `#v-13` | track | 5 指标（18 / 14 · 77.8% / 2 / 2 逾期 / 8.6 天）+ 督办任务表 12 行（文号·条款任务·责任部门·责任人·完成日·剩余·优先级·状态·反馈次数）+ 任务生成（文号 + 条款号 + 抽取内容 + 部门 + 责任人 + 完成日 + 是否需佐证）+ 状态分布 4 行与按部门 5 行 + 右栏督办规则 | 维海发〔2026〕86 号 三、责任分工 第 2 条 | `#v-13` |
| 14 | 执行反馈 | `#v-14` | track | 4 指标（待审核 2 / 本月 12 / 佐证不全 1 / 退回 1）+ 待反馈任务 6 行（340px）+ 反馈登记（任务只读 · 完成情况 · 完成说明 300 字 · 佐证 3 项 · 是否流程变更）+ 反馈审核 + 反馈记录 4 轮（含退回后重报）+ 完成质量 + 右栏反馈规则 | 佐证 ZJ-2026-0186-01~03 · 新制度拟稿 90 号 | `#v-14` |
| 15 | 催办升级 | `#v-15` | track | 4 指标（待催办 3 / 本月 6 / 已升级 2 / 平均响应 1.8 天）+ 催办规则四档 + 催办清单 `.urgecard` 6 行（逾期天数·催办次数·最近催办·响应·升级）+ 催办记录 6 行 + 升级记录 `.tl` 4 条 + 右栏升级规则 | 维海函〔2026〕124 号（回执逾期 16 天） | `#v-15` |
| 16 | 收文关联 | `#v-16` | track | 4 指标（应答复 8 / 已答复 6 / 超期 1 / 平均 4.2 天）+ 收文答复关联 8 行（收文号只引用 + 答复发文号引用本模块）+ 关联登记 + 答复时效 5 行与未答复原因 3 行 + 右栏关联规则 | SW-2026-0186 · 0190 · 0178；答复 128 / 130 号 | `#v-16` |
| 17 | 查阅确认 | `#v-17` | track | 4 指标（应确认 186 / 已确认 162 · 87.1% / 未确认 24 / 超期 6）+ 查阅确认 8 行（按文件计人次）+ 未确认名单 10 行（6 行超期）+ 查阅记录 8 行 + 确认规则 + 右栏确认规则 | 秘密级只记标题 · 确认期限 7 个工作日 | `#v-17` |
| 18 | 检索中心 | `#v-18` | track | 检索区（关键词 + 8 条件 + 排序）+ 分面 260px（文种 9 / 年度 5 / 密级 3 / 部门 6 / 状态 4，可勾选）+ 结果表 10 行 + 文件详情（`.dochead` + 命中片段 3 段高亮 + 关联要素 + 3 个钻取）+ 命中 10 件 / 共 286 件 + 右栏检索说明 | 命中「双人签署」· 维海发〔2026〕86 号 | `#v-18` |
| 19 | 作废撤销 | `#v-19` | comp | 4 指标（作废 4 / 撤回中 1 · 铜 / 已公告 3 / 作废率 1.4%）+ 作废申请 11 列 5 行（含 1 行撤回中）+ 作废处理字段块（原因枚举 / 依据 200 字 / 已印发 / 分发 6 · 签收 6 / 回收 12 · 完成 12 / 更正件 42-1 / 已公告 11-28）+ 回收登记 6 行（1 行未回收 · 铜）+ 作废公告登记 + 作废影响 5 项 + 4 动作；右栏作废规则 6 条 | 维海办〔2026〕42 号（作废并出 42-1 号更正件）· 维海发〔2026〕80 号（撤回中） | `#v-19` |
| 20 | 更正补充 | `#v-20` | comp | 4 指标（更正 2 / 待出更正 1 · 铜 / 已通知 5 / 未通知 1 · 红）+ 更正单 9 列 4 行 + 更正内容双栏（原条款只读 · 更正后条款可编辑 · 更正说明 200 字 · 涉及条款 1 · 影响已执行 是）+ 更正件要素 7 项（`-1` 号 / 密级不低于原件 / 加急 / 重新用印 / 原件保留）+ 已收文单位通知 6 行（1 行未通知 · 红）+ 4 动作；右栏更正规则 6 条 | 维海办〔2026〕42 号 → 42-1 号（借阅审批权限上收分管领导） | `#v-20` |
| 21 | 密级与范围 | `#v-21` | comp | 4 指标（秘密 14 / 内部 86 / 越权拦截 3 · 铜 / 密级变更 2）+ 密级定义与可见范围 8 列 3 行（公开 186 / 内部 86 / 秘密 14）+ 知悉范围配置 7 列 4 行（3 部门 + 3 指定人员 = 36 人，技术管理部 24 人需审批）+ 访问控制校验 4 判定 + 越权访问记录 3 行 + 密级变更 2 行 + 3 动作；右栏密级规则 6 条 | 维海发〔2026〕88 号（内部→秘密，变更 12-16）· 刘洋越权打开 88 号被拦 | `#v-21` |
| 22 | 合规校验 | `#v-22` | comp | 4 指标（校验项 12 / 本月 286 次 / 不合规 6 · 铜 / 已修复 6）+ 校验规则 12 行（阻断 8 · 警告 4，逐项含结构化规则与不通过示例）+ 校验执行记录 8 列 10 行（三时点：提交核稿 96 · 提交签发 92 · 印发前 98）+ 不合规明细 6 行（可定位可修复）+ 校验统计 12 行（`.bar`，最高 3 项标铜）+ 3 动作；右栏校验规则 5 条 | 维海发〔2026〕90 号（敏感信息 · 正文第 2 段）· 维海函〔2026〕130 号（主送为空） | `#v-22` |
| 23 | 版本修订 | `#v-23` | comp | 4 指标（当前 V4 锁定 / 修订 3 次 / 正文修订 2 / 要素修订 1）+ 版本列表 4 行（V1 862 → V2 886 → V3 912 → V4 912 · 当前 · 铜）+ 双栏对比 V3↔V4（逐段对照 · 浅铜底标注 · 新增/删除/修改段落标记 · 差异段落 2 / 新增 0 / 删除 0 / 修改 2）+ 要素变更 5 行（密级/主送/紧急程度/印发份数/附件数 V1→V4）+ 版本锁定 5 项 + 3 动作；右栏版本规则 6 条 | 维海发〔2026〕86 号 V4（签发定稿 12-10 11:05 · 杨乾维） | `#v-23` |
| 24 | 异常处理 | `#v-24` | comp | 5 指标（异常 6 / 退回重拟 2 / 逾期未签发 1 · 红 / 编号占用未印发 2 · 铜 / 已印发未送达 1 · 铜）+ 异常清单 10 列 6 行（含 3 日 · 5 日 · 21 日停留）+ 异常处理字段块（说明 / 动作 4 选 / 意见 200 字 / 处理人 / 日期 / 是否上报）+ 异常规则 6 类（触发条件 + 升级路径）+ 按月统计 6 行与按类型统计 6 行（`.bar`）+ 3 动作；右栏异常规则 5 条 | 维海函〔2026〕130 号（逾期未签发 5 天）· 维海函〔2026〕124 号（21 天无回执） | `#v-24` |

## 3. 批次进度

| 批次 | 范围 | 视图 | 屏数 | 状态 |
|---|---|---|---|---|
| 批一 | 起草与审核 | v-01 ~ v-06 | 6 | ✅ 已交付（`part1-base.html`） |
| 批二 | 签发与印发 | v-07 ~ v-12 | 6 | ✅ 已交付（`part2-sign.html`，只追加不改批一） |
| 批三 | 督办与查阅 | v-13 ~ v-18 | 6 | ✅ 本批交付（`part3-track.html`，只追加不改批一二） |
| 批四 | 合规与异常 | v-19 ~ v-24 | 6 | ✅ 本批交付（`part4-comp.html`，只追加不改批一二三） |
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
| 卡 13 | 督办任务 | `#v-13` / `initSupervise()` / `supSync()` / `supRowStatus()` | `doc_supervise`（+ `doc_clause` 条款映射） | `dispatch.supervise`、`dispatch.supervise.add` |
| 卡 14 | 执行反馈 | `#v-14` / `initFeedback()` / `fbLogRound()` | `doc_feedback`、`doc_feedback_ev`（佐证登记） | `dispatch.feedback`、`dispatch.feedback.audit` |
| 卡 15 | 催办升级 | `#v-15` / `initUrge()` / `ugAddTl()` | `doc_urge`、`doc_urge_log`（升级记录） | `dispatch.urge`、`dispatch.urge.escalate` |
| 卡 16 | 收文关联 | `#v-16` / `initReply()` | `doc_reply_rel`（+ 收文管理 `sw_in` 只读引用） | `dispatch.reply`、`dispatch.reply.relate` |
| 卡 17 | 查阅确认 | `#v-17` / `initRead()` / `rdSync()` | `doc_read`、`doc_read_scope`（应确认范围快照） | `dispatch.read`、`dispatch.read.remind` |
| 卡 18 | 检索中心 | `#v-18` / `initSearch()` / `seApply()` | 只读检索视图（`doc_draft` + `doc_supervise` + `doc_reply_rel` + `doc_read` 聚合） | `dispatch.search`、`dispatch.search.save` |
| 卡 19 | 作废撤销 | `#v-19` / `initCancel()` / `cxSelect()` / `cxSync()` | `doc_cancel`、`doc_cancel_return`（回收登记）、`doc_cancel_notice`（公告） | `dispatch.cancel`、`dispatch.cancel.return`、`dispatch.cancel.notice` |
| 卡 20 | 更正补充 | `#v-20` / `initCorrect()` / `nextCorrectNo()` / `coSync()` | `doc_correct`、`doc_correct_notice`（已收文单位通知） | `dispatch.correct`、`dispatch.correct.notice` |
| 卡 21 | 密级与范围 | `#v-21` / `initSecurity()` / `scSync()` / `scCanRead()` | `doc_security`、`doc_security_scope`（知悉范围）、`doc_security_log`（越权拦截） | `dispatch.security`、`dispatch.security.scope`、`dispatch.security.change` |
| 卡 22 | 合规校验 | `#v-22` / `initCheck()` / `ckRun()` / `ckLocate()` | `doc_check_rule`（规则可配）、`doc_check_run`（执行记录）、`doc_check_item`（不合规明细） | `dispatch.check`、`dispatch.check.rule`、`dispatch.check.ignore` |
| 卡 23 | 版本修订 | `#v-23` / `initVersion()` / `vrDiff()` / `vrStat()` | `doc_version`、`doc_version_field`（要素变更）、`doc_version_lock` | `dispatch.version`、`dispatch.version.diff` |
| 卡 24 | 异常处理 | `#v-24` / `initException()` / `exSync()` / `exSelect()` | `doc_exception`、`doc_exception_rule`（规则与升级路径） | `dispatch.exception`、`dispatch.exception.handle`、`dispatch.exception.urge` |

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

> 批三**只追加一个展示件 `.timelimit`**（剩余 / 逾期时限牌，含 `.warn`/`.danger`/`.ok`/`.off` 修饰），用于「逾期只用 `.urgecard` 与 `.timelimit` 呈现」；其余 6 屏全部复用上表（表格 `.tbl .tbl-sm .tb-x .wrap`、指标 `.kpis`、规则块 `.vlist`/`.vrow`、字段块 `.fgrid .c3`/`.field`/`.fld-read`、记录 `.tl`、催办卡 `.urgecard`、详情 `.dochead`/`.fbrow`、钻取 `.drilllink`）。分面勾选用原生 `input[type=checkbox]` + `.vrow`，关键词高亮用内联样式，均未新增类名。

### ③ 工具层（唯一 `<script>` 共用 7 函数 + 批二批三批四各 6 个 init）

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

批三同样只加业务函数（不改上面 7 个）：`t3E` `t3Int` `t3Set` `t3Bdg` · `supSync` / `supRowStatus` / `initSupervise` · `fbLogRound` / `initFeedback` · `ugAddTl` / `initUrge` · `initReply` · `rdSync` / `initRead` · `seApply` / `initSearch`。

批四同样只加业务函数（不改上面 7 个）：`t4E` `t4Set` `t4Bdg` `t4Rows` · `cxSync` / `cxSelect` / `initCancel` · `nextCorrectNo` / `coSync` / `initCorrect` · `scSync` / `scCanRead` / `initSecurity` · `ckRun` / `ckLocate` / `initCheck` · `vrDiff` / `vrStat` / `initVersion` · `exSync` / `exSelect` / `initException`。批四**只追加一个展示件 `.diffbox` 系列**（`.diffhd` `.dpara` `.dside` `.dmark` `.diffsum`，版本段落级对照），其余复用上表。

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

### 6.4 第 3 批五类数据（新增口径，与上表自洽）

| 类型 | 口径 |
|---|---|
| 督办 | 18 项 = 已完成 14（按期 12 · 超期完成 2）+ 在办 2（未开始 1 · 进行中 1）+ 逾期 2；完成率 77.8%；平均完成 8.6 天 / 要求 10 天（提前 1.4 天）；来自 6 份文件、抽取 18 条；按部门 技术管理部 4/3（75%·逾期 1）· 结构一所 4/3（75%·1）· 结构二所 3/2（66.7%·0）· 质量管理部 5/4（80%·0）· 财务管理部 2/2（100%·0）。**表内 12 行 = 已完成 8 + 逾期 2 + 在办 2，另 6 项已完成不再列出** |
| 反馈 | 待审核 2 · 本月 12（日均 0.7）· 佐证不全 1 · 退回 1；反馈轮次 4（12-12 退回 → 12-15 退回 → 12-18 通过 → 12-18 补充说明待审）；完成率 100% · 佐证 3/3 · 需复查 否 · 形成新制度 是（维海发〔2026〕90 号拟稿） |
| 催办 | 待催办 3（任务 2 · 回执 1）· 本月 6 次（涉及 4 项）· 已升级 2（部门负责人 1 · 分管领导 1）· 平均响应 1.8 天 / 要求 1 天（超 0.8）；分级 3 / 7 / 15 / 30 天；自动扫描每日 09:00；逾期合计 35 天 |
| 收文答复 | 应答复 8 件 · 已答复 6 · 处理中 1 · 超期 1（SW-2026-0178，逾期 13 天）· 平均 4.2 天 / 要求 10 天（提前 5.8 天）· 按期率 75.0%；未答复原因 3 条（待资料 / 待决策 / 责任人变更） |
| 查阅确认 | 应确认 186 人（8 份文件按在职员工动态计算）· 已确认 162（勾选 148 + 纸质 14，87.1%）· 未确认 24 · 超期未确认 6；表内按文件计人次 398 / 已确认 356（人维度去重 186）；确认期限 7 个工作日；提醒 8 人 · 未提醒 16 人 |
| 检索 | 命中 10 件 / 共 286 件；已存检索条件 3 条；分面 文种 9 项合计 286 · 年度 286/254/231/208/196 · 密级 186/86/14 · 部门 42/38/56/64/24/18 · 状态 274/12/4/2；命中片段最多 3 段 |

### 6.5 第 3 批五张表（字段级契约）

| 表 | 主键 | 关键字段 | 唯一 / 约束 |
|---|---|---|---|
| `doc_supervise` 督办任务 | `id` | `doc_id` `doc_no`（冗余，检索用）`clause_no` `clause_text` `task_no` `task_text` `dept_id` `owner_id` `due_date` `priority`(高/中/低) `need_ev`(是否需佐证) `status`(未开始/进行中/待审核/已完成/退回) `ev_cnt` `fb_cnt` `close_at` `created_by` `created_at` | `task_no` 唯一（`SP-{文号四位}-{条序}`）；**一个任务只允许一个主责人**（`owner_id` 单值）；`due_date ≥ doc_draft.pub_date`；`need_ev=1` 时 `ev_cnt ≥ 1` 方可置已完成 |
| `doc_feedback` 执行反馈 | `id` | `sup_id` `round` `fb_by` `fb_at` `result`(已完成/部分完成/未完成) `finish_date` `note`（≤300 字）`ev_cnt` `flow_change` `audit_result`(通过/部分通过/退回) `audit_by` `audit_at` `audit_note`（≤200 字）`reject_reason`(佐证不全/完成不彻底/与文号要求不符) | `(sup_id, round)` 唯一；`result='已完成'` 时 `ev_cnt ≥ 1`；`audit_result='退回'` 时 `reject_reason` 必填；退回后 3 个工作日内须重报 |
| `doc_urge` 催办记录 | `id` | `obj_type`(任务/回执) `obj_id` `obj_label` `owner_id` `overdue_days` `urge_seq` `urge_at` `urge_by` `channel`(站内/飞书/电话) `resp_at` `resp_text` `escalate_level`(无/责任人/部门负责人/分管领导/总经理) `escalate_at` | 只追加，**无 update / delete 接口**；`urge_seq` 按对象自增；`urge_seq ≥ 2` 且 `resp_at is null` 触发升级 |
| `doc_reply_rel` 收文答复关联 | `id` | `sw_no`（收文号，只读引用）`sw_title` `sw_org` `sw_date` `reply_due` `doc_id`（本模块发文，可空）`reply_type`(新建发文答复/引用已有发文答复) `reply_at` `reply_status`(未答复/处理中/已答复/超期未答复) `key_point`（≤200 字）`reply_req`（≤100 字）`dept_id` `owner_id` | `sw_no` 可对应多条 `doc_id`；**只写本表，不改收文管理任何字段**；`reply_status` 由收文管理只读同步 |
| `doc_read` 查阅确认 | `id` | `doc_id` `doc_no` `title` `pub_date` `need_scope`(全员/各部门负责人/部门负责人及以上/指定部门) `scope_cnt` `read_cnt` `due_date` `read_at` `read_way`(勾选确认/纸质签收) `read_duration` `confirm_flag` `overdue_flag` `remind_cnt` `last_remind_at` | `(doc_id, emp_id)` 唯一；`scope_cnt` 由「在职员工 × 应确认文件类型 − 免确认登记」动态计算；确认记录**永久保留**；秘密级只存 `doc_no`/`title`/`confirm_flag`，不存正文 |

### 6.6 状态机（第 3 批主链）

```
督办任务：未开始 → 进行中 → 待审核 → 已完成
                          └→ 退回 → 进行中（限 3 个工作日重报）
查阅确认：待确认 → 已确认；待确认 →（过截止日）超期未确认
催办对象：未到期 → 待催办 → 已催办待响应 → 已响应；逾期升级：责任人 → 部门负责人 → 分管领导 → 总经理
```

| 迁移 | 前置校验 | 触发 / 不可逆点 |
|---|---|---|
| 未开始 → 进行中 | 已分配责任人与完成日 · 条款映射已人工确认 | 首次反馈或催办响应即转进行中 |
| 进行中 → 待审核 | 完成情况非空 · `result='已完成'` 时 `ev_cnt ≥ 1` · 完成说明 ≤300 字 | 提交反馈即锁轮次，改动须新开一轮 |
| 待审核 → 已完成 | 审核结论 ∈ {通过, 部分通过} · 审核意见 ≤200 字 | **通过即关闭任务**，关闭后仍可追加说明（不改结论） |
| 待审核 → 退回 | `reject_reason` 必填 | 退回后任务状态回退 `进行中`，督办完成数 −1、进行中 +1；3 个工作日内重报 |
| 任务逾期 → 催办 | `overdue_days ≥ 3` | D+3 责任人 · D+7 部门负责人 + 抄送督办人 · D+15 分管领导 + 月度通报 · D+30 总经理约谈 |
| 催办 → 升级 | `urge_seq ≥ 2` 且未响应 | 升级后须 1 个工作日内响应；连续 2 次升级列入通报 |
| 待确认 → 已确认 | 阅读完成 · 勾选承诺或纸质签收登记 | 记录永久保留，不可撤销、不可代签 |
| 待确认 → 超期未确认 | `today > due_date` 且 `confirm_flag = 0` | 进入未确认名单并按日提醒；秘密级只显示标题与密级 |

### 6.7 第 4 批六类数据（新增口径，与上表自洽）

| 类型 | 口径 |
|---|---|
| 作废 | 本年作废 4 件 · 撤回中 1 件 · 已公告 3 件 · 作废率 1.4%（4 / 286）；申请表 5 行 = 已作废 4（其中 31 号未公告可撤销）+ 撤回中 1（80 号）；42 号已分发 6 / 已签收 6，回收 12 份 / 完成 10 份（6 个对象 5 回收 1 未回收，回收率 83.3%）；公告 3 件（站内 2 · 对外 1），知悉确认 82 / 86（95.3%）；纸质回收合计 45 份 |
| 更正 | 本年更正 2 件（42 号 · 78 号）· 待出更正 1 件（88 号 → 88-1 待印发）· 历史 1 件（维海〔2025〕118 号，2025-12-09）；已通知 5 个 · 未通知 1 个（财务管理部，通知率 83.3%）；通知方式 书面通知 1 · 函告 2 · 邮件 1 · 电话 1；更正件编号一律原号 + `-1`（`/ -2`） |
| 密级 | 公开 186 · 内部 86 · 秘密 14 = 286；越权拦截 3 次（不知悉范围 1 · 秘密级下载 1 · 转发 1）· 密级变更 2 次（均升密：88 号 · 90 号 内部 → 秘密，升 2 / 降 0）；88 号知悉范围 36 人（总经理办公室 3 · 财务管理部 6 · 指定人员 3 · 技术管理部 24 需审批） |
| 合规校验 | 校验项 12（阻断 8 · 警告 4）· 本月校验 286 次（提交核稿 96 · 提交签发 92 · 印发前 98）· 不合规 6 次 · 已修复 6 次 · 通过率 97.9%；12 项合计不通过 24 次，最高 3 项 主送单位 4 · 附件说明 4 · 正文最少字数 3 |
| 版本 | 维海发〔2026〕86 号 4 版本：V1 862 字 / V2 886（要素 2：密级、主送）/ V3 912（要素 1：增加条款）/ V4 912（签发定稿锁定）；修订 3 次（正文 2 · 要素 1）；V3→V4 差异段落 2 · 新增 0 · 删除 0 · 修改 2；要素变更 5 字段（密级 / 主送 / 紧急程度 / 印发份数 / 附件数） |
| 异常 | 6 项 = 退回重拟 2 + 逾期未签发 1 + 编号占用未印发 2 + 已印发未送达 1；待处理 3 · 处理中 1 · 已处理 2 · 处理率 33.3% · 平均停留 4.5 天；按月 6 行合计 21 项 / 已处理 17（81.0%）/ 平均 2.7 天；规则 6 类（编号占用未印发 2 日 · 逾期未签发 2 日 · 退回未重提 3 日 · 已印发未送达 时限+7 天 · 会签超时 2 日 · 督办逾期） |

### 6.8 第 4 批六张表（字段级契约）

| 表 | 主键 | 关键字段 | 唯一 / 约束 |
|---|---|---|---|
| `doc_cancel` 作废 | `id` | `doc_id` `doc_no` `title` `pub_date` `dist_cnt` `ack_cnt` `cancel_reason`(内容错误/政策变化/事项取消/口径有误/其他) `cancel_basis`（≤200 字）`printed_flag` `need_return` `return_copies` `return_done` `correct_flag` `correct_no` `notice_flag` `notice_date` `apply_id` `apply_by` `apply_at` `appr_no` `status`(作废申请/撤回中/已作废/已撤回) `void_at` | `doc_id` 唯一（一文件一条作废记录）；`cancel_reason` 枚举非空；`cancel_basis ≤ 200`；**只写状态，无 delete 接口**，编号 / 正文 / 分发 / 回执不删 |
| `doc_correct` 更正 | `id` | `doc_id`（原件）`orig_no` `orig_title` `correct_type`(内容更正/要素更正/补充说明) `correct_item` `new_no` `new_title` `security_level` `urgency` `need_reseal` `replace_flag`（恒 0）`clause_cnt` `correct_note`（≤200 字）`affect_exec` `appr_no` `issue_date` `status`(待更正/已出更正件/已通知) | `new_no` 唯一且由 `nextCorrectNo(orig_no)` 生成（`原号-1`、`原号-2`）；`security_level` 不低于原件；`replace_flag = 0`（原文件保留）；`doc_id` 与 `new_no` 双向关联 |
| `doc_security` 密级与知悉范围 | `id` | 密级：`doc_id` `doc_no` `level`(公开/内部/秘密) `level_def` `visible_roles` `visible_content`(全文/仅标题与摘要) `download_flag` `forward_flag` `changer_role` `doc_cnt`；知悉范围（子表 `doc_security_scope`）：`scope_type`(全员/部门/岗位/指定人员) `scope_obj` `person_cnt` `need_appr`(查阅是否需审批) `effect_date` `status` | `doc_id` 唯一；`level` 变更只能升，降密须 `changer_role = 总经理` 并留密级变更审批单；`level='秘密'` 时 `visible_content='仅标题与摘要'`、`download_flag=0`、`forward_flag=0`；`(doc_id, scope_type, scope_obj)` 唯一，范围变更**即时生效**并写 `doc_security_log`；接口层按本表判定，前端隐藏不作为权限 |
| `doc_check_rule` 校验规则 | `id` | `rule_no` `rule_name` `rule_type`(element/regex/ref/count) `field` `regex` `expr` `level`(阻断/警告) `stage`（提交核稿/提交签发/印发前）`fail_example` `enabled` `ver` `effect_date` | `(rule_name, ver)` 唯一；`stage` 允许三时点组合；规则改动留版本与生效日；**阻断项不通过不得进入下一环节** |
| `doc_version` 版本 | `id` | `doc_id` `ver`(V1..Vn) `gen_at` `gen_reason`(初稿/核稿修改/会签修改/签发定稿) `editor_id` `body_words` `field_chg_cnt` `body_snapshot`（段落数组 JSON）`diff_cnt` `lock_flag` `lock_at` `lock_by` `status`(当前/历史) | `(doc_id, ver)` 唯一且**只增不删**；`lock_flag=1` 后不可解锁、不可基于其新建版本（须走更正另立版本线）；diff 以段落为最小单位 |
| `doc_exception` 异常 | `id` | `doc_id` `doc_no` `ex_type`(退回重拟/逾期未签发/编号占用未印发/已印发未送达/会签超时/督办逾期) `stage`(拟稿/核稿/会签/签发/印发/送达/督办) `ex_desc` `stay_days` `owner_id` `suggest` `status`(待处理/处理中/已处理/已上报) `action`(催办/退回/转他人签发/作废编号) `note`（≤200 字）`handle_by` `handle_at` `report_flag` | 同一 `(doc_id, ex_type)` 未关闭只能有一条；`note` 必填方可置已处理；**异常不自动关闭**，处理只推进流程、不改文件内容 |

### 6.9 状态机（第 4 批主链）

```
作废：已印发 → 作废申请 → 已作废（审批通过 + 已公告）
                        └→ 已撤回（未公告时撤销申请）
更正：待更正 → 已出更正件（new_no = orig_no-1）→ 已通知（全部已收文单位确认）
异常：待处理 → 处理中 → 已处理；无法推进 → 已上报（总经理确认作废或改派）
版本：V1 → V2 → V3 → V4（签发定稿置 lock_flag=1，之后只读）
密级：内部 → 秘密（即时生效，重算知悉范围）；秘密 → 内部 仅总经理批准并留审批单
```

| 迁移 | 前置校验 | 不可逆点 / 触发 |
|---|---|---|
| 已印发 → 作废申请 | `cancel_reason` ∈ 枚举 · `cancel_basis ≤ 200` · 审批单号非空 | 申请提交即冻结原文件状态，期间不得再分发 |
| 作废申请 → 已作废 | 审批通过 · 已印发件 `return_done = return_copies` 或声明作废 · 已公告 | **号位保留不复用**；台账、检索结果同步标红 |
| 作废申请 → 已撤回 | `notice_flag = 0`（未公告） | 公告后不可撤销，公告对外失效 |
| 待更正 → 已出更正件 | `new_no` 由 `nextCorrectNo` 生成且未被占用 · 密级不低于原件 · 已重新用印 | 原件正文不动，`replace_flag` 恒 0 |
| 已出更正件 → 已通知 | 全部已收文单位 `confirm_status = 已确认` | 未通知齐不得结案 |
| 待处理 → 处理中 | 已选处理动作 · 责任人明确 | 处理不改文件内容，只记录推进动作 |
| 处理中 → 已处理 | `note` 非空（≤200 字） | 关闭后统计口径同步递减，记录永久留痕 |
| 处理中 → 已上报 | 无法推进（编号占用超 5 日 / 逾期超时限 2 日） | 上报总经理确认作废编号或改派签发人 |
| V(n) → V(n+1) | 环节提交（核稿 / 会签 / 签发） | `lock_flag=1` 后永久锁定，任何人不可解锁 |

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

### 7.3 批三三条（本批新增，违反即失败）

1. **不得改写收文数据**：`SW-*` 收文号只作引用，`doc_reply_rel` 只写本模块关联表；答复发文自动回写收文号，但收文管理的登记 / 拟办 / 传阅一律不出现、不可写。
2. **不得承接项目任务**：督办只覆盖文件正文明确要求的事项，不做任务分解、甘特图、工时填报，不替代项目管理与计划管理。
3. **不得实现即时通讯**：无聊天、评论、@提醒；催办只走站内与飞书通知，记录进催办台账不可删除，不涉及个人考核评分；秘密级文件不显示正文，查阅确认仍须签收但只显示标题与密级；全程无印章图形。

### 7.4 批四四条（本批新增，违反即失败）

1. **不得物理删除**：作废、更正、异常处理一律只置状态；文件、正文、分发记录、回执、催办记录全部保留，`doc_cancel` / `doc_exception` 不提供 delete 接口，检索中仍可查到并标注「已作废」。
2. **不得降密无审批**：`doc_security.level` 只能升；降密须总经理审批并留审批单与变更记录，可见范围随之重算；秘密级不显示正文、不可下载、不可转发，判定在接口层（`scCanRead` 对应服务端拦截点），前端隐藏按钮不作为权限。
3. **不得修改已签发正文**：`doc_version.lock_flag = 1` 后段落快照与 `doc_draft.body_text` 只读，版本只增不删；要改只能出更正件另立版本线（`原号-1`）。
4. **不得改写来源模块**：作废与更正只改本模块文件状态，不回写合同、收文、用印、档案；通知已收文单位只登记「通知事实 + 方式 + 日期 + 确认状态」，不做邮件 / 短信发送界面。

## 8. 提交

```bash
git add docs/oa/dispatch/part4-comp.html docs/oa/dispatch/index.html docs/oa/dispatch/README.md
git commit -m "feat(dispatch): 第4批 合规与异常 6屏"
git push origin main
```
