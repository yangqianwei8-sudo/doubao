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
| 第二批 | 评价与校准 | 6 | v-07 至 v-12 | docs/oa/performance/part2-eval.html | 待开发 |
| 第三批 | 应用与配置 | 6 | v-13 至 v-18 | docs/oa/performance/part3-apply.html | 待开发 |

| 共用约定 | 说明 |
| --- | --- |
| 应用外壳 | 1440×900，左侧导航 240px，顶栏 56px，内容区自身滚动 |
| 导航分组 | data-group="plan" 第一批渲染，data-group="eval" 第二批，data-group="apply" 第三批 |
| CSS 变量 | 暖纸墨铜体系，定义于 part1-plan.html 顶部，后两批原样沿用 |
| 组件类名 | .kpi .tbl .badge .tag .bar .meter .stack .tabs .tab .tabgroup .fld .card .tl .avatar .chip .stars .matrix .lock .person |
| 外部依赖 | 无，单文件内嵌 CSS 与原生 JS，不使用 CDN、图表库、图片链接与网络请求 |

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
