# 会议管理系统 · Cursor 开发提示词（逐条交付）

四川维海科技有限公司 · 内部 OA · 会议管理模块
工程：`docs/oa/meeting/app/`（线上 `.../oa/meeting/app/`）
基准：`part1-plan.html` ~ `part4-prod.html`，**只读参照，不得修改**

> 已核：`00778b4` 外壳 → `7f2593f` 组件层 → `56f98fb` 数据层 → `15396ae` 权限 → `3b3a94b` v-02 收口（六项实测通过）

## 施工顺序（路线图）

| 序 | 交付 | 屏 |
| --- | --- | --- |
| 1 ✅ | 应用外壳 / 令牌 / 路由 | 外壳 |
| 2 ✅ | 通用组件 + 工具函数 | 共享层 |
| 3 ✅ | 数据层 / 实体 / 追溯链 / 门禁函数 | 数据模型 |
| 4 ✅ | 角色可见性与字段脱敏 | 权限 |
| 5 ✅ | 会议列表 | v-02 |
| 6 ✅ | v-02 返工收口（主题列/页头KPI/合计/1280布局） | v-02 |
| **7 ●** | **会议申请（当前）** | v-03 |
| 8-10 | 会议室资源 → 预定 → 通知确认 | v-04 v-05 v-06 |
| 11-14 | 签到 → 资料 → **会中执行台** → 兜底补录 | v-07 v-08 v-19 v-09 |
| 15-20 | **转写校准 → 决议提炼 → 纪要生成** → 编制 → 审核 → 签收 | v-20 v-21 v-22 v-10 v-11 v-12 |
| 21-24 | **清单生成** → 台账 → 跟踪 → 闭环 | v-23 v-13 v-14 v-15 |
| 25-29 | **产能流水线** → 分析 → 配置 → 日志归档 → 工作台 | v-24 v-16 v-17 v-18 v-01 |
| 30-31 | 端到端联调与门禁收口 → 冒烟与部署 | 全链路 |

---

# 第 7 条 · 会议申请 v-03

> 这是第一条会**写数据**的屏。所有入库必须走 `VH.db` 的既有方法，所有判断必须走 `VH.rule`，本屏不许自己拼对象结构以外的逻辑。

