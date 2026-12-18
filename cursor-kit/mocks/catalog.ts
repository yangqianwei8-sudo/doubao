// 采购分类与目录固定样例（采购对象唯一来源，不得改动数值；跨屏一致）
// 编码 = 大类2位-一级2位-二级2位-流水3位；层级固定 3 级

export type CatalogKind = 'goods' | 'service'
export type CatalogStatus = 'active' | 'off'

export const catalogTree = [
  { code: 'WL', name: '货物类', count: 112, children: [
    { code: 'WL-01', name: '办公设备', count: 46, children: [
      { code: 'WL-01-02', name: '计算机设备', count: 18 },
      { code: 'WL-01-03', name: '机房设施', count: 12 },
      { code: 'WL-01-04', name: '设备配件', count: 16 },
    ] },
    { code: 'WL-02', name: '办公耗材', count: 38, children: [
      { code: 'WL-02-01', name: '纸张耗材', count: 14 },
      { code: 'WL-02-02', name: '打印耗材', count: 17 },
      { code: 'WL-02-03', name: '文具用品', count: 7 },
    ] },
    { code: 'WL-03', name: '办公家具', count: 16, children: [] },
    { code: 'WL-04', name: '劳保用品', count: 12, children: [] },
  ] },
  { code: 'FW', name: '服务类', count: 44, children: [
    { code: 'FW-01', name: '设备维保', count: 14, children: [
      { code: 'FW-01-01', name: '办公设备维保', count: 8 },
      { code: 'FW-01-02', name: '机电空调维保', count: 6 },
    ] },
    { code: 'FW-02', name: '软件与信息服务', count: 12, children: [] },
    { code: 'FW-03', name: '后勤服务', count: 10, children: [] },
    { code: 'FW-04', name: '专业咨询', count: 8, children: [] },
  ] },
] as const

// 目录条目：任一采购单据的品名 / 规格 / 单位 / 参考单价只能取这里
export const catalogItems = [
  { code: 'WL-01-02-003', name: '结构计算工作站', spec: '塔式 32 核 128G', unit: '台', price: 26000, used: 3, status: 'active', budget: '设备购置费', asset: true },
  { code: 'WL-01-02-007', name: '图形工作站（单路）', spec: '16 核 64G', unit: '台', price: 18600, used: 1, status: 'active', budget: '设备购置费', asset: true },
  { code: 'WL-01-02-011', name: '显示器 27 寸 4K', spec: 'IPS 3840×2160', unit: '台', price: 2480, used: 6, status: 'active', budget: '设备购置费', asset: true },
  { code: 'WL-01-02-014', name: '移动图形工作站', spec: '15.6 寸 16 核 32G', unit: '台', price: 21500, used: 0, status: 'active', budget: '设备购置费', asset: true },
  { code: 'WL-01-02-018', name: '绘图仪控制终端', spec: '8 核 16G 双网口', unit: '台', price: 9800, used: 1, status: 'off', budget: '设备购置费', asset: true },
  { code: 'WL-01-02-021', name: '不间断电源 3kVA', spec: '在线式 2h 备电', unit: '台', price: 5200, used: 2, status: 'active', budget: '设备购置费', asset: true },
  { code: 'WL-01-03-011', name: '防静电工作台', spec: '1.8m 双人', unit: '张', price: 3200, used: 1, status: 'active', budget: '设备购置费', asset: true },
  { code: 'WL-01-04-007', name: '绘图仪进纸辊', spec: '适配 HP T1700', unit: '套', price: 1400, used: 2, status: 'active', budget: '办公耗材', asset: false },
  { code: 'WL-02-01-004', name: '复印纸 A0', spec: '100g 500 张/包', unit: '箱', price: 260, used: 12, status: 'active', budget: '办公耗材', asset: false },
  { code: 'FW-01-02-001', name: '绘图仪年度维保', spec: '全年 4 次巡检 · 响应 4h / 到场 24h / 修复 48h', unit: '年', price: 36000, used: 1, status: 'active', budget: '维保服务', asset: false },
] as const

// 采购需求申请 PR-2026-0091 的明细（全部来自目录，金额不可手填）
export const requestLines = [
  { code: 'WL-01-02-003', name: '结构计算工作站', spec: '塔式 32 核 128G', unit: '台', price: 26000, qty: 2, subtotal: 52000 },
  { code: 'WL-01-03-011', name: '防静电工作台', spec: '1.8m 双人', unit: '张', price: 3200, qty: 1, subtotal: 3200 },
] as const

// 新增与变更申请（单号 CL-2026-00xx）
export const catalogChanges = [
  { no: 'CL-2026-0021', type: '新增', name: '结构计算工作站（64 核）', spec: '64 核 256G / ￥42,000', dept: '结构设计二所', submitter: '李强', status: '待审批' },
  { no: 'CL-2026-0020', type: '新增', name: '实验室级 3D 打印服务', spec: '按件 / ￥800', dept: '研发中心', submitter: '周敏', status: '待审批' },
  { no: 'CL-2026-0019', type: '变更', name: '复印纸 A0', spec: '80g → 100g / ￥260', dept: '行政管理部', submitter: '王敏', status: '待审批' },
  { no: 'CL-2026-0018', type: '停用', name: '传真机', spec: '已由 OA 与电子签替代', dept: '行政管理部', submitter: '王敏', status: '已通过' },
  { no: 'CL-2026-0017', type: '新增', name: '空调维保（多联机）', spec: '按年 / ￥18,000', dept: '行政管理部', submitter: '陈立', status: '已驳回' },
] as const

// 变更前后对比（CL-2026-0019）
export const changeDiff = [
  { field: '条目名称', before: '复印纸 A0', after: '复印纸 A0', changed: false },
  { field: '规格型号', before: 'A0 80g 500 张/包', after: 'A0 100g 500 张/包', changed: true },
  { field: '参考单价', before: '￥240', after: '￥260', changed: true },
  { field: '默认预算科目', before: '办公耗材', after: '办公耗材', changed: false },
] as const

export const catalogKpi = {
  goodsItems: 112,
  goodsOff: 7,
  serviceItems: 44,
  serviceOff: 2,
  inCatalogRate: 0.96,
  offCatalogRequests: 2,
  lastPublishedAt: '2026-11-20',
} as const

export const catalogRules = {
  codePattern: '大类2位-一级2位-二级2位-流水3位',
  majorCodes: { WL: '货物类', FW: '服务类' },
  levels: 3,
  units: ['台', '套', '张', '箱', '年', '次', '人天'],
  approveChain: ['采购主管审核', '系统管理员发布'],
  priceAdjustThreshold: 0.1,
  engine: 'SP-2026-0051',
} as const
