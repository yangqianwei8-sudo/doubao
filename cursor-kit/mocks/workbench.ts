// v2.10 采购工作台 · 唯一数据来源（角色 / 快捷入口 / 待办 / 风险 / 日程 / 单据）
export type RoleKey = 'buyer' | 'manager' | 'finance' | 'dept'

export const wbRoles: Record<RoleKey, { label: string; who: string; name: string }> = {
  buyer:   { label: '采购专员', who: '采购专员 王敏 · 行政管理部',   name: '王敏' },
  manager: { label: '采购经理', who: '采购经理 赵磊 · 采购管理部',   name: '赵磊' },
  finance: { label: '财务',     who: '会计 李静 · 财务部',           name: '李静' },
  dept:    { label: '需求部门', who: '部门负责人 周航 · 建筑设计一所', name: '周航' },
}

// 快捷入口：[view, open?]；含页签时为 [view, tab, open, icon, title, sub]
export const wbShortcuts: Record<RoleKey, Array<[string, string | null, string | null, string, string, string]>> = {
  buyer: [
    ['v-03', null, null, 'doc', '新建采购需求', '需求申请'],
    ['v-08', null, 'rfOpen', 'quote', '发起询价', '询价单'],
    ['v-09', null, 'ctOpen', 'contract', '新建合同', '合同起草'],
    ['v-11', null, 'poOpen', 'truck', '订单 / 派工', '货物 / 服务'],
    ['v-22', null, 'xcOpen', 'bag', '零星采购', '单笔 ≤ ￥5,000'],
    ['v-15', null, 'pmOpen', 'pay', '付款申请', '付款管理'],
  ],
  manager: [
    ['v-09', null, 'ctOpen', 'contract', '新建合同', '合同起草'],
    ['v-11', null, 'poOpen', 'truck', '订单 / 派工', '货物 / 服务'],
    ['v-08', null, 'rfOpen', 'quote', '发起询价', '询价单'],
    ['v-15', null, 'pmOpen', 'pay', '付款申请', '付款管理'],
    ['v-21', null, 'slOpen', 'settle', '新建结算单', '采购结算'],
    ['v-22', null, 'xcOpen', 'bag', '零星采购', '部门审批'],
  ],
  finance: [
    ['v-15', null, 'pmOpen', 'pay', '付款申请', '付款管理'],
    ['v-15', null, 'peOpen', 'pay', '付款登记', '登记即记账'],
    ['v-15', 'inv', null, 'receipt', '发票匹配', '待匹配 3 张'],
    ['v-21', null, 'slOpen', 'settle', '新建结算单', '采购结算'],
    ['v-22', 't2', null, 'settle', '零星归集', '月度归集 4 单'],
    ['v-15', 't3', null, 'list', '供应商对账', '对账 5 家'],
  ],
  dept: [
    ['v-03', null, null, 'doc', '新建采购需求', '需求申请'],
    ['v-22', null, 'xcOpen', 'bag', '零星采购', '单笔 ≤ ￥5,000'],
    ['v-12', null, 'grOpen', 'truck', '登记到货', '到货验收'],
    ['v-12', null, null, 'check', '到货验收', '待验收 4 单'],
    ['v-13', null, null, 'check', '服务确认', '待确认 2 单'],
    ['v-02', null, null, 'list', '采购台账', '全流程单据'],
  ],
}

export type TodoCat = '审批' | '执行' | '异常' | '到期'
export interface WbTodo {
  id: number; c: TodoCat; t: string; d: string; due: string; red?: boolean
  view: string; tab?: string; tabText?: string; r: RoleKey[]
}

