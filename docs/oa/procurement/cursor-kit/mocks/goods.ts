// 货物类固定样例（不得改动数值；跨屏一致）
export const purchaseRequests = [
  { no: 'PR-2026-0091', title: '绘图仪耗材及维保配件', type: '货物类', amount: 55200, status: '已审批' },
] as const

export const purchaseOrders = [
  { no: 'PO-2026-0132', item: '复印纸 A0', amount: 28600, contract: 'PC-2026-0042', status: '部分到货' },
  { no: 'PO-2026-0125', item: '绘图仪配件', amount: 8400, contract: 'PC-2026-0038', status: '退货' },
] as const

// 三单匹配样本：数量一致、金额差异 2.4% 超容差 ±1%
export const threeWayMatch = {
  invoiceNo: 'FP-2026-1206',
  supplier: '成都文印',
  orderNo: 'PO-2026-0132',
  contractNo: 'PC-2026-0042',
  order: { amount: 8400, qty: 2, tax: 966 },
  receipt: { amount: 8400, qty: 2, tax: 966 },
  invoice: { amount: 8600, qty: 2, tax: 990 },
  diffAmount: 200,
  diffRate: 0.024,
  tolerance: 0.01,
  result: '金额差异',
} as const

export const contracts = [
  { no: 'PC-2026-0042', name: '审图软件年度授权', amount: 81500, plan: [24450, 27166, 8150] },
] as const

export const frameworkAgreements = [
  { no: 'FA-2026-0007', supplier: '成都文印', quota: 120000, usedRate: 0.46 },
] as const