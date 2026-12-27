# 工时管理 · Cursor 任务卡（8 张，按序做）

> 用法：一次只喂一张。每张卡四段固定——**范围 / 不做 / 验收 / 参照**。
> 做完一张，跑它的验收，全绿再进下一张；红了先修，不要带着红往下做。
> 口径冲突时以 `prompts/00_全局提示词.md` 为准。

| 序 | 任务卡 | 产出 | 状态 |
|---|---|---|---|
| 1 | 壳层 + 认证 + 人员/项目只读接入 | 6 屏可切换、角色不变形、只读投影接入 | 见下方（已写全） |
| 2 | 领域层：条目 / 交接 / 重叠 / 时长 / 跨零点 | `ts_entry` 迁移 + 领域服务 + 单测 | 待开 |
| 3 | 工-02 任务工时登记 | 时间轴、抽屉、交接、补登、复制昨日 | 待开 |
| 4 | 工-03 台账 + 留痕更正 | 台账、8 项筛选、更正抽屉、留痕 | 待开 |
| 5 | 工-05 归集与锁定 | 归集四维、差异、锁定/解锁 | 待开 |
| 6 | 工-04 公示板 | 只读大屏 + 30s 轮询 | 待开 |
| 7 | 工-06 查询与统计 | 明细 / 饱和度 / 负荷分布三页签 | 待开 |
| 8 | 导出 + 脱敏 + 权限矩阵回归 | CSV、字段白名单、三角色回归 | 待开 |

---

# 卡 1 · 壳层 + 认证 + 人员/项目只读接入

## 范围

1. 建模块骨架 `src/modules/timesheet`：`domain/`（纯函数与实体）、`app/`（用例）、`infra/`（Prisma、外部只读接入）、`api/`（Controller）、`ui/`（6 屏路由占位）。
2. 6 屏路由与菜单，顺序固定：`工-01 工时工作台` → `工-02 任务工时登记` → `工-03 任务工时台账` → `工-04 工时公示板` → `工-05 归集与锁定` → `工-06 查询与统计`。每屏先给空壳 + 标题 + 一行说明，**不写业务逻辑**。
3. 认证与角色：`staff`（员工）/ `lead`（部门负责人）/ `gm`（总经理）+ `ts_admin`（工时管理岗）。角色来自平台令牌，模块只读，不新建用户体系。
4. 只读接入（投影表 + 定时/事件同步，只读不写）：
   - `ts_person_ref`：id、姓名、部门（结构组/建筑组）、专业（ST/AR）、角色。
   - `ts_project_ref`：项目号（`P-2026-018/021/024`）、简称、服务类型。
   - `ts_taskbook_ref`：任务书号（`TS-2026-0181…`）、所属项目、任务名、专业。
5. 期间表 `ts_period` 迁起来并灌入三条基线：`2026-P50`（12-15～12-19，已锁定）、`2026-P51`（12-22～12-26，未锁定）、`2026-P49`（12-08～12-12，未锁定，含 −0h30m 差异）。
6. 基础组件与 Token 一次落地（见 `.cursor/rules/timesheet.mdc`），6 屏空壳已用上。

## 不做

- 任何条目的读写、任何统计、任何抽屉。
- 不同步人事/项目的写接口；不改它们的表；不做用户管理、不做菜单管理（平台已有）。
- 不做 i18n、不接图表库、不引 UI 库。

## 数据模型（本卡要落的 DDL）

```sql
create extension if not exists btree_gist;

create table ts_person_ref (
  id uuid primary key,
  name text not null,
  dept text not null check (dept in ('结构组','建筑组')),
  major text not null check (major in ('ST','AR')),
  role text not null check (role in ('staff','lead','gm','ts_admin'))
);

create table ts_project_ref (
  id text primary key,              -- P-2026-018
  name text not null,               -- 城南商办
  service_type text
);

create table ts_taskbook_ref (
  id text primary key,              -- TS-2026-0181
  project_id text not null references ts_project_ref(id),
  name text not null,
  major text
);

create table ts_period (
  id text primary key,              -- 2026-P50
  d_from date not null,
  d_to date not null,
  state text not null default 'open' check (state in ('open','locked')),
  locked_by uuid references ts_person_ref(id),
  locked_at timestamptz,
  unlock_count int not null default 0,
  check (d_from < d_to)
);
```

## 接口草案（本卡只实现前四个）

