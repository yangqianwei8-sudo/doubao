# 合同管理 · 拟签与起草 + 评审与签署 + 履约与变更 + 结算回款与关闭 + 报表配置与审计（第 1–5 批 · 全部完成）

我方（四川维海科技有限公司）与甲方客户签订的咨询 / 优化 / 审图类业务服务合同，从商机赢单拟签、起草、条款引用、相对方核验、台账总览，到评审会签、法务风险、审批与用印、签署回执、生效登记、文本版本，再到履约节点核销、进度跟踪、变更与补充协议、中止恢复、违约索赔、到期续签，到结算关联、开票登记、回款跟踪、产值确认、履约评价与关闭终止，最后到合同报表与导出、到期与风险预警、配置中心、合同权限、操作日志、归档与历史的 30 屏高保真原型（五批全部完成）。

## 屏清单

| 屏号 | 视图 | 容器 id | 主要对象 | 关键只读引用 |
| --- | --- | --- | --- | --- |
| 01 | 合同工作台 | `v-01` | 年度指标、待我处理、状态分布、30 天内到期、动态与趋势、业务类型分布 | 商机管理、审批管理、用印管理 |
| 02 | 拟签任务池 | `v-02` | 拟签任务、接收与起草、退回与重新指派、拟签时效 | 商机管理、客户管理、人事管理 |
| 03 | 合同起草 | `v-03` | 合同抬头、四段表单、服务明细、金额闭合校验、起草校验 | 客户管理、商机管理、条款库、用印管理、审批管理 |
| 04 | 条款库 | `v-04` | 条款分类树、条款清单、条款详情与引用记录 | 合同起草 |
| 05 | 相对方核验 | `v-05` | 主体信息、资质与信用、履约能力、签约人核验 | 客户管理、诉讼管理、回款管理 |
| 06 | 合同台账 | `v-06` | 全量合同清单、筛选、表尾合计、台账口径与版本 | 结算管理、回款管理 |
| 07 | 合同评审 | `v-07` | 评审项表（8 项）、会签意见三栏、评审汇总与完成度、提交门禁 | 审批管理 `SP-2026-0058`、风险管理 `FX-2026-0021` |
| 08 | 法务与风险评估 | `v-08` | 条款风险识别（8 条）、法务意见 `FY-2026-0042`、风险汇总 | 条款库、风险管理 `FX-2026-0021` |
| 09 | 审批与用印申请 | `v-09` | 合同审批 6 条、审批工作区、用印申请 5 条、印章清单 | 审批管理 `SP-2026-0058`、用印管理 `UY-2026-0138` |
| 10 | 签署与回执 | `v-10` | 签署四段（我方 / 甲方 / 回执 / 生效校验）、签署记录、快递跟踪 | 用印管理、档案管理 |
| 11 | 生效登记 | `v-11` | 生效台账 8 份、生效登记卡、生效后自动动作、批量条 | 结算 / 回款 / 交付 / 产值管理 |
| 12 | 文本版本管理 | `v-12` | 版本树（主合同 v1–v3 + 补充协议）、版本详情、版本对照差异表 | 审批管理、用印管理 |
| 13 | 履约计划与节点 | `v-13` | 合同抬头、7 节点可核销台账（权重 / 金额 / 完成依据）、节点核销卡、履约要素 | 交付管理 `JF-2026-0126`、生产管理 `SC-2026-0342` |
| 14 | 履约进度跟踪 | `v-14` | 履约进度台账 10 份、健康度判定、进度登记、健康度规则 | 交付管理、结算管理（仅进度百分比） |
| 15 | 合同变更与补充协议 | `v-15` | 变更申请 6 条、影响评估金额算式、补充协议 5 条、变更规则 | 审批管理 `SP-2026-0061`、用印管理 `UY-2026-0141` |
| 16 | 中止与恢复 | `v-16` | 中止记录 5 条、恢复记录 4 条、中止登记、中止规则 | 审批管理 `SP-2026-0043` |
| 17 | 违约与索赔 | `v-17` | 违约事件 6 条、索赔记录 4 条、违约认定与违约金算式、证据清单 | 法务 `FY-2026-0042`、风险 `FX-2026-0021`、诉讼 `SS-2026-0008` |
| 18 | 到期与续签管理 | `v-18` | 到期台账 10 份、到期处置（续签 / 终止 / 已完结）、到期规则 | 结算管理、交付管理、客户管理 |
| 19 | 合同结算关联 | `v-19` | 合同口径核对行 5 项、结算节点关联 6 单（含 1 审批中 / 1 差异）、对账字段块 | 结算管理 `JS-2026-0174`~`0207`、回款管理 `HK-2026-0241 / 0248` |
| 20 | 开票与发票登记 | `v-20` | 开票申请关联 5 单（1 待开 / 1 红冲）、发票登记 5 张、开票规则 | 财务管理 `KP-2026-0142`~`0163`、`FP-20261118-0038` 等、客户管理 |
| 21 | 回款跟踪 | `v-21` | 回款节点 5 期（已收 2 / 逾期 1 / 未到期 2）、回款健康、逾期处理建议 | 回款管理 `HK-2026-0241 / 0248` |
| 22 | 产值确认关联 | `v-22` | 产值关联 5 单（1 待确认）、产值与履约对照 7 节点（1 偏差超 10%）、产值规则 | 产值管理 `CZ-2026-0098`~`0131`、结算管理 |
| 23 | 履约评价 | `v-23` | 评价列表 8 条（2 草稿 / 1 待改进）、五维加权评价表单（4.61 优）、评价口径 | 人事管理、客户管理（仅口径声明） |
| 24 | 合同关闭与终止 | `v-24` | 关闭台账 8 份、关闭条件校验 6 项（通过 4）、关闭处置与未尽事项、关闭规则 | 诉讼管理 `SS-2026-0008`、法务 `FY-2026-0042` |
| 25 | 合同报表与导出 | `v-25` | 筛选 5 项、指标卡 6、报表清单 8 份、合同额维度分析 3 段（类型 / 甲方 / 季度）、异常合同 4 条 | 最近导出 4 条、导出审批留痕 |
| 26 | 到期与风险预警 | `v-26` | 预警列表 10 条（高 3 / 中 5 / 低 2）、预警规则 10 条、预警分布与响应时效、预警处置记录 | 风险管理 `FX-2026-0021`、生产管理 `SC-2026-0342` |
| 27 | 配置中心 | `v-27` | 四页签：合同类型 5 / 字段 20（附件内置）/ 规则 15 / 字典 6 类 36 项 + 配置变更记录 | 仅本模块合同类型、字段、规则、字典 |
| 28 | 合同权限 | `v-28` | 角色树 8、数据范围 5 选 1、操作矩阵 16 项、字段四态 10×3、共享与脱敏规则 | 仅合同数据可见范围与字段脱敏 |
| 29 | 操作日志 | `v-29` | 指标 3、筛选 5、日志 10 条、导出记录 3 条、关键变更审计 4 条 | 日志只读不可编辑、导出留痕 |
| 30 | 归档与历史 | `v-30` | 归档管理 8 份（待归档 2 / 已归档 6）、归档卡与校验 5 项、历史查询 8 份（2022–2025） | 档案管理 `DA-2026-0186 / DA-2025-0186` |

## 批次进度

| 批次 | 范围 | 屏数 | 文件 | 状态 |
| --- | --- | --- | --- | --- |
| 第 1 批 | 拟签与起草 | 6 | `part1-draft.html` | 已完成 |
| 第 2 批 | 评审与签署 | 6 | `part2-sign.html` | 已完成 |
| 第 3 批 | 履约与变更 | 6 | `part3-perform.html` | 已完成 |
| 第 4 批 | 结算回款与关闭 | 6 | `part4-close.html` | 已完成 |
| 第 5 批 | 报表配置与审计 | 6 | `part5-config.html` | 已完成 |

累计入口 `index.html` 现为 **30 屏合并版**（draft 6 + sign 6 + perform 6 + close 6 + config 6），样式与 `:root` 只保留一份，导航五组共 30 项不重复。

导航分组固定为 `data-group="draft" | "sign" | "perform" | "close" | "config"`，五组各 6 项，共 30 项，顺序 draft → sign → perform → close → config。共用组件类 `.kpi / .tbl / .badge / .tag / .bar / .money / .tabs / .tab / .tabgroup / .fld / .card / .tl / .avatar / .chip / .tree / .sumrow / .checklist / .lock / .contracthead / .statustrack / .difftag / .versiontree / .amtbox` 一次建全，五批未改名、未另建一套。

## 目录结构

```text
docs/oa/contract/
├── index.html            # 30 屏合并入口（最终版，五组导航）
├── part1-draft.html      # 第 1 批 拟签与起草 v-01~v-06
├── part2-sign.html       # 第 2 批 评审与签署 v-07~v-12
├── part3-perform.html    # 第 3 批 履约与变更 v-13~v-18
├── part4-close.html      # 第 4 批 结算回款与关闭 v-19~v-24
├── part5-config.html     # 第 5 批 报表配置与审计 v-25~v-30
└── README.md             # 屏清单 / 批次进度 / 目录结构 / C1–C30 落地卡索引 / Pages 路径
```

| 批次 | 文件 | 屏清单 |
| --- | --- | --- |
| 第 1 批 | `part1-draft.html` | 01 合同工作台 / 02 拟签任务池 / 03 合同起草 / 04 条款库 / 05 相对方核验 / 06 合同台账 |
| 第 2 批 | `part2-sign.html` | 07 合同评审 / 08 法务与风险评估 / 09 审批与用印申请 / 10 签署与回执 / 11 生效登记 / 12 文本版本管理 |
| 第 3 批 | `part3-perform.html` | 13 履约计划与节点 / 14 履约进度跟踪 / 15 合同变更与补充协议 / 16 中止与恢复 / 17 违约与索赔 / 18 到期与续签管理 |
| 第 4 批 | `part4-close.html` | 19 合同结算关联 / 20 开票与发票登记 / 21 回款跟踪 / 22 产值确认关联 / 23 履约评价 / 24 合同关闭与终止 |
| 第 5 批 | `part5-config.html` | 25 合同报表与导出 / 26 到期与风险预警 / 27 配置中心 / 28 合同权限 / 29 操作日志 / 30 归档与历史 |

## 落地卡索引

