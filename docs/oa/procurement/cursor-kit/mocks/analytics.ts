// 分析页固定口径
export const yearSummary = {
  total: 742000,
  goods: 504000,
  service: 238000,
  goodsRatio: 0.68,
  serviceRatio: 0.32,
  budgetExecution: 0.58,
  savingRate: 0.042,
  savingAmount: 31200,
  avgCycleDays: 6.8,
  slaRate: 0.92,
  avgScore: 4.3,
} as const

export const byCategory = [
  { name: '办公耗材', type: '货物类', orders: 18, amount: 186000, ratio: 0.251, yoy: 0.082 },
  { name: 'IT 设备与耗材', type: '货物类', orders: 12, amount: 264000, ratio: 0.356, yoy: 0.124 },
  { name: '其他货物（家具/工装）', type: '货物类', orders: 4, amount: 54000, ratio: 0.073, yoy: -0.012 },
  { name: '维保与技术服务', type: '服务类', orders: 9, amount: 176000, ratio: 0.237, yoy: -0.031 },
  { name: '设计与咨询', type: '服务类', orders: 5, amount: 62000, ratio: 0.083, yoy: 0.056 },
] as const

export const byDepartment = [
  { dept: '行政管理部', orders: 22, amount: 264000, ratio: 0.356, execution: 0.58 },
  { dept: '技术管理部', orders: 14, amount: 186000, ratio: 0.251, execution: 0.62 },
  { dept: '设计一所', orders: 8, amount: 124000, ratio: 0.167, execution: 0.54 },
  { dept: '设计二所', orders: 6, amount: 98000, ratio: 0.132, execution: 0.49 },
  { dept: '财务部', orders: 3, amount: 70000, ratio: 0.094, execution: 0.41 },
] as const

export const months = [
  { month: '2026-06', goods: 62000, service: 18000, paid: 96000, exceptions: 1 },
  { month: '2026-07', goods: 78000, service: 9000, paid: 124000, exceptions: 0 },
  { month: '2026-08', goods: 54000, service: 12000, paid: 88000, exceptions: 2 },
  { month: '2026-09', goods: 96000, service: 36000, paid: 142000, exceptions: 1 },
  { month: '2026-10', goods: 88000, service: 9000, paid: 168000, exceptions: 0 },
  { month: '2026-11', goods: 126000, service: 54000, paid: 146000, exceptions: 2 },
] as const

export const suppliers = [
  { name: '精工设备服务部', category: '服务', orders: 12, amount: 86000, delivery: 0.96, quality: 0.98, exceptions: 1, score: 4.5, grade: 'A' },
  { name: '卓越云服', category: '货物', orders: 9, amount: 142800, delivery: 0.94, quality: 0.96, exceptions: 2, score: 4.2, grade: 'B' },
  { name: '成都文印耗材', category: '货物', orders: 18, amount: 186000, delivery: 0.98, quality: 0.92, exceptions: 1, score: 4.1, grade: 'B' },
  { name: '恒达机电工程', category: '服务', orders: 6, amount: 24000, delivery: 0.88, quality: 0.90, exceptions: 2, score: 3.8, grade: 'C' },
  { name: '四季园林', category: '服务', orders: 12, amount: 19200, delivery: 0.84, quality: 0.95, exceptions: 1, score: 3.7, grade: 'C' },
  { name: '华信办公家具', category: '货物', orders: 4, amount: 54000, delivery: 1.0, quality: 0.97, exceptions: 0, score: 4.6, grade: 'A' },
] as const