```text
任务：实现 v-03 会议申请（新建会议表单）。数据来自 VH.db，校验来自 VH.rule，权限走 VH.auth，样式走 VH.ui 与既有令牌。

一、先读（务必按真实签名调用，不要凭印象）
store.js：
  db.insert(name, obj) —— 传 meetings 时 obj.no 可省略，会自动取 nextNo('HY')；必填字段校验为 title/type/host/date/startAt/endAt/status；ENUMS.meetings 约束 type、status、secrecy。
  db.update(name, key, patch)、db.all(name, filter)、db.get(name, key)
  rule.roomConflict(roomNo, date, startAt, endAt, exceptMeetingNo) —— 返回该房间该时段已占用的会议数组
  rule.transition('meetings', from, to) —— 状态流转校验
  agendas 实体字段：{ no, meetingNo, seq, title, reporter, planMin, actMin, status }，status 取值 未开 / 进行中 / 已完
  rooms：{ no, name, floor, seats, devices, status }；people：{ id, name, dept, role, phone, attendState }
ui.js：field/input/select/textarea/btn/badge/card/note/toast/empty 等已有方法，优先复用，不要新造一套控件。
auth.js：canDo('meeting.create')、actor()。
沿用 ES5 IIFE、var、中文注释。

二、文件
assets/js/views/v03-apply.js    新视图，title「会议申请」
assets/css/views.css            只追加 #v-03 作用域样式
index.html                      增加一行 script 引用（v02 之后）
app.js                          VH.router.register('v-03', …)，替换原「施工中」占位
v02-list.js                     仅确认「新建会议」按钮是 location.hash = '#v-03'，若不是则改成它（不改其他逻辑）

三、页面结构
1. 页头 .v03-hd：h1「会议申请」；副标题「草稿可直接保存，提交后进入审批流程」；右侧三按钮「取消」「保存草稿」「提交审批」。
2. 主体两栏，沿用 v-02 的断点：≤1660px 侧栏折到表单下方整宽；≥1661px 右栏 320px 常驻。
3. 表单分四组 card，每组一个 card-h 标题：
   ① 基本信息：会议主题 input（必填，4–40 字，placeholder「例：2027 年产值预算专题会」）｜会议类型 select（经营分析会/部门例会/专题会/外部会）｜密级 radio（公开/内部/机密，默认内部）｜主办部门 input（默认当前人 dept）｜主持人 select（people 全量，默认当前人）
   ② 时间与地点：日期 input[type=date]（默认明天，早于今天报错）｜开始 time、结束 time（30 分钟步进）｜会议室 select（只列 rooms 中 status='可用'，显示「大会议室 · 3F · 20 座」）｜只读「时长：90 分钟」
   ③ 参会人员：people 多选 chips，点选加入/移除，已选区显示「应到 N 人」；主持人自动并入已选且不可移除
   ④ 议题：动态行表格（序号 / 议题标题 / 汇报人 / 预计分钟 / 删除），「+ 添加议题」；行下显示「议题合计 X 分钟 · 含机动 10 分钟，预计总时长 Y 分钟」
4. 右侧校验清单 .v03-check：逐项列出并通过 VH.rule / 本地表单值实时刷新，每项前带 ✓ 或 ✗：
   主题 4–40 字｜类型已选｜日期不早于今天｜结束晚于开始且 ≥30 分钟｜会议室未冲突｜参会 ≥2 人（含主持人）｜议题 ≥1 条且每条标题非空
5. 房间冲突的呈现：选中会议室 + 日期 + 时段后即调 rule.roomConflict(roomNo, date, startAt, endAt)，命中则红字「与该会议冲突：HY-2026-0178 09:00-10:30（大会议室）」，未命中绿字「会议室可用」。禁止本屏自己遍历 meetings 判断重叠。

四、保存与提交
1. 保存草稿：db.insert('meetings', { title, type, host, dept, roomNo, date, startAt, endAt, status:'草稿', secrecy, attendeeIds, agendaIds:[] })；再按议题逐条 db.insert('agendas', { meetingNo, seq, title, reporter, planMin, actMin:0, status:'未开' })，把返回的 agenda no 收集后 db.update('meetings', no, { agendaIds: [...] })；toast「草稿已保存 <no>」。
2. 提交审批：先 rule.transition('meetings','草稿','待审批') 校验通过，再 db.update('meetings', no, { status:'待审批' })；toast「已提交审批」；sessionStorage.setItem('vh.mtg.focus', no)；location.hash = '#v-02'。
3. 校验清单任一未通过时「提交审批」disabled，title 写明缺哪几项；「保存草稿」只需主题非空即可用。
4. 保存成功后同一屏再次进入应是空白新表单（每次进入生成新表单状态，不复用上次值）。

五、权限
1. canDo('meeting.create') 为 false 时：整屏表单 disabled，页头下方一条 banner「当前角色无会议申请权限（需要角色：会议管理员）」，两个提交按钮都不渲染。
2. 不得在本屏手写角色 if 判断，一律走 VH.auth。

六、禁止
不得硬编码人员、房间、枚举、编号前缀；不得直接操作 localStorage 里的 vh.mtg.v1（只能经 VH.db）；不得改 store.js / ui.js / auth.js / 其他 views；不得改 part*.html；不得引入第三方库。

七、完成后请输出
1) v03-apply.js 行数；
2) 选「大会议室」+ 2026-12-14 + 09:00-10:00 时冲突提示的完整文案，以及改成 14:00-15:00 后的文案；
3) 议题 0 条时「提交审批」是否 disabled、清单里未通过项是哪几条；
4) 保存草稿后 VH.db.all('meetings').length（改前 12）与新编号，刷新页面后是否仍是 13；
5) staff 角色下进入 #v-03 的 banner 文案与表单是否 disabled。
```

## 本条的验收

- [ ] `#v-03` 深链接直达，四组表单顺序正确，1280 下无横滚、控制台零报错
- [ ] 议题 0 条 → 「提交审批」disabled，清单显示「议题 ≥1」未通过
- [ ] 大会议室 2026-12-14 09:00-10:00 命中冲突并给出会议编号；改 14:00-15:00 变为「会议室可用」
- [ ] 保存草稿 → meetings 12→13、编号唯一、刷新后仍 13、agendas 同步新增
- [ ] 提交审批 → 状态「待审批」，跳回 v-02，列表出现新行
- [ ] staff 进入整屏只读 + banner，无提交按钮
- [ ] 全部校验清单项与提交按钮联动，不出现「清单全绿但按钮 disabled」这类不一致

## 回给我的

推送后回 hash 即可。我会拉取后在 1280 下把这 7 项量一遍（含冲突命中/未命中两次、编号递增、刷新保持），通过后写第 8 条（v-04 会议室资源与占用日历）。
