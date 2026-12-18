# 发文管理 · 第 1 批 起草与审核（6 / 30 屏）

四川维海科技有限公司 · 维海智能化信息平台 · 发文管理模块

本模块唯一业务：**公司全部对外发文与对内行文的全过程**，覆盖 拟稿 → 核稿 → 会签 → 签发 → 编号 → 用印 → 印制 → 分发 → 送达（签收 / 回执）→ 督办 → 作废更正 → 归档。本模块是**公文的唯一出口**：合同、会议、收文、用印、档案等模块只提供引用编号，其业务一律不在本模块办理（用印只引用 `用印管理 · YY-2026-0086`，归档只回填档号 `档案管理 · WH-XZ-2026-FW-0086`）。

第 1 批核心不变式：**编号唯一、正文冻结、送达有据**——草稿不占编号，编号一经分配不得回退、作废号保留；签发后正文锁定，核稿只动要素不动正文实质；秘密级不展示正文预览，只显示标题与密级。任一环节缺失不得进入下一状态，`签发 → 编号 → 用印 → 印制 → 分发 → 送达` 顺序不可跳跃。

本批**只做发文**：不出现收文登记、会议纪要编辑、合同起草审批、用印申请流程、档案著录上架、公告发布、邮件客户端与即时通讯。

## 1. 目录与入口

```
docs/oa/dispatch/
├── part1-base.html   第 1 批 6 屏（v-01~v-06，data-group="base"）
├── index.html        本批累计合并入口（v-01~v-06，与 part1-base.html 同源）
└── README.md         本文件（用途 · 屏清单 · 批次进度 · 落地卡索引 · 共享清单 · 数据契约）
```

- 在线入口：`https://yangqianwei8-sudo.github.io/doubao/oa/dispatch/`（`index.html`，6 屏同一外壳内切换）
- 分册入口：`part1-base.html`（本批 6 屏，页内 `data-view` 切换，无跨文件跳转）
- 外壳：顶栏 56px（模块名 / 全局搜索 / 期间 本年·本季·本月 / 待签发徽标 4 / 用户 杨乾维 总经理）+ 左导航 240px（仅 `data-group="base"` 6 项，`sign` / `track` / `comp` / `close` 四组本批不渲染、不留空标题）+ 内容区自身滚动
- 外壳 `min-width:1280px`，内容区滚动，无整页横向滚动；超宽表格在 `.tbl-wrap` 内横向滚动

## 2. 屏清单

| 屏 | 视图 | 容器 id | 主要对象 | 关键只读引用 | 直达 |
|---|---|---|---|---|---|
| 01 | 发文工作台 | `#v-01` | 6 指标（286 / 12 / 4 / 1 / 2 / 24）+ 文种分布 9 行 + 近 6 月纯 CSS 柱与在办折线 + 环节积压 6 行 + 待我处理 6 行 + 时效达成 6 行 + 最近动态 6 条 + 右栏健康度 6 项与快捷入口 8 个 | 维海发〔2026〕86 号 · 88 号 · 维海函〔2026〕128 号 · 130 号 | `#v-01` |
| 02 | 发文台账 | `#v-02` | 15 列主表 12 行（文号至操作）+ 10 项筛选 + 合计行即时重算 + 按部门 / 密级 / 紧急程度三分布 + 台账口径 5 条 | 编号以编号分配为准，作废件保留原号 | `#v-02` |
| 03 | 拟稿 | `#v-03` | 完整新建子屏：`.dochead` 要素 12 项 + `.docbody` 正文 6 段（字数 862）+ 附件清单 2 项 + `.doctail` 5 项 + 合规校验 8 条 + 4 动作 | SW-2026-0186（收文）· HT-2026-0088（合同）· SC-2026-0188（生产） | `#v-03` |
| 04 | 文种与模板 | `#v-04` | 文种定义 10 行（9 启用 + 1 停用）+ 模板库 12 卡 + 模板要素配置 8 行 + 模板变更记录 4 条 + 4 动作 | 文种决定编号序列与审批链 | `#v-04` |
| 05 | 核稿 | `#v-05` | 待核稿 4 行 + `.dochead` 只读 + 正文摘要 200 字 + 附件 2 项 + 检查项 7 条（可点勾）+ 意见 / 结论 / 退回原因 + 核稿记录 3 行 + 修改痕迹 3 行 | 秘密级正文不预览 | `#v-05` |
| 06 | 会签 | `#v-06` | 会签中 4 行 + 会签部门与进度 5 行 + 意见汇总 3 条 + 会签结论 4 项 + 会签记录 6 条 + `.urgecard` 催办卡 + `.signbox` 签发区 | 会签不影响编号分配 | `#v-06` |

## 3. 批次进度

| 批次 | 范围 | 视图 | 屏数 | 状态 |
|---|---|---|---|---|
| 批一 | 起草与审核 | v-01 ~ v-06 | 6 | ✅ 本批交付 |
| 批二 | 签发与印发 | v-07 ~ v-12 | 6 | 待开发（引用本批三层，不改名不重定义） |
| 批三 | 督办与查阅 | v-13 ~ v-18 | 6 | 待开发 |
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

