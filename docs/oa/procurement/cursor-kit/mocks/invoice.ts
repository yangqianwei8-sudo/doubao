// v-15 付款管理 · 发票页签（原 v-14 发票与结算匹配并入）· 演示数据
// 与 #invBody 台账 8 行、右栏「三单对照 / 匹配进度」、#pmKpiInv 同源
export type InvoiceKind = '货物' | '服务';
export type InvoiceMatchMode = '三单' | '四方';
export type InvoiceStatus = '已匹配' | '待匹配' | '差异待处理';

export interface InvoiceRow {
  no: string;              // FP-2026-11xx
  kind: InvoiceKind;
  sup: string;             // 供应商简称
  refNo: string;           // 货物=PO-…；服务=结算单 JS-…
  contractNo: string;      // 合同号（台账列内 mini 行）
  amount: number;          // 发票金额
  cmpAmount: number;       // 比对金额：货物=验收金额，服务=实结金额
  diff: number;            // 发票 - 比对
  mode: InvoiceMatchMode;
  date: string;
  st: InvoiceStatus;
}

/** 容差：金额 ±1%、数量 ±2%；服务要求实结 = 发票（差异必须为 0） */
export const INV_TOLERANCE = 0.01;
export const INV_QTY_TOLERANCE = 0.02;

export const invoiceRows: InvoiceRow[] = [
  { no: 'FP-2026-1198', kind: '服务', sup: '精工设备', refNo: 'JS-2026-0009', contractNo: 'PC-2026-0038', amount: 8500, cmpAmount: 8500, diff: 0, mode: '四方', date: '2026-11-19', st: '已匹配' },
  { no: 'FP-2026-1201', kind: '货物', sup: '成都文印', refNo: 'PO-2026-0132', contractNo: 'FA-2026-0007', amount: 28600, cmpAmount: 28600, diff: 0, mode: '三单', date: '2026-11-17', st: '已匹配' },
  { no: 'FP-2026-1202', kind: '货物', sup: '精工设备', refNo: 'PO-2026-0125', contractNo: 'PC-2026-0038', amount: 8600, cmpAmount: 8400, diff: 200, mode: '三单', date: '2026-11-20', st: '差异待处理' },
  { no: 'FP-2026-1203', kind: '货物', sup: '卓越云服', refNo: 'PO-2026-0126', contractNo: 'PC-2026-0042', amount: 27166, cmpAmount: 27166, diff: 0, mode: '三单', date: '2026-11-21', st: '待匹配' },
  { no: 'FP-2026-1205', kind: '货物', sup: '成都文印', refNo: 'PO-2026-0132', contractNo: 'FA-2026-0007', amount: 5720, cmpAmount: 5720, diff: 0, mode: '三单', date: '2026-11-22', st: '待匹配' },
  { no: 'FP-2026-1208', kind: '货物', sup: '恒达机电', refNo: 'PO-2026-0118', contractNo: 'PC-2026-0031', amount: 12000, cmpAmount: 12000, diff: 0, mode: '三单', date: '2026-10-28', st: '已匹配' },
  { no: 'FP-2026-1204', kind: '服务', sup: '四季园林', refNo: 'JS-2026-0003', contractNo: 'PC-2026-0022', amount: 3100, cmpAmount: 3200, diff: -100, mode: '四方', date: '2026-11-14', st: '差异待处理' },
  { no: 'FP-2026-1209', kind: '服务', sup: '精工设备', refNo: 'JS-2026-0011', contractNo: 'PC-2026-0038', amount: 8500, cmpAmount: 8500, diff: 0, mode: '四方', date: '2026-11-25', st: '待匹配' },
];

/** 选中行（右栏三单对照对象） */
export const invoiceFocus = 'FP-2026-1202';

/** 三单对照（FP-2026-1202） */
export const invoiceCmp = {
  no: 'FP-2026-1202',
  rows: [
    { k: '金额', po: 8400, recv: 8400, inv: 8600 },
    { k: '数量', po: 2, recv: 2, inv: 2 },
    { k: '税额', po: 966, recv: 966, inv: 990 },
  ],
  note: '差异 2.4% 超容差 ±1%',
  matchable: false,
};

export const invWaitRows = () => invoiceRows.filter(r => r.st === '待匹配');
export const invDiffRows = () => invoiceRows.filter(r => r.st === '差异待处理');
export const invOkRows = () => invoiceRows.filter(r => r.st === '已匹配');

export const invWait = () => ({
  cnt: invWaitRows().length,
  amount: invWaitRows().reduce((s, r) => s + r.amount, 0),
  goods: invWaitRows().filter(r => r.kind === '货物').length,
  svc: invWaitRows().filter(r => r.kind === '服务').length,
});

export const invOk = () => ({
  cnt: invOkRows().length,
  amount: invOkRows().reduce((s, r) => s + r.amount, 0),
});

export const invDiff = () => ({
  cnt: invDiffRows().length,
  net: invDiffRows().reduce((s, r) => s + r.diff, 0),
  overTolerance: invDiffRows().filter(r => Math.abs(r.diff) / r.cmpAmount > INV_TOLERANCE).length,
});

/** 本月已匹配（不在上表的已付款历史） */
export const invMatchedMonth = { cnt: 10, amount: 186400 };

/** 转付款生成的付款申请单号（演示固定值） */
export const invToPaymentNo = 'FK-2026-0427';
