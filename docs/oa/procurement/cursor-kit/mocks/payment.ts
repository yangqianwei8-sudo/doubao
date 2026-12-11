// 付款与对账固定样例（不得改动数值；跨屏一致）
export const paymentKpi = { pendingCount: 3, pendingAmount: 124000, dueThisWeek: 81500, paidThisMonth: 168000, overdueCount: 1 } as const

export const payments = [
  { no: 'FK-2026-0421', type: '服务类', supplier: '精工设备', contract: 'PC-2026-0038', period: '第 3 期', amount: 8500, trigger: '考核通过', terms: 30, invoice: 'FP-2026-1198', status: '待审批', overdueDays: 2 },
  { no: 'FK-2026-0422', type: '货物类', supplier: '卓越云服', contract: 'PC-2026-0042', period: '第 2 期', amount: 27166, trigger: '到货验收', terms: 30, invoice: 'FP-2026-1203', status: '待执行' },
  { no: 'FK-2026-0423', type: '框架协议', supplier: '成都文印', contract: 'FA-2026-0007', period: '第 5 批', amount: 88334, trigger: '批次到货', terms: 45, invoice: 'FP-2026-1205', status: '待审批' },
  { no: 'FK-2026-0418', type: '服务类', supplier: '精工设备', contract: 'PC-2026-0038', period: '第 2 期', amount: 8500, trigger: '考核通过', terms: 30, invoice: 'FP-2026-1102', status: '已付款' },
  { no: 'FK-2026-0416', type: '货物类', supplier: '精工设备', contract: 'PO-2026-0120', period: '全额', amount: 34000, trigger: '到货验收', terms: 30, invoice: 'FP-2026-1098', status: '已付款' },
] as const

export const executions = [
  { no: 'FK-2026-0418', payable: 8500, paid: 8500, thisTime: 8500, method: '银行转账', account: '****8821', serial: '20261120****8', date: '2026-11-20', operator: '王敏', status: '已登记' },
  { no: 'FK-2026-0417', payable: 28600, paid: 28600, thisTime: 28600, method: '银行转账', account: '****8821', serial: '20261118****4', date: '2026-11-18', operator: '王敏', status: '已登记' },
  { no: 'FK-2026-0416', payable: 34000, paid: 34000, thisTime: 34000, method: '承兑汇票', account: '****6612', serial: '20261115****7', date: '2026-11-15', operator: '赵敏', status: '已登记' },
  { no: 'FK-2026-0421', payable: 8500, paid: 0, thisTime: null, method: null, account: null, serial: null, date: null, operator: '王敏', status: '待执行', overdue: true },
  { no: 'FK-2026-0422', payable: 27166, paid: 0, thisTime: null, method: null, account: null, serial: null, date: null, operator: '王敏', status: '待审批' },
] as const

export const ourAccounts = [
  { label: '基本户', tail: '****8821' },
  { label: '票据户', tail: '****6612' },
] as const

// 付款完成后的只读回填（来源：财务管理，不在本模块生成）
export const voucherRef = { no: '记-2026-1132', source: '财务管理', readonly: true } as const

export const approvals = { submit: 'SP-2026-0049', settle: 'SP-2026-0051' } as const

export const reconciliation = {
  period: '2026-11',
  supplier: '精工设备服务部',
  items: [
    { no: 'JS-2026-0009', memo: '第 3 期服务结算（扣款后）', amount: 8500, date: '2026-11-26' },
    { no: 'FK-2026-0418', memo: '第 2 期服务付款', amount: 8500, date: '2026-11-20' },
    { no: 'PO-2026-0120', memo: '备件到货验收', amount: 8500, date: '2026-11-15' },
  ],
  total: 25500,
  diff: 0,
} as const
/* ── 付款工作台（v-15 新建付款申请 · #pmMask）口径，与原型一致，不得自造 ── */

export type PayKind = 'svc' | 'goods' | 'fa'

export interface PayPeriod { p: string; due: number; ded: number; inv: string; src: string; st: '已付' | '已申请' | '未申请' }

