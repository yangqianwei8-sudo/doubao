# 会议管理系统 · Cursor 开发提示词（逐条交付）

四川维海科技有限公司 · 内部 OA · 会议管理模块
工程：`docs/oa/meeting/app/`（线上 `.../oa/meeting/app/`）
基准：`part1-plan.html` ~ `part4-prod.html`，**只读参照，不得修改**

> 进度：第 1 条 `00778b4`（外壳/令牌/路由）、第 2 条 `7f2593f`（VH.ui 组件层 + #dev-ui）已落地，已按线上实测核过。

## 施工顺序（路线图）

| 序 | 交付 | 屏 |
| --- | --- | --- |
| 1 ✅ | 应用外壳 / 令牌 / 路由 | 外壳 |
| 2 ✅ | 通用组件 + 工具函数 | 共享层 |
| **3 ●** | **数据层 / 实体 / 追溯链 / 门禁函数（当前）** | 数据模型 |
| 4 | 角色可见性与脱敏 | 权限 |
| 5-9 | 列表 → 申请 → 会议室 → 预定 → 通知确认 | v-02…v-06 |
| 10-13 | 签到 → 资料 → **会中执行台** → 兜底补录 | v-07 v-08 v-19 v-09 |
| 14-19 | **转写校准 → 决议提炼 → 纪要生成** → 编制 → 审核 → 签收 | v-20 v-21 v-22 v-10 v-11 v-12 |
| 20-23 | **清单生成** → 台账 → 跟踪 → 闭环 | v-23 v-13 v-14 v-15 |
| 24-28 | **产能流水线** → 分析 → 配置 → 日志归档 → 工作台 | v-24 v-16 v-17 v-18 v-01 |
| 29-30 | 端到端联调与门禁收口 → 冒烟与部署 | 全链路 |

---

# 第 3 条 · 数据层、实体模型、追溯链与门禁函数

