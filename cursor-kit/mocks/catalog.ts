// 采购分类（v-19，v2.11 三级重做）与目录条目固定样例
// 唯一来源：所有采购单据的品名 / 规格 / 单位 / 参考单价只能取 catalogItems，不得另存一套字典
// 层级：类型（WL 货物 / FW 服务，不占层级）→ 一级（定科目与资产）→ 二级（定计量口径）→ 三级（唯一挂条目）→ 条目
// 编码：类型2位-一级2位-二级2位-三级2位（分类）+ 流水3位（条目）；发布后不变、停用不复用、不物理删除

export type CatalogLevel = 0 | 1 | 2 | 3
export type CatalogType = 'WL' | 'FW'

export interface CatalogNode {
  code: string
  name: string
  lv: CatalogLevel
  /** 子树条目数（三级 = 自身条目数） */
  count: number
  /** 默认预算科目：只在一级定义，三级与条目只读继承 */
  subject?: string
  /** 默认计量单位：一级或二级定义，向下继承 */
  unit?: string
  /** 默认税率 */
  tax?: string
  /** 资产登记（验收建卡）：只在一级定义，向下继承 */
  asset?: boolean
  off?: boolean
  memo?: string
  children?: CatalogNode[]
}

/** 一级 8 / 二级 18 / 三级 41 / 条目 156 / 停用 9 —— 与页头 meta 同源 */
export const catalogTree: CatalogNode[] = [
  { code: 'WL', name: '货物类', lv: 0, count: 112, tax: '13%', children: [
    { code: 'WL-01', name: '办公设备', lv: 1, count: 46, subject: '设备购置费', unit: '台', tax: '13%', asset: true, children: [
      { code: 'WL-01-01', name: '计算机设备', lv: 2, count: 18, unit: '台', children: [
        { code: 'WL-01-01-01', name: '结构计算工作站', lv: 3, count: 6, unit: '台' },
        { code: 'WL-01-01-02', name: '图形工作站', lv: 3, count: 7, unit: '台' },
        { code: 'WL-01-01-03', name: '显示与外设', lv: 3, count: 5, unit: '台' },
      ] },
      { code: 'WL-01-02', name: '机房设施', lv: 2, count: 12, unit: '套', children: [
        { code: 'WL-01-02-01', name: '机柜与布线', lv: 3, count: 5, unit: '套' },
        { code: 'WL-01-02-02', name: '供配电与 UPS', lv: 3, count: 4, unit: '套' },
        { code: 'WL-01-02-03', name: '机房空调与监控', lv: 3, count: 3, unit: '套' },
      ] },
      { code: 'WL-01-03', name: '设备配件', lv: 2, count: 16, unit: '套', children: [
        { code: 'WL-01-03-01', name: '绘图仪配件', lv: 3, count: 9, unit: '套' },
        { code: 'WL-01-03-02', name: '打印设备配件', lv: 3, count: 4, unit: '套' },
        { code: 'WL-01-03-03', name: '通用配件', lv: 3, count: 3, unit: '个' },
      ] },
    ] },
    { code: 'WL-02', name: '办公耗材', lv: 1, count: 38, subject: '办公耗材', tax: '13%', asset: false, children: [
      { code: 'WL-02-01', name: '工程图纸纸', lv: 2, count: 14, unit: '卷', children: [
        { code: 'WL-02-01-01', name: '工程图纸卷纸', lv: 3, count: 6, unit: '卷' },
        { code: 'WL-02-01-02', name: '复印纸', lv: 3, count: 5, unit: '包' },
        { code: 'WL-02-01-03', name: '特种纸', lv: 3, count: 3, unit: '包' },
      ] },
      { code: 'WL-02-02', name: '打印耗材', lv: 2, count: 17, unit: '支', children: [
        { code: 'WL-02-02-01', name: '墨盒与墨粉', lv: 3, count: 9, unit: '支' },
        { code: 'WL-02-02-02', name: '硒鼓', lv: 3, count: 5, unit: '支' },
        { code: 'WL-02-02-03', name: '绘图仪墨水', lv: 3, count: 3, unit: '套' },
      ] },
      { code: 'WL-02-03', name: '文具用品', lv: 2, count: 7, unit: '盒', children: [
        { code: 'WL-02-03-01', name: '书写文具', lv: 3, count: 4, unit: '盒' },
        { code: 'WL-02-03-02', name: '装订用品', lv: 3, count: 3, unit: '盒' },
      ] },
    ] },
    { code: 'WL-03', name: '办公家具', lv: 1, count: 16, subject: '办公家具', tax: '13%', asset: true, children: [
      { code: 'WL-03-01', name: '办公桌椅', lv: 2, count: 9, unit: '套', children: [
        { code: 'WL-03-01-01', name: '工位与桌椅', lv: 3, count: 5, unit: '套' },
        { code: 'WL-03-01-02', name: '会议桌椅', lv: 3, count: 4, unit: '套' },
      ] },
      { code: 'WL-03-02', name: '储物与收纳', lv: 2, count: 7, unit: '个', children: [
        { code: 'WL-03-02-01', name: '文件柜', lv: 3, count: 4, unit: '个' },
        { code: 'WL-03-02-02', name: '货架与推车', lv: 3, count: 3, unit: '个' },
      ] },
    ] },
    { code: 'WL-04', name: '劳保用品', lv: 1, count: 12, subject: '劳保用品', tax: '13%', asset: false, children: [
      { code: 'WL-04-01', name: '防护用品', lv: 2, count: 7, unit: '件', children: [
        { code: 'WL-04-01-01', name: '安全帽与护具', lv: 3, count: 4, unit: '件' },
        { code: 'WL-04-01-02', name: '劳保鞋服', lv: 3, count: 3, unit: '双' },
      ] },
      { code: 'WL-04-02', name: '清洁用品', lv: 2, count: 5, unit: '瓶', children: [
        { code: 'WL-04-02-01', name: '清洁剂', lv: 3, count: 3, unit: '瓶' },
        { code: 'WL-04-02-02', name: '清洁工具', lv: 3, count: 2, unit: '套' },
      ] },
    ] },
  ] },
  { code: 'FW', name: '服务类', lv: 0, count: 44, tax: '6%', children: [
    { code: 'FW-01', name: '设备维保', lv: 1, count: 14, subject: '设备维保费', unit: '年', tax: '6%', asset: false, children: [
      { code: 'FW-01-01', name: '办公设备维保', lv: 2, count: 8, unit: '年', children: [
        { code: 'FW-01-01-01', name: '绘图仪维保', lv: 3, count: 4, unit: '年' },
        { code: 'FW-01-01-02', name: '打印复印设备维保', lv: 3, count: 4, unit: '年' },
      ] },
      { code: 'FW-01-02', name: '机电空调维保', lv: 2, count: 6, unit: '年', children: [
        { code: 'FW-01-02-01', name: '空调维保', lv: 3, count: 4, unit: '年' },
        { code: 'FW-01-02-02', name: '电梯与配电维保', lv: 3, count: 2, unit: '年' },
      ] },
    ] },
    { code: 'FW-02', name: '软件与信息服务', lv: 1, count: 12, subject: '软件与信息服务费', tax: '6%', asset: false, children: [
      { code: 'FW-02-01', name: '软件授权', lv: 2, count: 7, unit: '年', children: [
        { code: 'FW-02-01-01', name: '设计软件授权', lv: 3, count: 4, unit: '年' },
        { code: 'FW-02-01-02', name: '办公软件与协作', lv: 3, count: 3, unit: '年' },
      ] },
      { code: 'FW-02-02', name: '数据与云服务', lv: 2, count: 5, unit: '年', children: [
        { code: 'FW-02-02-01', name: '云主机与存储', lv: 3, count: 3, unit: '年' },
        { code: 'FW-02-02-02', name: '数据与接口服务', lv: 3, count: 2, unit: '年' },
      ] },
    ] },
    { code: 'FW-03', name: '后勤服务', lv: 1, count: 10, subject: '后勤服务费', tax: '6%', asset: false, children: [
      { code: 'FW-03-01', name: '物业与绿植', lv: 2, count: 6, unit: '年', children: [
        { code: 'FW-03-01-01', name: '绿植养护', lv: 3, count: 3, unit: '年' },
        { code: 'FW-03-01-02', name: '保洁与保安', lv: 3, count: 3, unit: '年' },
      ] },
      { code: 'FW-03-02', name: '印刷与装订', lv: 2, count: 4, unit: '次', children: [
        { code: 'FW-03-02-01', name: '标书装订', lv: 3, count: 2, unit: '次' },
        { code: 'FW-03-02-02', name: '晒图与复印', lv: 3, count: 2, unit: '张' },
      ] },
    ] },
    { code: 'FW-04', name: '专业咨询', lv: 1, count: 8, subject: '专业咨询费', tax: '6%', asset: false, children: [
      { code: 'FW-04-01', name: '审图与咨询', lv: 2, count: 5, unit: '项', children: [
        { code: 'FW-04-01-01', name: '精细化审图', lv: 3, count: 3, unit: '项' },
        { code: 'FW-04-01-02', name: '设计优化咨询', lv: 3, count: 2, unit: '项' },
      ] },
      { code: 'FW-04-02', name: '检测与认证', lv: 2, count: 3, unit: '项', children: [
        { code: 'FW-04-02-01', name: '材料与结构检测', lv: 3, count: 2, unit: '项' },
        { code: 'FW-04-02-02', name: '体系认证', lv: 3, count: 1, unit: '项' },
      ] },
    ] },
  ] },
]