统一前缀 `/api/timesheet`，返回 `{ ok, data }` / `{ ok:false, error:{ code, message } }`。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/me` | 当前人 + 角色 + 可见范围（`self` / `dept` / `all`） |
| GET | `/refs/people` | 人员投影，按可见范围裁剪 |
| GET | `/refs/projects` | 项目 + 其任务书（下拉用，一次返回树） |
| GET | `/periods` | 三条期间及状态（工-02 判断只读、工-05 列表都用它） |
| GET | `/entries?from&to&person_id&project_id&taskbook_id&type&status&page` | 卡 4 |
| POST | `/entries` | 卡 2 / 3：`{start_at, end_at?, task_name, type, project_id?, taskbook_id?, note?}`，需 `Idempotency-Key` |
| PATCH | `/entries/:id` | 卡 3：仅未锁定条目 |
| POST | `/entries/:id/corrections` | 卡 4：`{new_start,new_end,project_id?,taskbook_id?,reason,note?}` → `{ gz_no }` |
| GET | `/entries/:id/corrections` | 卡 4：留痕 |
| GET | `/periods/:id/collection?dim=project\|taskbook\|major\|person` | 卡 5 |
| POST | `/periods/:id/lock` · `DELETE /periods/:id/lock` | 卡 5 |
| GET | `/board/today` | 卡 6：公示板一次性聚合（四数 + 卡片 + 项目 + 空档 + 流水 20 条） |
| GET | `/stats/detail` · `/stats/saturation` · `/stats/load` | 卡 7 |

约定：时间 ISO8601 带 `+08:00`；**时长永远不出现在入参里**；条目号 `GS-YYYYMMDD-NNN` 由服务端按「人 + 日」生成；错误码用 `409 ENTRY_OVERLAP`（附冲突条目 id 与任务名）、`423 PERIOD_LOCKED`、`403 OUT_OF_SCOPE`。

## 验收

| # | 断言 | 预期 |
|---|---|---|
| 1 | 六个菜单可点，路由与 `#/g01…g06` 的屏号一致，刷新后停在原屏 | 通过 |
| 2 | 三角色登录：`staff` 在菜单里看不到工-05；`lead` 只见本部门数据入口；`gm` 六屏全见 | 通过 |
| 3 | `/refs/people` 按角色裁剪：staff 得 1 人、lead 得本部门 3 人、gm 得 6 人 | 通过 |
| 4 | `/refs/projects` 返回 3 项目 4 任务书，任务书挂在正确项目下 | 通过 |
| 5 | `/periods` 返回 P50 已锁定、P51/P49 未锁定 | 通过 |
| 6 | 迁移可在空库一次跑通，重复跑幂等 | 通过 |
| 7 | 1280×800 与 1600×1000 无横向滚动，6 屏空壳标题不换行压线 | 通过 |

## 参照

- 壳层与菜单：`@prompts/01_第一批-壳层与任务工时登记.md` 第 0 节。
- 角色与可见范围：`@prompts/00_全局提示词.md` 权限段。
- 视觉：`@spec/index.html` 里的 `.app / .side / .main / .vh / .card` 结构。

---

# 卡 2 · 领域层：条目 / 交接 / 重叠 / 时长 / 跨零点

## 范围

1. `ts_entry` 表与迁移（含约束），领域服务 `EntryService`：新建、编辑、结束进行中、交接、按日切片。
2. 六个纯函数搬成 TS 并配单测（原型里的同名函数就是规格）：`conflictOf`、`gapsOf`、`normHm`、`entryEnd`、`prevEntry/nextEntry`、`daySlice`（按日切片，跨零点用）。
3. 业务异常：重叠（指名）、期间锁定、进行中重复、结束早于开始、非法时刻。

## 不做

超限判定、异常池、审批、排名、以天为单位的填报、任务书自动分配。

## 关键 DDL

```sql
create table ts_entry (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references ts_person_ref(id),
  work_date date not null,                    -- 归属日 = 开始日
  start_at timestamptz not null,
  end_at timestamptz,                         -- 进行中为 null
  task_name text not null,
  type text not null check (type in ('项目任务','内业','会议','培训','待工','返工','其他')),
  project_id text references ts_project_ref(id),
  taskbook_id text references ts_taskbook_ref(id),
  note text,
  status text not null default '已记录' check (status in ('进行中','已记录','已锁定','已更正')),
  corr_count int not null default 0,
  superseded_by uuid references ts_entry(id),
  duration_min int generated always as (
    case when end_at is null then null
         else round(extract(epoch from (end_at - start_at)) / 60)::int end
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz,
  check (end_at is null or end_at > start_at),
  check ((type = '项目任务') = (project_id is not null))
);

-- 同人时间不重叠（结束可为空的行不参与）
alter table ts_entry add constraint ts_entry_no_overlap
  exclude using gist (person_id with =, tstzrange(start_at, end_at, '[)') with &&)
  where (end_at is not null and superseded_by is null);

-- 进行中唯一
create unique index ts_entry_live_one on ts_entry (person_id)
  where (status = '进行中');

-- 期间锁定时禁止改条目
create or replace function ts_entry_lock_guard() returns trigger as $$
declare p text;
begin
  select id into p from ts_period
   where d_from <= coalesce(new.work_date, old.work_date)
     and d_to   >= coalesce(new.work_date, old.work_date)
     and state = 'locked';
  if p is not null and coalesce(current_setting('ts.bypass_lock', true), 'off') <> 'on' then
    raise exception 'PERIOD_LOCKED:%', p using errcode = 'P0001';
  end if;
  return coalesce(new, old);
end $$ language plpgsql;

create trigger ts_entry_lock_guard_trg
  before insert or update on ts_entry
  for each row execute function ts_entry_lock_guard();
```