## 5. 共享清单表（本批建立，后四批只引用）

### ① 令牌层（唯一 `:root`，色值与前序 16 个模块同值）

| 组 | 变量 | 值 |
|---|---|---|
| 底色 | `--c-shell` / `--c-page` / `--c-card` / `--c-card2` | `#EDE9E0` / `#F5F2EC` / `#FFFFFF` / `#FAF8F4` |
| 文字 | `--c-text` / `--c-text2` / `--c-text3` / `--c-disabled` | `#22272B` / `#3D444A` / `#8A8A82` / `#9CA3AF` |
| 铜与线 | `--c-brass` / `--c-brass-d` / `--c-border` / `--c-divide` / `--c-thead` | `#B08A5A` / `#8B6A3F` / `#E3DDD1` / `#EDE9E0` / `#FAF8F4` |
| 状态 | `--c-ok` / `--c-warn` / `--c-todo` / `--c-danger` / `--c-off` | `#5B7C63` / `#B08A5A` / `#3D444A` / `#A34A3A` / `#9CA3AF` |
| 圆角阴影 | `--r-sm` / `--r-md` / `--sd-1` | `4px` / `6px` / `0 1px 2px rgba(34,39,43,.06)` |
| 字号行高 | `--fs-title` / `--fs-group` / `--fs-body` / `--fs-th` / `--fs-aux` / `--lh` | `16px` / `14px` / `13px` / `13px` / `12px` / `1.6` |
| 新增（本模块专用） | `--sp-1`~`--sp-6` / `--h-top` / `--w-side` / `--w-rail` / `--row-h` / `--font` | `4/8/12/16/20/24px` / `56px` / `240px` / `320px` / `40px` / `system-ui, PingFang SC` |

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
| 公文专用件（本批新增 12） | `.dochead` `.dh-top` `.dh-org` `.dh-ti` `.dh-grid` `.dh-row` `.dh-k` `.dh-v` · `.docmeta` · `.docbody` `.docbody-edit` `.wordcount` · `.doctail` `.dt-row` `.dt-k` `.dt-v` · `.signbox` `.sb-hd` `.sb-meta` `.sb-op` `.sb-opinion` · `.noticeno` `.nn-no` `.nn-flag` `.nn-meta` · `.dispatchlist` · `.acklist` · `.compliancerow` `.cr-ic` `.cr-res` `.cr-note` · `.urgecard` `.uc-hd` `.uc-obj` `.uc-grid` · `.sealref` · `.chkrow` `.ck` `.cq` `.cr` `.cn` · `.paranav` `.pn-i` `.pn-ti` · `.volbox` `.volgrid` `.vb-hd` `.vb-nm` `.vb-meta` |
| 栅格与布局 | `.split340` `.split320` `.rail` `.layout` `.g2` `.g3` `.fx` `.fx-between` `.fx-end` `.stack` `.tight` |

### ③ 工具层（唯一 `<script>`，7 个函数，签名固定）

| 函数 | 签名 | 说明 |
|---|---|---|
| `fmtMoney` | `(v) => string` | 金额千分位，两位小数 |
| `fmtNum` | `(v) => string` | 计数千分位 |
| `fmtDate` | `(v) => string` | 统一 `YYYY-MM-DD` |
| `dateDiff` | `(a, b) => number` | 两日期相差天数 |
| `statusClass` | `(s) => string` | 状态 → `ok/warn/danger/todo/off` |
| `sumBy` | `(arr, key) => number` | 按字段求和 |
| `daysLeft` | `(due) => number` | 距期限天数：`≤3` 铜、`≤0` 红（基准日 `TODAY = 2026-12-18`，接入后改服务端时间） |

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
| 编号序列 | 维海发〔2026〕第 86 号（综合）· 维海函〔2026〕第 128 号（函件）· 维海办〔2026〕第 42 号（办公室）；流水 3 位；作废号保留 |
| 环节时限 | 拟稿 3 · 核稿 1 · 会签 2 · 签发 2 · 用印 1 · 印发 1 · 外部送达 3 · 内部签收 1（工作日） |

## 7. 四条硬约束

1. **不得改写来源模块数据**：收文 `SW-2026-0186`、合同 `HT-2026-0088`、项目 `SC-2026-0188`、用印 `YY-2026-0086` 只读引用，本模块只回填 `doc_no` 与送达状态。
2. **不得实现用印流程**：`.sealref` 只显示用印单号与状态，无申请、无审批链、无印章图形。
3. **不得引入富文本编辑器**：正文为 `contenteditable="plaintext-only"` 的纯文本段落，落库 `doc_draft.body_text text`，禁存 HTML，无字体 / 字号 / 加粗 / 表格 / 插图工具栏。
4. **秘密级正文不得预览**：`security_level = '秘密'` 时 `.docbody` 与正文摘要一律不渲染，只显示标题、密级与要素。

## 8. 提交

```bash
git add docs/oa/dispatch/part1-base.html docs/oa/dispatch/index.html docs/oa/dispatch/README.md
git commit -m "feat(dispatch): 第1批 起草与审核 6屏"
git push origin main
```