```text
任务：把 assets/js/store.js 从空占位实现成整个系统唯一的数据层（VH.db + VH.rule），并预置一套与原型口径一致的种子数据。这一条不写任何业务屏。

一、先读
assets/js/ui.js（VH.ui 全部组件与 VH.esc）、assets/js/core.js（VH.el/fmt/toast）、router.js（视图接口）、assets/css/components.css。
保持既有风格：ES5、IIFE、"use strict"、var、function 声明、中文注释。不得改 ui.js / core.js / router.js 的既有导出。

二、顺带修两处第 2 条的样式缺陷（只改这两处，其它不动）
1. 指标卡列数：1280 是主设计宽度，必须一行 6 个。把断点改成：默认 6 列；@media (max-width:1100px) 降 3 列；@media (max-width:900px) 降 2 列。1360 那条规则删掉。
2. 校验清单的提示文案被推到行末：.ck .ck-t 改为 flex:0 1 auto，.ck .st 改为 margin-left:8px 且 max-width:52%、overflow:hidden、text-overflow:ellipsis、white-space:nowrap，让提示紧跟文字而不是贴右边缘。

三、实体（字段名/类型/枚举按下表，落地不得改名；日期一律 'YYYY-MM-DD' 字符串，时间 'HH:mm'，日期时间 'YYYY-MM-DD HH:mm'）
Meeting  meetings
  no HY-2026-xxxx | title | type 经营分析会|部门例会|专题会|外部会 | host | dept | roomNo
  | date | startAt | endAt | status 草稿|待审批|已排期|进行中|已结束|已归档
  | secrecy 公开|内部|机密 | attendeeIds[] | agendaIds[] | minuteNo?
Agenda  agendas
  no | meetingNo | seq int | title | reporter | planMin int | actMin int | status 未开|进行中|已完
Mark  marks
  id M-YYYYMMDD-nn | meetingNo | type 决议|待办|异议|结论 | text ≤200 | at 日期时间 | speaker | segmentId?
Segment  segments
  id S-YYYYMMDD-nn | meetingNo | seq int | startAt HH:mm:ss | endAt HH:mm:ss | speaker | text
  | confidence 0-1（三位小数） | markIds[] | checked bool | checkedBy? | source 转写|手工
Decision  decisions
  no JY-2026-00xx | meetingNo | text ≤300 | owner（唯一） | coOwners[] | priority 高|中|低
  | due date | status 草稿|待推送|已推送|进行中|待确认|已完成|已闭环|已取消
  | srcSegmentId? | srcMarkId? | pushTo LS|JH | targetNo? | closedAt? | closeType?
Minute  minutes
  no YJ-2026-xxxx | meetingNo | template | createdAt 日期时间
  | segments[{key bg|concl|dec|todo|obj|next, title, body, sourceIds[], confirmed bool, edited bool, editReason}]
  | status 未生成|已生成|确认中|待审核|已签发|已签收 | signedAt? | signer?
TrackItem  tracks
  id T-xxxx | decisionNo | item | owner | coOwners[] | due | priority | pushTo
  | targetNo? | status 待推送|已推送|跳过|缺要素 | pushedAt? | readBackAt? | readBackStatus 未开始|进行中|已完成|逾期 | reason?
Room  rooms   no R-01…R-08 | name | floor | seats int | devices[] | status 可用|维护
Participant  people   id | name | dept | role | phone | attendState 已确认|待确认|请假|缺席
Log  logs   id | at 日期时间 | actor | action | objectNo | result 成功|失败 | ip(脱敏)
Meta  meta   key | value   （聚合口径：本年场次 186、本年决议 286、决议完成 218、平均周期 12 天等）

四、仓储 API（视图层只能调这些，禁止直接碰 localStorage）
VH.db.reset()                 清空并按种子重建
VH.db.seed()                  幂等：无数据才写
VH.db.all(name, filter)       返回数组副本；filter 支持对象精确匹配或函数
VH.db.get(name, key)          按主键取一条（meetings/decisions/minutes 用 no，其余用 id）
VH.db.insert(name, obj)       校验必填与枚举后写入，自动生成主键与编号，写 Log
VH.db.update(name, key, patch) 只允许合法状态迁移，写 Log
VH.db.nextNo(kind)            kind: HY|YJ|JY|LS|JH|DA|SP|YY|BH|M|S|T，按年份+序号递增且不重复
VH.db.meta(key) / VH.db.setMeta(key, value)
VH.db.save()                  落盘（localStorage 键 vh.mtg.v1，含 version 字段）
VH.db.trace(decisionNo)       返回追溯链对象（见第六节）

规则：任何删除都不允许；"删除"一律换成状态位（已取消 / 已跳过）。写入失败必须 throw 并带中文原因，不得静默。

五、门禁函数（集中在 VH.rule，后续各屏只准调用，不准各屏重写判断）
VH.rule.decisionReady(d) → {ok:boolean, missing:string[]}   内容≥10 字、owner 非空、due 存在且不早于会议 date
VH.rule.minuteReady(m) → {ok, unconfirmed:number}          六段 key 齐全且全部 confirmed；无决议会议须有一段显式「本次无决议」
VH.rule.canArchive(meetingNo) → {ok, fails:[{item, reason}]}
     5 项：会议已结束 / 纪要已签发 / 全部决议有三要素 / 异议已处理 / 会前资料已齐
VH.rule.roomConflict(roomNo, date, startAt, endAt, exceptMeetingNo?) → 冲突会议数组（含 10 分钟缓冲）
VH.rule.stuck(stage, enteredAt, now) → {hours, isStuck}     hours>24 即卡点
VH.rule.trackPushable(t) → {ok, reason}                     缺 owner / 缺 due 不可推送
VH.rule.transition(name, from, to) → boolean                状态机白名单（见第七节）
VH.rule.kpi(key) → number                                   从 meta 或实体实时计算，写死数字只允许出现在 meta

六、追溯链（这条决定系统是不是"生产系统"）
VH.db.trace(decisionNo) 必须返回：
{ decision:{no,text,owner,due,status}, meeting:{no,title,date},
  mark:{id,text,at} | null, segment:{id,startAt,speaker,text,confidence} | null,
  minute:{no,status,segmentKey} | null,
  track:{id,targetNo,status,readBackStatus,pushedAt,readBackAt} | null,
  breaks:[] }   // breaks 列出断在哪一环，例如 ['mark','segment']
规则：任一环缺失不得报错，必须在 breaks 里标明；后续 v-24 抽检用它判断「断链」。

七、状态机白名单（VH.rule.transition 依据）
Meeting:   草稿→待审批→已排期→进行中→已结束→已归档（不可回退；已归档不可改）
Decision:  草稿→待推送→已推送→进行中→待确认→已完成→已闭环；任意态→已取消（须记录）
Minute:    未生成→已生成→确认中→待审核→已签发→已签收；待审核→确认中（退回）
TrackItem: 待推送→已推送|跳过；缺要素→待推送（补齐三要素后）

八、种子数据（必须与原型口径一致，供后续 24 屏直接读取；不要造 186 条明细）
meetings 12 条：HY-2026-0186（12-14 09:00-11:30 经营分析会，已结束，5 议题 6 决议，纪要 YJ-2026-0126）、
  HY-2026-0184（12-11 部门例会，已结束）、HY-2026-0176（12-09 部门职责评审会）、HY-2026-0180（11-28 经营分析会）、
  HY-2026-0178（12-03 某装饰公司对接会，外部会，已结束且**无纪要**，用于归档拒绝样例）、
  HY-2026-0190（12-15 世贸广场项目启动会，已排期，待出清单）、HY-2026-0192（12-15 某商业综合体结算资料复核会，已结束待纪要）、
  HY-2026-0194（12-14 15:00 2027 年产值预算专题会，进行中）、HY-2026-0188（12-15 未来会议，已排期）、
  HY-2026-0196（12-18 待审批）、HY-2026-0198（12-19 草稿）、HY-2026-0182（12-07 已归档）
agendas：0186 五条（经营指标复盘/重点项目进度/设计优化收益/审图问题闭环/下月排产），前两条已完、第三条进行中、后两条未开；其余会议各 3 条
marks：0186 六条（3 决议、1 待办、1 异议、1 结论），与 segments 有引用关系
segments：0186 十条，时间码 09:41:00 起，confidence 分别为 .975/.968/.962/.955/.948(.94 低)/.961/.943(低)/.972/.966/.959，其中两段 <0.95 用于低置信筛选
decisions：6 条 JY-2026-0086 / 0088 / 0090 / 0092 / 0094 / 0096，主责分别为 王强/李强/周敏/张伟/陈静/孙倩；0086 已完成、0092 已完成、0094 进行中、0090 逾期、0088 待确认、0096 **缺 due**（用于三要素门禁样例）
minutes：YJ-2026-0126（0186，已签发，六段齐全，其中 decisions 段引用 6 条决议）；0184 一条已签收；0178 无纪要
tracks：8 条（对应 0086/0088/0090/0092/0094，其中 3 条已推送并带 LS-2026-0092 / LS-2026-0094 / JH-2026-0188，1 条跳过含理由，1 条缺要素）
rooms：8 间（R-01 大会议室 20 人 … R-08 洽谈室 6 人，其中 1 间维护中）
people：10 人（孙倩/王强/李强/周敏/张伟/陈静/杨帆/刘洋/赵琳/黄磊，部门与角色齐全）
logs：10 条（含 1 条失败、2 条敏感导出）
meta：本年场次 186、本年决议 286、决议完成 218、平均周期 12、本月场次 22、纪要均签 1.8、转写时长比 0.6、清单生成率 0.923

九、调试页 #dev-data（不进导航）
展示：各表条数（用 VH.db.all(...).length 实测）、trace('JY-2026-0096') 的完整 JSON 与 breaks、四个门禁函数对指定样例的返回（decisionReady(0096) 应 missing 含「完成期限」；canArchive('HY-2026-0178') 应 false 且原因含「无纪要」；roomConflict 造一次重叠应返回 1 条；trackPushable(缺要素那条) 应 false）、以及三个按钮：reset / 追加一条测试会议 / 导出 JSON（Blob 下载）。

十、禁止
不得删除记录（只能置状态）；不得在视图层出现业务数字硬编码（一律走 VH.rule.kpi 或 VH.db）；不得引入第三方库；不得提前实现 v-02…v-24；不得改 part*.html；不得把种子数据写成 186 条明细（聚合口径放 meta）。

十一、完成后请输出
1) store.js 行数与 VH.db / VH.rule 的完整导出清单；
2) #dev-data 上四个门禁函数的实测返回值（贴 JSON）；
3) localStorage 键名、version 与体量（KB）；
4) 刷新后 seed 是否幂等（不重复插入）的验证方式与结果。
```

## 本条的验收

- [ ] `VH.db` 12 个方法齐全，`VH.rule` 9 个函数齐全，导出名与签名一致
- [ ] `#dev-data` 可直接访问，展示 9 张表的实际条数
- [ ] `decisionReady('JY-2026-0096')` 返回 `ok:false` 且 `missing` 含「完成期限」
- [ ] `canArchive('HY-2026-0178')` 返回 `ok:false`，原因含「无纪要」
- [ ] `trace('JY-2026-0096')` 能穿到 mark → segment，`breaks` 为空
- [ ] 刷新页面不重复 seed；`reset()` 后条数回到基线
- [ ] 指标卡 1280 下一行 6 个；校验清单提示紧跟文字
- [ ] 导航仍 24 项，控制台零报错（含 404）

## 回给我的

不需要贴文件。你把这一条推进仓库（`git push`）后回我 commit 短 hash 即可，我自己拉取核对 `store.js` 与 `#dev-data` 的线上表现，再写第 4 条（角色可见性与脱敏）。
