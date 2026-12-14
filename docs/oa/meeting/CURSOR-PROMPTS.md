# 会议管理系统 · Cursor 开发提示词（逐条交付）

四川维海科技有限公司 · 内部 OA · 会议管理模块
工程：`docs/oa/meeting/app/`（线上 `.../oa/meeting/app/`）
基准：`part1-plan.html` ~ `part4-prod.html`，**只读参照，不得修改**

> 进度：`00778b4` 外壳 → `7f2593f` 组件层 → `56f98fb` 数据层（已按线上实测核过：9 表条数、4 个门禁、trace 全链、seed 幂等、KPI 6 列、清单提示已修）。

## 施工顺序（路线图）

| 序 | 交付 | 屏 |
| --- | --- | --- |
| 1 ✅ | 应用外壳 / 令牌 / 路由 | 外壳 |
| 2 ✅ | 通用组件 + 工具函数 | 共享层 |
| 3 ✅ | 数据层 / 实体 / 追溯链 / 门禁函数 | 数据模型 |
| **4 ●** | **角色可见性与字段脱敏（当前）** | 权限 |
| 5-9 | 列表 → 申请 → 会议室 → 预定 → 通知确认 | v-02…v-06 |
| 10-13 | 签到 → 资料 → **会中执行台** → 兜底补录 | v-07 v-08 v-19 v-09 |
| 14-19 | **转写校准 → 决议提炼 → 纪要生成** → 编制 → 审核 → 签收 | v-20 v-21 v-22 v-10 v-11 v-12 |
| 20-23 | **清单生成** → 台账 → 跟踪 → 闭环 | v-23 v-13 v-14 v-15 |
| 24-28 | **产能流水线** → 分析 → 配置 → 日志归档 → 工作台 | v-24 v-16 v-17 v-18 v-01 |
| 29-30 | 端到端联调与门禁收口 → 冒烟与部署 | 全链路 |

---

# 第 4 条 · 角色可见性、字段脱敏与权限守卫

