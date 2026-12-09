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