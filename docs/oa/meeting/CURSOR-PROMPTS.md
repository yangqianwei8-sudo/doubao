# 会议管理系统 · Cursor 开发提示词（逐条交付）

四川维海科技有限公司 · 内部 OA · 会议管理模块
工程：`docs/oa/meeting/app/`（线上 `.../oa/meeting/app/`）
基准：`part1-plan.html` ~ `part4-prod.html`，**只读参照，不得修改**

> 第 1 条已落地并推送：`00778b4`（外壳 / 令牌 / 路由，24 导航到位，零报错，无横滚）。

## 施工顺序（路线图）

| 序 | 交付 | 屏 |
| --- | --- | --- |
| 1 ✅ | 应用外壳 / 令牌 / 路由 | 外壳 |
| **2 ●** | **通用组件 + 工具函数（当前）** | 共享层 |
| 3 | 数据层 / 实体 / 追溯链 / 门禁函数 | 数据模型 |
| 4 | 角色可见性与脱敏 | 权限 |
| 5-9 | 列表 → 申请 → 会议室 → 预定 → 通知确认 | v-02…v-06 |
| 10-13 | 签到 → 资料 → **会中执行台** → 兜底补录 | v-07 v-08 v-19 v-09 |
| 14-19 | **转写校准 → 决议提炼 → 纪要生成** → 编制 → 审核 → 签收 | v-20 v-21 v-22 v-10 v-11 v-12 |
| 20-23 | **清单生成** → 台账 → 跟踪 → 闭环 | v-23 v-13 v-14 v-15 |
| 24-28 | **产能流水线** → 分析 → 配置 → 日志归档 → 工作台 | v-24 v-16 v-17 v-18 v-01 |
| 29-30 | 端到端联调与门禁收口 → 冒烟与部署 | 全链路 |

---

# 第 2 条 · 通用组件层与组件样张页

