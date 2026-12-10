# 采购管理 · Cursor 开发规格包（v2.1 / 20 屏 + 2 弹窗 + 4 工作台）

把这份 <800KB 的规格包丢给 Cursor，它不需要读 450KB 原型也能“完全照着做”。

v2.1 变更：`v-11`「采购订单与派工 → 服务订单与派工」新增**新建派工**能力——页头 `#dpOpen` 与右栏快速派工卡 `#dpQuick` 打开 `#dpMask` 全屏工作台（`spec/modal-dp.html` + `spec/modal-dp.md`）：左栏「派工基本信息 9 字段 / 作业项清单 / 备件与材料 / 到场与作业要求（含 4 项安全交底）」+ 右栏「费用与结算（合同内单次金额、备件、加急费、本次追加合计、大写、SLA 承诺、超时扣款）/ 3 节点审批流 / 7 项提交校验」；可派工订单按「执行中 + 服务期未过」过滤；SLA 四档驱动要求到场；加急费与备件合计随改随算；校验未过给可执行提示；提交回写派工记录表首行并联动卡头计数。同版修 `open(pre)` 把 `MouseEvent` 当预填对象导致服务类型变空的缺陷（`pre.preventDefault` 判定）。`docs/rules-business.md` 新增第 20 节（11 条），`docs/tasks.md` 新增派工专项（12 张卡），`docs/assumptions.md` 新增第十批（12 条）。

v2.0 变更：`v-11`「采购订单与派工 → 货物订单」新增**新建订单**能力——页头 `#poOpen` 打开 `#poMask` 全屏工作台（`spec/modal-po.html` + `spec/modal-po.md`）：左栏「订单基本信息 / 采购内容明细可增删 / 交货与收货」+ 右栏「金额汇总（不含税、税额、含税、大写、框架额度、本单预付）/ 3 节点审批流 / 6 项提交校验」；合同从 `#ctTable` 台账取（8 条），切换按 `TEMPLATES` 带出供应商、付款方式与明细并生成订单名称；金额随改随算；校验未过给可执行提示，转全过自动清空；提交回写台账首行（在途、进度 0/总量）并联动 KPI 货物在途 +1、在途金额、`.vh-meta`、页脚、页签计数、分页与 `#poToast`。同版重排列宽：货物订单表 11 列（90/96/86/74/70×4/88/88/44）、明细表规格列加宽到 200；`docs/rules-business.md` 新增第 19 节（12 条），`docs/tasks.md` 新增订单专项。

v1.9 变更：`v-09` 按业务纠正做两处调整——① 合同正文与条款不再由系统生成，改为**合同附件归档**（合同文本形式 / 正本份数 / 归档位置 + 附件清单与上传，正文以下载正本为准），第 8 项校验改为「合同正本已上传」；② 新增**合同结算**能力（`spec/modal-st.html`，`#stMask` 全屏工作台）：台账行内「结算」入口、合同概要多读、按期次结算表（应付/已付/本次结算/验收单号/发票号）、扣款与质保、右栏结算汇总 + 三单匹配（差 ≤ 2%）+ 3 节点审批 + 4 项校验，提交生成 `JS-2026-000x` 并回写履约进度与右栏已付款/待结算/考核扣款；台账表去掉「付款方式」单列（并入合同名称副标题）压缩为 10 列，操作列三按钮同行；付款计划卡新增付款方式 `#ctPay` 选择器；`docs/rules-business.md` 新增第 18 节（10 条），`docs/tasks.md` 新增结算专项。

v1.8 变更：`v-09` 工作台补齐合同法律要素——新增「签约双方」卡（甲方档案只读、乙方信用代码/法定代表人/开户行/账号/地址随供应商带出且开户信息必填）、「从关联订单带入」明细、合同正文自动生成七段（标的/金额/付款节点/交付验收/质保/违约/其他约定，勾选条款写入正文，手改后停刷可重生成）、附件可增删；提交校验扩到 8 项；`docs/rules-business.md` 第 17 节扩为 12 条。

v1.7 变更：`v-09`「新建合同」重做为**全屏起草工作台**（`spec/modal-ct.html`，`.sheet` position:fixed;inset:0）：左栏四卡（基本信息 / 合同明细可增删行并自动汇总 / 付款计划随付款方式生成且比例可改 / 合同条款勾选）+ 右栏三卡（金额汇总含税额与人民币大写 / 5 节点审批流 / 6 项实时校验）；合同金额由明细驱动，不再是单字段手填；提交插入台账「待审批」行并联动页脚、分页、KPI 与右栏摘要；`base.css` 新增 `.sheet / .sheet-hd / .sheet-bd / .sheet-main / .sheet-side / .kv2 / .cap / .chklist`；`docs/rules-business.md` 第 17 节按工作台口径重写。

