# OA 绩效与考核 · 高保真原型仓库

存放维海智能化信息平台「人事管理 / 绩效与考核」18 屏高保真原型的单文件仓库，双击即用、可直接评审与交接开发。

## 模块清单

| 模块名 | 目录 | 屏数 | 文件 |
| --- | --- | --- | --- |
| 绩效与考核（方案与目标） | docs/oa/performance/ | 6 | part1-plan.html |
| 绩效与考核（评价与校准） | docs/oa/performance/ | 6 | part2-eval.html |
| 绩效与考核（应用与配置） | docs/oa/performance/ | 6 | part3-apply.html |

## 三批文件对应关系

| 批次 | 范围 | 屏数 | 视图编号 | 文件 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 第一批 | 方案与目标 | 6 | v-01 至 v-06 | docs/oa/performance/part1-plan.html | 已交付 |
| 第二批 | 评价与校准 | 6 | v-07 至 v-12 | docs/oa/performance/part2-eval.html | 已完成 |
| 第三批 | 应用与配置 | 6 | v-13 至 v-18 | docs/oa/performance/part3-apply.html | 待开发 |

| 共用约定 | 说明 |
| --- | --- |
| 应用外壳 | 1440×900，左侧导航 240px，顶栏 56px，内容区自身滚动 |
| 导航分组 | data-group="plan" 第一批渲染，data-group="eval" 第二批，data-group="apply" 第三批 |
| CSS 变量 | 暖纸墨铜体系，定义于 part1-plan.html 顶部，后两批原样沿用 |
| 组件类名 | .kpi .tbl .badge .tag .bar .meter .stack .tabs .tab .tabgroup .fld .card .tl .avatar .chip .stars .matrix .lock .person |
| 外部依赖 | 无，单文件内嵌 CSS 与原生 JS，不使用 CDN、图表库、图片链接与网络请求 |

## 第二批屏清单（评价与校准）

| 视图 | 屏名 | 页签 | 要点 |
| --- | --- | --- | --- |
| v-07 | 我的绩效 | 我的目标 / 我的进度 / 我的自评 / 我的结果 | 员工视角，仅本人数据；排名只给区间；系数标注薪酬核算引用 |
| v-08 | 自评与上级评分 | 自评管理 / 上级评分 | 评分输入实时重算加权得分与总分；自评对照与参考区间 |
| v-09 | 360 评价 | 待我评价 / 评价进度 | 星级评价与评语；全程不出现评价人姓名，仅汇总结果 |
| v-10 | 评分进度监控 | — | 应评 46 / 已评 21 / 逾期 6 / 完成率 45.7%；部门进度与催办记录 |
| v-11 | 绩效校准 | 校准会 / 分布与系数 | 校准后等级下拉联动强制分布校验，超限行标红；系数表仅供薪酬核算引用 |
| v-12 | 结果确认与申诉 | 结果确认 / 申诉处理 | 确认与申诉分离；复核结论引用审批管理 SP-2026-0049 |

| 第二批约定 | 说明 |
| --- | --- |
| 页面文件 | docs/oa/performance/part2-eval.html，由 part1-plan.html 拼接而成，外壳与 :root 原样沿用 |
| 导航 | 在 data-group="plan" 之后、data-group="apply" 之前追加 data-group="eval" 六项 |
| 示例数据 | 周期 2026 年度、考核 46 人；李强 自评 86.5 / 上级评分 84.2 / 等级 A / 系数 1.1；等级预排 S4 A12 B24 C5 D1 |
| 假设项 | 评分上限 0-100、偏差 ±10 分需理由、校准单次不超过 1 档、匿名阈值 3 人，均写在文件顶部注释 |
## 本地打开方式

| 方式 | 操作 |
| --- | --- |
| 直接打开 | 双击 docs/oa/performance/part1-plan.html，用 Chrome / Edge 打开 |
| 相对路径 | 文件内无外部资源引用，剪切或移动目录后仍可正常显示 |

## GitHub Pages 访问路径

| 项目 | 地址 |
| --- | --- |
| 仓库 Pages 根路径 | https://<用户名>.github.io/<仓库名>/ |
| 第一批 | https://<用户名>.github.io/<仓库名>/docs/oa/performance/part1-plan.html |
| 第二批 | https://<用户名>.github.io/<仓库名>/docs/oa/performance/part2-eval.html |
| 第三批 | https://<用户名>.github.io/<仓库名>/docs/oa/performance/part3-apply.html |
