// v-08 询价比价与定标 · 演示数据（原型口径，与 #rfBody 台账、#bdBody 评分一致）
export type QuoteType = 'goods' | 'svc';
export type QuoteStatus = '评审中' | '待定标' | '未发起' | '已定标';

export interface QuoteRow {
  no: string;
  type: QuoteType;
  title: string;
  budget: number;
  inv: number;   // 邀请家数
  rep: number;   // 已报价家数
  due: string;   // 报价截止 YYYY-MM-DD HH:mm
  st: QuoteStatus;
  key: 'goods' | 'svc' | null; // 打开报价/比价页签的数据集
}

export interface BidRow {
  sup: string;
  price: number;      // 报价
  days: number;       // 交期（货物：天；服务：SLA 响应小时）
  pay: '月结' | '预付30' | '预付50';
  guard: number;      // 货物质保月数 / 服务团队人数
  cases: number;      // 同类案例数
}

// 权重默认（合计 100）
export const quoteWeights = { price: 50, deliver: 15, biz: 10, guard: 10, serve: 15 };
// 上会阈值（≥ 该金额必须加签总经理）
export const bidMeetThreshold = 50000;
// 付款条件系数
export const payFactor: Record<BidRow['pay'], number> = { '月结': 100, '预付30': 80, '预付50': 60 };

export const quoteLedger: QuoteRow[] = [
  { no: 'XJ-2026-0021', type: 'goods', title: '审图软件年度授权 · 50 节点', budget: 96000, inv: 3, rep: 3, due: '2026-11-26 18:00', st: '评审中', key: 'goods' },
  { no: 'XJ-2026-0022', type: 'svc', title: '办公区空调维保年度服务 · 季度 4 次', budget: 72000, inv: 3, rep: 3, due: '2026-11-30 18:00', st: '待定标', key: 'svc' },
  { no: 'XJ-2026-0023', type: 'goods', title: '大幅面工程复印纸 A0 · 20 箱', budget: 48000, inv: 4, rep: 0, due: '2026-12-03 18:00', st: '未发起', key: null }
];

// 货物：预算 96,000，qty 50 节点
export const bidsGoods: BidRow[] = [
  { sup: '成都智联软件', price: 86000, days: 21, pay: '月结', guard: 12, cases: 8 },
  { sup: '天启信息',     price: 92000, days: 30, pay: '预付30', guard: 24, cases: 6 },
  { sup: '卓越云服',     price: 81500, days: 15, pay: '月结', guard: 12, cases: 12 }
];

// 服务：预算 72,000，qty 1 年
export const bidsSvc: BidRow[] = [
  { sup: '恒达机电工程', price: 62000, days: 4, pay: '月结', guard: 5, cases: 9 },
  { sup: '精工设备服务部', price: 68000, days: 6, pay: '预付30', guard: 4, cases: 7 },
  { sup: '卓越云服',     price: 59800, days: 2, pay: '月结', guard: 6, cases: 12 }
];

// 供应商候选（暂停准入 disabled）
export const supCandidates: Record<QuoteType, { name: string; tag: string; ok: boolean }[]> = {
  goods: [
    { name: '成都智联软件', tag: '软件 · 在用', ok: true },
    { name: '天启信息', tag: '软件 · 在用', ok: true },
    { name: '卓越云服', tag: '云服务 · 在用', ok: true },
    { name: '精工设备服务部', tag: '设备维保 · 在用', ok: true },
    { name: '恒达机电工程', tag: '机电 · 暂停准入', ok: false }
  ],
  svc: [
    { name: '恒达机电工程', tag: '机电 · 在用', ok: true },
    { name: '精工设备服务部', tag: '设备维保 · 在用', ok: true },
    { name: '卓越云服', tag: '云服务 · 在用', ok: true },
    { name: '成都智联软件', tag: '软件 · 在用', ok: true },
    { name: '天启信息', tag: '软件 · 暂停准入', ok: false }
  ]
};

/** 综合评分：返回五维与总分，保留 1 位小数 */
export function scoreBids(rows: BidRow[], w = quoteWeights, type: QuoteType = 'goods') {
  const low = Math.min(...rows.map(r => r.price));
  const fast = Math.min(...rows.map(r => r.days));
  const maxCase = Math.max(...rows.map(r => r.cases));
  return rows.map(r => {
    const price = low / r.price * w.price;
    const deliver = fast / r.days * w.deliver;
    const biz = payFactor[r.pay] / 100 * w.biz;
    const cap = type === 'goods' ? 24 : 6; // 货物按 24 月、服务按 6 人封顶
    const guard = Math.min(r.guard / cap, 1) * w.guard;
    const serve = r.cases / maxCase * w.serve;
    const total = price + deliver + biz + guard + serve;
    return { ...r, price, deliver, biz, guard, serve, total: Math.round(total * 10) / 10 };
  }).sort((a, b) => b.total - a.total || a.price - b.price);
}

// 新建询价单提交后插入台账首行
export const quoteNewNo = 'XJ-2026-0024';
// 定标单号（提交后占用）
export const bidSpNo = 'SP-2026-0052';