export interface CatalogItem {
  /** 条目编码 = 三级编码 + 3 位流水 */
  code: string
  name: string
  spec: string
  unit: string
  price: number
  /** 年度选用次数（演示口径） */
  used: number
  off?: boolean
}

/** 展示样例（每三级 1–2 条）；实际条数见 catalogTree.count，合计 156 / 停用 9 */
export const catalogItems: CatalogItem[] = [
  { code: 'WL-01-01-01-001', name: '结构计算工作站 64 核', spec: '塔式 64 核 256G', unit: '台', price: 42000, used: 2 },
  { code: 'WL-01-01-01-002', name: '结构计算工作站 32 核', spec: '塔式 32 核 128G', unit: '台', price: 26000, used: 3 },
  { code: 'WL-01-01-01-003', name: '图形计算节点', spec: '双路 48 核 192G', unit: '台', price: 38000, used: 0 },
  { code: 'WL-01-01-01-004', name: '算力扩展卡组', spec: 'GPU 24G ×2', unit: '台', price: 18000, used: 1, off: true },
  { code: 'WL-01-01-02-001', name: '图形工作站（单路）', spec: '16 核 64G', unit: '台', price: 18600, used: 1 },
  { code: 'WL-01-01-02-002', name: '图形工作站（双路）', spec: '32 核 128G', unit: '台', price: 29800, used: 2 },
  { code: 'WL-01-01-02-003', name: '移动图形工作站', spec: '15.6 寸 16 核 32G', unit: '台', price: 21500, used: 1 },
  { code: 'WL-01-01-03-001', name: '显示器 27 寸 4K', spec: 'IPS 3840×2160', unit: '台', price: 2480, used: 6 },
  { code: 'WL-01-01-03-002', name: '显示器 32 寸 2K', spec: 'VA 2560×1440', unit: '台', price: 1980, used: 3 },
  { code: 'WL-01-01-03-003', name: '键鼠套装', spec: '无线 静音', unit: '台', price: 260, used: 12, off: true },
  { code: 'WL-01-02-01-001', name: '机柜 42U', spec: '600×1000 含理线', unit: '套', price: 3200, used: 2 },
  { code: 'WL-01-02-01-002', name: '配线架 24 口', spec: 'Cat6 含模块', unit: '套', price: 860, used: 4 },
  { code: 'WL-01-02-02-001', name: '不间断电源 3kVA', spec: '在线式 2h 备电', unit: '套', price: 5200, used: 2 },
  { code: 'WL-01-02-02-002', name: '蓄电池组', spec: '12V 100Ah ×8', unit: '套', price: 6800, used: 1 },
  { code: 'WL-01-02-03-001', name: '精密空调 5.5kW', spec: '恒温恒湿 含安装', unit: '套', price: 26000, used: 1 },
  { code: 'WL-01-02-03-002', name: '温湿度监控', spec: '8 探头 含告警', unit: '套', price: 4200, used: 1 },
  { code: 'WL-01-03-01-001', name: '进纸辊组件', spec: '适配 44 寸机型', unit: '套', price: 4200, used: 2 },
  { code: 'WL-01-03-01-002', name: '硒鼓组件 黑色', spec: '高容量 12000 页', unit: '套', price: 1680, used: 5 },
  { code: 'WL-01-03-02-001', name: '定影单元', spec: '适配 A3 复合机', unit: '套', price: 2400, used: 1 },
  { code: 'WL-01-03-02-002', name: '搓纸轮组', spec: '3 件套', unit: '套', price: 320, used: 3 },
  { code: 'WL-01-03-03-001', name: '电源适配器 19V', spec: '90W 原厂', unit: '个', price: 180, used: 4, off: true },
  { code: 'WL-01-03-03-002', name: '数据线缆', spec: 'Type-C 2m', unit: '个', price: 96, used: 8 },
  { code: 'WL-02-01-01-001', name: '工程复印纸 A0', spec: '80g 卷装 50m', unit: '卷', price: 260, used: 20 },
  { code: 'WL-02-01-01-002', name: '描图纸 A1', spec: '90g 卷装 50m', unit: '卷', price: 320, used: 6, off: true },
  { code: 'WL-02-01-02-001', name: '复印纸 A4', spec: '80g 500 张/包', unit: '包', price: 24, used: 120 },
  { code: 'WL-02-01-02-002', name: '复印纸 A3', spec: '80g 500 张/包', unit: '包', price: 46, used: 40 },
  { code: 'WL-02-01-03-001', name: '彩喷纸 A2', spec: '120g 100 张/包', unit: '包', price: 88, used: 10, off: true },
  { code: 'WL-02-02-01-001', name: '墨粉盒 黑色', spec: '适配复合机 高容量', unit: '支', price: 380, used: 24 },
  { code: 'WL-02-02-01-002', name: '彩色墨盒套装', spec: '四色 一套', unit: '支', price: 460, used: 12, off: true },
  { code: 'WL-02-02-02-001', name: '硒鼓 黑色', spec: '高容量 12000 页', unit: '支', price: 680, used: 8 },
  { code: 'WL-02-02-03-001', name: '绘图仪墨水 四色', spec: '130ml ×4', unit: '套', price: 780, used: 6 },
  { code: 'WL-02-03-01-001', name: '中性笔 0.5', spec: '12 支/盒', unit: '盒', price: 36, used: 30 },
  { code: 'WL-02-03-02-001', name: '装订夹条 A4', spec: '10 支/盒', unit: '盒', price: 28, used: 20, off: true },
  { code: 'WL-03-01-01-001', name: '员工工位 1.4m', spec: '屏风 含活动柜', unit: '套', price: 1680, used: 6 },
  { code: 'WL-03-01-01-002', name: '人体工学椅', spec: '网布 可调节', unit: '套', price: 980, used: 10 },
  { code: 'WL-03-01-02-001', name: '会议桌 3.6m', spec: '12 人位 含线盒', unit: '套', price: 4200, used: 1, off: true },
  { code: 'WL-03-02-01-001', name: '钢制文件柜', spec: '四门 1.8m', unit: '个', price: 860, used: 8 },
  { code: 'WL-03-02-02-001', name: '层板货架', spec: '4 层 2m 承重 200kg', unit: '个', price: 520, used: 4 },
  { code: 'WL-04-01-01-001', name: '安全帽', spec: 'ABS 带下颏带', unit: '件', price: 46, used: 20 },
  { code: 'WL-04-01-01-002', name: '反光背心', spec: '均码 高亮', unit: '件', price: 38, used: 15, off: true },
  { code: 'WL-04-01-02-001', name: '劳保鞋', spec: '防砸防刺穿', unit: '双', price: 180, used: 12 },
  { code: 'WL-04-02-01-001', name: '多效清洁剂', spec: '5L', unit: '瓶', price: 68, used: 10 },
  { code: 'WL-04-02-02-001', name: '尘推套装', spec: '60cm 含替换头', unit: '套', price: 96, used: 6 },
  { code: 'FW-01-01-01-001', name: '绘图仪年度维保', spec: '4 次保养 + 不限次故障', unit: '年', price: 36000, used: 1 },
  { code: 'FW-01-01-02-001', name: '复合机年度维保', spec: '季度保养 4 次', unit: '年', price: 12000, used: 2 },
  { code: 'FW-01-02-01-001', name: '空调维保（多联机）', spec: '季度保养 2 次', unit: '年', price: 18000, used: 1 },
  { code: 'FW-01-02-02-001', name: '配电房巡检', spec: '月度 12 次', unit: '年', price: 9600, used: 1 },
  { code: 'FW-02-01-01-001', name: '审图软件年度授权', spec: '50 节点', unit: '年', price: 81500, used: 1 },
  { code: 'FW-02-01-01-002', name: 'BIM 协同平台授权', spec: '20 并发', unit: '年', price: 68000, used: 1 },
  { code: 'FW-02-01-02-001', name: '办公套件订阅', spec: '50 席 一年', unit: '年', price: 12800, used: 1 },
  { code: 'FW-02-02-01-001', name: '云主机 8C32G', spec: '3 台 年付', unit: '年', price: 21600, used: 1 },
  { code: 'FW-02-02-02-001', name: '图纸存储扩容', spec: '2TB 年付', unit: '年', price: 4800, used: 1 },
  { code: 'FW-03-01-01-001', name: '办公区绿植养护', spec: '月度 1 次 42 盆', unit: '年', price: 9600, used: 1 },
  { code: 'FW-03-01-02-001', name: '办公区保洁', spec: '日 2 次', unit: '年', price: 42000, used: 1 },
  { code: 'FW-03-02-01-001', name: '标书装订', spec: '每套 3 册', unit: '次', price: 260, used: 12 },
  { code: 'FW-03-02-02-001', name: '工程图晒图', spec: 'A0 每张', unit: '张', price: 8, used: 800 },
  { code: 'FW-04-01-01-001', name: '精细化审图（建筑）', spec: '按建筑面积计价', unit: '项', price: 6, used: 12 },
  { code: 'FW-04-01-02-001', name: '结构设计优化', spec: '按项目 含意见书', unit: '项', price: 48000, used: 1 },
  { code: 'FW-04-02-01-001', name: '材料检测', spec: '每批次 含报告', unit: '项', price: 3200, used: 3 },
  { code: 'FW-04-02-02-001', name: '质量体系认证', spec: 'ISO 9001 三年', unit: '项', price: 28000, used: 1 },
]

