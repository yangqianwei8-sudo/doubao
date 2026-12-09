// 服务类固定样例（不得改动数值；跨屏一致）
export const serviceContract = {
  no: 'PC-2026-0038',
  name: '绘图仪年度维保服务合同',
  supplier: '精工设备服务部',
  orderNo: 'SO-2026-0031',
  amount: 36000,
  quarterAmount: 9000,
  period: '2026-01-01 至 2026-12-31',
  sla: { response: '4h', onsite: '24h', repair: '48h' },
  quarter: '2026 Q3',
  settled: 17000,
  dueThisQuarter: 9000,
  deduction: 500,
  actualPayable: 8500,
} as const

export const dispatches = [
  { no: 'DS-2026-0052', so: 'SO-2026-0031', type: '故障处理', dispatchedAt: '2026-11-18 09:20', require: '4h', actual: '8h', engineer: '陈明', result: '已修复（超时 4h）', status: '响应超时', overdue: true },
  { no: 'DS-2026-0051', so: 'SO-2026-0031', type: '预防性保养', dispatchedAt: '2026-10-15 08:40', require: '24h', actual: '2.5h', engineer: '陈明', result: '第 3 季保养完成', status: '已完成' },
  { no: 'DS-2026-0049', so: 'SO-2026-0028', type: '预防性保养', dispatchedAt: '2026-09-28 09:00', require: '24h', actual: '6h', engineer: '王强', result: '绿植更换 12 盆', status: '已完成' },
  { no: 'DS-2026-0046', so: 'SO-2026-0031', type: '紧急到场', dispatchedAt: '2026-09-12 16:10', require: '4h', actual: '3.2h', engineer: '陈明', result: '进纸组件复位', status: '已完成' },
  { no: 'DS-2026-0044', so: 'SO-2026-0028', type: '故障处理', dispatchedAt: '2026-08-30 10:00', require: '24h', actual: '22h', engineer: '王强', result: '灌溉管路更换', status: '已完成' },
] as const

export const confirmations = [
  { no: 'QR-2026-0012', contract: 'PC-2026-0038', period: '2026 Q3', planTimes: 1, actualTimes: 1, summary: '第 3 季预防性保养 1 次、故障处理 1 次', confirmer: '王敏', date: '2026-10-08', status: '待确认', selected: true },
  { no: 'QR-2026-0009', contract: 'PC-2026-0038', period: '2026 Q2', planTimes: 1, actualTimes: 1, summary: '第 2 季预防性保养 1 次', confirmer: '王敏', date: '2026-07-05', status: '已确认' },
  { no: 'QR-2026-0006', contract: 'PC-2026-0031', period: '2026 Q1', planTimes: 2, actualTimes: 2, summary: '空调保养 2 次', confirmer: '赵敏', date: '2026-07-02', status: '已确认' },
  { no: 'QR-2026-0004', contract: 'PC-2026-0022', period: '2026 Q3', planTimes: 3, actualTimes: 2, summary: '绿植月度养护，缺 1 次', confirmer: '周敏', date: '2026-10-02', status: '部分通过' },
] as const

export const appraisals = [
  { no: 'KH-2026-0009', supplier: '精工设备服务部', period: '2026 Q3', slaResponse: 1.0, slaOnsite: 0.8, slaRepair: 1.0, satisfaction: 4.3, deduction: 500, score: 4.3, status: '待提交', conclusion: '基本合格' },
  { no: 'KH-2026-0006', supplier: '精工设备服务部', period: '2026 Q2', slaResponse: 1.0, slaOnsite: 1.0, slaRepair: 1.0, satisfaction: 4.6, deduction: 0, score: 4.6, status: '已生效' },
  { no: 'KH-2026-0004', supplier: '恒达机电工程', period: '2026 Q2', slaResponse: 0.92, slaOnsite: 1.0, slaRepair: 1.0, satisfaction: 4.0, deduction: 0, score: 4.1, status: '已生效' },
  { no: 'KH-2026-0002', supplier: '四季园林', period: '2026 Q2', slaResponse: 1.0, slaOnsite: 1.0, slaRepair: 1.0, satisfaction: 3.8, deduction: 0, score: 3.9, status: '已生效' },
] as const

export const settlement = {
  no: 'JS-2026-0009',
  contract: 'PC-2026-0038',
  period: '2026 Q3',
  confirmationNo: 'QR-2026-0012',
  appraisalNo: 'KH-2026-0009',
  due: 9000,
  deduction: 500,
  actual: 8500,
  invoiceNo: 'FP-2026-1198',
  invoiceAmount: 8500,
  diff: 0,
  result: '匹配通过',
  attachments: ['服务报告.pdf', '考核表 KH-2026-0009.pdf', '发票 FP-2026-1198.pdf'],
} as const

export const deductionRules = { perTimeout: 500, maxRatioPerPeriod: 0.2 } as const