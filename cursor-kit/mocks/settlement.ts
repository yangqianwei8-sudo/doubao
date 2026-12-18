// v-21 采购结算单 · 演示数据（原型口径，与 #slBody 台账一致）
export type SettleType = 'svc' | 'goods' | 'fa';

export interface SettlePeriod {
  p: string;          // 期次名称（下拉文案）
  short: string;      // 台账短名（Q4 / 尾款 / 第 6 批）
  range: string;      // 结算期间
  basis: string;      // 依据单号 QR-xxxx / YS-xxxx
  conf: string;       // 依据确认日期
  due: number;        // 应结金额
  q1?: number;        // 质量扣款
  q2?: number;        // 考核扣款
  q3?: number;        // 其他扣减
  inv: string;        // 发票号，空 = 未开票
  st: '未结算' | '审批中' | '已结算' | '差异待处理';
}

export interface SettleContract {
  sup: string; short: string; typ: SettleType; amount: number; items: SettlePeriod[];
}

export const settleContracts: Record<string, SettleContract> = {
  'PC-2026-0038': { sup: '精工设备服务部', short: '精工设备', typ: 'svc', amount: 36000, items: [
    { p: '第 4 期（2026 Q4）', short: 'Q4', range: '2026-10-01 至 12-31', basis: 'QR-2026-0015', conf: '2026-12-05', due: 9000, q2: 0, inv: '', st: '未结算' },
    { p: '第 3 期（2026 Q3）', short: 'Q3', range: '2026-07-01 至 09-30', basis: 'QR-2026-0012', conf: '2026-09-28', due: 9000, q2: 500, inv: 'FP-2026-1198', st: '审批中' },
    { p: '第 2 期（2026 Q2）', short: 'Q2', range: '2026-04-01 至 06-30', basis: 'QR-2026-0009', conf: '2026-06-26', due: 9000, q2: 0, inv: 'FP-2026-1102', st: '已结算' },
    { p: '第 1 期（2026 Q1）', short: 'Q1', range: '2026-01-01 至 03-31', basis: 'QR-2026-0002', conf: '2026-03-27', due: 9000, q2: 0, inv: 'FP-2026-1098', st: '已结算' }
  ]},
  'PC-2026-0042': { sup: '卓越云服', short: '卓越云服', typ: 'goods', amount: 81500, items: [
    { p: '尾款 10%', short: '尾款', range: '2026-11-01 至 11-30', basis: 'YS-2026-0044', conf: '2026-12-08', due: 8150, q1: 0, inv: '', st: '未结算' },
    { p: '第 2 期 验收 60%', short: '第 2 期', range: '2026-09-01 至 09-30', basis: 'YS-2026-0031', conf: '2026-09-24', due: 27166, q1: 0, inv: 'FP-2026-1203', st: '审批中' },
    { p: '首期 签约 30%', short: '首期', range: '2026-06-01 至 06-30', basis: 'YS-2026-0025', conf: '2026-06-18', due: 24450, q1: 0, inv: 'FP-2026-1177', st: '已结算' }
  ]},
  'FA-2026-0007': { sup: '成都文印', short: '成都文印', typ: 'fa', amount: 120000, items: [
    { p: '第 6 批', short: '第 6 批', range: '2026-11-15 至 12-10', basis: 'YS-2026-0041', conf: '2026-12-09', due: 33500, q1: 0, inv: '', st: '未结算' },
    { p: '第 5 批', short: '第 5 批', range: '2026-10-01 至 11-14', basis: 'YS-2026-0028', conf: '2026-11-12', due: 88334, q1: 0, inv: 'FP-2026-1205', st: '已结算' }
  ]},
  'PC-2026-0022': { sup: '四季园林', short: '四季园林', typ: 'svc', amount: 38400, items: [
    { p: '第 9 期（2026-11）', short: '2026-11', range: '2026-11-01 至 11-30', basis: 'QR-2026-0004', conf: '2026-11-28', due: 3200, q2: 100, inv: 'FP-2026-1211', st: '差异待处理' }
  ]}
};

export const settleTypes = {
  svc:   { n: '服务结算',   s: '服务', c: 'svc',   rate: '6',  trigger: '服务确认单 + 季度考核' },
  goods: { n: '货物结算',   s: '货物', c: 'goods', rate: '13', trigger: '到货验收单（三单）' },
  fa:    { n: '框架批次结算', s: '框架', c: 'fa',   rate: '13', trigger: '批次验收单' }
} as const;

export const settleRules = {
  tolerance: 0.01,      // 发票与实结差额容差 ±1%（最小 ￥1）
  deductionCap: 0.2,    // 扣款上限 = 应结 20%
  taxOptions: ['13', '9', '6', '3', '0'],
  noPrefix: 'JS-2026-',
  approveEscalate: 50000
};

export const settleNoRule = '默认 = #slBody 中 JS-2026- 最大流水 + 1（当前 JS-2026-0013），刷新后重算';

export const settleApproveEscalate = '≥￥50,000 在第 3 节点「财务结算确认」加签总经理，不新增节点';