v1.6 变更：`v-09` 页头「新建合同」落地为弹窗（`spec/modal-ct.html` + `#ctMask`），不再 `data-goto` 跳 v-10：17 字段三列、供应商仅取「在用」名录、类型联动编号前缀（PC/FA）与金额/期限标签、付款计划按金额与付款方式自动生成、必填校验、提交插入台账「待审批」行并联动页脚合计 / 分页 / KPI 合同总额 / 右栏摘要；`v-09` 台账表改 `table-layout:fixed` 重排列宽（82/92/56/72/70/52/96/66/70/66/70），服务期·交货期列改 `.w` 允许折行；`docs/rules-business.md` 增第 17 节，`docs/tasks.md` 增「合同专项」。

v1.5 变更：`v-07` 页头「新增供应商」落地（`spec/modal-sv.html` + `#svMask`）：必填名称/信用代码/联系人/电话、品类随类别联动、编码与准入单号预览、服务类追加资质；提交插入台账「待准入」行并回填「准入申请」页签（`#apNotice`）；`v-07` 台账表改 `table-layout:fixed` 并重排列宽；`base.css` 新增 `.subblock` 修复画像卡与下卡片重叠；`docs/rules-business.md` 增第 16 节。

v1.4 变更：`v-19` 页头「新增条目」落地为可交互弹窗（`spec/modal-ni.html` + `#niMask`）；三级分类联动、编码即时预览、必填校验、预算科目随大类、资产登记随分类、年用量单位随计量单位；提交生成 `CL-2026-00xx` 变更单并联动右侧对比表与审批流；`base.css` 新增 `.mask / .dlg* / .derr / .req / .swline / tr.rownew / body.masked`，`interactions.js` 增加 `ni*` 逻辑，`docs/rules-business.md` 增 15.10。

v1.3 变更：`v-19` 分类树改为嵌套 `ul/li` + 逐级连接线（├ / └，竖向导线 1px `var(--line)`），父节点 `.tcar` 三角可逐级收起；`base.css` 新增 `.tree` / `.tchildren` / `.tlab` / `.tcar` 规则；`interactions.js` 增加折叠逻辑。

v1.2 变更：新增第 19 屏 `v-19 采购分类`（货物/服务分级分类 + 目录条目写死，需求申请只能选不能填）；原 `v-19 操作日志` 顺延为 `v-20`；`v-03` 明细改为目录下拉 + 只读带出；`styles/base.css` 已同步新类（`.voc` / `.td-code` / `table.cat`）。
## 目录


```
cursor-kit/
├─ .cursor/rules/oa-prototype.mdc   # Cursor 项目规则（alwaysApply）
├─ styles/base.css                  # 唯一视觉真相（从原型原样抽出，30KB，禁止改）
├─ spec/shell.html                  # 外壳：顶栏 + 侧栏 20 项导航 + main/viewHost
├─ spec/v-01..v-20.html             # 20 屏 DOM 骨架（类名即契约）
├─ spec/v-01..v-20.md               # 每屏页签数 / KPI / 表格列数 / 验收点
├─ spec/modal-ni.html               # 新增目录条目弹窗（#niMask，位于 .app 之外）
├─ spec/modal-sv.html               # 新增供应商弹窗（#svMask，位于 .app 之外）
├─ spec/modal-ct.html               # 新建合同全屏工作台（#ctMask.sheet，位于 .app 之外）
├─ spec/modal-st.html               # 合同结算全屏工作台（#stMask.sheet，位于 .app 之外）
├─ spec/modal-po.html               # 新建货物订单全屏工作台（#poMask.sheet，位于 .app 之外）
├─ spec/modal-po.md                 # 订单工作台外框 / 左栏三卡 / 右栏三卡 / 行为契约
├─ spec/modal-dp.html               # 新建派工全屏工作台（#dpMask.sheet，位于 .app 之外）
├─ spec/modal-dp.md                 # 派工工作台结构 / 字段 ID / SLA 与费用规则 / 验收断言
├─ mocks/                           # 固定样例数据（单号金额跨屏同源）
│   └─ catalog.ts                   # 采购分类树 / 目录条目 / 变更单（采购对象唯一来源）
├─ docs/assumptions.md              # 十批假设口径（考核权重、容差、分期、分类编码、派工 SLA…）
├─ docs/rules-business.md           # 业务契约（匹配算法、付款闭环、权限四态、第15节采购分类、第20节派工）
├─ docs/nav.md                      # 导航顺序（req 6 → src 6 → settle 8）
├─ docs/interactions.js             # 原型交互脚本（参考实现）
├─ scripts/snap.mjs                 # Playwright 逐屏截图，生成 assets/ref
└─ docs/tasks.md                    # 20 张分屏任务卡 + 合同/订单/派工专项（可直接粘给 Cursor）
```

