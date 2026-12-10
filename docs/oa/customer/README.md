# 客户管理 · 客户全生命周期

四川维海科技有限公司内部 OA 客户管理模块，五批累计交付 30 屏。全部为单文件 HTML，内联 CSS 与原生 JS，浏览器直接打开即可使用，也可作为 Cursor 开发的高保真原型基线。

- 累计屏数：30
- 导航分组：档案与主数据 / 分级与流转 / 关系维护与投诉 / 价值分析与风险 / 资质报表与配置
- 当前登录：杨乾维（总经理）
- 统一口径：客户 286 家，A 18 / B 62 / C 142 / D 64；本年新增 42、流失 8；满意度 92.4；证照 862 张、30 天内到期 24、已过期 3、完整率 88.2%

## 目录结构

```text
docs/oa/customer/
├── index.html              # 五批合并入口，30 屏
├── part1-archive.html      # 第一批，6 屏
├── part2-grade.html        # 第二批，累计 12 屏
├── part3-relation.html     # 第三批，累计 18 屏
├── part4-value.html        # 第四批，累计 24 屏
├── part5-config.html       # 第五批，累计 30 屏
└── README.md
```

## 批次进度

| 批次 | 范围 | 本批屏数 | 累计屏数 | 文件 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 第一批 | 客户档案与主数据 | 6 | 6 | part1-archive.html | 已完成 |
| 第二批 | 分级归属与流转 | 6 | 12 | part2-grade.html | 已完成 |
| 第三批 | 关系维护与投诉 | 6 | 18 | part3-relation.html | 已完成 |
| 第四批 | 价值分析与风险 | 6 | 24 | part4-value.html | 已完成 |
| 第五批 | 资质报表与配置 | 6 | 30 | part5-config.html | 已完成 |

## 屏清单

| 视图 | 视图名称 | 所属批次 | 文件 | 状态 |
| --- | --- | --- | --- | --- |
| v-01 | 客户工作台 | 第一批 | part1-archive.html | 已完成 |
| v-02 | 客户档案 | 第一批 | part1-archive.html | 已完成 |
| v-03 | 客户建档与查重 | 第一批 | part1-archive.html | 已完成 |
| v-04 | 客户详情 360 | 第一批 | part1-archive.html | 已完成 |
| v-05 | 联系人与决策链 | 第一批 | part1-archive.html | 已完成 |
| v-06 | 客户标签与画像 | 第一批 | part1-archive.html | 已完成 |
| v-07 | 客户分级与分类 | 第二批 | part2-grade.html | 已完成 |
| v-08 | 客户归属与分配 | 第二批 | part2-grade.html | 已完成 |
| v-09 | 客户公海池 | 第二批 | part2-grade.html | 已完成 |
| v-10 | 保护期与撞单规则 | 第二批 | part2-grade.html | 已完成 |
| v-11 | 客户移交与共享 | 第二批 | part2-grade.html | 已完成 |
| v-12 | 客户合并与数据治理 | 第二批 | part2-grade.html | 已完成 |
| v-13 | 客户拜访计划 | 第三批 | part3-relation.html | 已完成 |
| v-14 | 拜访记录与回访 | 第三批 | part3-relation.html | 已完成 |
| v-15 | 客户接待与关怀 | 第三批 | part3-relation.html | 已完成 |
| v-16 | 满意度调查 | 第三批 | part3-relation.html | 已完成 |
| v-17 | 客户投诉受理 | 第三批 | part3-relation.html | 已完成 |
| v-18 | 投诉处理与回访闭环 | 第三批 | part3-relation.html | 已完成 |
| v-19 | 客户价值分析 | 第四批 | part4-value.html | 已完成 |
| v-20 | 客户贡献分析 | 第四批 | part4-value.html | 已完成 |
| v-21 | 客户风险预警 | 第四批 | part4-value.html | 已完成 |
| v-22 | 客户流失预警与挽回 | 第四批 | part4-value.html | 已完成 |
| v-23 | 客户生命周期 | 第四批 | part4-value.html | 已完成 |
| v-24 | 客户分布分析 | 第四批 | part4-value.html | 已完成 |
| v-25 | 客户资质与证照 | 第五批 | part5-config.html | 已完成 |
| v-26 | 客户报表与导出 | 第五批 | part5-config.html | 已完成 |
| v-27 | 配置中心 | 第五批 | part5-config.html | 已完成 |
| v-28 | 客户数据权限 | 第五批 | part5-config.html | 已完成 |
| v-29 | 操作日志 | 第五批 | part5-config.html | 已完成 |
| v-30 | 客户归档与历史 | 第五批 | part5-config.html | 已完成 |

## 入口与路径

- 五批合并入口：`index.html`（30 屏，同一外壳）
- 第一批独立文件：`part1-archive.html`
- 第二批独立文件：`part2-grade.html`
- 第三批独立文件：`part3-relation.html`
- 第四批独立文件：`part4-value.html`
- 第五批独立文件：`part5-config.html`
- GitHub Pages：https://yangqianwei8-sudo.github.io/doubao/oa/customer/

## 模块边界

- 配置中心只配置客户模块的分类、等级、标签、字段、规则与字典，不包含审批引擎、组织账号与全局权限体系。
- 证照只做登记与到期提醒，资质审批与用印在对应模块办理，示例引用 `YH-2026-0138`。
- 报表只汇总本模块与引用模块数据，报表页不编辑源数据。
- 归档只登记归档编号与状态，档案系统能力引用档案管理；归档后客户只读。
- 人员、部门、角色引用人事管理与系统管理。