## 验收（单测即断言，命名用提示词原话）

1. `同一人同一时段不能记两条` → 重叠插入返 409，并带出冲突条目任务名。
2. `交接：新开始晚于进行中条目的开始` → 上一条被结束在新开始时刻，两条首尾相接、无空档缺口。
3. `交接：新开始不晚于进行中条目的开始` → 拒绝，提示走补登。
4. `时长不可手填` → 接口传 `duration` 直接 400；DB 生成列与起止一致。
5. `跨零点存一条` → 23:20→00:40 一条记录，`daySlice` 产出 23:20–24:00 与 00:00–00:40 两段，两天合计仍等于 80 分钟。
6. `空档不报错` → 一天只有 3 条、中间两段空白，`gapsOf` 只返回空档区间，不产生任何错误或扣减。
7. `锁定期禁写` → 在 P50 日期 INSERT/PATCH 抛 `PERIOD_LOCKED`；带 `ts.bypass_lock=on` 的更正写入可过。
8. `进行中唯一` → 同人插第二条 `进行中` 被唯一索引拒绝。

## 参照

`@prompts/01` 第 1 屏的 9 条保存拦截；`@spec/index.html` 的 `conflictOf / gapsOf / entryEnd / normHm`。

---

# 卡 3 · 工-02 任务工时登记

## 范围

时间轴（`08:00–18:00`，斜纹空档、条目块、进行中呼吸块）、点空白开登记抽屉、登记抽屉（类型分段、项目·任务书、任务名联想、备注、进行中开关、结束时刻）、交接提示（赭色而非红字）、今日条目表、右栏「当日构成（按项目/按类型）」与「近 7 日每日已登记」、底部动作条（补登 / 复制昨日 / 当日提交）、锁定期只读黄条。

## 不做

以天/周为单位的矩阵填报；手填时长；提交审批；跨零点拆两条数据（只做展示切片）。

## 验收

1. 沈禾 12-24 打开：已登记 7h18m、4 条、空档 12:05–13:40（1h35m）、饱和度 91%，与 `spec` 一致。
2. 点 15:10 空白 → 抽屉预填 15:10；保存后条目表多一行。
3. 在 10:25 开新任务（上一条 09:00 起、进行中）→ 上一条结束在 10:25，无重叠，提示为「已把上一条结束在 10:25」。
4. 时刻输入 `930`、`9:30`、`09:30`、`9：30` 都归一成 `09:30`；原生 time 控件不存在于 DOM。
5. 锁定期（12-16）打开：顶部黄条 + 所有入口禁用 + toast「该期间已锁定，改动请去台账更正」。
6. 拖动窗口高度后时间轴重绘且不溢出，1600×1000 一屏不滚动。

## 参照

`@prompts/01` 第 2 屏（含「深化补充 v2」整节）；`@spec/index.html` 的 `viewG02 / entryDrawer / recalc`。

---

# 卡 4 · 工-03 台账 + 留痕更正

## 范围

8 项筛选（人员/部门/项目/任务书/类型多选/状态多选/起止日期 + 重置）、四数统计条、12 列表格、分页（10 条/页）、行操作「查看 / 更正」、更正抽屉（原值只读四行 + 新开始/新结束文本 + 新项目·任务书 + 原因 + 说明）、三条提交校验、留痕抽屉。

## 不做

批量改状态、删除条目、改时长、审批、跨模块跳项目详情。

## 验收

1. 默认（沈禾·12-22～12-26）21 条 / 37h32m / 人均 7h30m / 更正 0 条；放宽到 12-15～12-26 变 23 条 / 42h32m / 更正 1 条。
2. 12-16 那条已更正行整行左侧 3px danger 边，更正次数 1 可点开留痕（谁·何时·原值→新值·原因·期间，两行）。
3. 更正抽屉三条拦截逐条可复现：`HH:MM` 格式、`新结束须晚于新开始`、`与 GS-… 重叠，更正未提交`。
4. 提交成功：状态置已更正、次数 +1、生成 `GZ-YYYY-NNNN`、工-05 该期间「含更正 +1」、锁定状态不回退。
5. 操作列无死链：每行「查看」与「更正」都能开对应抽屉。

