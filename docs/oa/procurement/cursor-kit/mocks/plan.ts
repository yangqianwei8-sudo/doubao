// v-05 采购计划与预算 · 演示数据（原型口径，与 #plBody 明细、右栏汇总一致）
export type PlanCat =
  | '设备购置费' | '办公耗材' | '软件与信息服务' | '维保服务'
  | '办公家具' | '车辆与差旅' | '框架协议额度';
export type PlanType = '货物类' | '服务类' | '框架协议';

export interface PlanCatMeta {
  type: PlanType;
  last: number;        // 上年（2026）预算
}

export interface PlanRow {
  cat: PlanCat;
  amt: number;         // 2027 年度计划金额
  q: [number, number, number, number]; // Q1–Q4，合计必须 = amt
}

export const planCats: Record<PlanCat, PlanCatMeta> = {
  '设备购置费':   { type: '货物类', last: 380000 },
  '办公耗材':     { type: '货物类', last: 180000 },
  '软件与信息服务': { type: '服务类', last: 260000 },
  '维保服务':     { type: '服务类', last: 120000 },
  '办公家具':     { type: '货物类', last: 90000 },
  '车辆与差旅':   { type: '服务类', last: 60000 },
  '框架协议额度': { type: '框架协议', last: 120000 }
};

// 2027 年度预算盘子（硬上限）
export const planCap = 1400000;
// 2026 年度预算合计（同比基准，等于 v-05 年度计划表 tfoot 的年度预算列）
export const planLastTotal = 1210000;

// 默认明细 3 行：合计 830,000，同比 -31.4%，占盘子 59.3%
export const planDefaultRows: PlanRow[] = [
  { cat: '设备购置费',   amt: 420000, q: [96000, 104000, 112000, 108000] },
  { cat: '软件与信息服务', amt: 280000, q: [70000, 70000, 70000, 70000] },
  { cat: '维保服务',     amt: 130000, q: [32500, 32500, 32500, 32500] }
];

// 计划状态与审批流
export const planFlow = [
  { t: '编制', who: '王敏', dept: '行政管理部' },
  { t: '预算复核', who: '李静', dept: '财务主管' },
  { t: '总经理批准', who: '杨乾维', dept: '≥￥1,000,000 加签' }
];

// 已提交计划（提交后回写 #plCard）
export const planSubmitted = {
  no: 'PL-2027-0001',
  year: 2027,
  type: '年度计划',
  fund: '自有资金',
  total: 830000,
  cats: 3,
  yoy: -0.314,
  st: '待批准' as '待批准' | '已批准' | '已退回'
};