```text
任务：建立会议管理系统的唯一 UI 组件层 VH.ui，并做一个不进导航的组件样张页用于验收。本条目的一条是"给后面 23 屏造零件"，不要实现任何业务屏。

一、先读，再写（延续第 1 条的写法）
1. 读 assets/js/core.js（VH.el / qs / on / toast / fmt 的用法）、assets/js/router.js（视图对象 {title, mount, unmount}）、assets/js/views/v01-dashboard.js（视图写法）、assets/css/components.css（已有哪些类）。
2. 保持同一种代码风格：ES5 语法、IIFE + "use strict"、var、function 声明、行尾分号、中文注释；不得引入 let/const/箭头函数/模板字符串。
3. 不得修改 core.js 与 router.js 的既有导出与签名；不得修改任何 part*.html。

二、新增文件（只这三个改动范围）
assets/js/ui.js                 组件工厂，挂 VH.ui 与 VH.esc
assets/js/views/dev-ui.js       组件样张页，路由 #dev-ui，不写入导航
assets/css/components.css       只在文件末尾追加新类，不得重写已有类

三、API（签名固定；后续 23 屏只准调用这些，不准各屏自己拼 HTML/表格）
VH.esc(s)                                       文本转义，所有用户可见文本经它输出
VH.ui.page({title, sub, actions})               页头，复用已有 .vhead/.vsub/.vact，返回节点
VH.ui.card({title, sub, extra, body, flush})    .card/.card-h/.card-t/.card-b
VH.ui.kpis([{label, value, unit, sub, tone}], opts)  6 列指标栅格，tone: ''|'cu'|'bad'|'ok'
VH.ui.badge(text, tone)                         tone: 'bad'|'cu'|'ok'|'run'|'gray'
VH.ui.btn(text, {tone:'p'|'s'|'link'|'', disabled, title, icon, onClick})
VH.ui.table({cols, rows, dense, compact, empty, sumRow, rowClass, onRowClick})
    cols: [{key, label, width, align:'left'|'right'|'center', render(row,i), cls}]
    - 必须 table-layout:fixed + 生成 <colgroup>；width 支持数字(px) 或百分比字符串；未给 width 时按列数均分
    - render 返回字符串（自动转义）或 DOM 节点（原样插入）
    - 单元格默认单行省略（.ell）；align:'right' 加 .num
    - 无数据时整行渲染 empty 文案（默认「暂无数据」），不得渲染空表头孤行
    - sumRow: {text, cells:[]} 渲染 <tfoot class="sumrow">，首格可用 colspan 合并
VH.ui.field({label, required, hint, control})   .fld/.fl + 控件
VH.ui.input({value, placeholder, type, oninput}) / VH.ui.select({options, value, onchange}) / VH.ui.textarea({value, rows})
VH.ui.note(text, {tone:'cu'|'bad'|'', icon})    .banner/.banner.cu
VH.ui.checklist([{text, ok, hint}], {title})    未通过项标红并在右侧给 hint
VH.ui.tabs([{key,label}], activeKey, onChange)  返回 {el, setActive(key)}；切页签不得重复挂载内容
VH.ui.bar(pct, {tone:'ok'|'bad'|'gray'|''})     进度条 .bar
VH.ui.kv([[k,v],...])                           只读键值区 .kv
VH.ui.rule(title, items[])                      右栏规则块 .rule，items 为字符串数组
VH.ui.tag(text) / VH.ui.empty(text) / VH.ui.hr()

四、组件样式细则（这些细节决定后面要不要返工，必须照做）
1. 表格：table-layout:fixed; width:100%; min-width:0；th 一律 nowrap；td 一律 overflow:hidden + text-overflow:ellipsis + white-space:nowrap；最后一列若含按钮，宽度至少 96px 且允许按钮换行显示。
2. 列宽反算：中文表头每字 11.5px，单元格左右内边距共 20px；等宽时间码「09:41:05」内容宽不得小于 66px；编号列用 var(--font-mono) 11.5px。
3. 表格外壳统一 .tblwrap{overflow:auto;max-width:100%}；除特殊整宽表外，表格本身不得设置 min-width。
4. 指标卡：默认 6 列；@media (max-width:1360px) 降 3 列；(max-width:1100px) 降 2 列；数值为「—」的空态用 .kpi.idle 缩小字号并用 --c-ink-4。
5. 徽标 5 色、按钮 3 档、提示条 2 色，全部复用已有 CSS 变量，禁止新增色值。
6. 交互元素必须有可见 focus（2px 铜色描边内阴影）；disabled 与 aria-disabled 同时生效且 cursor:not-allowed。
7. 禁止图片、字体图标、外部资源；图标以 svg 字符串传入，尺寸 14×14 或 16×16。
8. 所有节点改用 VH.el 创建，除 svg 图标外不得用 innerHTML 拼业务字符串。

五、组件样张页 #dev-ui
1. 在 app.js 里注册：VH.router.register('dev-ui', ...)，但**不得**加入 NAV 数组（导航仍 24 项）。
2. 页面自上而下依次展示：页头 → 6 指标（其中 1 个 cu、1 个 bad）→ 10 列 × 8 行表格（含 tfoot 合计，其中 2 行分别用行态 hot / sel）→ 空态表格 → 五种徽标 + 三档按钮（含 1 个禁用）→ 表单区（输入/下拉/文本域/必填标记）→ 两色提示条 → 6 项校验清单（2 项未通过）→ 3 个页签（可切换，内容各不相同）→ 进度条 3 种 → 只读键值区 → 右栏规则块。
3. 样张数据必须是中性示例（项目 A/B/C、示例 1…8、数字 12/34/56），不得出现会议业务数据、金额、奖惩。

六、顺带修掉第 1 条遗留的三个问题（不得改其它外观）
1. 左下用户块压住第 24 项导航：.side-foot 加背景 var(--c-surface-2)、1px 上边框、z-index；.nav 改为 flex:1 + min-height:0 + overflow-y:auto，保证「跟踪清单生成 / 生产流水线与产能 / 日志与归档」能完整滚动到可见区且不被用户块遮挡。
2. 控制台有一条 404（favicon）：index.html 的 head 增加 <link rel="icon" href="data:,"> 消除该请求。
3. 指标卡「—」占位时字号过大：按第四节第 4 条处理。

七、禁止
不得修改 part*.html；不得改 core/router 既有 API；不得引入第三方库或构建；不得新增导航项；不得提前实现任何业务屏（v-02…v-24 仍是「施工中」占位）；不得出现业务金额与奖惩字段。

八、完成后请输出
1) 文件清单与新增行数；
2) #dev-ui 在 1280×800 与 1440×900 的实测：documentElement.scrollWidth / clientWidth，以及 10 列表格 .tblwrap 的 scrollWidth / clientWidth；
3) 控制台报错情况（应为 0，含 404）；
4) 导航滚动到第 24 项是否被底部用户块遮挡（截图或说明）；
5) 你为后续屏预留但本条未使用的 API 与参数，列出来。
```

## 本条的验收

- [ ] `#dev-ui` 可直接访问，12 类组件齐全、不报错
- [ ] 10 列 × 8 行 + 表尾合计：`.tblwrap` 的 `scrollWidth === clientWidth`，单元格只有末尾省略号、无压字
- [ ] 空数据表显示空态文案，不留空表头
- [ ] 页签连续切换 3 次内容不重复、不叠加
- [ ] 1280 与 1440 均无整页横向滚动
- [ ] 控制台零报错（含 favicon 404 已消除）
- [ ] 导航能完整滚到第 24 项，底部用户块不再压字
- [ ] 导航仍为 24 项（`#dev-ui` 未进导航）

## 回给我的三样

1. Cursor 输出（文件清单 + 两档宽度实测值 + 控制台结果）
2. `#dev-ui` 的两张截图（1280 / 1440）
3. `assets/js/ui.js` 全文（我按下一条的数据层需要，核对 API 是否真的可用）

拿到后我写第 3 条：数据层、实体模型、追溯链与门禁函数（`VH.db` / `VH.rule`），并把第 1、2 条里所有写死的地方收口到数据层。
