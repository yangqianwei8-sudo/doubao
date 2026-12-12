// v-12 到货验收与入库 · 演示数据（原型口径，与 #v-12 台账、#grMask 工作台一致）
export interface ReceiptItem {
  name: string;
  spec: string;
  ord: number;      // 订单数量
  arr: number;      // 已到货
  unit: string;
  price: number;    // 单价
  ok: boolean;      // 行质检结论
}

export interface PurchaseOrder {
  no: string;
  sup: string;
  title: string;
  due: string;      // 约定到货
  batch: string;    // 默认批次
  logi: string;     // 承运与运单
  items: ReceiptItem[];
  hist?: { b: string; d: string; q: number; g: number; bad: number; deal: string; rk: string }[];
}

export const purchaseOrders: Record<string, PurchaseOrder> = {
  'PO-2026-0125': {
    no: 'PO-2026-0125', sup: '精工设备服务部', title: '绘图仪维修配件',
    due: '2026-11-18', batch: '首次到货', logi: '顺丰速运 · SF7482910365',
    items: [
      { name: '进纸辊组件', spec: 'IR-4500', ord: 2, arr: 0, unit: '套', price: 1850, ok: false },
      { name: '定影组件',   spec: 'FX-3300', ord: 1, arr: 0, unit: '套', price: 3200, ok: true }
    ]
  },
  'PO-2026-0121': {
    no: 'PO-2026-0121', sup: '卓越云服', title: '图形工作站内存条',
    due: '2026-11-15', batch: '首次到货', logi: '京东物流 · JD5520188447',
    items: [{ name: '内存条 32G DDR5', spec: 'DDR5-5600', ord: 8, arr: 0, unit: '条', price: 760, ok: true }]
  },
  'PO-2026-0131': {
    no: 'PO-2026-0131', sup: '成都联创电子', title: '结构计算工作站',
    due: '2026-12-05', batch: '首次到货', logi: '德邦物流 · DB9013772506',
    items: [{ name: '塔式工作站', spec: '32C/128G/2T', ord: 2, arr: 0, unit: '台', price: 26800, ok: true }]
  },
  'PO-2026-0127': {
    no: 'PO-2026-0127', sup: '成都文印耗材有限公司', title: '大幅面绘图纸',
    due: '2026-11-25', batch: '第 2 批', logi: '自送',
    items: [{ name: '绘图纸 914mm', spec: '卷装 50m', ord: 10, arr: 3, unit: '卷', price: 186, ok: true }],
    hist: [{ b: '第 1 批', d: '2026-11-24', q: 3, g: 3, bad: 0, deal: '—', rk: 'RK-2026-0090' }]
  },
  'PO-2026-0134': {
    no: 'PO-2026-0134', sup: '卓越云服', title: '审图软件年度授权',
    due: '2026-12-05', batch: '首次到货', logi: '电子交付',
    items: [{ name: '软件授权 50 节点', spec: '年度', ord: 1, arr: 0, unit: '套', price: 96000, ok: true }]
  }
};

/** 随货单据（必选 3 项，发票不计入必选） */
export const receiptDocs = ['送货单', '装箱单', '合格证', '发票'] as const;
export const requiredDocs = 3;

/** 验收结论推导 */
export function receiptResult(good: number, bad: number): '合格' | '部分合格' | '不合格' {
  if (bad === 0) return '合格';
  if (good === 0) return '不合格';
  return '部分合格';
}

/** 到货率 = (前序已到 + 本次) ÷ 订单数量 */
export function arrivalRate(items: ReceiptItem[], got: number[]): number {
  const ord = items.reduce((s, i) => s + i.ord, 0);
  const all = items.reduce((s, i, k) => s + i.arr + (got[k] || 0), 0);
  return ord ? Math.round(all / ord * 100) : 0;
}

// 单号
export const receiptNewNo = 'GR-2026-0043';
export const receiptStockNo = 'RK-2026-0094';