## 使用顺序（顺序错了就会返工）

1. **入仓**：把 `cursor-kit/` 放进仓库根目录；`styles/base.css` 原样复制到 `src/styles/base.css`，不得改写。
2. **只做组件层**：让 Cursor 先产出 `KpiCard / DataTable / StatusBadge / TypeTag / Tabs / SidePanel / FormField / ProgressBar / Timeline / CatalogPicker`，每个组件只允许用 `base.css` 里的类名。
3. **先做 v-13 一屏校准**（服务履约与考核）。这一屏含右侧卡、SLA 细条、扣款计算，是最能暴露偏差的样本。截图差异 ≤2% 再往下走。
4. **按 `docs/tasks.md` 顺序推进**，一次只给一屏，禁止“顺手把其他屏也改了”。第 3 条（v-03）与第 19 条（v-19 采购分类）必须先于询价/订单落地，否则后面所有品名都填不了。订单工作台（`spec/modal-po.html`）必须在 v-09 合同台账（`#ctTable`）完成后再做——它的合同下拉从台账取。派工工作台（`spec/modal-dp.html`）必须在 v-11 服务订单表（`#dpTable` 同屏、服务订单台账）完成后再做——可派工订单与单号流水都从该表取。
5. 每屏完成后跑验收脚本 + `pnpm test`，差异超阈值打回重做，不要“大概像”。

## 单屏任务提示（复制即用）

```
只实现 spec/v-13。读：spec/v-13.html、spec/v-13.md、styles/base.css、mocks/service.ts、docs/rules-business.md 第1.2/7/8节。
要求：
1) 结构与类名照抄 spec，不重命名、不合并卡片；
2) 所有数字取自 mocks，不得自造；
3) 三页签切换限定本组，右侧卡按字段渲染，SLA 用 .bar 细条；
4) 不改 base.css 一行，不新增视觉样式；
5) 产出 3 个 Playwright 冒烟断言：页签=3、KPI=4、派工表 5 行且含“8h”异常行。
只交付这一屏，不要改其他文件。
```

## 验收

```bash
node scripts/snap.mjs          # 生成 assets/ref/v-XX-tN.png（原型基线）
pnpm test                      # 业务契约第 12 节 7 条
pnpm exec playwright test      # 结构 + 像素差
```

像素差阈值 2%；同时断言：导航 20 项且分组顺序为 req→src→settle、每屏页签数与 KPI 数、`JS-2026-0009` 四屏金额一致（9,000 / 500 / 8,500）、`WL-01-02-003` 全站单价唯一为 ￥26,000。

## 容易翻车的点（已在规则里写死）

- 它会把 3 个页签合成一个页面、把右侧卡塞进表格 —— 以 spec 结构为准，页签数与卡片数必须对齐
- 它会把“采购对象”做成自由输入框 —— 契约第 15 节，只能从目录下拉选，规格/单位/单价只读
- 它会给停用条目留一个“仍可选”的口子 —— 契约 15.6，下拉不显示 + 接口拦截
- 它会新增 `border-radius:12px`、`box-shadow`、渐变、蓝色主色 —— base.css 之外禁止任何视觉样式
- 它会自造 `SO-2026-0032` 这类单号 —— 数据只能来自 mocks
- 它会让服务类出现“退货/入库” —— 契约第 2 节
- 它会把「新增供应商」做成直接进台账可用状态 —— 契约 16.1，先进「待准入」，准入通过才可用
- 它会把「新增条目」做成直接写目录 —— 契约 15.10，提交只生成 `CL-` 变更单，发布后才进目录
- 它会把订单明细做成自由填写品名 —— 契约 19.3/19.4，品名、规格、单位、单价随合同或目录带出，只能改数量
- 它会把服务订单全部塞进派工下拉（含已关闭/已过期） —— 契约 20.1，只留「执行中 + 服务期未过」
- 它会把加急费算成比例或并进合同内金额 —— 契约 20.4，紧急到场固定 ￥500，只进「本次追加合计」
- 它会用 `addEventListener('click', open)` 且 `open(pre)` 不判事件对象 —— 契约 20.10，`pre.type='click'` 会让下拉变空（`selectedIndex=-1`）
- 它会把弹窗塞进 `.app` 里导致遮罩只盖一半 —— `#niMask` 必须在 `.app` 之外（`spec/modal-ni.html`）
- 它会把付款写成“提交财务管理付款” —— 契约第 3 节，付款必须走完执行登记与对账
- 嵌套页签被外层切掉 —— 契约第 8 节（按 `.tabgroup` 就近作用域）
- 视图被渲染到 `.content` 之外导致右侧被裁 —— 所有 `.view` 必须在 `#viewHost` 内