/** 一级分类 → 预算科目映射（与需求申请、计划编制下拉同源；合计 ￥1,280,000 / 已用 ￥742,000） */
export const catalogBudgetMap = [
  { code: 'WL-01', name: '办公设备', kind: '货物', subject: '设备购置费', budget: 380000, used: 142000, asset: true },
  { code: 'WL-02', name: '办公耗材', kind: '货物', subject: '办公耗材', budget: 60000, used: 38400, asset: false },
  { code: 'WL-03', name: '办公家具', kind: '货物', subject: '办公家具', budget: 45000, used: 21600, asset: true },
  { code: 'WL-04', name: '劳保用品', kind: '货物', subject: '劳保用品', budget: 30000, used: 12800, asset: false },
  { code: 'FW-01', name: '设备维保', kind: '服务', subject: '设备维保费', budget: 120000, used: 60000, asset: false },
  { code: 'FW-02', name: '软件与信息服务', kind: '服务', subject: '软件与信息服务费', budget: 180000, used: 96000, asset: false },
  { code: 'FW-03', name: '后勤服务', kind: '服务', subject: '后勤服务费', budget: 265000, used: 198000, asset: false },
  { code: 'FW-04', name: '专业咨询', kind: '服务', subject: '专业咨询费', budget: 200000, used: 173200, asset: false },
]