export const wbTodos: WbTodo[] = [
  { id: 0,  c: '审批', t: '待审批需求 3 单', d: 'PR-2026-0091 结构计算工作站 ￥55,200 · 结构设计二所', due: '今日', view: 'v-04', r: ['buyer', 'manager'] },
  { id: 1,  c: '审批', t: '待签署合同 2 份', d: 'PC-2026-0042 审图软件年度授权 ￥81,500 · 待用印', due: '今日', view: 'v-09', r: ['buyer', 'manager'] },
  { id: 2,  c: '审批', t: '待定标询价 1 单', d: 'XJ-2026-0021 审图软件授权 · 已满足 ≥3 家报价', due: '2 天内', view: 'v-08', r: ['buyer', 'manager'] },
  { id: 3,  c: '审批', t: '零星采购待部门审批 1 单', d: 'XC-2026-0038 打印耗材补充 ￥1,860 · 行政管理部', due: '今日', view: 'v-22', r: ['manager', 'dept'] },
  { id: 4,  c: '审批', t: '结算单审批中 2 单', d: 'JS-2026-0009 ￥8,500 等 · 合计 ￥35,666', due: '3 天内', view: 'v-21', r: ['manager'] },
  { id: 5,  c: '审批', t: '付款申请待审批 2 笔', d: 'FK-2026-0422 ￥27,166 · FK-2026-0423 ￥88,334', due: '今日', view: 'v-15', tab: 't1', r: ['manager'] },
  { id: 6,  c: '审批', t: '采购计划待批准 1 份', d: '2027 年度采购计划 ￥830,000 · 7 个预算科目', due: '本周', view: 'v-05', r: ['manager'] },
  { id: 7,  c: '审批', t: '我的需求审批中 2 单', d: 'PR-2026-0091 结构计算工作站 · PR-2026-0093 BIM 协同平台', due: '2 天内', view: 'v-04', r: ['dept'] },
  { id: 8,  c: '执行', t: '发票待匹配 3 张', d: '合计 ￥41,386 · FP-2026-1203 / 1205 / 1209', due: '今日', view: 'v-15', tab: 'inv', r: ['buyer', 'finance'] },
  { id: 9,  c: '执行', t: '待服务确认 2 单', d: 'QR-2026-0012 精工设备 Q4 ￥9,000 · QR-2026-0011', due: '今日', view: 'v-13', r: ['buyer', 'dept'] },
  { id: 10, c: '执行', t: '到货待登记 1 单', d: 'PO-2026-0127 第 1 批 · 预约今天 10:00', due: '今日', view: 'v-12', r: ['buyer', 'dept'] },
  { id: 11, c: '执行', t: '可结算依据 3 条', d: 'JS-2026-0012 等 · 合计 ￥50,650', due: '本周', view: 'v-21', tab: 't2', r: ['buyer', 'finance'] },
  { id: 12, c: '执行', t: '待验收 4 单', d: 'PO-2026-0129 工作台 · 其中验收不合格 1', due: '3 天内', view: 'v-12', r: ['dept'] },
  { id: 13, c: '执行', t: '付款待执行 1 笔', d: 'FK-2026-0421 ￥8,500 · 登记即记账', due: '今日', view: 'v-15', tab: 't2', r: ['finance'] },
  { id: 14, c: '执行', t: '零星采购待归集 4 单', d: '￥2,248 · 归集日 12-25 · 生成一张付款单', due: '12-25', view: 'v-22', tabText: '归集', r: ['finance'] },
  { id: 15, c: '异常', t: '逾期未到 2 单', d: 'PO-2026-0125 进纸辊组件 2 套 ￥8,400 · 最长逾期 8 天', due: '逾期 8 天', red: true, view: 'v-11', r: ['buyer', 'manager'] },
  { id: 16, c: '异常', t: '发票差异 2 张', d: 'FP-2026-1202 +￥200 超容差 · FP-2026-1204 －￥100', due: '待处理', red: true, view: 'v-15', tab: 'inv', r: ['buyer', 'finance'] },
  { id: 17, c: '异常', t: '服务异常整改中 1 单', d: 'YC-2026-0010 绿植养护 · 整改中', due: '待处理', red: true, view: 'v-16', r: ['buyer', 'manager'] },
  { id: 18, c: '异常', t: '退货处理中 2 单', d: 'TH-2026-0012 待退款 ￥8,400 · TH-2026-0010 换货', due: '待处理', red: true, view: 'v-16', r: ['buyer'] },
  { id: 19, c: '到期', t: '逾期应付 1 笔', d: 'FK-2026-0421 ￥8,500 · 精工设备服务部', due: '逾期 2 天', red: true, view: 'v-15', tab: 't1', r: ['buyer', 'finance', 'manager'] },
  { id: 20, c: '到期', t: '供应商待年审 5 家', d: '最近到期 2026-12-05 · 评级与年审页签', due: '已到期', red: true, view: 'v-07', tabText: '年审', r: ['buyer', 'manager'] },
]