```text
任务：建立 VH.auth（角色、屏幕可见性、动作权限、字段脱敏、路由守卫），并做 #dev-auth 权限矩阵页。这一条仍不写业务屏，但要让"权限"成为后续 24 屏唯一的判断入口，不允许各屏自己写 if。

一、先读
assets/js/store.js（VH.db / VH.rule / seed 结构）、assets/js/ui.js（VH.ui、VH.esc）、assets/js/router.js（go/register 与视图接口）、assets/js/app.js（导航渲染与 NAV 数组）。
沿用 ES5、IIFE、var、function、中文注释。不得改 store.js 的表结构与既有导出；不得改 ui.js / core.js；不得改 part*.html。

二、新增
assets/js/auth.js           VH.auth（在 store.js 之后、router.js 之前引入）
assets/js/views/dev-auth.js #dev-auth 权限矩阵页（不进导航）
assets/css/components.css   末尾追加权限相关少量类（.role-switch / .pm-* / .mask-note）

三、角色与可见性（固定，不得自行增删）
角色：boss 总经理 ｜ head 部门负责人 ｜ admin 会议管理员 ｜ staff 普通员工
可见屏：
  boss  24 屏全可见
  admin 24 屏全可见
  head  22 屏，隐藏 v-17 配置中心、v-18 日志与归档
  staff 20 屏，隐藏 v-13 决议台账、v-16 会议分析、v-17 配置中心、v-18 日志与归档
实现要求：
1. 左侧导航按角色实时过滤：不可见屏的 .nav-i 直接不渲染（不是 display:none），分组内若无可见项，整组标题也不渲染。
2. 顶栏右侧加角色切换（原生 select，class="role-switch"，4 项），切换后：导航重渲染、当前屏若失权立刻跳无权页、写 Log（action='切换操作角色'，objectNo=新角色中文名）。
3. 角色持久化在 localStorage 键 vh.mtg.role，刷新保持。

四、VH.auth API（后续各屏只准调这些）
VH.auth.role()                    当前角色 key
VH.auth.roleName(key?)            中文名
VH.auth.setRole(key)              切换 + 重渲染导航 + 守卫当前屏 + 写日志
VH.auth.canView(viewId) → bool    屏幕可见性（唯一真源，供导航与路由共用）
VH.auth.canDo(action, ctx) → bool 动作级权限，action 见第五节
VH.auth.guard(viewId) → bool      路由守卫：失权时渲染无权卡并 return false
VH.auth.maskTitle(meeting) → str  机密会议标题脱敏
VH.auth.maskPhone(phone) → str    手机号脱敏
VH.auth.denied(viewId) → Node     无权卡：「无权访问该页面」+ 当前角色 + 需要的角色 + 「返回工作台」按钮

五、动作级权限（canDo 的 action 白名单与判定，固定）
'meeting.create'      申请会议        boss/head/admin
'meeting.book'        预定会议室      boss/head/admin
'meeting.checkin'     签到            boss/head/admin
'meeting.live'        进入会中执行台  boss/head/admin（且必须是该会议的主持人或会议管理员）
'minute.edit'         纪要生成/编制   boss/head/admin，且会议已结束
'minute.audit'        签发纪要        boss/admin
'decision.push'       推送清单        admin 及会议主持人
'decision.close'      决议闭环        owner 本人、其部门负责人、boss
'config.write'        改配置          admin only
'log.view'            看日志与归档    boss/admin
'export.secret'       导出机密内容    boss/admin
判定口径：ctx 可为 { meetingNo, decisionNo, ownerId, deptId }，缺 ctx 时按"角色本身"判定；一律返回布尔，不得抛错。

六、字段脱敏
1. 机密会议（secrecy='机密'）：在列表、聚合、时间轴、抽屉标题等所有非详情位置，标题显示为「●●● 机密会议」，编号正常显示。
2. 需 canDo('view.secret') 才能看到真实标题（boss/admin/主办部门负责人）；进入详情时若无权，标题保持脱敏并在卡内提示「机密会议 · 仅参会人可见详情」。
3. 手机号一律 3+4+4 脱敏：138****0000；对外部联系人同样处理。
4. 导出类按钮在机密会议 + 非授权角色下 disabled，title 说明原因。
5. 机密样例：把 HY-2026-0196 的 secrecy 改为「机密」（如 seed 里没有则新增一条 HY-2026-0200「2027 战略研讨（机密）」12-20 09:00-11:00，secrecy=机密，status=已排期）。改 seed 时保持幂等。

七、顺带修两处门禁文案（只改文案与返回结构，不改判定）
1. VH.rule.trackPushable 的 reason 必须与缺失字段一一对应：「缺主责人」「缺完成期限」「缺主责人与完成期限」，不得笼统写「缺责任人」。
2. VH.rule.canArchive 的 fails[].item 用屏内术语：会议状态 / 纪要 / 决议三要素 / 异议 / 会前资料。

八、#dev-auth 页（不进导航）
1. 4 行（角色）× 24 列（屏）矩阵，✓ 可访问 / — 不可访问，行头显示角色中文名与可见屏数。
2. 每行「切换到此角色」按钮 → 调 setRole，页面高亮变化，并在下方同步显示"导航实际渲染项数"。
3. 脱敏对照区：同一会议（HY-2026-0196）在 4 个角色下的 maskTitle 结果并排显示；手机号脱敏前后对照 3 条。
4. 动作权限表：11 个 action × 4 角色 的 canDo 结果网格。
5. 守卫演示：给 3 个深链接按钮（#v-17 / #v-18 / #v-04），点在当前角色下的实际结果文字（进入 or 无权卡）。

九、禁止
不得把权限做成只有样式没有拦截（必须真隐藏导航 + 真拦截深链接）；不得在业务屏里手写角色判断；不得改表结构；不得引入第三方库；不得提前实现 v-02…v-24；不得出现金额与奖惩。

十、完成后请输出
1) auth.js 行数与 VH.auth 导出清单；
2) 四个角色下导航实际渲染项数（应为 24 / 24 / 22 / 20）；
3) 切到 staff 后直接访问 #v-17 的实际表现（截图或文字）；
4) maskTitle 对 HY-2026-0196 在 4 个角色下的输出；
5) trackPushable 三个缺要素样例的 reason 文案。
```

## 本条的验收

- [ ] 导航渲染项数：boss 24 / admin 24 / head 22 / staff 20，分组标题随可见性消失
- [ ] 角色切换后刷新仍保持（`vh.mtg.role`）
- [ ] `staff` 直接访问 `#v-17` 落到无权卡，不是白屏也不是照常渲染
- [ ] `maskTitle(HY-2026-0196)`：staff 得「●●● 机密会议」，admin 得真实标题
- [ ] 手机号脱敏为 3+4+4
- [ ] `trackPushable` 的 reason 与缺失字段一一对应
- [ ] `#dev-auth` 矩阵 4×24 完整、动作矩阵 11×4 完整
- [ ] 控制台零报错（含 404），1280 无横向滚动

## 回给我的

不用贴文件。推送后回 commit 短 hash 即可；我会自己拉取核 `VH.auth` 的真实导出、四角色导航项数、`#v-17` 拦截效果与脱敏输出，再写第 5 条（v-02 会议列表，第一块真正的业务屏）。