export const payContracts: Record<string, { sup: string; typ: PayKind; term: number; trigger: string; basis: string; amount: number; periods: PayPeriod[] }> = {
  'PC-2026-0038': { sup: '精工设备服务部', typ: 'svc', term: 30, trigger: '考核通过', basis: '服务结算单', amount: 36000, periods: [
    { p: '第 1 期（2026 Q1）', due: 9000, ded: 0, inv: 'FP-2026-1098', src: 'JS-2026-0007', st: '已付' },
    { p: '第 2 期（2026 Q2）', due: 9000, ded: 0, inv: 'FP-2026-1102', src: 'JS-2026-0008', st: '已付' },
    { p: '第 3 期（2026 Q3）', due: 9000, ded: 500, inv: 'FP-2026-1198', src: 'JS-2026-0009', st: '已申请' },
    { p: '第 4 期（2026 Q4）', due: 9000, ded: 0, inv: '', src: 'JS-2026-0011', st: '未申请' },
  ]},
  'PC-2026-0042': { sup: '卓越云服', typ: 'goods', term: 30, trigger: '到货验收', basis: '到货验收单', amount: 81500, periods: [
    { p: '首期 30%', due: 24450, ded: 0, inv: 'FP-2026-1177', src: 'YS-2026-0081', st: '已付' },
    { p: '第 2 期 50%', due: 27166, ded: 0, inv: 'FP-2026-1203', src: 'YS-2026-0088', st: '已申请' },
    { p: '尾款 10%', due: 8150, ded: 0, inv: '', src: '', st: '未申请' },
  ]},
  'FA-2026-0007': { sup: '成都文印', typ: 'fa', term: 45, trigger: '批次验收', basis: '批次验收单', amount: 120000, periods: [
    { p: '第 5 批', due: 88334, ded: 0, inv: 'FP-2026-1205', src: 'YS-2026-0085', st: '已申请' },
    { p: '第 6 批', due: 33500, ded: 0, inv: '', src: 'YS-2026-0092', st: '未申请' },
  ]},
  'PC-2026-0022': { sup: '四季园林', typ: 'svc', term: 30, trigger: '考核通过', basis: '服务结算单', amount: 38400, periods: [
    { p: '第 9 期（2026-11）', due: 3200, ded: 0, inv: 'FP-2026-1211', src: 'JS-2026-0012', st: '未申请' },
  ]},
}

/** 供应商收款账户：只允许脱敏尾号进入 DOM（契约 21.6） */
export const payAccounts: Record<string, { bank: string; acct: string; short: string }> = {
  '精工设备服务部': { bank: '招商银行成都高新支行', acct: '****3186', short: '精工设备' },
  '卓越云服': { bank: '中国银行成都天府大道支行', acct: '****4402', short: '卓越云服' },
  '成都文印': { bank: '成都农商银行青羊支行', acct: '****7715', short: '成都文印' },
  '四季园林': { bank: '建设银行成都锦城支行', acct: '****2260', short: '四季园林' },
}

export const payFromAccounts = ['基本户 ****8821', '票据户 ****6612'] as const
export const payMethods = ['银行转账', '承兑汇票', '现金'] as const
export const payTerms = [30, 45, 60, 0] as const

/** 付款单号 = #fkBody 内 FK-2026- 最大流水 + 1 */
export const payNoRule = { prefix: 'FK-2026-', seed: 423, next: 'FK-2026-0424' } as const

/** 审批流加签门槛 */
export const payApproveEscalate = 50000 as const

/** 付款执行登记（v-15 页签 2）：登记即记账，字段口径见契约 23 */
export const payRegistry = [
  {
    key: '421', no: 'FK-2026-0421', sup: '精工设备服务部', ct: 'PC-2026-0038',
    period: '第 3 期（2026 Q3）', due: 8500, paid: 0,
    payee: '招商银行 ****3186', approvedAt: '2026-11-20', status: '待执行',
  },
  {
    key: '422', no: 'FK-2026-0422', sup: '卓越云服', ct: 'PC-2026-0042',
    period: '第 2 期', due: 27166, paid: 0,
    payee: '中国银行 ****4402', approvedAt: '2026-12-01', status: '待审批',
  },
] as const

/** 记账凭证规则：借应付 / 贷银行，代扣贷记其他应付款（契约 23.3–23.7） */
export const voucherRules = {
  debitPayable: { code: '2202.01', name: '应付账款—外部单位' },
  creditBank: [
    { code: '1002.01', name: '银行存款—基本户', account: '基本户 ****8821' },
    { code: '1002.02', name: '银行存款—票据户', account: '票据户 ****6612' },
  ],
  creditDeduction: { code: '2241.01', name: '其他应付款' },
  closedPeriods: ['2026-10'],
  openPeriods: ['2026-11', '2026-12'],
  attachments: 3,
  voucherNo: { prefix: '记-2026-', seed: 113 },
  maker: '王敏（采购执行）',
  checkers: ['李静（财务主管）', '周明（财务经理）'],
  poster: '系统自动过账',
} as const