## 参照

`@prompts/02` 第 1 屏与「提交校验」节；`@spec/index.html` 的 `viewG03 / corrDrawer / logDrawer / doCorr`。

---

# 卡 5 · 工-05 归集与锁定

## 范围

归集区（期间下拉 + 维度下拉 + 生成 + 结果表六列 + 合计行 + 差异行红边 + 差异说明 + 锁定按钮）、期间区（12 列表 + 锁定/解锁 + 解锁原因 + 解锁留痕）。

## 不做

手填明细、跳过差异锁定、删除已锁定条目、把「非项目」并入项目行、审批流。

## 验收

1. P50：四行 68h15m / 45h30m / 32h05m / 46h00m，合计 191h50m / 118 条 / 含更正 1，差异全 0，锁定按钮可点。
2. P49：P-2026-018 差异 −0h30m 行红边，锁定按钮置灰并带 `title`。
3. P51：按条目实时聚合得 95 条 / 12162 分钟（202h42m），四维可切且合计一致。
4. 锁定 P51 → 工-02 该期间只读、工-03 操作列只剩更正；解锁 → 次数 +1 且留痕一行。
5. 员工与负责人进来看到权限说明卡，不是空白。

## 参照

`@prompts/03` 第 1 屏；`@spec/index.html` 的 `viewG05 / aggregateBy / periodRows`。

---

# 卡 6 · 工-04 公示板（公司大屏）

## 范围

深色大屏：顶栏（标题/秒级时钟/四数/退出）、左卡墙（部门段落 + 3 列网格 + 卡内姓名/任务/项目/起止/今日/时间条/标尺/最近 3 条/本周饱和度）、右三块面板（进行中项目、当前空档、部门一览）、底部 20 条流水。30s 轮询 `/board/today`，时钟 1s，流水 3s。

## 不做

任何写入口、筛选、下钻、导出、编辑、排名、红色告警、「异常/超限」字样、卡墙内滚。

## 验收

1. 快照一致：在场 6 / 进行中 5 / 空档 1 / 39h53m；进行中是沈禾、周珩、林岚、许澄、郑蔓，空档是柏川 0h47m。
2. 卡墙 2 条部门条、6 张卡；进行中卡有呼吸线、未登记卡虚线、空档卡无动画。
3. DOM 扫描：`input`、`select`、`textarea`、`button`（除退出全屏）数量为 0。
4. 断网模拟：保留最后数据并更新时间戳，不出现空白或弹窗。
5. 1600×1000 与 1920×1080 均无内滚、无裁切。

## 参照

`@prompts/02` 第 2 屏；`@spec/index.html` 的 `viewG04` 与 `.bscard/.strip/.bsgrid` 样式。

---

# 卡 7 · 工-06 查询与统计

## 范围

三页签：明细查询（区间 + `q6` chip + 导出）、饱和度分析（四卡 / 六人日热格 / 四段人数占比 / 项目结构 / 近 5 周 / 结构性提示 5 条 / 下钻）、负荷分布（L1 部门 / L2 专业 / L3 人 / 项目结构四张表）。

## 不做

排名与名次、预警红黄绿、超载判定、图表库、导出图片、把饱和度接成绩效。

## 验收

1. 公司 84%、空档率 16%、集中度 78%、偏高及以上 4 人；六人 94/90/86/83/79/75；部门 86% / 83%。
2. 四段分区人数 0 / 4 / 2 / 0，条宽＝人数占比。
3. 提示 1「看条目」→ 明细 20 条；提示 3 → 31 条（P-2026-021，4 人）；chip 可清除且不改写工-03 筛选。
4. 员工进 Tab2/Tab3 见「无查看权限」占位，不是空白。
5. 1600×1000 一屏不滚动（旧版的底部提示被切在视口外，必须避免）。

## 参照

`@prompts/03` 第 2 屏（Tab2 整节按 v1.3 重写）；`@spec/index.html` 的 `g06detail / g06sat / g06load`。

---

# 卡 8 · 导出 + 脱敏 + 权限矩阵回归

## 范围

CSV 导出（明细列固定 12 列，UTF-8 BOM）、字段白名单、三角色 × 六屏权限矩阵测试、错误码文案统一。

## 不做

导出图表图片；导出他人不可见字段；导出锁定人/解锁原因到员工可见页面。

## 验收

1. 导出行数 = 当前筛选条目数；文件名 `工时明细_20261222-20261226.csv`。
2. 员工视角任一接口都拿不到他人条目（含 `/stats/*`）。
3. 权限矩阵 18 格逐格断言（3 角色 × 6 屏）。
4. 全站 grep「审核」「审批」「超限」「排名」「绩效」命中 0（禁令说明文本不计）。