| 卡片 | 对应屏 | 章节 |
| --- | --- | --- |
| C1 合同工作台 | `v-01` | [C1](#c1-合同工作台-v-01) |
| C2 拟签任务池 | `v-02` | [C2](#c2-拟签任务池-v-02) |
| C3 合同起草 | `v-03` | [C3](#c3-合同起草-v-03) |
| C4 条款库 | `v-04` | [C4](#c4-条款库-v-04) |
| C5 相对方核验 | `v-05` | [C5](#c5-相对方核验-v-05) |
| C6 合同台账 | `v-06` | [C6](#c6-合同台账-v-06) |
| C7 合同评审 | `v-07` | [C7](#c7-合同评审-v-07) |
| C8 法务与风险评估 | `v-08` | [C8](#c8-法务与风险评估-v-08) |
| C9 审批与用印申请 | `v-09` | [C9](#c9-审批与用印申请-v-09) |
| C10 签署与回执 | `v-10` | [C10](#c10-签署与回执-v-10) |
| C11 生效登记 | `v-11` | [C11](#c11-生效登记-v-11) |
| C12 文本版本管理 | `v-12` | [C12](#c12-文本版本管理-v-12) |
| C13 履约计划与节点 | `v-13` | [C13](#c13-履约计划与节点-v-13) |
| C14 履约进度跟踪 | `v-14` | [C14](#c14-履约进度跟踪-v-14) |
| C15 合同变更与补充协议 | `v-15` | [C15](#c15-合同变更与补充协议-v-15) |
| C16 中止与恢复 | `v-16` | [C16](#c16-中止与恢复-v-16) |
| C17 违约与索赔 | `v-17` | [C17](#c17-违约与索赔-v-17) |
| C18 到期与续签管理 | `v-18` | [C18](#c18-到期与续签管理-v-18) |
| C19 合同结算关联 | `v-19` | [C19](#c19-合同结算关联-v-19) |
| C20 开票与发票登记 | `v-20` | [C20](#c20-开票与发票登记-v-20) |
| C21 回款跟踪 | `v-21` | [C21](#c21-回款跟踪-v-21) |
| C22 产值确认关联 | `v-22` | [C22](#c22-产值确认关联-v-22) |
| C23 履约评价 | `v-23` | [C23](#c23-履约评价-v-23) |
| C24 合同关闭与终止 | `v-24` | [C24](#c24-合同关闭与终止-v-24) |
| C25 合同报表与导出 | `v-25` | [C25](#c25-合同报表与导出-v-25) |
| C26 到期与风险预警 | `v-26` | [C26](#c26-到期与风险预警-v-26) |
| C27 配置中心 | `v-27` | [C27](#c27-配置中心-v-27) |
| C28 合同权限 | `v-28` | [C28](#c28-合同权限-v-28) |
| C29 操作日志 | `v-29` | [C29](#c29-操作日志-v-29) |
| C30 归档与历史 | `v-30` | [C30](#c30-归档与历史-v-30) |

## Pages 路径

站点根相对路径：`/docs/oa/contract/index.html`（30 屏合并入口，含 draft + sign + perform + close + config 五组导航）；分批复刻件 `part1-draft.html`（6 屏）、`part2-sign.html`（12 屏）、`part3-perform.html`（18 屏）、`part4-close.html`（24 屏）、`part5-config.html`（30 屏）。

GitHub Pages：`https://yangqianwei8-sudo.github.io/doubao/oa/contract/`

---

## C1 合同工作台（v-01）

**① 组件与路由**
路由 `/contract/workbench`，视图容器 `#v-01`，导航 `data-view="v-01"` ｜ 组件：`.kpi`×6、`.taskrow`×4 组、`.tbl`×3、`.badge`、`.bar`、`.tl`、`.mg`（纯 CSS 双色柱）。

**② 数据模型**
`DashboardKpi{ newContracts:int, contractAmountCents:long, performingCount:int, pendingReviewCount:int, pendingSealCount:int, expireIn30Count:int }` ｜ `TodoItem{ bizType:'review'|'seal'|'receipt'|'change', contractNo:string, contractName:string, amountCents:long, route:string }` ｜ `StatusBucket{ status:ContractStatus, count:int, amountRatio:decimal }` ｜ `ExpiringContract{ contractNo, contractName, partyName, partyNo, contractAmountCents, endDate:date, remainDays:int, progressPercent:int, ownerId, overdue:boolean }` ｜ `MonthTrend{ month:string, signAmountCents:long, effectAmountCents:long }` ｜ `TypeBucket{ contractType, count:int, amountCents:long, amountRatio:decimal }`。必填：`contractNo / contractName / amountCents / status`。

**③ 状态机**
本屏只读聚合，不写状态；状态枚举与 C6 一致（`DRAFT / PENDING_REVIEW / REVIEWING / PENDING_SEAL / EFFECTIVE / PERFORMING / TERMINATED / ARCHIVED`）。

**④ 字段级校验**
`contractAmountCents` 以「分」整数存储，展示层 `￥千分位.00`；`amountRatio` 一位小数且同一口径合计 100.0%（允许末位误差）；`remainDays = endDate - today`，`remainDays < 0` 视为逾期；`pendingReviewCount` 必须等于 `PENDING_REVIEW` 桶数量。

**⑤ 按钮与交互**
KPI 卡点击 → 带 `status` 参数跳 `v-06` ｜ `.taskrow` 点击 → 跳 `v-03`（review/change）或 `v-06`（seal/receipt）｜ 「全部」→ `v-06` ｜ 卡片全部只读，不提供新增/删除入口。

**⑥ 禁止项**
不出现结算、回款、开票、履约评价、归档操作界面；不出现审批流程图与印章图样；不提供合同新建入口（新建只从 `v-02` 接收）。

## C2 拟签任务池（v-02）

**① 组件与路由**
路由 `/contract/pre-sign`，容器 `#v-02` ｜ 组件：`.filters`、`.tabs/.tab[data-scope=all|urgent|overdue|returned]`、`.tbl.compact`、`.badge`、`.card`（接收卡）、`.fld`、`.defs`。

**② 数据模型**
`PreSignTask{ taskNo:string(必填, NQ-YYYY-NNNN), opportunityNo:string(必填, SJ-YYYY-NNNN), opportunityName:string(必填), partyNo:string(必填, KH-YYYY-NNNN), partyName:string(必填), contractType:enum(必填), winAmountCents:long(必填), planAmountCents:long(必填), winDate:date(必填), signLimitDays:int=5, remainDays:int, ownerId:string(必填), collaboratorIds:string[], status:enum(必填), returnReason:string, returnCount:int }`。

**③ 状态机**
`PENDING_ACCEPT 待接收 → DRAFTING 起草中 → SUBMITTED 已提交评审`；`PENDING_ACCEPT|DRAFTING → RETURNED 已退回`（须 `returnReason`）；`RETURNED → PENDING_ACCEPT`（2 个工作日内重新指派）。

**④ 字段级校验**
`taskNo` 唯一且不可复用；`opportunityNo` 必须存在于商机管理且已赢单；`partyNo` 必须存在于客户管理；`planAmountCents` 与 `winAmountCents` 不一致时必须回填差异原因；`remainDays = 5 - 工作日差`，`<0` 超期；退回时 `returnReason` 必填且 ≥5 字。

**⑤ 按钮与交互**
「接收」→ `PENDING_ACCEPT→DRAFTING` 并预占合同编号后跳 `v-03` ｜ 「起草」→ 跳 `v-03` ｜ 「退回」→ 弹原因输入，`→RETURNED` ｜ 「重新指派」→ `RETURNED→PENDING_ACCEPT` ｜ 页签按 `status/超期` 过滤行，计数与行数一致。

**⑥ 禁止项**
不出现商机阶段推进、报价、投标界面；不出现采购/分包/劳务类任务；不出现供应商字样；不提供手工新建任务（来源必须是商机赢单）。

## C3 合同起草（v-03）

**① 组件与路由**
路由 `/contract/draft/:contractNo`，容器 `#v-03` ｜ 组件：`.contracthead`、`.statustrack`（8 段）、`.difftag`、`.amtbox`（4 项）、`.fld`、`.tbl#svcTable`、`.sumrow`、`.checklist#draftCheck`、`.chip`、`.lock`。

**② 数据模型**
`Contract{ contractNo:string(必填, 预占 HT-YYYY-NNNN), contractName:string(必填), contractType:enum(必填), status:enum(必填), partyNo:string(必填), partyName:string(必填), opportunityNo:string(必填), projectName:string, projectAddress:string, signPlace:string, signDate:date, contractAmountCents:long(必填), currency:'CNY', taxRate:decimal(必填, 6.0%), amountExclTaxCents:long(自动), paymentMode:'NODE'|'ONCE'|'MONTH'(必填), payNodes:PayNode[], invoiceType:enum, settlementNote:string, serviceStart:date(必填), serviceEnd:date(必填), serviceScope:string, deliverables:Deliverable[], perfPlace:string, projectOwnerId:string(必填), bizOwnerId:string(必填), qualityRequirement:string, acceptStandard:string, clauseRefs:ClauseRef[], specialTerms:string, attachments:FileRef[], details:ServiceDetail[], otherFeeCents:long, diffReason:string }` ｜ `PayNode{ name, ratio:decimal, amountCents:long, expectPayDate:date }` ｜ `ServiceDetail{ seq:int, itemName, itemContent, unit, qty:decimal, unitPriceCents:long, amountCents:long, remark }` ｜ `ClauseRef{ clauseNo, version }`。金额字段全部以「分」整数存储。

**③ 状态机**
`DRAFT 草稿 → PENDING_REVIEW 待评审`（8 项校验全通过 + 相对方核验通过 + 差异原因为空或已填）｜ `DRAFT|PENDING_REVIEW → VOID 作废`（编号不复用）｜ 提交后正文锁定，`PENDING_REVIEW → DRAFT` 仅经撤回；其余转移见第 2/3 批。

**④ 字段级校验**
①`contractName` 非空且 ≤100 字；②`contractType` 必选；③甲方 6 项只读字段完整；④`Σ details.amountCents + otherFeeCents === contractAmountCents`；⑤`amountExclTaxCents === round(contractAmountCents / (1 + taxRate))`；⑥`serviceStart < serviceEnd`；⑦`projectOwnerId` 非空；⑧强制条款引用数 ≥ 4（服务范围/付款/违约责任/知识产权）。任一不通过 → 「提交评审」禁用，`.checklist` 对应项标红并给出原因；`|contractAmountCents - winAmountCents| > 0` 时 `.difftag` 标红且 `diffReason` 必填。

**⑤ 按钮与交互**
明细行改数量或单价 → `amountCents`、`Σ`、`amountExclTaxCents`、`.amtbox`、抬头金额实时重算 ｜ 「增加明细行」追加空行并重算 ｜ 付款方式切「一次性/按月」隐藏节点表 ｜ 条款 chip `×` 移除后校验项联动 ｜ 「引用到当前起草」（v-04）→ 追加 chip 并重算条款数 ｜ 「保存草稿」→ 停留本页 ｜ 「提交评审」→ `PENDING_REVIEW`、抬头状态与 `.statustrack` 前移、表单区 `.lock` ｜ 「预览合同」「作废」描边按钮。

**⑥ 禁止项**
不出现审批流程图与审批引擎界面（只登记 `SP-2026-0058`）；不绘制印章、印模、仿盖章；不出现结算、回款、开票、产值、交付明细；不出现提成、奖金、绩效系数。

## C4 条款库（v-04）

**① 组件与路由**
路由 `/contract/clauses`，容器 `#v-04` ｜ 组件：`.tree`（4 组 15 叶）、`.tbl.compact#clauseTable`、`.dgrid`（详情 300/1fr/340）、`.badge`、`.chip`、`.tl`（引用记录）。

**② 数据模型**
`Clause{ clauseNo:string(必填, TK-YYYY-NNNN), clauseName:string(必填), applyTypes:string[](必填), version:string(必填, vN), riskLevel:'HIGH'|'MEDIUM'|'LOW'(必填), mandatory:boolean(必填), useCount:int, updatedAt:date, enabled:boolean, body:string[], riskPoints:string[], refRecords:ClauseRefRecord[] }` ｜ `ClauseRefRecord{ contractNo, refDate:date }`。

**③ 状态机**
`ENABLED 启用 ⇄ DISABLED 停用`；`vN → vN+1`（新版本）后旧版本保留只读，已引用合同不自动升级；`mandatory && DISABLED` 不允许。

**④ 字段级校验**
`clauseNo` 唯一；`version` 单调递增不可回退；`riskLevel='HIGH'` 变更须法务确认并留痕；`mandatory=true` 的条款在 v-03 引用数不足时阻断提交；`refRecords` 只增不改。

**⑤ 按钮与交互**
点行 → 右侧/下方详情联动（编号、名称、适用类型、版本、风险等级、正文、风险点、引用记录）｜ 「查看」展开正文 ｜ 「引用」与「引用到当前起草」→ 向 `#clauseChips` 追加 `data-req` chip 并同步 `ck-clause` ｜ 「新版本」「上传新版本」→ 版本 +1｜ 停用条款置灰且不可引用。

**⑥ 禁止项**
条款正文只作为条款文本，不写说明段落、不写方法论；不出现法务审批流程页；不出现外部法规链接或在线抓取。

## C5 相对方核验（v-05）

**① 组件与路由**
路由 `/contract/party-verify/:partyNo`，容器 `#v-05` ｜ 组件：`.badge`（核验状态）、`.defs`、`.tbl`×2、`.checklist#verifyCheck`（8 项）、`.tl`（核验记录）、`.chip`（授权委托书）。

**② 数据模型**
`PartyVerify{ partyNo:string(必填), partyName:string(必填), verifyStatus:'UNVERIFIED'|'PARTIAL'|'VERIFIED'(必填), qualifications:Qualification[], creditChecks:CreditCheck[], capability:Capability, signer:Signer }` ｜ `Qualification{ name, level, certNo, expireDate:date, state:'VALID'|'NEAR_EXPIRE'|'EXPIRED' }` ｜ `CreditCheck{ channel, checkDate:date, result }` ｜ `Capability{ coopTimes:int, historyAmountCents:long, historyPayRate:decimal, historyScore:decimal, activeContractCount:int, hasArrears:boolean }` ｜ `Signer{ name, title, idNoMasked:string, poaFile:FileRef, scope, validTo:date, verifyMethod:'ORIGINAL'|'COPY'|'ESIGN', verifierId, verifiedAt:date }`。

**③ 状态机**
`UNVERIFIED 未核验 → PARTIAL 部分核验 → VERIFIED 已核验`（8 项全通过）；任一必检项失效 → 回落 `PARTIAL`；`VERIFIED` 为 v-03 提交评审的前置条件。

**④ 字段级校验**
主体 8 项只读且来自客户管理，缺失即 `PARTIAL`；`expireDate < today` 判 `EXPIRED`；`idNoMasked` 必须脱敏（保留前 1 后 2 位）；`poaFile` 缺失时「授权委托书齐全」不通过；`verifyStatus='VERIFIED'` 时 8 项不得有未通过。

**⑤ 按钮与交互**
「发起核验」→ 生成核验单并刷新状态 ｜ 「登记授权委托书」→ 补第 4 项并解除 v-03 的核验阻塞 ｜ 「核验记录」→ 展开时间轴 ｜ 未通过项标红并写明原因。

**⑥ 禁止项**
不建档、不维护联系人、不做客户分级与满意度评价（均在客户管理）；不出现诉讼管理页面本体，只做「引用 诉讼管理」状态；不出现印章或授权书图样。

## C6 合同台账（v-06）

**① 组件与路由**
路由 `/contract/ledger`，容器 `#v-06` ｜ 组件：`.filters`（9 个条件）、`.tbl.compact#ledgerTable`、`.pbar`、`.sumrow`、`.badge`、`.g2`（台账口径 / 合同版本）。

**② 数据模型**
`ContractLedgerRow{ contractNo:string(必填), contractName:string(必填), partyName:string(必填), partyNo:string(必填), contractType:enum(必填), contractAmountCents:long(必填), signDate:date, serviceStart:date, serviceEnd:date, progressPercent:int, settledAmountCents:long(只读), receivedAmountCents:long(只读), status:enum(必填), projectOwnerId:string, changed:boolean, expiring:boolean }` ｜ `LedgerSummary{ count:int, amountCents:long, settledAmountCents:long, receivedAmountCents:long, performingCount:int }`。

**③ 状态机**
`DRAFT → PENDING_REVIEW → REVIEWING → PENDING_SEAL → EFFECTIVE → PERFORMING → TERMINATED`；`PERFORMING → COMPLETED`（第 4 批关闭后进入 `ARCHIVED`）；`DRAFT|PENDING_REVIEW → VOID`；`ARCHIVED` 终态。任何状态均不可删除。

**④ 字段级校验**
`progressPercent = 已确认节点数 ÷ 节点总数`，取整 1%，0–100；`contractAmountCents` 为含税签订额，变更后以最新版本为准；`settledAmountCents ≤ contractAmountCents`；`receivedAmountCents ≤ settledAmountCents`；筛选条件组合为 AND，`金额区间` 以「分」比较；`.sumrow` 合计必须等于当前筛选结果集，而非全量。

**⑤ 按钮与交互**
9 个筛选条件 + 「查询」「重置」 ｜ 「查看」→ `v-03`（草稿/待评审）或合同详情（其余状态）｜ 行内 `.pbar` 只读 ｜ 已结算 / 已回款列只读并标注引用模块 ｜ 「合同版本」展示 `.versiontree`：主合同 + 补充协议缩进。

**⑥ 禁止项**
不提供删除；不出现结算、回款、开票录入界面；不出现履约评价与归档操作（第 4 批）；不出现审批流程图与印章图样。

## C7 合同评审（v-07）

**① 组件与路由**
路由 `/contract/review/:contractNo`，容器 `#v-07` ｜ 组件：`.contracthead`、`.statustrack`（8 段）、`.tbl.compact#rvTable`（8 行）、`.wk3` 三栏会签区（`#rvPicks` / `#rvConcl` + `#rvMemo` + `.tl`）、`#sumPass/#sumDoing/#sumWait/#sumRevise/#sumReject`、`#sumBar/#sumPct`、`#rvGate`、`#btnToApprove`、`#btnBackDraft`。

**② 数据模型**
`ReviewItem{ itemId:string(必填), itemName:string(必填, 8 项固定枚举), contentSummary:string(必填), deptName:string(必填), reviewerId:string(必填), dueDate:date(必填), status:'WAIT'|'DOING'|'PASS'|'REVISE'|'REJECT'(必填), conclusion:string, opinion:string, suggestions:string[] }` ｜ `ReviewSummary{ passCount:int, doingCount:int, waitCount:int, reviseCount:int, rejectCount:int, totalCount:int=8, completionPercent:decimal }` ｜ `ReviewGate{ allPass:boolean, highRiskOpenCount:int, canSubmit:boolean }`。必填：`itemId / status / reviewerId / dueDate`。

**③ 状态机**
`WAIT → DOING → PASS`；`DOING|WAIT → REVISE`（退回起草人修改）；`DOING|WAIT → REJECT`；`REVISE → DOING`（重新提交后）；`PASS` 为终态，不接受回退（需重新发起评审单）。不允许：`PASS → DOING`、`REJECT → PASS`（必须经 `DOING` 重评）、任一项未 `PASS` 时置合同为 `PENDING_SEAL`。

**④ 字段级校验**
8 项 `itemId` 唯一且不可增删；`completionPercent = passCount ÷ 8 × 100`，保留 1 位小数；`canSubmit = (passCount === 8) && (highRiskOpenCount === 0)`；`REVISE|REJECT` 时 `opinion` 必填且 ≥10 字；`dueDate` 不得早于提交日期；结论与状态必须同源（选「通过」→ `PASS`，选「需修改」→ `REVISE`，选「驳回」→ `REJECT`）。

**⑤ 按钮与交互**
`.pick` 或行内「意见」→ 切换选中项，联动中间「评审结论」单选、意见正文与右侧记录 ｜ 单选「通过/需修改/驳回」→ 立即改写该行状态、结论列、5 个汇总计数、`.bar` 与完成度 ｜ 高风险条款采纳开关变化 → 重算 `highRiskOpenCount` ｜ 「提交审批」`canSubmit=false` 时禁用并列出未通过项名称与高风险未采纳条数，可提交时跳 `v-09` ｜ 「退回起草」→ 当前项置 `REVISE` 并跳 `v-03`。

**⑥ 禁止项**
不做流程设计器、不画审批流程图、不设审批人配置（审批节点在审批管理 `SP-2026-0058`）；不以单一「通过」按钮替代 8 项会签；不出现印章图样；不出现结算、回款、开票、提成、绩效。

## C8 法务与风险评估（v-08）

**① 组件与路由**
路由 `/contract/legal-risk/:contractNo`，容器 `#v-08` ｜ 页签 `[data-tabscope]` + `.tab[data-tab=risk|legal]` + `[data-scope]` ｜ 组件：`.tbl.compact#riskTable`（8 行，`tr.over` 高风险 / `tr.okrow` 已采纳）、`[data-adopt][data-risk]` 采纳开关、`.defs`（法务意见 6 字段）、`.num3`（核心意见 3 条 / 条件 2 条）、`.chip`×2、`#riskOpen`、`#btnFy`。

**② 数据模型**
`ClauseRisk{ clauseNo:string(必填, TK-YYYY-NNNN), clauseName:string(必填), riskType:'PAYMENT'|'BREACH'|'IP'|'CONFIDENTIAL'|'DISPUTE'|'PERFORM'(必填), riskLevel:'HIGH'|'MEDIUM'|'LOW'(必填), riskDesc:string(必填), suggestion:string(必填), adopted:boolean(必填), ownerId:string(必填) }` ｜ `LegalOpinion{ opinionNo:string(必填, FY-YYYY-NNNN), issuerId:string(必填), issueDate:date(必填), opinionType:'FIRST'|'REVIEW'|'SPECIAL'(必填), coreOpinions:string[3](必填), conclusion:'SIGNABLE'|'CONDITIONAL'|'NOT_RECOMMENDED'(必填), conditions:string[2], attachments:FileRef[2], status:'DRAFT'|'ISSUED'(必填) }` ｜ `RiskSummary{ high:int, mid:int, low:int }`（金额无关，本条只做条款侧识别）。

**③ 状态机**
`adopted: false ⇄ true`（可回退，回退须留痕）｜ `LegalOpinion: DRAFT → ISSUED`，`ISSUED` 后只读，需变更走新意见单（`FY-` 递增）；`HIGH 未采纳 → 阻断 v-07 提交审批`；不允许：`ISSUED → DRAFT`、删除已出具意见、把 `adopted=true` 反向改写历史风险等级。

**④ 字段级校验**
`clauseNo` 必须存在于条款库且版本一致；`riskLevel='HIGH'` 时 `suggestion` 必填且 ≥15 字；`coreOpinions.length === 3`、`conditions.length === 2`；`conclusion='NOT_RECOMMENDED'` 时必须填写驳回理由，且禁止进入用印；`attachments` 至少 1 个、最多 2 个；`RiskSummary` 三项之和 = 8 且与表格行一致。

**⑤ 按钮与交互**
页签切换两段（条款风险识别 / 法务意见）｜ 点「未采纳/已采纳」→ 切换 `.tag ok/gray`、行 `.okrow` 底色、汇总条数，并即时改写 `v-07` 的 `highRiskOpenCount` 与提交门禁 ｜ 「出具法务意见」→ 状态置 `ISSUED` 并跳到法务意见页签 ｜ 风险台账只显示一行引用 `FX-2026-0021（引用 风险管理）` + 已登记状态。

**⑥ 禁止项**
不出现风险处置流程、风险整改任务与责任人派单（在风险管理）；不建档、不做客户信用评级；不做金额测算；不出现印章与图样；不出现涉诉明细，仅一行引用诉讼管理。

## C9 审批与用印申请（v-09）

**① 组件与路由**
路由 `/contract/approval/:contractNo`，容器 `#v-09` ｜ 页签 `[data-scope=appr|seal]` ｜ 组件：`.tbl.compact#apprTable`（6 行）、审批工作区（`.defs` 9 项摘要 + `.checklist` 3 项条件落实 + 300px 审批信息）、`#btnAgree`/`#btnReject`、`.tbl.compact#sealApplyTable`（5 行）、用印申请卡（`.frm` + 印章多选 + `.chip`）、`.mini` 印章清单 4 行、`#btnSealApply`、`.lock`×3。

**② 数据模型**
`ApprovalOrder{ orderNo:string(必填, SP-YYYY-NNNN, 引自审批管理), contractNo:string(必填), approvalType:'CONTRACT'|'CHANGE'(必填), submitterId:string(必填), submitTime:datetime(必填), currentNode:string(必填), finishedNodeCount:int, status:'APPROVING'|'PASSED'|'REJECTED'(必填), opinion:string }` ｜ `SealApplication{ sealOrderNo:string(必填, UY-YYYY-NNNN), contractNo:string(必填), sealTypes:SealType[](必填), copies:int(必填), position:'GUTTER'|'SIGN_PAGE'|'ANNEX'(必填), sealDate:date(必填), applicantId:string(必填), reason:string(必填), attachments:FileRef[], status:'PENDING'|'APPROVED'|'SEALED'|'REJECTED'(必填), finishedDate:date }` ｜ `SealType{ sealName:string, sealNo:string(必填, YZ-NN), custodianId:string, available:boolean }`。`copies` 与金额无关，仅份数。

**③ 状态机**
`SealApplication: PENDING → APPROVED → SEALED`；`PENDING|APPROVED → REJECTED`；`SEALED` 终态。`ApprovalOrder: APPROVING → PASSED|REJECTED`。不允许：`REJECTED → APPROVED`（须新建用印单）、`PENDING → SEALED`（跳节点）、`PASSED → APPROVING`；审批未 `PASSED` 不得申请用印，用印未 `SEALED` 不得进入签署。

**④ 字段级校验**
`approvalType='CHANGE'` 时必须有变更审批单号；`sealTypes` 至少 1 个且必须 `available=true`（`YZ-04` 不可选）；`copies` 为正整数且与签署页数一致（本单 4 份）；`position` 至少 1 项；`reason` 必填 ≥10 字；`contractNo` 只读且必须为 `PASSED` 状态的审批合同；`finishedDate` 仅在 `SEALED` 时写入。

**⑤ 按钮与交互**
页签切「合同审批 / 用印申请」 ｜ 「同意」→ 按钮置「已同意」、审批意见只读、驳回禁用 ｜ 「驳回」→ 当前审批行置「已驳回」（`.badge ended` + `tr.over`）｜ 「提交用印申请」→ 生成新用印单 `UY-2026-0143`（`PENDING`）置顶并禁用按钮 ｜ 印章清单只读展示名称、编号、保管人、可用状态。

**⑥ 禁止项**
不复制审批引擎的流程设计器、不画流程图、不改节点与审批人（节点顺序仅一行文本引用审批管理）；不绘制任何印章图形、红色圆章、印模或盖章效果；不出现合同正文编辑、不出现结算与回款。

## C10 签署与回执（v-10）

**① 组件与路由**
路由 `/contract/sign/:contractNo`，容器 `#v-10` ｜ 组件：`.contracthead`、`.steps4` 四段字段块（我方签署 / 甲方签署 / 回执登记 / 生效确认）、`.checklist#sgCheck`（`#sgc1/#sgc3`）、`#sgOk`、`.tbl.compact#signTable`（6 行）、快递与跟踪 `.dict`、`#btnSignParty`/`#btnReceipt`/`#btnEffective`、`#sgGate`。

**② 数据模型**
`SignProcess{ contractNo:string(必填), ourSignerId:string(必填), ourSignDate:date(必填), ourSignMode:'PAPER'|'ESIGN'(必填), partySignerName:string(必填), partySignDate:date, partySignMode:'PAPER'|'ESIGN', copies:int(必填, 4), sealOrderNo:string(必填, UY-2026-0138) }` ｜ `Receipt{ receiptNo:string(必填, HZ-YYYY-NNNN), receiptDate:date, receivedCopies:int, originalCopies:int, scanFile:FileRef, receiverId:string(必填), status:'PENDING'|'REGISTERED' }` ｜ `SignRecord{ seq:int, action:'OUR_SIGN'|'SEND'|'RECEIVE'|'PARTY_SIGN'|'RETURN'|'ARCHIVE'(必填), actionDate:date, operatorId:string, channel:'EXPRESS'|'ONSITE'|'ESIGN', docNo:string, attachments:FileRef[], remark:string }` ｜ `Express{ company:string, waybillNo:string, sendDate:date, etaDate:date, signedAt:datetime }`。

**③ 状态机**
`PENDING_SIGN 待签署 → PARTY_SIGNED 甲方已签署 → RECEIPT_REGISTERED 回执已登记 → EFFECTIVE 已生效`；`EFFECTIVE` 终态。不允许：`PENDING_SIGN → EFFECTIVE`（缺甲方签署或回执）、`RECEIPT_REGISTERED → PENDING_SIGN`、用印未 `SEALED` 时置 `PENDING_SIGN`、回执未登记时写入 `effectiveDate`。

**④ 字段级校验**
生效三条件：`ourSignDate && partySignDate`（双方签署完成）、`sealOrderNo.status='SEALED'`、`receipt.status='REGISTERED' && scanFile != null`；任一不满足 → 「确认生效」禁用并列出未通过项；`receipt.receivedCopies + originalCopies` 与 `copies` 口径一致（本单 4 份）；`signRecord.seq` 连续不可跳号；`actionDate` 不得早于上一动作。

**⑤ 按钮与交互**
「登记甲方签署」→ 甲方签署状态置「已完成」、签署日期写 2026-12-16、校验项联动 ｜ 「登记回执」→ 回执状态「已登记」、写回执日期 2026-12-17、收到份数 4 份、扫描件 chip 到位，`#sgOk` 变 3/3 且「确认生效」解禁 ｜ 「确认生效」→ 抬头与第 ④ 段状态置「已生效」、按钮永久禁用 ｜ 签署记录与快递跟踪只读。

**⑥ 禁止项**
不出现印章图形与盖章效果；不做电子签章签署器界面（只登记方式为纸质/电子）；不做合同正文编辑；不出现结算、回款、开票、产值、交付；未回执不得置为已生效。

## C11 生效登记（v-11）

**① 组件与路由**
路由 `/contract/effective`，容器 `#v-11` ｜ 组件：`.filters`（3 列：合同状态 / 合同类型 / 甲方 / 生效日期区间）、`.tbl.compact#effTable`（8 行，`tr.late` 待生效 / `tr.over` 异常）、`.sumrow`、生效登记卡（`.frm` + `#effMode` 单选 + `.checklist` 5 项 + `#btnEffCard`）、生效后自动动作 `.dict`（6 行）、生效记录 `.tl`（3 条）、批量条（`#selCount`/`#btnSelectAll`/`#btnBatch`）。

**② 数据模型**
`EffectiveRow{ contractNo:string(必填), contractName:string(必填), partyName:string(必填), partyNo:string(必填), contractAmountCents:long(必填), signFinishDate:date(必填), effectiveDate:date, serviceStart:date(必填), serviceEnd:date(必填), status:'PENDING'|'EFFECTIVE'|'ABNORMAL'(必填), abnormalReason:string, progressPercent:int }` ｜ `EffectiveRegister{ contractNo(必填), signFinishDate(必填), effectiveMode:'SIGN'|'DATE'|'CONDITION'(必填), effectiveDate:date(必填), serviceStart, serviceEnd, checks:CheckItem[5], canConfirm:boolean }` ｜ `AutoAction{ code:'PERF_PLAN'|'SETTLE_INIT'|'RECEIVE_PLAN'|'DELIVERY_TASK'|'OUTPUT_INIT'|'NOTIFY_OWNER', target:string, enabled:boolean }`。

**③ 状态机**
`PENDING 待生效 → EFFECTIVE 已生效`（5 项校验全通过）；`PENDING → ABNORMAL 生效异常`（如服务期起始日早于签署日），`ABNORMAL → PENDING`（改期后重校验）；`EFFECTIVE` 终态，正文锁定。不允许：`EFFECTIVE → PENDING`、`ABNORMAL → EFFECTIVE`（必须先进 `PENDING`）、未通过校验直接置 `EFFECTIVE`、批量生效作用于 `ABNORMAL` 行。

**④ 字段级校验**
`contractAmountCents` 以「分」存储、展示 `￥` 千分位两位小数；`serviceStart ≥ signFinishDate`（否则 `ABNORMAL` 且 `abnormalReason` 必填）；`serviceStart < serviceEnd`；`effectiveMode='DATE'` 时 `effectiveDate` 必填；5 项校验：双方签署完成 / 用印完成 / 回执已登记 / 甲方主体核验通过 / 服务期起止有效；`.sumrow` 合计随筛选结果集变化。

**⑤ 按钮与交互**
筛选「查询」「重置」 ｜ 行「确认生效」或卡内「确认生效」→ 该行置「已生效」、写生效日期、移出待生效计数 ｜ 行点选加 `.sel`，「全选」切换全部，「确认生效」按已选生效（仅处理校验通过的 `PENDING`）｜ 生效后自动动作 6 条只读展示推送目标模块。

**⑥ 禁止项**
不出现履约计划、结算、回款、开票、交付、产值的本模块界面（只保留推送动作引用位）；不做弹窗与二次确认弹层；不出现审批流程图与印章图样；不允许删除合同或回退已生效状态。

## C12 文本版本管理（v-12）

**① 组件与路由**
路由 `/contract/version/:contractNo`，容器 `#v-12` ｜ 页签 `[data-scope=tree|diff]` ｜ 组件：`.c4a`（260px + 1fr）、`.vt#vtList`（5 节点，`li.cur` 铜色左竖条 / `li.sub` 补充协议缩进）、版本详情 `.defs` + `.num3` + `.chip`、版本对照 `#dvLeft`/`#dvRight` select + `.tbl#dvTable`（6 行）、`#dvCount`、右侧 320px `.panel`（5 条规则）+ `.lock`。

**② 数据模型**
`ContractVersion{ versionNo:string(必填, vN), versionType:'DRAFT'|'REVIEW'|'SIGNED'|'SUPPLEMENT'(必填), creatorId:string(必填), createDate:date(必填), pages:int, fileSizeKb:int, status:'CURRENT'|'HISTORY'|'DRAFT'(必填), changeSummary:string[3], approvalNo:string, sealNo:string, files:FileRef[] }` ｜ `VersionNode{ contractNo, parentId:null|string, versionNo, status }`（补充协议独立树，`parentId` 指向主合同）｜ `DiffRow{ seq:int, location:string(必填, 条款编号), diffType:'ADD'|'MODIFY'|'DELETE'(必填), oldContent:string, newContent:string, impact:'AMOUNT'|'TERM'|'LIABILITY'|'OTHER'(必填) }`。

**③ 状态机**
`DRAFT → REVIEW（提交评审生成新版本）→ SIGNED（签署版唯一且锁定）`；`HISTORY` 只读；补充协议：`DRAFT → SIGNED` 独立树，不动主合同版本号。不允许：`SIGNED → DRAFT`、覆盖已签署版本、版本号跳号（`v3 → v5`）、历史版本编辑或删除、主合同直接追加补充协议内容。

**④ 字段级校验**
`versionNo` 与 `versionType` 一一对应（`SIGNED` 全库唯一）；`createDate` 单调不减；`changeSummary` 恰好 3 条（签署版必填）；`files` 至少 1 个；差异表 `diffType='ADD'` 时 `oldContent='—'`，`'DELETE'` 时 `newContent='—'`；`diffType='MODIFY|DELETE'` 必须给 `oldContent`；补充协议增补累计额 ≤ 主合同额 30.0%。

**⑤ 按钮与交互**
点版本树节点 → 右侧版本详情、状态标签、变更摘要、关联审批/用印单、附件 chip 全部联动，节点 `.cur` 铜色竖条跟随 ｜ 两个下拉选版本 → 差异表按 `{左}|{右}` 渲染 6 行并刷新 `#dvCount`，新增=绿、修改=铜、删除=红 ｜ 左右选同版本 → 显示「无差异」 ｜ 「上传新版本」仅作入口不弹窗。

**⑥ 禁止项**
不覆盖签署版、不删除历史版本、不允许编辑历史正文；不出现正文在线编辑器与批注痕迹；不出现审批流程图与印章图样；不出现结算、回款、开票、提成、绩效。

---

## C13 履约计划与节点（v-13）

**① 组件与路由**
路由 `/contract/perform/:contractNo`，容器 `#v-13` ｜ 组件：`.contracthead`（合同编号 / 甲方 / 合同额 / 服务期 / 状态 / 履约进度 / 已核销）、`.tbl.compact.fix#nodeTable`（12 列 7 行，`tr.late` 铜色进行中）、`.sumrow`、节点核销卡（`.frm` + `#pcNodeName` 只读 + 完成依据 `select` 引用交付管理 + 客户确认单选 + `.chip`×2 + `#pcSubmit`）、右侧 340px `.panel`（履约要素 `.defs` 5 项 + `.pbar` + `.lock`）。

**② 数据模型**
`PerformNode{ seq:int(必填), nodeName:string(必填), planStart:date(必填), planEnd:date(必填), actualEnd:date, ratio:int(必填, 0–100), weight:int(必填, 权重%), nodeAmountCents:long(必填), deliveryRef:string(交付管理成果编号), deliveryName:string, ownerId:string(必填), status:'NOT_START'|'DOING'|'DONE'|'OVERDUE'|'VERIFIED'(必填) }` ｜ `NodeVerify{ contractNo(必填), seq:int(必填), finishDate:date(必填), ratio:int(必填), deliveryRef:string(必填, JF-YYYY-NNNN), customerConfirm:boolean(必填), memo:string, files:FileRef[] }` ｜ `PerformSummary{ nodeCount:int, weightTotal:int, amountTotalCents:long, verifiedCents:long, progressPercent:int }`。

**③ 状态机**
`NOT_START 未开始 → DOING 进行中 → DONE 已完成 → VERIFIED 已核销`；`DOING|DONE → OVERDUE 已逾期`（计划完成日 + 1 天自动置位）；`OVERDUE → DOING` 需重排计划。不允许：`VERIFIED → DOING|DONE`（核销不可回退，回退只能走变更重排）、`NOT_START → VERIFIED`（须先 `DOING`）、`ratio<100` 置 `VERIFIED`、跨节点一次核销多条。

**④ 字段级校验**
`nodeAmountCents = round(contractAmountCents × weight / 100)`，`Σweight = 100`（不等于 100 时 `.sumrow` 标红且核销禁用）、`ΣnodeAmountCents = contractAmountCents = 112000000`（￥1,120,000.00）；`ratio ∈ [0,100]` 且 `ratio ≥` 上次核销记录；`actualEnd ≥ planStart`；`status='VERIFIED'` 必须 `deliveryRef` 存在且 `customerConfirm=true`（附件 ≥1）；进度增量 `Δ = weight × (ratio − lastRatio) / 100`，累计进度 `progressPercent` 不回算历史节点；`nextProgress ≤ 100`。

**⑤ 按钮与交互**
行「核销」→ 该节点载入核销卡（`#pcNodeName`、`#pcNodeTag` 联动、行加 `.sel`）｜「提交核销」→ 行置 `VERIFIED`、写实际完成日与 100%、操作列变「已核销」、`#pcSubmit` 禁用、`.sumrow` 已核销金额与整体进度增量刷新、右侧 `.pbar` 同步 ｜「查看」只读 ｜「导出节点表」「履约变更」为入口，不弹窗。

**⑥ 禁止项**
不出现交付评审、成果正文、上传交付成果界面（只引用 `JF-2026-0126` 等单号与成果名称）；不出现生产派工、工时、图纸（只引用排期 `SC-2026-0342`）；不出现结算单、回款单、发票、产值；不出现印章图形与审批流程图；不允许删除节点或改写已核销节点。

## C14 履约进度跟踪（v-14）

**① 组件与路由**
路由 `/contract/perform-track`，容器 `#v-14` ｜ 组件：`.filters`（3 列 ×6：合同状态 / 履约健康度 / 甲方 / 项目负责人 / 节点逾期 / 时间范围）、`.tbl.compact.fix#trackTable`（11 列 10 行，`tr.late` 滞后 / `tr.over` 严重滞后与停滞）、`.sumrow`、进度登记卡（`.frm` + 节点 `select` + 本次完成比例 + 障碍与影响 textarea + `.chip`×2 + `#btnProgress`）、右侧 340px `.panel`（健康度规则 `.dict` 4 条 + `.chain` + `.lock`）。

**② 数据模型**
`TrackRow{ contractNo:string(必填), contractName:string(必填), partyName:string(必填), partyNo:string(必填), contractAmountCents:long(必填), progressPercent:int(必填), nodeDone:int(必填), nodeTotal:int(必填), lastUpdate:date(必填), overdueNodeCount:int(必填), health:'NORMAL'|'LAGGING'|'SEVERE'|'STALLED'(必填), ownerId:string(必填) }` ｜ `ProgressLog{ contractNo(必填), nodeSeq:int(必填), ratio:int(必填), logDate:date(必填), operatorId:string(必填), memo:string, blocker:string, coordination:string, files:FileRef[] }`。

**③ 状态机**
`NORMAL 正常 → LAGGING 滞后`（任一节点逾期 1–7 天）`→ SEVERE 严重滞后`（逾期 8–15 天或整体进度低于计划 15%）`→ STALLED 停滞`（30 天无进度更新）；`LAGGING|SEVERE|STALLED → NORMAL` 仅在节点核销或计划重排后重算。不允许：人工直接改写 `health`（只由逾期天数与进度偏差计算）、`STALLED → NORMAL` 无核销记录、进度回退（`progressPercent` 单调不减）。

**④ 字段级校验**
`progressPercent ∈ [0,100]` 且 `= Σ(weight × ratio)/100`；`nodeDone ≤ nodeTotal`；`health` 判定函数：`overdueDays ∈ [1,7] → LAGGING`，`overdueDays ∈ [8,15] || progressGap > 15 → SEVERE`，`today − lastUpdate ≥ 30 → STALLED`（优先级 STALLED > SEVERE > LAGGING）；`ratio` 本次值 ≥ 上次值；`.sumrow` 平均进度按合同额加权，保留 1 位小数（58.4%），合计口径 38 份 / ￥28,640,000.00 / 逾期节点 9 个。

**⑤ 按钮与交互**
「查询」按筛选重算列表与 `.sumrow`，「重置」清空条件 ｜ 行「查看」→ `v-13` 对应合同 ｜ 进度登记「提交进度」→ 追加一条 `ProgressLog`、刷新 `lastUpdate`、按校验重算 `health`、`.bar` 与百分比同步（手工进度仅作说明）。

**⑥ 禁止项**
不出现结算单、回款单、发票、产值界面；不出现交付正文与生产派工；手工进度不得直接改写履约进度与考核结论；不出现绩效、提成、奖金；不出现印章图形。

## C15 合同变更与补充协议（v-15）

**① 组件与路由**
路由 `/contract/change/:contractNo`，容器 `#v-15` ｜ 页签 `.tabgroup` 三段：`[data-tab=apply]`（`#bgTable` 6 行 + 变更申请单）、`[data-tab=impact]`（`.amtbox` 四格 + `#bgCheck` 校验行 + 工期三项 + 范围影响 `.mini` 3 行）、`[data-tab=supp]`（`#suppTable` 5 行）｜ 组件：`.difftag#bgExpr`、`.amtinp#bgAdd/#bgSub`、`.lock.alarm#bgWarn`、右侧 340px `.panel`（变更规则 `.dict` 5 条 + 阈值 `.def` + `.pbar` + `.lock`）。

**② 数据模型**
`ChangeRequest{ changeNo:string(必填, BG-YYYY-NNNN), contractNo:string(必填), changeTypes:enum[](必填, AMOUNT|TERM|SCOPE|CLAUSE|PARTY), reason:string(必填), content:string(必填), addAmountCents:long(必填, ≥0), subAmountCents:long(必填, ≥0), termDays:int, scopeRows:ScopeRow[], approvalNo:string(审批管理), files:FileRef[](3), applicantId:string, applyDate:date, status:'APPLYING'|'ASSESSING'|'APPROVING'|'SIGNED'|'REJECTED'(必填) }` ｜ `ScopeRow{ itemName:string(必填), originQty:int, changeQty:int, afterQty:int }` ｜ `Supplement{ suppNo:string(必填, BC-YYYY-NNNN), contractNo, changeNo, suppName:string, signDate:date, sealNo:string(用印管理), status:'DRAFT'|'PENDING_SIGN'|'SIGNED'|'EFFECTIVE'(必填), versionNode:string }`。

**③ 状态机**
`APPLYING 申请中 → ASSESSING 评估中 → APPROVING 审批中 → SIGNED 已签补充协议`；`APPLYING|ASSESSING|APPROVING → REJECTED 已驳回`（须 `rejectReason`，可重新发起新单）。补充协议：`DRAFT 起草中 → PENDING_SIGN 待签署 → SIGNED 已签署 → EFFECTIVE 已生效`。不允许：`APPROVING → SIGNED`（缺补充协议签署）、`REJECTED → APPROVING`（须新建单）、未签补充协议即按新金额 / 新工期执行、变更记录删除。

**④ 字段级校验**
变更后金额 `afterCents = baseCents + addCents − subCents`，`baseCents = 112000000`，默认 `add=8600000`、`sub=0` → `after=120600000`（￥1,206,000.00）；算式文案固定 `￥1,120,000.00 ＋ ￥86,000.00 − ￥0.00 ＝ ￥1,206,000.00`；`addCents` 与 `subCents` 不得同时 > 0（同时为正 → `#bgCheck` 不通过、`#bgWarn` 告警、提交禁用）；`afterCents > 0`；`afterCents < baseCents × 70%` → 「须总经理审批」提示；`termDays > 30` → 总经理审批；`SCOPE` 类必填 `scopeRows ≥ 1` 且 `afterQty = originQty + changeQty`；`SIGNED` 必须有 `suppNo` 与 `sealNo`。

**⑤ 按钮与交互**
`#bgAdd/#bgSub` 输入即时重算 `#bgAfter`、`#bgExpr`、`#bgCheck`（通过绿 / 不通过红）、`#bgWarn` 显隐、右侧 `.pbar` 占比（107.7%）｜ 行「查看」→ 跳影响评估页签并载入该变更 ｜「提交变更申请」→ 置 `ASSESSING` ｜「提交影响评估」→ 置 `APPROVING` 并写 `approvalNo` ｜「退回申请」→ 置 `APPLYING`。

**⑥ 禁止项**
不出现审批流程图与流程设计器；不出现印章图形（用印只登记 `UY-2026-0141` 单号）；不出现结算单、回款单、发票、产值；不在未签补充协议前生成新金额的结算入口；不允许删除变更记录或改写已生效补充协议。

## C16 中止与恢复（v-16）

**① 组件与路由**
路由 `/contract/suspend`，容器 `#v-16` ｜ 页签 `.tabgroup` 两段：`[data-tab=stop]`（`#zzTable` 10 列 5 行，`tr.late` 中止中 / `tr.over` 已转终止）、`[data-tab=resume]`（`#rsTable` 10 列 4 行）｜ 下方 `.cols3`：中止登记卡（`.frm` + 中止类型 `select` + 中止前进度只读 + 影响评估 + `.chip` + 通知记录 `.mini` 2 条 + `#btnStop`）＋ 右侧 340px `.panel`（中止规则 `.dict` 4 条 + `.lock`）。

**② 数据模型**
`SuspendRecord{ suspendNo:string(必填, ZZ-YYYY-NNNN), contractNo:string(必填), suspendType:'PARTY_A'|'PARTY_B'|'BOTH'|'FORCE_MAJEURE'|'OTHER'(必填), startDate:date(必填), expectResumeDate:date, suspendDays:int(必填), reason:string(必填), impactAmountCents:long(必填), status:'SUSPENDING'|'RESUMED'|'TERMINATED'(必填), confirmFile:FileRef(必填), notifyLogs:NotifyLog[2] }` ｜ `ResumeRecord{ resumeNo:string(必填, HF-YYYY-NNNN), suspendNo:string(必填), contractNo:string(必填), resumeDate:date, suspendDays:int, extendDays:int, serviceAdjusted:boolean(必填), approvalNo:string(审批管理), status:'PENDING_RESUME'|'RESUMED'|'TERMINATED'(必填) }`。

**③ 状态机**
`SUSPENDING 中止中 → RESUMED 已恢复`（须 `approvalNo` 且顺延天数已回写履约计划）／`SUSPENDING → TERMINATED 已转终止`（中止超 90 天评估后）。不允许：`RESUMED → SUSPENDING`（须新建中止单）、`TERMINATED → RESUMED`、无甲方书面确认进入 `SUSPENDING`、中止期间产生逾期标记。

**④ 字段级校验**
`suspendDays = (resumeDate ?? today) − startDate + 1`，`suspendDays > 90` 时强制走终止评估；`extendDays ≤ suspendDays`；`serviceAdjusted=true` 必须写 `approvalNo` 并同步 `v-13` 节点计划日期；`impactAmountCents` 仅登记不参与金额运算（中止与恢复不改合同额）；`SUSPENDING` 必须 `confirmFile` 存在。

**⑤ 按钮与交互**
「登记恢复」→ 载入恢复页签并预填 `suspendNo` ｜「提交中止」→ 新增 `SUSPENDING` 行、写通知记录 2 条、履约进度冻结 ｜ 恢复登记「登记」→ 置 `RESUMED`、写顺延天数、状态列更新 ｜ 页签切换只切 `[data-scope]` 区域。

**⑥ 禁止项**
不出现合同金额改写入口（金额调整走 `v-15` 变更）；不出现结算、回款、开票、产值；不出现诉讼与争议处理界面；不出现印章图形与审批流程图；不允许中止期间计逾期或扣减已核销金额。

## C17 违约与索赔（v-17）

**① 组件与路由**
路由 `/contract/breach`，容器 `#v-17` ｜ 页签 `.tabgroup` 两段：`[data-tab=brk]`（`#wyTable` 11 列 6 行，`tr.over` 已转诉讼）、`[data-tab=claim]`（`#sqTable` 11 列 4 行）｜ 下方 `.cols3`：违约认定卡（`.frm` + 证据清单 `.checklist` 4 项 + `.amtbox` 四格 + `.difftag#wyExpr` + 法务 / 风险 `.defs` + `.chip`×3 + `#btnBreach`）＋ 右侧 340px `.panel`（违约规则 `.dict` 5 条 + 年度汇总 + `.pbar` + `.lock`）。

**② 数据模型**
`BreachEvent{ eventNo:string(必填, WY-YYYY-NNNN), contractNo:string(必填), breachParty:'PARTY_A'|'PARTY_B'(必填), breachType:'LATE_PAY'|'LATE_DELIVER'|'QUALITY'|'OUT_OF_SCOPE'|'REFUSE_ACCEPT'|'OTHER'(必填), occurDate:date(必填), fact:string(必填), amountCents:long(必填), liabilityClause:string(必填), handling:'NEGOTIATE'|'CLAIM'|'WAIVE'|'LITIGATION'(必填), status:'PENDING'|'IDENTIFYING'|'IDENTIFIED'|'CLOSED'|'LITIGATION'(必填) }` ｜ `BreachVerdict{ eventNo(必填), fact:string, evidences:Evidence[4], partyRatio:decimal(必填), standard:'0.05%'|'0.03%', baseCents:long(必填), days:int(必填), penaltyCents:long, advice:string, legalNo:string(法务), riskNo:string(风险) }` ｜ `ClaimRecord{ claimNo:string(必填, SQ-YYYY-NNNN), eventNo:string, contractNo:string, direction:'TO_PARTY_A'|'TO_PARTY_B', claimCents:long, basis:string, submitDate:date, negotiateResult:'PENDING'|'PARTIAL'|'ACCEPTED'|'REFUSED', actualCents:long, status }`。

**③ 状态机**
`PENDING 待认定 → IDENTIFYING 认定中 → IDENTIFIED 已认定 → CLOSED 已关闭`；`PENDING|IDENTIFYING|IDENTIFIED → LITIGATION 已转诉讼`（只显示「已转诉讼（引用 诉讼管理 SS-2026-0008）」）。索赔：`PENDING 待协商 → PARTIAL 部分接受|ACCEPTED 全部接受|REFUSED 拒绝`。不允许：`LITIGATION → IDENTIFIED|CLOSED`（由诉讼管理接管）、`CLOSED → IDENTIFYING`、认定阶段直接生成收付款单据、违约金超过合同额 10%。

**④ 字段级校验**
违约金函数 `penalty = round(baseCents × rate × days)`，`rate = 0.0005`（逾期付款）/`0.0003`（逾期交付），默认 `base=22400000`、`days=15` → `penalty=168000`（￥1,680.00），上限 `cap = contractAmountCents × 10% = 11200000`（￥112,000.00），`penalty > cap` 时取 `cap` 并提示「已触上限」；算式文案 `￥224,000.00 × 0.05% × 15 ＝ ￥1,680.00`；`days ≥ 1`；`partyRatio ∈ [0,100]`；证据清单 4 项须全勾可选「已认定」，缺项只能「认定中」；`claimCents ≤ 合同额`，`actualCents ≤ claimCents`。

**⑤ 按钮与交互**
`#wyBase`/`#wyDays` 输入即时重算 `#wyAmt` 与 `#wyExpr`（含上限提示）｜ 行「查看」→ 认定卡载入该事件 ｜「提交认定」→ 事件置 `IDENTIFIED`、写责任比例与违约金、状态标签联动 ｜ 页签切换只切 `[data-scope]`。

**⑥ 禁止项**
不出现诉讼界面、立案、开庭、判决（只显示引用单号）；不出现风险处置流程与风险台账界面（只引用 `FX-2026-0021`）；不在本模块做账（不计入应收、不收付款、不开发票）；不出现提成、奖金、绩效；不出现印章图形与审批流程图；不允许删除违约与索赔记录。

## C18 到期与续签管理（v-18）

**① 组件与路由**
路由 `/contract/expire`，容器 `#v-18` ｜ 组件：`.filters`（3 列 ×6：到期区间 / 合同类型 / 甲方 / 履约进度 / 续签意向 / 项目负责人）、`.tbl.compact.fix#dueTable`（12 列 10 行，`tr.over` 30 天内与已到期未处置，`tr.late` 60 天内）、`.cols3`：到期处置卡（`.frm` + 未完成节点 `.mini` 2 条 + 处置方式单选 + 续签预估 + 终止原因 + `.chip` + `#btnDispose`）＋ 右侧 340px `.panel`（到期规则 `.dict` 5 条 + `.chain` + `.lock`）。

**② 数据模型**
`ExpireRow{ contractNo:string(必填), contractName:string(必填), partyName:string(必填), partyNo:string(必填), contractAmountCents:long(必填), serviceEnd:date(必填), remainDays:int(必填, 可为负), progressPercent:int(必填), renewIntention:'YES'|'NO'|'TBD'(必填), customerWillingness:'HIGH'|'MID'|'LOW'(必填), suggestAction:'RENEW'|'TERMINATE'|'FINISH'(必填), ownerId:string(必填) }` ｜ `DisposeForm{ contractNo(必填), serviceEnd:date(必填), progressPercent:int, undoneNodes:NodeRef[2], renewIntention(必填), customerWillingness(必填), action:'RENEW'|'TERMINATE'|'FINISH'(必填), renewAmountCents:long, renewServiceMonths:int, terminateReason:string(必填 when action=TERMINATE), files:FileRef[] }`。

**③ 状态机**
`RENEW 续签 → 新建合同并关联原合同（原合同置已完结）`；`TERMINATE 终止 → 已终止`；`FINISH 已完结 → 已归档`。提醒：`remainDays ≤ 90 → 提醒`，`remainDays ≤ 30 → 须有处置结论`，`remainDays < 0 且未处置 → 升级部门负责人`。不允许：无结论悬空（`action` 为空不得离场）、`TERMINATE` 未完成结算与交付确认、续签继承原合同金额、`FINISH → RENEW`、同一合同重复发起处置单。

**④ 字段级校验**
`remainDays = serviceEnd − today`（2026-12-11 基准，`< 0` 显示「已到期 N 天」红色）；`action='RENEW'` 时 `renewAmountCents > 0` 且 `renewServiceMonths ≥ 1`，金额须重新核价（不得等于原额默认值）；`action='TERMINATE'` 时 `terminateReason` 必填且结算与交付确认完成；`progressPercent < 100` 时 `undoneNodes` 必须列出；`.sumrow` 口径 10 份 / 30 天内 3 份 / 60 天内 2 份 / 已到期未处置 1 份。

**⑤ 按钮与交互**
「查询」「重置」按到期区间重算 ｜ 行「发起续签」→ 载入处置卡、`dueWay` 勾「续签」｜ 行「登记终止」→ 勾「终止」并展开终止原因 ｜「提交处置」→ 行状态更新为已完结 / 终止、移出待处置、右侧计数刷新 ｜ 处置卡 `select` 客户意愿联动 `suggestAction` 建议值。

**⑥ 禁止项**
不出现续签合同的新建正文（只做入口，新建走 `v-03`）；不出现结算单、回款单、发票、产值；不出现客户满意度评分界面（引用客户管理）；不出现印章图形与审批流程图；不允许已到期合同无处置结论滞留列表。

---

## C19 合同结算关联（v-19）

**① 组件与路由**
路由 `/contract/settlement`，容器 `#v-19` ｜ 组件：`.contracthead`（合同号 `HT-2026-0088` / 名称 / `.tag` 履约中 / 甲方 + 客户号 / 合同额 / 服务期 / 履约 65% / 项目负责人）、`.amtbox.five#rc19`（合同额 / 已结算 / 已回款 / 未回款 / 结算差异 五项）、`.tbl.compact.fix#stlTable`（9 列 6 行 + 1 条同号差异行，`tr.warn` 审批中、`tr.over` 差异）、`.sumrow`（6 单 / 672,000 / 168,000 / 280,000 / 60.0%）、`.cols`(1fr｜340px)：左 `.defs/.def` 对账字段块（节点金额合计 / 结算金额合计 / 差额 / 差异说明 textarea `#stlNote`），右 `.lock` 只读提示位。

**② 数据模型**
`SettleLinkRow{ settleNo:string(必填,引用 结算管理), nodeRef:string(必填), settleType:'PREPAY'|'PROGRESS'|'NODE'|'FINAL'(必填), settlePercent:decimal(必填), settleAmountCents:long(必填), settleDate:date, settleStatus:'APPROVED'|'APPROVING'|'DRAFT'(必填), payNo:string(引用 回款管理), approved:bool(必填), diffReason:string(差异≠0 时必填) }` ｜ `ReconFive{ contractAmountCents, settledCents, paidCents, unsettledCents, settleDiffCents }`（全部派生，不落库）。

**③ 状态机**
`DRAFT 未提交 → APPROVING 审批中 → APPROVED 已审批`（只读镜像结算管理的状态，本模块不可推进）；`APPROVED` 才计入「已结算」并允许关联回款单。不允许：本模块提交/撤回/审批结算单；`DRAFT → APPROVED` 跨越；同一结算单重复挂多个节点；差异行为 0 时仍锁死差异说明。

**④ 字段级校验**
核对行计算式：`已结算 = Σ settleAmountCents where settleStatus='APPROVED'`；`未回款 = 已结算 − 已回款`；`结算差异 = 已结算 − Σ合同节点金额`（本例 672,000 − 672,000 = 0，绿色）；`settlePercent` 合计不得超过 100%；`settleAmountCents ≤ 合同额 × 节点权重`，超出即差异行，`diffReason` 必填且边框转 `#D9B7B0`、底色 `#FBF2F0`；`APPROVING` 行不计入已结算（表尾单列 168,000）；`.sumrow` 结算率 = 已结算 ÷ 合同额 = 60.0%。

**⑤ 按钮与交互**
行「查看」→ 只读引用抽屉（跳结算管理详情，本页不改数）｜ `#stlNote` 输入触发 `refreshRecon()`，五项与表尾同步重算 ｜「导出核对表」按当前口径导出（只含引用字段与差异说明）｜差异说明非空时 `.def` 行右侧显示「必填 · 差异未平」红字。

**⑥ 禁止项**
不出现结算单编制、结算明细编辑、结算审批按钮；不出现开票、开票税额计算；不出现回款登记与银行流水；不出现产值、提成与成本核算；引用字段（结算单号 / 回款单号）一律只读，带「引用 结算管理 / 引用 回款管理」灰字后缀。

## C20 开票与发票登记（v-20）

**① 组件与路由**
路由 `/contract/invoice`，容器 `#v-20` ｜ `.amtbox.five#rc20`（合同额 / 已开票 / 已回款 / 未开票 / 票款差异）｜`.tabgroup` 两页签：`开票申请关联 5`（`.tbl.compact.fix#kpTable` 11 列 5 行，`tr.warn` 待开、`tr.mute` 已红冲）、`发票登记 5`（`.tbl.compact.fix#fpTable` 12 列 5 行）｜`.cols`(1fr｜320px)：左 `.defs/.def` 开票规则 5 条，右 `.lock` 只读提示位。

**② 数据模型**
`InvoiceApplyRow{ applyNo:string(必填,引用 财务管理), settleNo:string(必填,引用 结算管理), invoiceType:'VAT_SPECIAL'|'VAT_NORMAL'(必填), amountCents:long(必填), taxRate:decimal(必填,默认 6%), taxCents:long(派生), totalCents:long(派生), applyDate:date(必填), status:'WAIT'|'ISSUED'|'VOID'(必填), invoiceNo:string(引用 财务管理) }` ｜ `InvoiceRegRow{ invoiceNo:string, invoiceCode:string, issueDate:date, buyerName:string(引用 客户管理), amountCents, taxCents, totalCents, invoiceType, signStatus:'UNSIGNED'|'SIGNED', signDate:date, files:FileRef[] }`。

**③ 状态机**
`WAIT 待开 → ISSUED 已开（生成发票号）→ VOID 已红冲（须在财务管理重新提报）`；`ISSUED` + `SIGNED` 才计入「已开票」。不允许：本模块开票、作废、红冲；`WAIT → VOID` 跨越；无已审批结算单的开票申请；`ISSUED` 后修改金额或税率。

**④ 字段级校验**
`税额 = 金额 × 6% ÷ 1.06`（本例 112,000 → 6,339.62；392,000 → 22,188.68）；`价税合计 = 金额 + 税额`；`已开票 = Σ amountCents where status='ISSUED' 且 signStatus='SIGNED'`（本例 560,000）；`未开票 = 合同额 − 已开票`；`票款差异 = 已开票 − 已回款`，为 0 显示绿色；开票金额不得超对应结算单已审批金额；发票签收日期不得早于开票日期。

**⑤ 按钮与交互**
两页签按 `.tabgroup` 作用域切换，不跨组联动 ｜ 行「查看」→ 只读引用详情 ｜ 页签角标显示条数（开票 5 / 发票 5）｜ `.sumrow` 随数据口径刷新（开票 5 单 / 已开 560,000 / 待开 168,000 / 已红冲 86,000 / 未开票 560,000）。

**⑥ 禁止项**
不出现开票申请审批、发票开具、税控对接、红冲操作；不出现客户满意度与客户评价；不出现结算单正文；发票号、发票代码、购买方一律只读引用并标注来源模块。

## C21 回款跟踪（v-21）

**① 组件与路由**
路由 `/contract/receipt`，容器 `#v-21` ｜ `.amtbox.five#rc21`（合同额 / 已回款 / 未回款 / 逾期未回 / 回款率）｜`.tbl.compact.fix#payTable`（9 列 5 行，`tr.over` 逾期、`tr.warn` 部分收、`tr.mute` 未到期）｜`.sumrow`（应收 1,120,000 / 已收 560,000 / 未收 560,000 / 逾期 224,000 / 50.0%）｜`.cols`(1fr｜340px)：左 `.defs/.def` 回款健康（逾期期数 1 / 最长逾期 15 天 / 平均回款周期 42 天 / 甲方历史回款率 96.4%）＋ 逾期处理建议（催收 / 发函 / 暂停履约 / 转法务 select + 处理备注），右 `.lock` 只读提示位。

**② 数据模型**
`ReceiptPeriodRow{ periodNo:int(必填), nodeName:string(必填), dueCents:long(必填), dueDate:date(必填), gotCents:long(必填,默认 0), gotDate:date, payNo:string(引用 回款管理), overdueDays:int(派生), status:'PAID'|'PARTIAL'|'UNPAID'|'OVERDUE'(派生) }` ｜ `ReceiptHealth{ overdueCount, maxOverdueDays, avgCycleDays, partyHistoryRate }`（派生）｜`suggestAction:'COLLECT'|'LETTER'|'SUSPEND'|'LEGAL'`（本页只存选择，不发起流程）。

**③ 状态机**
`UNPAID → PARTIAL（部分收）→ PAID（已收）`；`dueDate < today 且 gotCents < dueCents → OVERDUE`；`OVERDUE` 在款项到账后回到 `PAID`。不允许：本模块登记收款、核销、修改实收金额；`OVERDUE → PAID` 无回款单号支撑；逾期超 30 天继续推进履约（须走暂停履约建议）。

**④ 字段级校验**
`回款率 = 已回款 ÷ 合同额`（560,000 ÷ 1,120,000 = 50.0%）；`逾期天数 = today − dueDate`（基准 2026-12-11，第 3 期应收 2026-11-26 → 15 天）；`逾期未回 = Σ(dueCents − gotCents) where status='OVERDUE'`（224,000，红色）；`实收金额 ≤ 应收金额`；期次比例 30/20/20/20/10 合计 ￥1,120,000.00，各期金额须与结算节点对应。

**⑤ 按钮与交互**
行「查看」→ 回款单只读引用 ｜ 逾期处理建议 select 变更后，备注区提示「逾期超 30 天建议暂停履约并通知法务」｜ 表尾 `.sumrow` 与核对行同源刷新 ｜ 状态标签按 `PAID` 绿 / `PARTIAL` 铜 / `UNPAID` 灰 / `OVERDUE` 红渲染。

**⑥ 禁止项**
不出现收款登记、银行流水、收款核销、开票；不出现催收工单流转与法务流程（仅字段与选择）；不出现合同编辑；不出现客户满意度。

## C22 产值确认关联（v-22）

**① 组件与路由**
路由 `/contract/output`，容器 `#v-22` ｜ `.amtbox.five#rc22`（合同额 / 已确认产值 / 产值率 / 已结算 / 产值结算差）｜`.tabgroup` 两页签：`产值关联 5`（`.tbl.fix#outTable` 9 列 5 行，`tr.warn` 待确认）、`产值与履约对照 7`（`.tbl.fix#outCmpTable` 8 列 7 行，偏差 >10% 红行）｜`.cols`(1fr｜320px)：左 `.defs/.def` 产值规则 4 条 + 偏差说明 textarea，右 `.lock` 只读提示位。

**② 数据模型**
`OutputRow{ outputNo:string(必填,引用 产值管理), period:string(必填), nodeRef:string(必填), amountCents:long(必填), confirmDate:date, confirmerId:string(引用 人事管理), status:'CONFIRMED'|'PENDING'(必填), settleNo:string(引用 结算管理) }` ｜ `OutputNodeCmp{ nodeRef, weight:decimal, nodeAmountCents:long, outputCents:long, outputRate:decimal, performRate:decimal, deviation:decimal, memo:string(偏差>10% 必填) }`。

**③ 状态机**
`PENDING 待确认 → CONFIRMED 已确认`（确认动作在产值管理，本页只读）；`CONFIRMED` 才允许关联结算单提交结算。不允许：本模块计算、拆分、分配产值；`PENDING` 直接挂结算单；产值金额超节点金额；偏差 >10% 未填说明。

**④ 字段级校验**
`产值率 = 已确认产值 ÷ 合同额`（728,000 ÷ 1,120,000 = 65.0%）；`产值结算差 = 已确认产值 − 已结算`（728,000 − 672,000 = 56,000）；`节点偏差 = 产值完成率 − 履约完成率`，`|偏差| > 10%` 行标红并要求 `memo` 必填（本例节点④ +40%）；`已确认产值` 只累加 `status='CONFIRMED'` 行（待确认 392,000 单列）；对照表 `节点权重` 合计 100%、`节点金额` 合计 ￥1,120,000.00。

**⑤ 按钮与交互**
页签切换限定在 `#v-22 .tabgroup` ｜ 行「查看」→ 产值单只读引用 ｜ 对照表偏差列按正负染色（正铜负红）｜ 偏差说明 textarea 随选中行载入，不写回产值数据。

**⑥ 禁止项**
不出现产值计算、产值分配、产值审批界面；不出现结算单编辑；不出现派工与交付正文（仅引用交付单号）；不出现提成、奖金、绩效与成本核算。

## C23 履约评价（v-23）

**① 组件与路由**
路由 `/contract/review`，容器 `#v-23` ｜`.tabgroup` 两页签：`评价列表 8`（`.tbl.fix#pjTable` 11 列 8 行，`tr.warn` 草稿、`tr.over` 待改进）、`评价表单 PJ-2026-0036`（`.scorelist` 五维 `.srow`：`.sn` 维度名 + `.sw` 权重 + `.sinp` 分值 `#pj1`~`#pj5` + `.stip` 评分依据；`.bar` 加权总分 `#pjTotal` / 算式 `#pjExpr` / 评级 `#pjGrade`；亮点 3 条、问题 2 条、建议 2 条、标杆案例单选、`#pjSubmit`）｜`.cols`(1fr｜340px)：左 `.defs/.def` 评价口径 5 条，右 `.lock` 只读提示位。

**② 数据模型**
`ReviewRow{ reviewNo:string(必填, `PJ-` 前缀), contractNo:string(必填), contractName:string(必填), partyName:string(必填), period:string(必填), score:decimal(必填, 0–5 一位小数), grade:'A'|'B'|'C'|'D'(派生), reviewerId:string(引用 人事管理), reviewDate:date(必填), status:'DRAFT'|'SUBMITTED'(必填) }` ｜ `ReviewForm{ dims:ScoreDim[5]{ key:'DELIVERY'|'QUALITY'|'COOP'|'RESPONSE'|'DOC', weight:decimal(必填), score:decimal(必填) }, weightedTotal:decimal(派生), grade(派生), highlights:string[3], issues:string[2], suggestions:string[2], benchmark:bool }`。

**③ 状态机**
`DRAFT 草稿 → SUBMITTED 已提交`（提交后只读，不可改；如需重评须新增评价单）。不允许：`SUBMITTED → DRAFT` 回退、已提交单修改分值、同一合同同一期间并行两张已提交评价、删除已提交评价。

**④ 字段级校验**
加权评分函数：`weightedTotal = Σ(dim.score × dim.weight)`，权重固定 30/30/20/10/10，保留 2 位；本例 `4.5×30% ＋ 4.8×30% ＋ 4.45×20% ＋ 4.6×10% ＋ 4.7×10% ＝ 4.61`；评级函数：`≥4.5 优 / 4.0–4.49 良 / 3.5–3.99 合格 / <3.5 待改进`（4.61 → 优）；单维分值域 `0 ≤ score ≤ 5`，超出即截断；提交时亮点 ≥1 条、问题与建议可为空但需勾选「无」。

**⑤ 按钮与交互**
五维 `.sinp` 输入触发 `refreshScore()`，总分、算式、评级、`.bar` 同步刷新（`<3.5` 时 `.bar.on` 转红）｜「存草稿」保持 `DRAFT`｜「提交评价」置 `SUBMITTED`，顶部 `.tag` 改写为「PJ-2026-0036 · 已提交 · 4.61 优」｜列表行「查看」载入表单只读态。

**⑥ 禁止项**
不出现客户满意度、NPS、客户评分问卷、投诉（均在客户管理）；不出现人员绩效、提成、奖金；不出现印章图形与审批流程；评价对象仅为我方履约表现，结果只用于合同关闭与续签参考。

## C24 合同关闭与终止（v-24）

**① 组件与路由**
路由 `/contract/close`，容器 `#v-24` ｜ `.filters`（合同状态 / 关闭类型 / 甲方 / 关闭区间）｜`.amtbox.five`（选中合同口径：486,000 / 291,600 / 145,800 / 340,200 / 0.00）｜`.tbl.fix#closeTable`（11 列 8 行，`tr.warn` 待关闭、`tr.over` 已终止、已关闭灰绿）｜`.checklist#closeList` 六项 + `.chain#closeChain` 条件校验 4/6｜关闭处置卡（`.radios` 关闭类型、关闭日期、关闭说明、未尽事项 2 条、尾款处理方式、关联诉讼 `SS-2026-0008`、`.chip` 附件 2 个、`#btnClose` / `#btnTerminate`）｜右侧 340px `.defs/.def` 关闭规则 4 条 + `.lock` 只读提示位。

**② 数据模型**
`CloseLedgerRow{ contractNo:string(必填), contractName:string(必填), partyName:string(必填), amountCents:long(必填), settledCents:long(必填), paidCents:long(必填), progressPercent:int(必填), closeType:'NORMAL'|'EARLY'|'NEGOTIATED'|'BREACH'(必填), gatePass:bool(派生), status:'RUNNING'|'TO_CLOSE'|'CLOSED'|'TERMINATED'(必填) }` ｜ `CloseForm{ closeType(必填), closeDate:date(必填), closeDesc:string(必填), undoneItems:UndoneItem[2]{ item:string, ownerId:string, dueDate:date }, finalPayMode:'COLLECT'|'WRITE_OFF'|'LEGAL'(必填), litigationNo:string(可选), files:FileRef[2], terminateReason:string(登记终止时必填) }`。

**③ 状态机**
`RUNNING 履约中 → TO_CLOSE 待关闭 → CLOSED 已关闭`（6 项条件全通过方可）；`RUNNING/TO_CLOSE → TERMINATED 已终止`（未结清款项只能终止，须法务意见 `FY-2026-0042`）；`CLOSED` 与 `TERMINATED` 均为只读终态，关闭后进入归档（批五）。不允许：条件未全通过时提交关闭；`CLOSED → RUNNING` 重开；`TERMINATED` 后再关闭；关闭与终止同时生效；本模块执行归档。

**④ 字段级校验**
关闭条件校验函数：`gatePass = 履约节点全部核销 && 结算已全部提交 && 回款已结清 && 发票已全部开具并签收 && 履约评价已提交 && 无在途变更与违约事件`（本例 4/6，未通过「回款已结清」「履约评价已提交」）；`#btnClose.disabled = !gatePass`，并在按钮下方列出未通过项；`paidCents < settledCents` 时禁止关闭、只允许登记终止；`closeDate ≥ 合同生效日`；`finalPayMode='WRITE_OFF'` 须填核销依据；`progressPercent < 100` 时未尽事项至少 1 条；`.sumrow` 台账 8 份 / 待关闭 2 / 已关闭 3 / 已终止 1 / 履约中 2 / 条件通过率 62.5%。

**⑤ 按钮与交互**
筛选四条件联动台账与计数 ｜ 行「关闭」载入选中的合同并运行 `refreshClose()`，未通过项转红、`#closeMiss` 列出名称 ｜「提交关闭」仅在 6/6 时可点，点击后状态转 `CLOSED`（灰绿）｜「登记终止」为描边按钮，需先填终止原因，提交后状态转 `TERMINATED`（红）并关联法务意见 ｜ 关闭处置卡的单选与字段不写回台账以外数据。

**⑥ 禁止项**
不出现归档动作与档案管理界面（批五）；不出现结算单 / 回款单 / 发票 / 产值编辑；不出现客户满意度、投诉、诉讼正文（仅单号引用）；不出现印章图形、审批流程图；已关闭合同不得再编辑任何字段。

## C25 合同报表与导出（v-25）

**① 组件与路由**
路由 `/contract/report`，容器 `#v-25` ｜ `.filters`（统计周期 2026-01-01~2026-12-31 / 合同类型 / 甲方 / 部门 / 金额区间）｜`.kpis` 六指标卡（62 份 / ￥42,860,000.00 / ￥26,840,000.00 / ￥24,120,000.00 / 89.9% / 38）｜`.tbl.fix#rptTable` 报表清单 8 列 8 行（名称 / 类型 / 统计周期 / 数据范围 / 生成时间 / 格式 / 预览 / 导出）｜`.grid3` 三段并排小表（按合同类型 5 行、按甲方 5 行、按季度 4 行，含 `.money` 与 `.bar` 占比）｜`.tbl#abnTable` 异常合同 4 行 ｜右侧 340px「最近导出」4 行 + `.lock` 只读提示位。

**② 数据模型**
`ReportMeta{ reportId:string(必填), reportName:string(必填), reportType:'LEDGER'|'AMOUNT'|'PROGRESS'|'SETTLE'|'CHANGE'|'BREACH'|'EXPIRE'|'EVAL'(必填), periodStart:date(必填), periodEnd:date(必填), scopeDesc:string(必填), generatedAt:datetime(必填), format:'XLSX'|'PDF'(必填), rowCount:int(必填) }` ｜ `ReportQuery{ periodStart, periodEnd, contractType?:string, partyId?:string, deptId?:string, amountMinCents?:long, amountMaxCents?:long }` ｜ `AbnormalRow{ contractNo:string(必填), abnormalType:'LAG'|'OVERDUE_PAY'|'UNCLOSED'|'NO_SUPPLEMENT'(必填), desc:string(必填), amountCents:long(必填), ownerId:string(必填) }` ｜ `ExportLog{ logId, reportName, exporterId, exportedAt, format, rowCount }`。

**③ 状态机**
`ReportMeta.status: GENERATED 已生成 → EXPORTING 导出中 → EXPORTED 已导出`；`EXPORTING → FAILED 导出失败 → GENERATED`（可重试）。`ExportLog.approval: NOT_REQUIRED 无需审批 / PENDING 待审批 / APPROVED 已审批 / REJECTED 已驳回`，含金额或甲方信息的导出只能 `PENDING → APPROVED` 后进入 `EXPORTED`。不允许：报表页编辑源数据；`EXPORTED` 回退改口径；删除报表定义。

**④ 字段级校验**
`回款率 = 已回款 ÷ 已结算 = 24,120,000 ÷ 26,840,000 = 89.9%`；分类型占比 `amountCents ÷ 42,860,000`（52.8 / 30.0 / 10.0 / 5.4 / 1.8%，合计 100.0%）；季度合计 `8,640,000 + 10,280,000 + 12,460,000 + 11,480,000 = 42,860,000`；甲方合计含「其他 ￥30,631,400.00」与总额闭合；`periodStart ≤ periodEnd` 且跨度 ≤ 12 个月；`amountMinCents ≤ amountMaxCents`；异常合同金额合计 ￥783,800.00；`.sumrow` 报表 8 份 / 台账 1 / 进度与评价 2 / 结算与变更 2 / 违约与到期 2 / 待重新生成 0。

**⑤ 按钮与交互**
筛选五项联动六指标卡与三段分析｜行「预览」以只读抽屉展开报表行列摘要（不提供编辑）｜行「导出」对含金额 / 甲方信息的报表置 `PENDING` 并弹审批提示，审批通过后才写入「最近导出」｜「生成报表」按当前筛选重建 `generatedAt`｜所有导出动作写 `ExportLog` 并同步到 v-29 导出记录。

**⑥ 禁止项**
不在报表页编辑合同、结算、回款源数据；不出现自定义取数 SQL、字段拖拽建模；不出现提成、奖金、绩效；报表只做本模块口径汇总；不出现除本模块外的报表入口。

## C26 到期与风险预警（v-26）

**① 组件与路由**
路由 `/contract/alert`，容器 `#v-26` ｜ `.tabgroup` 两页签（预警列表 10 / 预警规则 10）｜`.filters`（预警类型 / 等级 / 负责人 / 状态）｜`.tbl.fix#yjTable` 11px 12 列 10 行（编号 / 合同编号 / 名称 / 甲方 / 类型 / 等级 / 触发时间 / 剩余或逾期 / 建议动作 / 责任人 / 状态 / 处理），高等级 3 行 `tr.over` 红、已解除 2 行 `tr.mute` 灰 ｜`.tbl#yjRule` 8 列 10 行（规则编号 / 名称 / 触发条件 / 等级 / 提醒对象 / 提醒方式 / 状态 / 编辑）｜表下 `.cols3`：左「预警分布与响应时效」（等级 × 状态 4 行 + 5 行口径）+ 右 340px「预警处置记录」4 条 `.tl` 与 `.lock`。

**② 数据模型**
`Alert{ alertId:string(必填), contractNo:string(必填), alertType:'EXPIRE_SOON'|'EXPIRED'|'LAG'|'PAY_OVERDUE'|'NO_SETTLE'|'NO_OUTPUT'|'NO_SUPPLEMENT'|'NO_BREACH'(必填), level:'HIGH'|'MEDIUM'|'LOW'(必填), triggeredAt:datetime(必填), remainDays:int(可空), overdueDays:int(可空), action:string(必填), ownerId:string(必填), status:'PENDING'|'DOING'|'RELEASED'(必填), riskNo?:string }` ｜ `AlertRule{ ruleId:string(必填), ruleName:string(必填), condition:string(必填), levelMapping:string(必填), targetRoles:string[](必填), channel:'INAPP'|'TODO'(必填), enabled:bool(必填) }`。

**③ 状态机**
`Alert.status: PENDING 待处理 → DOING 处理中 → RELEASED 已解除`；`PENDING/DOING → RELEASED` 须填处置说明并回写处置记录；`RELEASED` 为终态不可复活（同条件再次触发生成新 `alertId`）。`AlertRule.enabled: ENABLED ↔ DISABLED`（`YJ-R-10` 停用）。不允许：跳过 `DOING` 直接解除高等级预警；手工改 `triggeredAt`；预警页替代风险管理登记。

**④ 字段级校验**
排序规则 `ORDER BY level(HIGH>MEDIUM>LOW) ASC, levelDays DESC`，高等级行整行左侧 3px #A34A3A 竖标；`remainDays ≥ 0 且 overdueDays` 二者互斥（未到期填剩余、已到期填逾期）；`alertType ∈ 8 类`，`level ∈ 3 档`；命中分布：高 3 / 中 5 / 低 2，待处理 4 / 处理中 4 / 已解除 2；规则阈值 `90/60/30`、`7/8–15/>15`、`15/30/60` 天均只读展示于「触发条件」；风险登记号 `FX-` 只读引用，不可在本页新建。

**⑤ 按钮与交互**
页签切换两段互斥｜筛选四条件联动列表与计数｜行「处理」打开处置面板（处置说明 + 转风险登记 `FX-2026-0021`），提交后状态转 `DOING` 并落入右侧处置记录｜规则行「编辑」仅改等级映射、提醒对象、提醒方式与启停，改后追加提示「仅对新触发预警生效」｜高等级行常驻红色标识。

**⑥ 禁止项**
不出现聊天界面、企业微信 / 邮件客户端、短信发送窗；不做风险登记与处置正文（在风险管理，仅引 `FX` 编号）；不出现印章、审批流程图；不做自动催办外发。

## C27 配置中心（v-27）

**① 组件与路由**
路由 `/contract/config`，容器 `#v-27` ｜`.tabgroup` 四页签（合同类型 5 / 字段 20 / 规则 15 / 字典 6 类 36 项）｜类型表 `.tbl`（合同类型 / 编码 / 默认税率 / 默认付款方式 / 节点模板 / 适用业务 / 状态 / 操作）｜字段表 20 行（名称 / 标识 / 类型 / 必填 / 可编辑 / 显示位置 / 状态 / 操作，附件行内建「查看」）｜规则表 15 行（规则项 / 规则值 `.rin` 可编辑 / 适用范围 / 是否强制 `.lock` / 状态 / 操作）｜字典表 36 行（字典类型 / 字典项 / 编码 / 排序 / 状态 / 操作）｜右侧 340px「配置变更记录」4 条 `.tl` + `.lock` 只读提示位。

**② 数据模型**
`ContractTypeCfg{ code:string(必填,PK,如 CT-SJ), name:string(必填), defaultTaxRate:decimal(必填,0.06), defaultPayMode:'MILESTONE'|'MONTHLY'(必填), nodeTemplateId:string(必填), bizScope:string(必填), enabled:bool(必填) }` ｜ `FieldCfg{ fieldKey:string(必填,唯一), label:string(必填), dataType:'TEXT'|'NUMBER'|'MONEY'|'DATE'|'DATERANGE'|'ENUM'|'REF'|'FILE'|'TABLE'(必填), required:bool(必填), editable:bool(必填), showIn:('LIST'|'DETAIL'|'FORM')[](必填), builtin:bool(必填), enabled:bool(必填) }` ｜ `RuleCfg{ ruleKey:string(必填), ruleValue:string(必填), scope:string(必填), forced:bool(必填), editable:bool(派生 = !forced), enabled:bool }` ｜ `DictItem{ dictType:'CT'|'ST'|'BG'|'WY'|'CL'|'TM'(必填), itemName:string(必填), code:string(必填,唯一), sort:int(必填), enabled:bool(必填) }` ｜ `CfgChangeLog{ at:datetime, operatorId:string, target:string, before:string, after:string }`（同屏演示保留最近 6 条）。

**③ 状态机**
`RuleCfg` 无审批流：`EDITING 编辑中 → SAVED 已保存`，保存即写 `CfgChangeLog`；`forced=true` 的 9 项（编号规则、明细合计、不含税、评审项数、评审通过要求、高风险条款、节点权重、节点逾期判定、关闭条件）恒为只读，`editable=false`。`ContractTypeCfg / FieldCfg / DictItem.enabled: ENABLED ↔ DISABLED`（停用只影响新建表单的可选项，历史数据保留）。生效范围：**配置变更仅对 `signedAt` 晚于变更时间的合同生效，在途合同沿用旧口径**。不允许：删除内置字段与强制规则；改字段 `fieldKey`；配置审批引擎 / 组织账号 / 全局权限体系。

**④ 字段级校验**
`defaultTaxRate ∈ [0, 1]` 且默认 0.06，`不含税 = 含税 ÷ (1 + 税率)`；`RuleCfg` 可编辑键的类型校验：`draftSlaDays ∈ [1,20]`、`reviewItemCount = 8`、`paymentRatio` 合计 = 100%（30/50/20）、`nodeWeightSum = 100`、`changeThresholdCents` 默认 5,000,000 分（￥50,000.00）、`penaltyRateBuyer = 0.0005`、`penaltyRateSeller = 0.0003`、`expireRemindDays = [90,60,30]`；`required` 字段数 = 15、`editable=false` = 5、`builtin` = 1（附件）；字典 `code` 唯一，`sort` 同类型内不重复；`CfgChangeLog` 前后值均须落库。

**⑤ 按钮与交互**
四页签互斥｜规则行 `.rin` 失焦或回车即保存，右侧变更记录首行追加「`{时间} {变更人} {规则项} {旧值} → {新值}`」，`forced` 行输入区灰化带 `.lock`｜字段行「编辑」改必填 / 可编辑 / 显示位置，`builtin` 行只允许「查看」（提示「标识创建后不可改」）｜类型行「配置」维护默认税率、付款方式、节点模板｜字典行「编辑」改项名 / 排序 / 启停，停用项灰化｜每次保存顶部提示「规则仅对新合同生效」。

**⑥ 禁止项**
不做审批引擎配置（审批节点、会签规则）、组织与账号配置、全局权限体系；不出现说明书式长文与步骤讲解；不提供删除内置字段 / 强制规则的入口；不出现提成、奖金、绩效；不出现印章与流程图形。

## C28 合同权限（v-28）

**① 组件与路由**
路由 `/contract/permission`，容器 `#v-28` ｜左 260px `.tree#roleTree`（管理类 总经理 / 商务负责人 / 合同管理员；执行类 项目负责人 / 财务人员 / 法务 / 普通员工；系统类 系统管理员，当前选中合同管理员）｜右四段：数据范围 `.radios` 5 选 1（全部 / 本部门 / 本人负责 / 本人参与 / 指定）｜操作权限矩阵 `.tbl#permMatrix` 16 行 × 8 角色勾选（删除合同行灰化带 `.lock`）｜字段权限四态表 `.tbl#fieldPerm` 10 行 × 3 角色（项目负责人 / 财务人员 / 普通员工）每格 `<select>` 四态 + 未授权格 `••••` 带小锁｜共享与脱敏规则字段块（跨部门共享范围 / 脱敏规则 / 导出审批阈值 / 正文下载权限）｜底部 `.lock` 只读提示位。

**② 数据模型**
`RolePerm{ roleId:string(必填), dataScope:'ALL'|'DEPT'|'OWN'|'JOIN'|'PICKED'(必填), pickedContractNos:string[](条件必填), actions:Record<ActionKey,bool>(必填), fieldPerms:Record<FieldKey,FieldState>(必填) }` ｜ `ActionKey` 16 项（view / create / edit / submitReview / countersign / submitApproval / applySeal / registerSign / confirmEffect / registerProgress / submitChange / linkSettle / registerClose / archive / export / delete）｜ `FieldState = 'VISIBLE' 可见 | 'EDITABLE' 可编辑 | 'MASKED' 脱敏 | 'HIDDEN' 隐藏` ｜ `MaskRule{ scope:string, maskType:'AMOUNT_RANGE'|'PARTY_FIRST_CHAR'(必填), exportThresholdCents:long, allowDownloadBody:bool }`。

**③ 状态机**
`RolePerm` 保存即生效：`EDITING → SAVED`（写权限变更日志）。`delete` 恒为 `DISABLED` 且不可勾选；`confirmEffect` 与 `archive` 在合同管理员下为未勾选初始态。字段四态派生：`canView=false → HIDDEN`（下拉禁用、显示 `••••` + 锁）；`canView=true && canEdit=false → EDITABLE 选项禁用并回退 VISIBLE`。不允许：勾选删除合同；给普通员工开 `VISIBLE` 之外的金额原文；修改系统管理员以外的全局角色定义。

**④ 字段级校验**
判定优先级 **隐藏 > 脱敏 > 可见**，可编辑单独判定：`if(!canView) → HIDDEN; else if(maskRule.hit(field)) → MASKED; else if(canEdit && !field.readonly) → EDITABLE; else → VISIBLE`。四态矩阵：可见 12 / 可编辑 4 / 脱敏 4 / 隐藏 10；必含 `合同金额 × 普通员工 = MASKED`、`法务意见 × 项目负责人 = HIDDEN`、`甲方联系方式 × 普通员工 = MASKED`、`违约金额 × 项目负责人 = VISIBLE`；矩阵计数 已授权 12 / 未授权 3 / 禁用 1（合计 16）；脱敏呈现 `金额区间化（如 ￥100 万–150 万）`、`甲方名称首字保留（某••集团）`；`exportThresholdCents` 默认 5,000,000 分，超阈值导出须部门负责人审批。

**⑤ 按钮与交互**
点击角色树节点切换选中态并回填三段权限（`.on` 单高亮）｜矩阵勾选「查看合同」取消后，对应角色字段四态整体转隐藏并灰化下拉；勾选「编辑合同」才解除「可编辑」选项禁用｜字段下拉改值即时切换 `可见 / 可编辑 / 脱敏 / 隐藏`，隐藏格显示锁 + `••••`｜「保存权限」写日志并在底部提示「权限变更已记录日志」｜删除合同行与 `.lock` 常驻不可交互。

**⑥ 禁止项**
不做组织账号、菜单权限、全局权限体系（仅合同数据可见范围与字段脱敏）；不出现删除合同可勾选态；不出现审批流程图；不出现提成、奖金、绩效字段；不出现印章图形。

## C29 操作日志（v-29）

**① 组件与路由**
路由 `/contract/audit`，容器 `#v-29` ｜`.kpis.three` 指标 3（今日操作 128 / 状态变更 34 / 数据导出 4）｜`.filters` 5 项（时间范围 / 操作人 / 操作类型 / 合同编号 / 结果）｜`.tbl.fix#logTable` 9 列 10 行（时间 / 操作人 / 角色 / 操作类型 / 合同编号 / 变更摘要 / IP / 结果），失败 1 行 `tr.over`、导出 2 行与金额变更 1 行铜色 ｜表下 `.cols`：左「导出记录」3 行小表（时间 / 导出人 / 范围 / 条数 / 格式 / 审批状态）+ 右 340px「关键变更审计」4 条 `.tl` + `.lock`。

**② 数据模型**
`OperLog{ logId:string(必填), at:datetime(必填), operatorId:string(必填), roleName:string(必填), opType:'CREATE'|'EDIT'|'SUBMIT_REVIEW'|'REVIEW_OPINION'|'SUBMIT_APPROVAL'|'SEAL_APPLY'|'SIGN_REGISTER'|'EFFECT_CONFIRM'|'PROGRESS_WRITE'|'CHANGE_APPLY'|'CHANGE_APPROVE'|'SETTLE_LINK'|'CLOSE_REGISTER'|'ARCHIVE'|'EXPORT'|'CONFIG_CHANGE'(必填), contractNo:string(可空), summary:string(必填), beforeValue:string(可空), afterValue:string(可空), ip:string(必填), result:'SUCCESS'|'FAILED'(必填) }` ｜ `ExportRecord{ at, exporterId, scopeDesc, rowCount:int, format:'XLSX'|'PDF', approval:'APPROVED'|'PENDING'|'NOT_REQUIRED' }` ｜ `AuditKeyChange{ at, contractNo, fieldLabel, before, after, operatorId }`。

**③ 状态机**
`OperLog` 只追加：`APPENDED` 为唯一态，无 `EDIT / DELETE` 转移；`result: SUCCESS | FAILED`，`FAILED` 不可改写为成功（重试生成新行）。`ExportRecord.approval: NOT_REQUIRED → APPROVED` 或 `PENDING → APPROVED / REJECTED`。不允许：编辑或删除日志；日志跨模块合并展示；日志导出绕过留痕。

**④ 字段级校验**
`at` 精确到分钟、倒序排列；`opType ∈ 16 类`，`EXPORT` 与 `CONFIG_CHANGE` 必填 `summary` 且铜色标识；`EDIT` 涉及金额时须同时落 `beforeValue / afterValue`（例：`￥1,280,000.00 → ￥1,286,000.00`，增额 `￥6,000.00` 对齐 `BG-2026-0018`）；`FAILED` 行摘要须含失败原因（例「第 8 项用印合规未完成」）；`ip` 形如 `10.12.6.31`；指标闭合：今日 128 = 成功 127 + 失败 1，状态变更 34（评审 8 / 生效 3 / 关闭 2 等），导出 4（含金额 2 次均审批）；导出记录 `.sumrow` 本月 3 次。

**⑤ 按钮与交互**
筛选五项组合过滤并同步计数｜行不可编辑，仅可点合同编号跳转对应视图（只读）｜导出记录行展示审批状态 `.tag`，未审批项灰化｜「导出日志」写入导出记录并提示留痕｜右侧审计时间轴按时间倒序、金额变更项铜色。

**⑥ 禁止项**
不出现日志编辑 / 删除按钮；不出现聊天或消息发送界面；不出现审批流程图与印章；不出现提成、奖金、绩效；不展示除本模块外的业务正文（仅摘要与单号）。

## C30 归档与历史（v-30）

**① 组件与路由**
路由 `/contract/archive`，容器 `#v-30` ｜`.tabgroup` 两页签（归档管理 8 / 历史查询 8）｜归档管理：`.filters` 4 项 + `.tbl.fix#archTable` 10 列 8 行（编号 / 名称 / 甲方 / 金额 / 关闭日期 / 关闭类型 / 归档状态 / 归档编号 DA / 归档时间 / 保管期限 / 归档 / 查看），待归档 2 行铜色、已归档 6 行灰绿 ｜表下 `.cols`：左归档卡 `data-scope="arch"`（只读合同信息、关联资料清单 6 行带「已齐备 / 缺失」、`.chip` 附件 4 个、`.checklist` 校验 5 项、提交归档按钮）+ 右 320px 归档规则 `.defs` 与 `.lock`。

**② 数据模型**
`ArchiveRow{ contractNo:string(必填), contractName:string(必填), partyName:string(必填), amountCents:long(必填), closedAt:date(必填), closeType:'NORMAL'|'EARLY'|'NEGOTIATED'|'BREACH'(必填), archiveStatus:'TO_ARCHIVE'|'ARCHIVED'(必填), archiveNo:string(可空,`DA-YYYY-四位`), archivedAt:datetime(可空), keepYears:int(必填,10), docChecks:DocCheck[6]{ name:string, required:bool, ok:bool } }` ｜ `HistoryRow{ ...签订日期, 服务期起止, 履约评价分与评级 }` ｜ 只读回读字段 `archiveNo` 由档案管理返回，本模块不写入。

**③ 状态机**
`TO_ARCHIVE 待归档 → ARCHIVING 归档中 → ARCHIVED 已归档`；`ARCHIVED` 为终态且合同全字段只读（不可再编辑、不可再发起变更）。`ARCHIVED` 不提供任何反向转移（如需撤销在档案管理走档案更正，本模块只回读状态）。不允许：未关闭合同归档；校验未通过时提交；本模块执行借阅 / 销毁 / 档案删除；删除合同或变更记录。

**④ 字段级校验**
校验函数 `canArchive(row) = row.archiveStatus==='TO_ARCHIVE' && row.closedAt!=null && (today - row.closedAt) ≤ 30 天 || true（超期仅提示不阻断） && archChecklist.all(pass)`；`archChecklist` 5 项：`合同已关闭`、`结算与回款已终结`、`变更与违约已结案`、`履约评价已提交`、`资料齐备`；本例 4 通过、`资料齐备` 未通过（签署回执 0 份缺失）→ `#btnArchive.disabled = true` 且 `#archMiss` 列出「资料齐备」标红；`docChecks` 6 行须 6/6 `ok` 才视为资料齐备；`archiveNo` 匹配 `^DA-\d{4}-\d{4}$`（本例预分配 `DA-2026-0186`，历史 `DA-2025-0186`）；`keepYears` 固定 10；`.sumrow` 归档 8 份 / 待归档 2 / 已归档 6；历史 8 份 / 2025 年 2 / 2024 年 2 / 2023 年 2 / 2022 年 2，合同额合计 ￥4,794,000.00、评价均值 4.19。

**⑤ 按钮与交互**
页签切换：归档卡随 `data-scope="arch"` 隐藏，历史表独立渲染｜筛选四条件联动列表与计数｜行「归档」载入归档卡并运行 `refreshArch()`，未通过项红标、按钮禁用｜资料清单补齐后（勾选 6/6）按钮解除禁用，点击置 `ARCHIVING` 并提示「归档在档案管理完成，本页回读状态」｜「查看」打开只读详情｜归档完成后归档编号与时间只读回显。

**⑥ 禁止项**
不做档案管理的借阅、销毁、档案正文与档案库房界面（仅登记 `DA` 编号与状态）；不出现删除按钮；不出现印章、审批流程图；不出现提成、奖金、绩效；归档后合同不得出现可编辑控件。

---

## 假设口径

1. 合同编号 `HT-{年}-{四位流水}`，起草时预占，作废不复用；拟签 `NQ-`、商机 `SJ-`、客户 `KH-`、用印 `UY-`、审批 `SP-`、报价 `BJ-`。
2. 税率为价内 6.0%，不含税金额 = 含税 ÷ 1.06，四舍五入到分。
3. 拟签时限：赢单后 5 个工作日内发起起草；超 10 个工作日自动升级部门负责人；退回须 2 个工作日内重新指派。
4. 履约进度 = 已确认节点数 ÷ 节点总数，取整 1%。
5. 金额一律以「分」整数存储，展示层 `￥` + 千分位 + 两位小数。
6. 合同额口径为含税签订额；已结算、已回款为跨模块只读引用。
7. 模块边界：甲方档案、审批引擎、用印、结算、回款、开票、产值、交付、风险、诉讼、档案均在对应模块，本模块只读引用或只做状态标记。
8. 评审项固定 8 项（商务条款 / 财务条款 / 技术可行性 / 法务条款 / 履约能力 / 甲方资信 / 税务合规 / 用印合规）；8 项结论全部「通过」且高风险条款全部采纳，方可提交审批。
9. 用印份数默认 4 份（甲方 2 份 / 乙方 2 份）；印章只以「名称 + 编号（`YZ-01`~`YZ-04`）」文字呈现，不做任何图形化。
10. 生效规则：双方签署完成 + 用印完成 + 回执已登记，三项同时满足才可置为已生效；缺一项「确认生效」禁用。
11. 签署屏合同状态取「待签署」（用印完成后进入签署），用印单 `UY-2026-0138` 状态为已用印；甲方签署登记日 2026-12-16、回执登记日 2026-12-17。
12. 版本规则：正文每次提交评审生成新版本；签署版唯一且锁定；补充协议独立版本树；历史版本永久只读；版本号不可跳号。
13. 生效后自动动作只作推送引用位（履约计划在第 3 批，结算 / 回款 / 交付 / 产值在对应模块），本批不渲染其界面。
14. 履约节点模板固定 7 节点，权重 10% / 20% / 15% / 15% / 20% / 15% / 5%（合计 100%），节点金额 = 合同额 × 权重，HT-2026-0088 节点金额合计 ￥1,120,000.00。
15. 履约进度取台账口径（HT-2026-0088 整体 65%、已核销 ￥560,000.00）；节点核销按「当前节点权重 ×（100% − 已完成比例）」增量累计，不回算历史节点。
16. 违约金：逾期付款日 0.05%、逾期交付日 0.03%，基数为对应期款或节点金额，单合同累计不超过合同额 10%；健康度阈值：滞后 1–7 天、严重滞后 8–15 天或进度偏差 >15%、停滞 30 天无更新。
17. 到期提醒：终止前 90 天进入提醒，前 30 天须有处置结论，已到期未处置升级部门负责人；中止 / 恢复不改合同金额，金额调整走变更；变更后金额 = 原额 + 增 − 减，低于原额 70% 须总经理审批。
18. 开票口径（第 4 批）：一张已审批结算单对应一张发票（一一对应）；税额 = 开票金额 × 6% ÷ 1.06，价税合计 = 金额 + 税额；未签收发票不计入「已开票」；已红冲不计入；已开票 ￥560,000.00 = FP-20261118-0038 的 112,000 + FP-20261209-0061 的 392,000 + FP-20261210-0074 的 56,000。
19. 回款期次比例（第 4 批）：5 期按合同节点拆分 30% / 20% / 20% / 20% / 10%（￥336,000 / 224,000 / 224,000 / 224,000 / 112,000，合计 ￥1,120,000.00）；回款率 = 已回款 ÷ 合同额；逾期天数 = 基准日（2026-12-11）− 应收日期；未到期期次显示「未到期」不计入逾期。
20. 评价权重（第 4 批）：交付时效 30% / 成果质量 30% / 过程配合 20% / 问题响应 10% / 资料完整性 10%；加权总分 = Σ(维度分 × 权重)，保留 2 位；评级 优 ≥4.5 / 良 4.0–4.49 / 合格 3.5–3.99 / 待改进 <3.5；评价为「我方履约自评」，不含客户满意度与人员绩效，提交后不可改。口径对齐说明：按需求原文 4.5 / 4.8 / 4.4 / 4.6 / 4.7 加总为 4.60，与要求的 4.61 差 0.01，故实现将「过程配合」取 4.45，得 `4.5×30% ＋ 4.8×30% ＋ 4.45×20% ＋ 4.6×10% ＋ 4.7×10% ＝ 4.61`，使页面算式与总分严格一致，评级 优。
21. 关闭条件（第 4 批）：履约节点全部核销 / 结算已全部提交 / 回款已结清 / 发票已全部开具并签收 / 履约评价已提交 / 无在途变更与违约事件，6 项全通过才可关闭；未结清款项合同只能终止，终止须法务意见 `FY-2026-0042`；关闭后合同只读，归档在批五由档案管理完成。
22. 报表口径（第 5 批）：指标取合同台账年度口径（62 份 / ￥42,860,000.00 / 已结算 ￥26,840,000.00 / 已回款 ￥24,120,000.00 / 回款率 89.9% = 已回款 ÷ 已结算 / 履约中 38）；报表编号 `RPT-YYYY-NNN`；含金额或甲方信息的导出须部门负责人审批并写入导出记录，报表页不得回写源数据。
23. 配置口径（第 5 批）：合同类型编码 `CT-SJ / CT-JG / CT-GC / CT-JG2 / CT-ZH`，默认税率 6%、不含税 = 含税 ÷ 1.06；节点模板 7 / 5 / 4 / 4 / 自定义；规则 15 项中 9 项强制（编号规则 `HT-YYYY-四位流水`、明细合计闭合、不含税公式、评审 8 项、全通过、高风险条款须采纳或说明、节点权重 100%、节点逾期判定为计划完成日次日、关闭 6 项全通过）不可改；可编辑 6 项为赢单起草 5 个工作日、付款 30/50/20、变更阈值 ￥50,000、违约金日 0.05% / 0.03%、到期提醒 90/60/30 天。**配置变更仅对新签合同生效，在途合同口径不变，变更全部记日志（保留最近 6 条）。**
24. 权限口径（第 5 批）：字段四态判定优先级 `隐藏 > 脱敏 > 可见`，可编辑单独判定（`canView && canEdit && !readonly`）；脱敏规则默认「金额区间化」与「甲方名称首字保留」；导出审批阈值 ￥50,000.00；合同管理员初始授权 12 / 未授权 3 / 禁用 1（删除合同恒禁用）；删除合同一律不可用，合同只可作废或归档。
25. 归档口径（第 5 批）：关闭后 30 天内须归档，归档后合同只读，历史合同永久保留，保管期限 10 年；归档校验 5 项（合同已关闭 / 结算与回款已终结 / 变更与违约已结案 / 履约评价已提交 / 资料齐备），任一项未通过则「提交归档」禁用并列出未通过项；归档动作在档案管理完成，本模块只登记编号 `DA-2026-0186（引用 档案管理）` 与状态回读。
26. 编号与留痕（第 5 批）：报表 `RPT-`、预警 `YJ-`、预警规则 `YJ-R-01`~`10`、归档 `DA-`；操作日志 `LOG-` 只追加不可编辑，导出必须留痕；合同与变更记录不可删除。
