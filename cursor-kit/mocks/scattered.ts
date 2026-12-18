// v-22 零星采购（非合同通道）· 演示数据（与 #v-22 台账、#xcMask 工作台同源）
export type ScatterPay = '对公转账' | '员工垫付' | '备用金';
export type ScatterInv = '专票' | '普票' | '无票';
export type ScatterStatus = '审批中' | '待归集' | '已归集';

export interface ScatterItem {
  name: string;
  spec: string;
  qty: number;
  unit: string;
  price: number;
}

export interface ScatterDoc {
  no: string;
  date: string;
  dept: string;
  use: string;
  cat: string;
  sup: string;
  approved: boolean;      // 供应商是否准入
  amount: number;
  subject: string;
  pay: ScatterPay;
  inv: ScatterInv;
  st: ScatterStatus;
}

/** 门槛：单笔上限 / 月度同供应商累计 / 同用途 30 天频次 */
export const SCATTER_CAP = 5000;
export const SCATTER_MONTH_CAP = 20000;
export const SCATTER_FREQ_CAP = 3;

/** 本月零星采购额分母（用于「占采购额」百分比） */
export const SCATTER_MONTH_BASE = 252000;

export const subjectBalance: Record<string, number> = {
  办公费: 21400,
  设计外包费: 8800,
  业务招待费: 12000,
  项目直接费: 46000,
  投标费: 6000,
  招聘费: 9400
};

/** 本月各供应商已发生零星金额（拆单识别用） */
export const monthSupUsed: Record<string, number> = {
  '成都文印耗材有限公司（框架准入）': 8340,
  '京东自营（电商平台）': 1260,
  '成都快印图文有限公司（未准入）': 21600,
  '伊藤洋华堂（未准入）': 0,
  '恒达机电工程有限公司（准入）': 600,
  '其他 · 手工录入': 0
};

export const scatterDocs: ScatterDoc[] = [
  { no: 'XC-2026-0038', date: '2026-12-12', dept: '行政管理部', use: '打印耗材补充（A3 相纸 2 包）', cat: '办公耗材', sup: '成都文印耗材', approved: true, amount: 1860, subject: '办公费', pay: '对公转账', inv: '专票', st: '审批中' },
  { no: 'XC-2026-0037', date: '2026-12-11', dept: '建筑设计一所', use: '效果图外委打印 12 张 A1', cat: '外委打印', sup: '成都快印图文', approved: false, amount: 960, subject: '设计外包费', pay: '员工垫付', inv: '普票', st: '待归集' },
  { no: 'XC-2026-0036', date: '2026-12-10', dept: '结构设计二所', use: '会议白板笔 / 便签补充', cat: '办公用品', sup: '京东自营', approved: true, amount: 268, subject: '办公费', pay: '员工垫付', inv: '普票', st: '待归集' },
  { no: 'XC-2026-0035', date: '2026-12-09', dept: '总经理办公室', use: '客户来访茶歇', cat: '招待用品', sup: '伊藤洋华堂', approved: false, amount: 420, subject: '业务招待费', pay: '备用金', inv: '普票', st: '待归集' },
  { no: 'XC-2026-0034', date: '2026-12-08', dept: '机电设计所', use: '现场踏勘租用测距仪 2 天', cat: '零星租赁', sup: '恒达机电', approved: true, amount: 600, subject: '项目直接费', pay: '对公转账', inv: '专票', st: '待归集' },
  { no: 'XC-2026-0033', date: '2026-12-05', dept: '行政管理部', use: '打印机硒鼓 ×2', cat: '办公耗材', sup: '成都文印耗材', approved: true, amount: 1120, subject: '办公费', pay: '对公转账', inv: '专票', st: '已归集' },
  { no: 'XC-2026-0032', date: '2026-12-04', dept: '建筑设计二所', use: '投标文件装订 3 套', cat: '外委打印', sup: '成都快印图文', approved: false, amount: 540, subject: '投标费', pay: '员工垫付', inv: '普票', st: '已归集' },
  { no: 'XC-2026-0031', date: '2026-12-03', dept: '人力资源管理部', use: '招聘会展位物料', cat: '市场物料', sup: '成都广告制作', approved: false, amount: 780, subject: '招聘费', pay: '备用金', inv: '普票', st: '已归集' }
];

/** 月度归集单 */
export interface ScatterPool {
  no: string;
  period: string;
  cnt: number;
  amt: number;
  sup: number;
  st: '待生成' | '已生成' | '已付款';
  pay: string | null;
}

export const scatterPools: ScatterPool[] = [
  { no: 'HJ-2026-12', period: '2026-12', cnt: 4, amt: 2248, sup: 4, st: '待生成', pay: null },
  { no: 'HJ-2026-11', period: '2026-11', cnt: 11, amt: 15680, sup: 7, st: '已付款', pay: 'GJ-2026-1108' },
  { no: 'HJ-2026-10', period: '2026-10', cnt: 9, amt: 12940, sup: 6, st: '已付款', pay: 'GJ-2026-1015' }
];

/** 拆单预警 */
export interface ScatterWarn {
  obj: string;
  rule: string;
  cnt: number;
  amt: number;
  cap: string;
  over: string;
  advice: string;
}

export const scatterWarns: ScatterWarn[] = [
  { obj: '成都快印图文有限公司', rule: '月度同供应商累计', cnt: 4, amt: 21600, cap: '￥20,000', over: '￥1,600', advice: '签年度框架或转询价' },
  { obj: '行政管理部 · 办公耗材', rule: '同用途 30 天频次', cnt: 4, amt: 3240, cap: '3 次', over: '+1 次', advice: '走 FA-2026-0007 批次下单' },
  { obj: '建筑设计一所 · 外委打印', rule: '频次观察项', cnt: 3, amt: 2040, cap: '3 次', over: '0', advice: '纳入年度框架统筹' }
];

export function itemAmount(it: ScatterItem): number {
  return it.qty * it.price;
}

export function scatterTotal(items: ScatterItem[]): number {
  return items.reduce((s, it) => s + itemAmount(it), 0);
}

export function scatterSum(docs: ScatterDoc[]): number {
  return docs.reduce((s, d) => s + d.amount, 0);
}

/** 占本月采购额百分比（保留 1 位） */
export function scatterPct(amount: number): number {
  return Number((amount / SCATTER_MONTH_BASE * 100).toFixed(1));
}

/** 拆单判定：返回触发的规则名，空数组即通过 */
export function scatterWarnOf(sup: string, amount: number, otherUseCount = 0): string[] {
  const hit: string[] = [];
  if ((monthSupUsed[sup] || 0) + amount > SCATTER_MONTH_CAP) hit.push('月度同供应商累计');
  if (otherUseCount + 1 > SCATTER_FREQ_CAP) hit.push('同用途 30 天频次');
  return hit;
}

export const scatterNewNo = 'XC-2026-0039';
export const scatterPoolNo = 'HJ-2026-12';
