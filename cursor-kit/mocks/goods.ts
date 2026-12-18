// 货物类固定样例（不得改动数值；跨屏一致）
export const purchaseRequests = [
  { no: 'PR-2026-0091', title: '绘图仪耗材及维保配件', type: '货物类', amount: 55200, status: '已审批' },
] as const

// v-11 货物订单台账（7 行，顺序与原型一致）
export const purchaseOrders = [
  { no: 'PO-2026-0132', item: '大幅面工程复印纸 A0', spec: '80g 卷装 · 20 箱', supplier: '成都文印耗材有限公司', contract: 'FA-2026-0007', amount: 28600, orderDate: '2026-11-12', dueDate: '2026-11-22', arrivedDate: '2026-11-22', progress: '2/3', status: '部分到货' },
  { no: 'PO-2026-0125', item: '绘图仪维修配件', spec: '进纸辊组件 · 2 套', supplier: '精工设备服务部', contract: 'PC-2026-0038', amount: 8400, orderDate: '2026-11-08', dueDate: '2026-11-18', arrivedDate: null, progress: '0/2', status: '逾期 3 天' },
  { no: 'PO-2026-0121', item: '图形工作站内存条', spec: '32G DDR5 · 8 条', supplier: '卓越云服', contract: 'PC-2026-0027', amount: 4600, orderDate: '2026-11-05', dueDate: '2026-11-15', arrivedDate: null, progress: '0/8', status: '逾期 8 天' },
  { no: 'PO-2026-0131', item: '结构计算工作站', spec: '塔式 32 核 128G · 2 台', supplier: '成都联创电子', contract: 'PC-2026-0027', amount: 54600, orderDate: '2026-11-20', dueDate: '2026-12-05', arrivedDate: null, progress: '0/2', status: '在途' },
  { no: 'PO-2026-0129', item: '防静电工作台 1.8m', spec: '双人位 · 1 张', supplier: '维海办公家具', contract: 'PC-2026-0019', amount: 3200, orderDate: '2026-11-18', dueDate: '2026-11-26', arrivedDate: '2026-11-26', progress: '1/1', status: '待验收' },
  { no: 'PO-2026-0127', item: '大幅面绘图纸', spec: '卷装 914mm · 10 卷', supplier: '成都文印耗材有限公司', contract: 'FA-2026-0007', amount: 12400, orderDate: '2026-11-15', dueDate: '2026-11-25', arrivedDate: '2026-11-24', progress: '3/5', status: '部分到货' },
  { no: 'PO-2026-0134', item: '审图软件年度授权', spec: '50 节点 · 1 套', supplier: '卓越云服', contract: 'PC-2026-0042', amount: 81500, orderDate: '2026-12-01', dueDate: '2026-12-05', arrivedDate: null, progress: '0/1', status: '待发货' },
] as const

// 新建订单：按合同带出的默认供应商 / 付款方式 / 明细（键 = 合同号，唯一真源）
export const orderTemplates = {
  'FA-2026-0007': { supplier: '成都文印耗材有限公司', pay: '月结 30 天', rows: [{ name: '大幅面工程复印纸 A0', spec: '80g 卷装 · 914mm', unit: '箱', qty: 20, price: 1430, tax: '13%' }] },
  'PC-2026-0027': { supplier: '成都联创电子', pay: '分期（3:4:3）', rows: [{ name: '结构计算工作站', spec: '塔式 32 核 · 128G · 2TB', unit: '台', qty: 2, price: 27300, tax: '13%' }] },
  'PC-2026-0042': { supplier: '卓越云服', pay: '验收后一次付清', rows: [{ name: '审图软件年度授权', spec: '50 节点 · 1 年', unit: '套', qty: 1, price: 81500, tax: '6%' }] },
  'PC-2026-0038': { supplier: '精工设备服务部', pay: '季度结算', rows: [{ name: '绘图仪进纸辊组件', spec: '原厂配件 · 含安装', unit: '套', qty: 2, price: 4200, tax: '13%' }] },
  'PC-2026-0019': { supplier: '维海办公家具', pay: '分期（3:4:3）', rows: [{ name: '防静电工作台 1.8m', spec: '双人位 · 含接地', unit: '张', qty: 1, price: 3200, tax: '13%' }] },
  'PC-2026-0022': { supplier: '四季园林', pay: '按季', rows: [{ name: '绿植养护物料', spec: '营养土 · 花盆 · 药剂', unit: '批', qty: 1, price: 2400, tax: '6%' }] },
} as const

// 新建订单：交货与收货默认值
export const orderDefaults = {
  place: '成都市高新区天府大道北段 1700 号 12F 物资库',
  receiver: '王敏',
  phone: '138****6621',
  transport: '供应商送货上门',
  inspection: '数量 + 外观 + 参数（默认）',
  invoice: '增值税专用发票 13%',
  docs: '合同复印件 · 送货单 · 合格证 · 保修卡',
} as const

// 三单匹配样本：数量一致、金额差异 2.4% 超容差 ±1%
export const threeWayMatch = {
  invoiceNo: 'FP-2026-1206',
  supplier: '成都文印',
  orderNo: 'PO-2026-0125',
  contractNo: 'PC-2026-0038',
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
