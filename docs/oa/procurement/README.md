# OA 采购管理 · 高保真原型 + Cursor 规格包

维海智能化信息平台「行政管理 / 采购管理」19 屏高保真原型的单文件实现，以及供 Cursor 逐屏落地的规格包。原型双击即用，可评审、可交接；规格包用于把原型 1:1 实现为 React + TS 工程。

## 模块清单

| 模块名 | 目录 | 屏数 | 文件 |
| --- | --- | --- | --- |
| 采购管理（合并入口 · 19 屏） | docs/oa/procurement/ | 19 | index.html |
| Cursor 规格包 | docs/oa/procurement/cursor-kit/ | — | spec / styles / mocks / docs / scripts / .cursor |

## 三批文件对应关系

| 批次 | 范围 | 屏数 | 视图编号 | 状态 |
| --- | --- | --- | --- | --- |
| 第一批 | 需求与计划 | 6 | v-01 至 v-06 | 已完成 |
| 第二批 | 寻源与合同 | 6 | v-07 至 v-12 | 已完成 |
| 第三批 | 履约结算与配置 | 7 | v-13 至 v-19 | 已完成 |
| 合并入口 | 三批合一 | 19 | v-01 至 v-19 | 已完成 · index.html |

| 共用约定 | 说明 |
| --- | --- |
| 应用外壳 | 最小 1280×800（基准 1440×900），左侧导航 240px，顶栏 56px，内容区自身滚动，无横向滚动；内容可用宽 1160 |
| 导航分组 | data-group="req"（6） → data-group="src"（6） → data-group="settle"（7），共 19 项，顺序固定 |
| CSS 变量 | 暖纸墨铜体系（#EDE9E0 / #F5F2EC / #22272B / #B08A5A / #8B6A3F / #E3DDD1），定义于文件顶部一次，三批原样沿用 |
| 组件类名 | .kpi .tbl .tblwrap .badge .tag .bar .hbar .meter .tabs .tab .pane .tabgroup .fld .card .tl .avatar .chip .matrix .lock .cnt |
| 状态色 | 完成 #5B7C63 / 执行中 #B08A5A / 待办 #3D444A / 异常扣款 #A34A3A / 停用 #9CA3AF |
| 外部依赖 | 无，单文件内嵌 CSS 与原生 JS，不使用 CDN、图表库、图片链接与网络请求 |
| 宽表口径 | 列数 > 8 的密集表 11px 字号、38px 行高、padding 4px 6px、table-layout:fixed + colgroup 定宽；容器 overflow-x:hidden 吸收舍入 |

## 数据口径（跨屏不变式）

| 对象 | 单号 | 数值 |
| --- | --- | --- |
| 需求 | PR-2026-0091 | ¥55,200 |
| 服务合同 | PC-2026-0038 | 年度 ¥36,000 / 季度 ¥9,000 / SLA 4h·24h·48h |
| 考核 | KH-2026-0009 | 扣款 ¥500 / 综合 4.3 |
| 结算 | JS-2026-0009 | 应结 9,000 − 扣款 500 = 实结 8,500 |
| 发票 | FP-2026-1198 | ¥8,500 |
| 框架协议 | FA-2026-0007 | 额度 ¥120,000 / 已用 46% |
| 待付款 | 3 笔 | ¥124,000（8,500 + 27,166 + 88,334） |
| 本月已付 | — | ¥168,000 |
| 年度采购额 | — | ¥742,000（货物 68% / 服务 32%）、执行率 58%、节约率 4.2% |
| 供应商对账 | 2026-11 | 合计 ¥25,500 / 差异 ¥0 |

## Cursor 规格包

解压即用，四个层次各司其职：`styles/base.css` 是视觉唯一真相（从原型原样抽出，不得改）；`spec/v-XX.html` 是每屏结构真相（类名即契约）；`mocks/*.ts` 是数据真相；`docs/rules-business.md` 是行为真相。

```
cursor-kit/
├── README.md                     # 使用顺序、单屏提示模板、验收命令、翻车点
├── .cursor/rules/oa-prototype.mdc # 项目规则（alwaysApply）
├── styles/base.css               # 原型 CSS 原样抽出，28KB
├── spec/
│   ├── shell.html                # 外壳：侧栏/顶栏/19 个导航项
│   ├── v-01.html … v-19.html     # 每屏 DOM 骨架
│   └── v-01.md  … v-19.md        # 每屏页签/KPI/表格列序/验收点
├── mocks/                        # goods/service/payment/analytics/people/index.ts
├── docs/
│   ├── assumptions.md            # 三批假设口径
│   ├── nav.md                    # 3 组 19 项导航
│   ├── rules-business.md         # 业务契约 14 节（双轨匹配、付款闭环、权限四态、版式约束、验收口径）
│   ├── tasks.md                  # 19 条分屏任务卡
│   └── interactions.js           # 原型交互参考实现
└── scripts/snap.mjs              # Playwright 逐屏截图基线
```

使用方法：

1. 把 `cursor-kit/` 内**所有内容**（含 `.cursor`）复制到 Cursor 工作区根目录，`package.json` 同级；`.cursor` 埋进子目录则规则不生效。
2. Cursor → Settings → Rules，确认 `oa-prototype` 已加载且 alwaysApply。
3. 顺序不可跳：外壳 → 组件层（KpiCard/DataTable/Tabs/SidePanel/StatusTag）→ 首屏 v-13 → 其余按 `docs/tasks.md` 逐条推进。
4. 每屏验收以 `docs/rules-business.md` §14 的硬断言为准，像素差 ≤2% 仅作辅助。

注意：`scripts/snap.mjs` 的 `SRC` 指向原型文件，容器内需先把 `index.html` 放到可访问路径或改 `SRC`。

## 已知实现要点

- 页签切换按“就近作用域”实现（`closest('.tabgroup')` 过滤），v-18 配置中心内外两层各 4 个页签互不影响；用全局 `querySelectorAll('.tab')` 会导致整屏空白。
- 服务类全链路禁止出现退货、库存、入库、领用；服务异常只有整改 / 扣款 / 终止合同 / 降级供应商四种处置。
- 付款必须在本模块闭环：申请 → 审批 SP-2026-0049 → 执行登记（方式/账户/流水/回单）→ 只读回填 记-2026-1132 → 供应商对账；不得出现“由财务管理付款”。
- 只读引用字段（HT-2026-0112 / SP-* / AC-2026-0217 / 记-2026-1132）在 DOM 中只能是文本节点。
- 权限四态：可见 / 可编辑 / 脱敏（`• • • •` + 小锁）/ 隐藏（不入 DOM）。