/** 编码规则（c3 页签展示，不得改写） */
export const catalogCodeRule = [
  { seg: 1, name: '类型', digits: 2, sample: 'WL', memo: 'WL 货物 / FW 服务，不占层级' },
  { seg: 2, name: '一级分类', digits: 2, sample: '02', memo: '定预算科目、资产登记、税率' },
  { seg: 3, name: '二级分类', digits: 2, sample: '01', memo: '定计量口径与统计分组' },
  { seg: 4, name: '三级分类', digits: 2, sample: '01', memo: '唯一挂目录条目的层级' },
  { seg: 5, name: '条目流水', digits: 3, sample: '006', memo: '条目编码 = 三级编码 + 流水' },
]

/** 使用约束（c3 页签第 6 卡，第 1 条为总纲） */
export const catalogConstraints = [
  '全系统只有一个分类来源：需求 v-03、计划 v-05、询价 v-08、订单 v-11、零星 v-22、台账 v-02 的品名 / 规格 / 单位 / 参考单价一律读本表，不设第二套品类字典。',
  '严格三级，不设第四级：条目只挂在三级分类下，分类层不再挂条目。',
  '一级改科目当日生效并级联全部下级；跨期调整须走预算变更，不追溯历史单据。',
  '删除不提供：只允许停用与更名；停用按节点级联到子树与条目，历史单据按快照保留。',
  '编码发布后不变，停用不复用；更名不改码，编码与名称解耦。',
  '接口层同样拦截：非本表编码、已停用分类或条目在提交时一律退回，不允许绕过前端写入。',
]

/** 页头与 KPI 基准（改动数据必须同步此处与 prototype） */
export const catalogStats = {
  level1: 8, level2: 18, level3: 41, items: 156, off: 9, inUseRate: 96, outOfCatalog: 2,
  version: 'v3.4', publishedAt: '2026-12-18',
} as const