export const wbRisks = [
  { n: 2, t: '逾期未到', s: '最长逾期 8 天', lv: 'bad', view: 'v-11' },
  { n: 1, t: '逾期应付', s: 'FK-2026-0421', lv: 'bad', view: 'v-15', tab: 't1' },
  { n: 2, t: '发票差异', s: '超容差 1 张', lv: 'bad', view: 'v-15', tab: 'inv' },
  { n: 2, t: '退货处理中', s: '待退款 1 · 换货 1', lv: 'warn', view: 'v-16' },
  { n: 1, t: '服务异常整改中', s: 'YC-2026-0010', lv: 'warn', view: 'v-16' },
  { n: 2, t: '拆单预警', s: '月累计超 ￥1,600', lv: 'warn', view: 'v-22', tabText: '拆单' },
  { n: 5, t: '供应商待年审', s: '最近到期 12-05', lv: 'warn', view: 'v-07', tabText: '年审' },
  { n: 1, t: '低于安全库存', s: 'A0 纸余 9 箱 / 安全 12 箱', lv: 'grey', view: 'v-12', tabText: '入库' },
] as const

export const wbDocs = [
  { no: 'PO-2026-0132', kind: 'goods', name: '大幅面工程复印纸 A0', spec: '80g 卷装 · 20 箱', cat: '办公耗材', sup: '成都文印耗材有限公司', ref: 'FA-2026-0007', amt: 28600, date: '2026-11-12', st: '部分到货', prog: '2/3' },
  { no: 'PO-2026-0125', kind: 'goods', name: '绘图仪维修配件', spec: '进纸辊组件 · 2 套', cat: '设备配件', sup: '精工设备服务部', ref: 'PC-2026-0038', amt: 8400, date: '2026-11-08', st: '逾期 8 天', prog: '0/2' },
  { no: 'SO-2026-0031', kind: 'svc', name: '绘图仪年度维保', spec: '4 次保养 + 不限次故障处理', cat: '设备维保', sup: '精工设备服务部', ref: 'PC-2026-0038', amt: 36000, date: '2026-01-01', st: '执行中', prog: '第 3 季/共 4 季' },
  { no: 'PC-2026-0042', kind: 'goods', name: '审图软件年度授权', spec: '50 节点 · 1 年', cat: '软件授权', sup: '卓越云服', ref: 'XJ-2026-0021', amt: 81500, date: '2026-11-25', st: '待签署', prog: '待用印' },
  { no: 'PO-2026-0129', kind: 'goods', name: '防静电工作台 1.8m', spec: '双人位 · 1 张', cat: '办公家具', sup: '维海办公家具', ref: 'PC-2026-0019', amt: 3200, date: '2026-11-18', st: '待验收', prog: '1/1' },
  { no: 'SO-2026-0028', kind: 'svc', name: '办公区绿植养护', spec: '月度 1 次 · 42 盆', cat: '物业绿植', sup: '四季园林', ref: 'PC-2026-0022', amt: 9600, date: '2026-09-01', st: '异常整改中', prog: '第 2 季/共 3 季' },
  { no: 'PO-2026-0118', kind: 'svc', name: '办公区空调维保', spec: '季度保养 2 次', cat: '机电维保', sup: '恒达机电工程', ref: 'PC-2026-0031', amt: 12000, date: '2026-01-01', st: '已关闭', prog: '2/2' },
  { no: 'PO-2026-0111', kind: 'goods', name: '大幅面绘图仪耗材包', spec: '墨水 4 色 · 1 套', cat: '设备耗材', sup: '精工设备服务部', ref: 'PC-2026-0038', amt: 6800, date: '2026-10-28', st: '已完成', prog: '1/1' },
] as const