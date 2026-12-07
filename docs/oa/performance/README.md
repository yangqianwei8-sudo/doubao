# OA 绩效与考核 · 高保真原型仓库

维海智能化信息平台「人事管理 / 绩效与考核」18 屏高保真原型的单文件实现，双击即用，可直接评审与交接开发。

## 模块清单

| 模块名 | 目录 | 屏数 | 文件 |
| --- | --- | --- | --- |
| 绩效与考核（方案与目标） | docs/oa/performance/ | 6 | part1-plan.html |
| 绩效与考核（评价与校准） | docs/oa/performance/ | 6 | part2-eval.html |
| 绩效与考核（应用与配置） | docs/oa/performance/ | 6 | part3-apply.html |
| 绩效与考核（合并入口 · 18 屏） | docs/oa/performance/ | 18 | index.html |

## 三批文件对应关系

| 批次 | 范围 | 屏数 | 视图编号 | 文件 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 第一批 | 方案与目标 | 6 | v-01 至 v-06 | docs/oa/performance/part1-plan.html | 已完成 |
| 第二批 | 评价与校准 | 6 | v-07 至 v-12 | docs/oa/performance/part2-eval.html | 已完成 |
| 第三批 | 应用与配置 | 6 | v-13 至 v-18 | docs/oa/performance/part3-apply.html | 已完成 |
| 合并入口 | 三批合一 | 18 | v-01 至 v-18 | docs/oa/performance/index.html | 已完成 |

| 共用约定 | 说明 |
| --- | --- |
| 应用外壳 | 最小 1280×800（基准 1440×900），左侧导航 240px，顶栏 56px，内容区自身滚动，无横向滚动 |
| 导航分组 | data-group="plan" → data-group="eval" → data-group="apply"，三组共 18 项，顺序固定 |
| CSS 变量 | 暖纸墨铜体系（#EDE9E0 / #F5F2EC / #22272B / #B08A5A / #8B6A3F / #E3DDD1），定义于文件顶部一次，后两批原样沿用 |
| 组件类名 | .kpi .tbl .badge .tag .bar .meter .stack .tabs .tab .tabgroup .fld .card .tl .avatar .chip .stars .matrix .lock .person |
| 外部依赖 | 无，单文件内嵌 CSS 与原生 JS，不使用 CDN、图表库、图片链接与网络请求 |
| 数据口径 | 2026 年度、考核 46 人、平均分 82.4、S+A 34.8%、C+D 13.0%、等级 S4 A12 B24 C5 D1 |

## 第三批屏清单（应用与配置）

| 视图 | 屏名 | 页签 | 要点 |
| --- | --- | --- | --- |
| v-13 | 绩效结果台账 | — | 46 人结果台账 + 等级分布（A 26.1% / B 52.2% 超限标红）+ 个人结果卡（李强 84.2 / A / 1.1）+ 合计行 |
| v-14 | 结果应用 | 系数输出 / 晋升与调岗建议 / 培训需求 | 系数已输出 44、待输出 2、失败 1；系数仅输出数值与等级，工资计算由薪酬核算完成；晋升与培训只出建议单 |
| v-15 | 绩效面谈与改进 | 面谈记录 / 改进计划 | 应面谈 46 / 已面谈 31 / 待面谈 15；面谈要点四块与双方确认；PIP 4 人（进行中 2 / 通过 1 / 终止 1）与节点时间轴 |
| v-16 | 绩效分析 | 绩效分布 / 趋势与对比 | 部门 7 行与职级 5 行分布、近 4 个周期趋势、指标完成率 6 行；异常提示 3 条（结构二所 S 16.7% 超 10% 上限等） |
| v-17 | 配置中心 | 流程配置 / 表单配置 / 权限配置 / 规则配置 | 流程画布（节点 + 连线 + 属性面板，当前节点铜框）；表单两列栅格；四页签权限（字段权限四态，他人得分/排名为隐藏）；15 条规则 |
| v-18 | 操作日志 | — | 今日操作 88 / 数据变更 26 / 导出 3；10 行日志（1 行失败、2 行导出）+ 导出记录 3 行；日志不可编辑与删除 |

| 第三批约定 | 说明 |
| --- | --- |
| 页面文件 | docs/oa/performance/part3-apply.html，由 part2-eval.html 拼接而成，外壳、变量与组件样式均未改动 |
| 合并入口 | docs/oa/performance/index.html 与 part3-apply.html 同源，仅页面标题与头注不同；样式只保留一份 |
| 模块边界 | 员工主数据与晋升调岗办理引用人事管理；系数只输出给薪酬核算；培训只出需求单；审批与归档分别引用 SP-2026-0049、DA-2026-0311 |
| 假设项 | 评分上限 100、超建议分 ±10 需说明、校准单次 1 档、强制分布 S10/A20/B50/C15/D5、面谈时限结果发布后 10 个工作日、PIP 周期 3 个月、系数表 1.3/1.1/1.0/0.9/0.7，均写在文件顶部注释 |

## 本地打开方式

| 方式 | 操作 |
| --- | --- |
| 合并入口 | 双击 docs/oa/performance/index.html，用 Chrome / Edge 打开，左侧导航切换 18 屏 |
| 单批文件 | 双击 part1-plan.html / part2-eval.html / part3-apply.html 任一文件，三份均含完整 18 屏导航 |
| 相对路径 | 文件内无外部资源引用，剪切或移动目录后仍可正常显示 |

## GitHub Pages 访问路径

| 项目 | 地址 |
| --- | --- |
| 合并入口（推荐） | https://yangqianwei8-sudo.github.io/doubao/oa/performance/ |
| 第一批 | https://yangqianwei8-sudo.github.io/doubao/oa/performance/part1-plan.html |
| 第二批 | https://yangqianwei8-sudo.github.io/doubao/oa/performance/part2-eval.html |
| 第三批 | https://yangqianwei8-sudo.github.io/doubao/oa/performance/part3-apply.html |
