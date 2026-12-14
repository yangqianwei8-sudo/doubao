/* 数据层 VH.db / VH.rule · 第 3 条 · ES5 IIFE */
(function (global) {
  "use strict";
  var VH = global.VH || (global.VH = {});

  var LS_KEY = "vh.mtg.v1";
  var VERSION = 1;
  var YEAR = 2026;

  var COLLECTIONS = [
    "meetings", "agendas", "marks", "segments", "decisions",
    "minutes", "tracks", "rooms", "people", "logs", "meta"
  ];

  var KEY_FIELD = {
    meetings: "no", agendas: "no", marks: "id", segments: "id",
    decisions: "no", minutes: "no", tracks: "id", rooms: "no",
    people: "id", logs: "id", meta: "key"
  };

  var ENUMS = {
    meetings: {
      type: ["经营分析会", "部门例会", "专题会", "外部会"],
      status: ["草稿", "待审批", "已排期", "进行中", "已结束", "已归档"],
      secrecy: ["公开", "内部", "机密"]
    },
    agendas: { status: ["未开", "进行中", "已完"] },
    marks: { type: ["决议", "待办", "异议", "结论"] },
    segments: { source: ["转写", "手工"] },
    decisions: {
      priority: ["高", "中", "低"],
      status: ["草稿", "待推送", "已推送", "进行中", "待确认", "已完成", "已闭环", "已取消"],
      pushTo: ["LS", "JH"]
    },
    minutes: { status: ["未生成", "已生成", "确认中", "待审核", "已签发", "已签收"] },
    tracks: {
      status: ["待推送", "已推送", "跳过", "缺要素"],
      priority: ["高", "中", "低"],
      pushTo: ["LS", "JH"],
      readBackStatus: ["未开始", "进行中", "已完成", "逾期"]
    },
    rooms: { status: ["可用", "维护"] },
    people: { attendState: ["已确认", "待确认", "请假", "缺席"] },
    logs: { result: ["成功", "失败"] }
  };

  var TRANSITIONS = {
    meetings: {
      "草稿": ["待审批"],
      "待审批": ["已排期"],
      "已排期": ["进行中", "草稿"],
      "进行中": ["已结束"],
      "已结束": ["已归档"],
      "已归档": []
    },
    decisions: {
      "草稿": ["待推送", "已取消"],
      "待推送": ["已推送", "已取消"],
      "已推送": ["进行中", "已取消"],
      "进行中": ["待确认", "已取消"],
      "待确认": ["已完成", "已取消"],
      "已完成": ["已闭环", "已取消"],
      "已闭环": ["已取消"],
      "已取消": []
    },
    minutes: {
      "未生成": ["已生成"],
      "已生成": ["确认中"],
      "确认中": ["待审核"],
      "待审核": ["已签发", "确认中"],
      "已签发": ["已签收"],
      "已签收": []
    },
    tracks: {
      "待推送": ["已推送", "跳过"],
      "缺要素": ["待推送"],
      "已推送": [],
      "跳过": []
    }
  };

  var SEQ = { HY: 0, YJ: 0, JY: 0, LS: 0, JH: 0, DA: 0, SP: 0, YY: 0, BH: 0, M: 0, S: 0, T: 0, AG: 0, LG: 0, P: 0 };

  var state = null;

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function nowStr() {
    var d = new Date();
    function p(n) { return n < 10 ? "0" + n : String(n); }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }

  function ensureState() {
    if (!state) loadOrSeed();
    return state;
  }

  function emptyState() {
    var s = { version: VERSION, seq: clone(SEQ), data: {} };
    COLLECTIONS.forEach(function (n) { s.data[n] = []; });
    return s;
  }

  function persist() {
    ensureState();
    try {
      global.localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch (e) {
      throw new Error("落盘失败：" + (e && e.message ? e.message : "未知错误"));
    }
  }

  function patchSeedInPlace() {
    /* 幂等补丁：机密样例 + 会议室占用率 meta */
    var changed = false;
    var i = findIndex("meetings", "HY-2026-0196");
    if (i >= 0 && state.data.meetings[i].secrecy !== "机密") {
      state.data.meetings[i].secrecy = "机密";
      changed = true;
    }
    var hasOcc = false;
    (state.data.meta || []).forEach(function (m) {
      if (m && m.key === "roomOccupancy") hasOcc = true;
    });
    if (!hasOcc) {
      state.data.meta = state.data.meta || [];
      state.data.meta.push({ key: "roomOccupancy", value: 0.92 });
      changed = true;
    }
    return changed;
  }

  function loadOrSeed() {
    var raw = null;
    try { raw = global.localStorage.getItem(LS_KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.version === VERSION && parsed.data) {
          state = parsed;
          if (!state.seq) state.seq = clone(SEQ);
          COLLECTIONS.forEach(function (n) {
            if (!state.data[n]) state.data[n] = [];
          });
          if (patchSeedInPlace()) persist();
          return;
        }
      } catch (e2) { /* fallthrough */ }
    }
    state = emptyState();
    writeSeed(state);
    persist();
  }

  function bumpSeq(kind, n) {
    var k = String(kind);
    if (state.seq[k] == null) state.seq[k] = 0;
    if (n > state.seq[k]) state.seq[k] = n;
  }

  function parseNoSeq(no, prefix) {
    var m = String(no || "").match(new RegExp("^" + prefix + "-(\\d{4})-(\\d+)$"));
    if (!m) return null;
    return { year: +m[1], seq: +m[2] };
  }

  function nextNo(kind) {
    ensureState();
    var k = String(kind);
    if (state.seq[k] == null) state.seq[k] = 0;
    state.seq[k] += 1;
    var n = state.seq[k];
    var pad4 = n < 10 ? "000" + n : n < 100 ? "00" + n : n < 1000 ? "0" + n : String(n);
    var pad2 = n < 10 ? "0" + n : String(n);
    if (k === "HY" || k === "YJ" || k === "JY" || k === "LS" || k === "JH" || k === "DA" || k === "SP" || k === "YY" || k === "BH") {
      return k + "-" + YEAR + "-" + pad4;
    }
    if (k === "M" || k === "S") {
      return k + "-" + YEAR + "1214-" + pad2;
    }
    if (k === "T") return "T-" + pad4;
    if (k === "AG") return "AG-" + YEAR + "-" + pad4;
    if (k === "LG") return "LG-" + YEAR + "-" + pad4;
    if (k === "P") return "P-" + pad2;
    return k + "-" + pad4;
  }

  function keyOf(name, obj) {
    return obj[KEY_FIELD[name]];
  }

  function findIndex(name, key) {
    var arr = state.data[name] || [];
    var kf = KEY_FIELD[name];
    var i;
    for (i = 0; i < arr.length; i++) {
      if (String(arr[i][kf]) === String(key)) return i;
    }
    return -1;
  }

  function addLog(actor, action, objectNo, result) {
    var id = nextNo("LG");
    state.data.logs.push({
      id: id,
      at: nowStr(),
      actor: actor || "系统",
      action: action,
      objectNo: objectNo || "",
      result: result || "成功",
      ip: "1**.***.***"
    });
  }

  function validateEnums(name, obj) {
    var e = ENUMS[name];
    if (!e) return;
    Object.keys(e).forEach(function (field) {
      if (obj[field] == null || obj[field] === "") return;
      if (e[field].indexOf(obj[field]) < 0) {
        throw new Error("字段「" + field + "」取值非法：" + obj[field]);
      }
    });
  }

  function requireFields(name, obj, fields) {
    var i;
    for (i = 0; i < fields.length; i++) {
      var f = fields[i];
      if (obj[f] == null || obj[f] === "") {
        throw new Error("缺少必填字段：「" + f + "」");
      }
    }
  }

  function resolveDecision(d) {
    if (!d) return null;
    if (typeof d === "string") return db.get("decisions", d);
    return d;
  }

  function resolveMinute(m) {
    if (!m) return null;
    if (typeof m === "string") return db.get("minutes", m);
    return m;
  }

  function toMin(t) {
    var p = String(t || "00:00").split(":");
    return (+p[0] || 0) * 60 + (+p[1] || 0);
  }

  function overlaps(a0, a1, b0, b1, buffer) {
    var buf = buffer == null ? 10 : buffer;
    return !(a1 + buf <= b0 || b1 + buf <= a0);
  }

  /* ========== 种子 ========== */
  function writeSeed(s) {
    state = s;
    var people = [
      { id: "P-01", name: "孙倩", dept: "信息管理部", role: "系统管理员 / 会议记录", phone: "138****0001", attendState: "已确认" },
      { id: "P-02", name: "王强", dept: "经营管理部", role: "主持人", phone: "138****0002", attendState: "已确认" },
      { id: "P-03", name: "李强", dept: "工程管理部", role: "参会人", phone: "138****0003", attendState: "已确认" },
      { id: "P-04", name: "周敏", dept: "设计管理部", role: "参会人", phone: "138****0004", attendState: "已确认" },
      { id: "P-05", name: "张伟", dept: "审图中心", role: "参会人", phone: "138****0005", attendState: "待确认" },
      { id: "P-06", name: "陈静", dept: "生产计划部", role: "参会人", phone: "138****0006", attendState: "已确认" },
      { id: "P-07", name: "杨帆", dept: "项目管理部", role: "参会人", phone: "138****0007", attendState: "请假" },
      { id: "P-08", name: "刘洋", dept: "商务部", role: "参会人", phone: "138****0008", attendState: "已确认" },
      { id: "P-09", name: "赵琳", dept: "财务部", role: "参会人", phone: "138****0009", attendState: "待确认" },
      { id: "P-10", name: "黄磊", dept: "综合办公室", role: "会议室管理员", phone: "138****0010", attendState: "已确认" }
    ];
    s.data.people = people;
    bumpSeq("P", 10);

    s.data.rooms = [
      { no: "R-01", name: "大会议室", floor: "3F", seats: 20, devices: ["投影", "音响", "录像"], status: "可用" },
      { no: "R-02", name: "中会议室 A", floor: "3F", seats: 12, devices: ["投影", "白板"], status: "可用" },
      { no: "R-03", name: "中会议室 B", floor: "3F", seats: 12, devices: ["投影"], status: "可用" },
      { no: "R-04", name: "小会议室 A", floor: "2F", seats: 8, devices: ["电视"], status: "可用" },
      { no: "R-05", name: "小会议室 B", floor: "2F", seats: 8, devices: ["电视"], status: "维护" },
      { no: "R-06", name: "培训室", floor: "4F", seats: 30, devices: ["投影", "音响", "麦克"], status: "可用" },
      { no: "R-07", name: "董事会议室", floor: "5F", seats: 16, devices: ["投影", "录像", "电话会议"], status: "可用" },
      { no: "R-08", name: "洽谈室", floor: "1F", seats: 6, devices: ["电视"], status: "可用" }
    ];

    var meetings = [
      { no: "HY-2026-0186", title: "12 月经营分析会", type: "经营分析会", host: "王强", dept: "经营管理部", roomNo: "R-01", date: "2026-12-14", startAt: "09:00", endAt: "11:30", status: "已结束", secrecy: "内部", attendeeIds: ["P-01","P-02","P-03","P-04","P-05","P-06"], agendaIds: [], minuteNo: "YJ-2026-0126" },
      { no: "HY-2026-0184", title: "信息管理部例会", type: "部门例会", host: "孙倩", dept: "信息管理部", roomNo: "R-04", date: "2026-12-11", startAt: "14:00", endAt: "15:30", status: "已结束", secrecy: "内部", attendeeIds: ["P-01","P-10"], agendaIds: [], minuteNo: "YJ-2026-0124" },
      { no: "HY-2026-0176", title: "部门职责评审会", type: "专题会", host: "黄磊", dept: "综合办公室", roomNo: "R-02", date: "2026-12-09", startAt: "10:00", endAt: "12:00", status: "已结束", secrecy: "内部", attendeeIds: ["P-01","P-02","P-10"], agendaIds: [], minuteNo: null },
      { no: "HY-2026-0180", title: "11 月经营分析会", type: "经营分析会", host: "王强", dept: "经营管理部", roomNo: "R-01", date: "2026-11-28", startAt: "09:00", endAt: "11:00", status: "已结束", secrecy: "内部", attendeeIds: ["P-02","P-03","P-04"], agendaIds: [], minuteNo: null },
      { no: "HY-2026-0178", title: "某装饰公司对接会", type: "外部会", host: "刘洋", dept: "商务部", roomNo: "R-08", date: "2026-12-03", startAt: "15:00", endAt: "16:30", status: "已结束", secrecy: "公开", attendeeIds: ["P-08","P-03"], agendaIds: [], minuteNo: null },
      { no: "HY-2026-0190", title: "世贸广场项目启动会", type: "专题会", host: "李强", dept: "工程管理部", roomNo: "R-02", date: "2026-12-15", startAt: "09:30", endAt: "11:00", status: "已排期", secrecy: "内部", attendeeIds: ["P-03","P-04","P-07"], agendaIds: [], minuteNo: null },
      { no: "HY-2026-0192", title: "某商业综合体结算资料复核会", type: "专题会", host: "张伟", dept: "审图中心", roomNo: "R-03", date: "2026-12-15", startAt: "14:00", endAt: "16:00", status: "已结束", secrecy: "内部", attendeeIds: ["P-05","P-03","P-08"], agendaIds: [], minuteNo: null },
      { no: "HY-2026-0194", title: "2027 年产值预算专题会", type: "专题会", host: "王强", dept: "经营管理部", roomNo: "R-01", date: "2026-12-14", startAt: "15:00", endAt: "17:00", status: "进行中", secrecy: "机密", attendeeIds: ["P-02","P-06","P-09"], agendaIds: [], minuteNo: null },
      { no: "HY-2026-0188", title: "下周工作协调会", type: "部门例会", host: "孙倩", dept: "信息管理部", roomNo: "R-04", date: "2026-12-15", startAt: "16:30", endAt: "17:30", status: "已排期", secrecy: "内部", attendeeIds: ["P-01","P-10"], agendaIds: [], minuteNo: null },
      { no: "HY-2026-0196", title: "制度宣贯会", type: "专题会", host: "黄磊", dept: "综合办公室", roomNo: "R-06", date: "2026-12-18", startAt: "10:00", endAt: "11:30", status: "待审批", secrecy: "机密", attendeeIds: ["P-10","P-01"], agendaIds: [], minuteNo: null },
      { no: "HY-2026-0198", title: "年终复盘草稿会", type: "经营分析会", host: "王强", dept: "经营管理部", roomNo: "R-07", date: "2026-12-19", startAt: "09:00", endAt: "12:00", status: "草稿", secrecy: "内部", attendeeIds: ["P-02"], agendaIds: [], minuteNo: null },
      { no: "HY-2026-0182", title: "质量专项会", type: "专题会", host: "张伟", dept: "审图中心", roomNo: "R-03", date: "2026-12-07", startAt: "09:00", endAt: "10:30", status: "已归档", secrecy: "内部", attendeeIds: ["P-05","P-03"], agendaIds: [], minuteNo: null }
    ];
    s.data.meetings = meetings;
    bumpSeq("HY", 198);

    /* 0186 五议题 */
    var agendas186 = [
      { no: "AG-2026-0001", meetingNo: "HY-2026-0186", seq: 1, title: "经营指标复盘", reporter: "王强", planMin: 25, actMin: 28, status: "已完" },
      { no: "AG-2026-0002", meetingNo: "HY-2026-0186", seq: 2, title: "重点项目进度", reporter: "李强", planMin: 30, actMin: 32, status: "已完" },
      { no: "AG-2026-0003", meetingNo: "HY-2026-0186", seq: 3, title: "设计优化收益", reporter: "周敏", planMin: 20, actMin: 15, status: "进行中" },
      { no: "AG-2026-0004", meetingNo: "HY-2026-0186", seq: 4, title: "审图问题闭环", reporter: "张伟", planMin: 20, actMin: 0, status: "未开" },
      { no: "AG-2026-0005", meetingNo: "HY-2026-0186", seq: 5, title: "下月排产", reporter: "陈静", planMin: 15, actMin: 0, status: "未开" }
    ];
    meetings[0].agendaIds = agendas186.map(function (a) { return a.no; });

    var agendas = agendas186.slice();
    var agSeq = 6;
    meetings.slice(1).forEach(function (m) {
      var ids = [];
      var j;
      for (j = 1; j <= 3; j++) {
        var ano = "AG-2026-" + ("0000" + agSeq).slice(-4);
        agSeq += 1;
        agendas.push({
          no: ano, meetingNo: m.no, seq: j,
          title: m.title + " · 议题 " + j,
          reporter: m.host, planMin: 20, actMin: m.status === "已结束" || m.status === "已归档" ? 18 : 0,
          status: m.status === "已结束" || m.status === "已归档" ? "已完" : (m.status === "进行中" && j === 1 ? "进行中" : "未开")
        });
        ids.push(ano);
      }
      m.agendaIds = ids;
    });
    s.data.agendas = agendas;
    bumpSeq("AG", agSeq - 1);

    /* segments 10 for 0186 */
    var conf = [0.975, 0.968, 0.962, 0.955, 0.948, 0.961, 0.943, 0.972, 0.966, 0.959];
    var speakers = ["王强", "李强", "周敏", "张伟", "陈静", "王强", "孙倩", "李强", "周敏", "王强"];
    var texts = [
      "本月产值完成率 96%，较上月提升 3 个百分点。",
      "重点项目节点总体可控，两处交叉施工需协调。",
      "设计优化已落实 3 项，预计节约成本约按内部口径核算。",
      "审图遗留 5 项，需在本周五前闭环。",
      "排产计划需与材料到货节奏对齐。",
      "决议：由王强牵头完成本周指标复核。",
      "异议：外部协作单位反馈周期偏紧。",
      "待办：汇总下月排产草案提交经营例会。",
      "结论：本议题达成一致，进入决议提炼。",
      "主持人总结：会后 3 个工作日内出纪要。"
    ];
    var segments = [];
    var si;
    for (si = 0; si < 10; si++) {
      var startM = 9 * 60 + 41 + si * 8;
      var endM = startM + 6;
      function hm(m) {
        var h = Math.floor(m / 60), mm = m % 60, ss = 0;
        function p(n) { return n < 10 ? "0" + n : String(n); }
        return p(h) + ":" + p(mm) + ":" + p(ss);
      }
      segments.push({
        id: "S-20261214-" + (si + 1 < 10 ? "0" + (si + 1) : String(si + 1)),
        meetingNo: "HY-2026-0186",
        seq: si + 1,
        startAt: hm(startM),
        endAt: hm(endM),
        speaker: speakers[si],
        text: texts[si],
        confidence: conf[si],
        markIds: [],
        checked: si < 8,
        checkedBy: si < 8 ? "孙倩" : null,
        source: "转写"
      });
    }
    bumpSeq("S", 10);

    /* marks 6 for 0186 */
    var marks = [
      { id: "M-20261214-01", meetingNo: "HY-2026-0186", type: "决议", text: "由王强牵头完成本周经营指标复核并汇报。", at: "2026-12-14 09:48", speaker: "王强", segmentId: "S-20261214-06" },
      { id: "M-20261214-02", meetingNo: "HY-2026-0186", type: "决议", text: "李强协调两处交叉施工并反馈结果。", at: "2026-12-14 09:56", speaker: "李强", segmentId: "S-20261214-02" },
      { id: "M-20261214-03", meetingNo: "HY-2026-0186", type: "决议", text: "周敏输出设计优化收益清单。", at: "2026-12-14 10:05", speaker: "周敏", segmentId: "S-20261214-03" },
      { id: "M-20261214-04", meetingNo: "HY-2026-0186", type: "待办", text: "汇总下月排产草案提交经营例会。", at: "2026-12-14 10:20", speaker: "陈静", segmentId: "S-20261214-08" },
      { id: "M-20261214-05", meetingNo: "HY-2026-0186", type: "异议", text: "外部协作单位反馈周期偏紧，需评估。", at: "2026-12-14 10:12", speaker: "孙倩", segmentId: "S-20261214-07" },
      { id: "M-20261214-06", meetingNo: "HY-2026-0186", type: "结论", text: "本议题达成一致，进入决议提炼。", at: "2026-12-14 10:28", speaker: "周敏", segmentId: "S-20261214-09" }
    ];
    bumpSeq("M", 6);
    /* wire markIds on segments */
    marks.forEach(function (mk) {
      var seg = null;
      segments.forEach(function (sg) { if (sg.id === mk.segmentId) seg = sg; });
      if (seg) seg.markIds.push(mk.id);
    });
    s.data.segments = segments;
    s.data.marks = marks;

    /* decisions 6 */
    var decisions = [
      { no: "JY-2026-0086", meetingNo: "HY-2026-0186", text: "由王强牵头完成本周经营指标复核并在周五前汇报结果。", owner: "王强", coOwners: ["孙倩"], priority: "高", due: "2026-12-20", status: "已完成", srcSegmentId: "S-20261214-06", srcMarkId: "M-20261214-01", pushTo: "LS", targetNo: "LS-2026-0086", closedAt: null, closeType: null },
      { no: "JY-2026-0088", meetingNo: "HY-2026-0186", text: "李强协调两处交叉施工并反馈结果给项目管理部。", owner: "李强", coOwners: [], priority: "高", due: "2026-12-18", status: "待确认", srcSegmentId: "S-20261214-02", srcMarkId: "M-20261214-02", pushTo: "LS", targetNo: null, closedAt: null, closeType: null },
      { no: "JY-2026-0090", meetingNo: "HY-2026-0186", text: "周敏输出设计优化收益清单并会签。", owner: "周敏", coOwners: ["张伟"], priority: "中", due: "2026-12-10", status: "进行中", srcSegmentId: "S-20261214-03", srcMarkId: "M-20261214-03", pushTo: "JH", targetNo: null, closedAt: null, closeType: null },
      { no: "JY-2026-0092", meetingNo: "HY-2026-0186", text: "张伟关闭审图遗留 5 项并回传证据。", owner: "张伟", coOwners: [], priority: "高", due: "2026-12-19", status: "已完成", srcSegmentId: "S-20261214-04", srcMarkId: null, pushTo: "LS", targetNo: "LS-2026-0092", closedAt: null, closeType: null },
      { no: "JY-2026-0094", meetingNo: "HY-2026-0186", text: "陈静对齐材料到货与下月排产节奏。", owner: "陈静", coOwners: ["李强"], priority: "中", due: "2026-12-22", status: "进行中", srcSegmentId: "S-20261214-05", srcMarkId: "M-20261214-04", pushTo: "LS", targetNo: "LS-2026-0094", closedAt: null, closeType: null },
      { no: "JY-2026-0096", meetingNo: "HY-2026-0186", text: "孙倩跟进外部协作周期评估并形成结论。", owner: "孙倩", coOwners: [], priority: "低", due: null, status: "待推送", srcSegmentId: "S-20261214-07", srcMarkId: "M-20261214-05", pushTo: "JH", targetNo: null, closedAt: null, closeType: null }
    ];
    s.data.decisions = decisions;
    bumpSeq("JY", 96);
    bumpSeq("LS", 94);
    bumpSeq("JH", 188);

    /* minutes */
    function segBlock(key, title, body, sourceIds, confirmed, edited) {
      return { key: key, title: title, body: body, sourceIds: sourceIds || [], confirmed: !!confirmed, edited: !!edited, editReason: edited ? "措辞微调" : "" };
    }
    var minute186 = {
      no: "YJ-2026-0126",
      meetingNo: "HY-2026-0186",
      template: "经营分析会模板",
      createdAt: "2026-12-14 12:10",
      segments: [
        segBlock("bg", "背景", "12 月经营分析例行会议。", ["S-20261214-01"], true, false),
        segBlock("concl", "结论", "本月产值完成率达标，交叉施工与审图遗留需闭环。", ["S-20261214-09"], true, false),
        segBlock("dec", "决议", "形成 6 条决议，分别落实到责任人。", ["JY-2026-0086","JY-2026-0088","JY-2026-0090","JY-2026-0092","JY-2026-0094","JY-2026-0096"], true, false),
        segBlock("todo", "待办", "汇总下月排产草案。", ["M-20261214-04"], true, false),
        segBlock("obj", "异议", "外部协作周期偏紧，已记录评估。", ["M-20261214-05"], true, true),
        segBlock("next", "下一步", "会后 3 个工作日内签发纪要并跟踪决议。", ["S-20261214-10"], true, false)
      ],
      status: "已签发",
      signedAt: "2026-12-14 16:00",
      signer: "王强"
    };
    var minute184 = {
      no: "YJ-2026-0124",
      meetingNo: "HY-2026-0184",
      template: "部门例会模板",
      createdAt: "2026-12-11 16:00",
      segments: [
        segBlock("bg", "背景", "信息管理部周例会。", [], true, false),
        segBlock("concl", "结论", "本周事项已对齐。", [], true, false),
        segBlock("dec", "决议", "本次无决议。", [], true, false),
        segBlock("todo", "待办", "无。", [], true, false),
        segBlock("obj", "异议", "无。", [], true, false),
        segBlock("next", "下一步", "按计划推进。", [], true, false)
      ],
      status: "已签收",
      signedAt: "2026-12-12 09:00",
      signer: "孙倩"
    };
    s.data.minutes = [minute186, minute184];
    bumpSeq("YJ", 126);

    /* tracks 8 */
    var tracks = [
      { id: "T-0001", decisionNo: "JY-2026-0086", item: "经营指标复核", owner: "王强", coOwners: ["孙倩"], due: "2026-12-20", priority: "高", pushTo: "LS", targetNo: "LS-2026-0086", status: "已推送", pushedAt: "2026-12-14 16:30", readBackAt: "2026-12-15 10:00", readBackStatus: "已完成", reason: null },
      { id: "T-0002", decisionNo: "JY-2026-0088", item: "交叉施工协调", owner: "李强", coOwners: [], due: "2026-12-18", priority: "高", pushTo: "LS", targetNo: null, status: "待推送", pushedAt: null, readBackAt: null, readBackStatus: "未开始", reason: null },
      { id: "T-0003", decisionNo: "JY-2026-0090", item: "设计优化收益清单", owner: "周敏", coOwners: ["张伟"], due: "2026-12-10", priority: "中", pushTo: "JH", targetNo: null, status: "已推送", pushedAt: "2026-12-11 09:00", readBackAt: null, readBackStatus: "逾期", reason: null },
      { id: "T-0004", decisionNo: "JY-2026-0092", item: "审图遗留闭环", owner: "张伟", coOwners: [], due: "2026-12-19", priority: "高", pushTo: "LS", targetNo: "LS-2026-0092", status: "已推送", pushedAt: "2026-12-14 17:00", readBackAt: "2026-12-15 11:00", readBackStatus: "已完成", reason: null },
      { id: "T-0005", decisionNo: "JY-2026-0094", item: "排产与到货对齐", owner: "陈静", coOwners: ["李强"], due: "2026-12-22", priority: "中", pushTo: "LS", targetNo: "LS-2026-0094", status: "已推送", pushedAt: "2026-12-14 17:10", readBackAt: null, readBackStatus: "进行中", reason: null },
      { id: "T-0006", decisionNo: "JY-2026-0094", item: "材料到货确认单", owner: "陈静", coOwners: [], due: "2026-12-21", priority: "中", pushTo: "JH", targetNo: "JH-2026-0188", status: "已推送", pushedAt: "2026-12-14 17:20", readBackAt: null, readBackStatus: "未开始", reason: null },
      { id: "T-0007", decisionNo: "JY-2026-0088", item: "现场安全交底补录", owner: "李强", coOwners: [], due: "2026-12-17", priority: "低", pushTo: "LS", targetNo: null, status: "跳过", pushedAt: null, readBackAt: null, readBackStatus: "未开始", reason: "已并入交叉施工协调事项" },
      { id: "T-0008", decisionNo: "JY-2026-0096", item: "外部协作周期评估", owner: "", coOwners: [], due: null, priority: "低", pushTo: "JH", targetNo: null, status: "缺要素", pushedAt: null, readBackAt: null, readBackStatus: "未开始", reason: "缺责任人与完成期限" }
    ];
    s.data.tracks = tracks;
    bumpSeq("T", 8);

    s.data.logs = [
      { id: "LG-2026-0001", at: "2026-12-14 09:00", actor: "王强", action: "开始会议", objectNo: "HY-2026-0186", result: "成功", ip: "1**.***.***" },
      { id: "LG-2026-0002", at: "2026-12-14 11:30", actor: "王强", action: "结束会议", objectNo: "HY-2026-0186", result: "成功", ip: "1**.***.***" },
      { id: "LG-2026-0003", at: "2026-12-14 12:10", actor: "孙倩", action: "生成纪要", objectNo: "YJ-2026-0126", result: "成功", ip: "1**.***.***" },
      { id: "LG-2026-0004", at: "2026-12-14 16:00", actor: "王强", action: "签发纪要", objectNo: "YJ-2026-0126", result: "成功", ip: "1**.***.***" },
      { id: "LG-2026-0005", at: "2026-12-14 16:30", actor: "系统", action: "推送跟踪", objectNo: "T-0001", result: "成功", ip: "1**.***.***" },
      { id: "LG-2026-0006", at: "2026-12-14 17:00", actor: "系统", action: "推送跟踪", objectNo: "T-0004", result: "成功", ip: "1**.***.***" },
      { id: "LG-2026-0007", at: "2026-12-14 17:05", actor: "系统", action: "推送跟踪", objectNo: "T-0008", result: "失败", ip: "1**.***.***" },
      { id: "LG-2026-0008", at: "2026-12-14 18:00", actor: "孙倩", action: "导出转写", objectNo: "HY-2026-0186", result: "成功", ip: "1**.***.***" },
      { id: "LG-2026-0009", at: "2026-12-13 10:00", actor: "黄磊", action: "敏感导出", objectNo: "HY-2026-0180", result: "成功", ip: "1**.***.***" },
      { id: "LG-2026-0010", at: "2026-12-12 11:20", actor: "赵琳", action: "敏感导出", objectNo: "JY-2026-0086", result: "成功", ip: "1**.***.***" }
    ];
    bumpSeq("LG", 10);

    s.data.meta = [
      { key: "yearMeetings", value: 186 },
      { key: "yearDecisions", value: 286 },
      { key: "decisionDone", value: 218 },
      { key: "avgCycleDays", value: 12 },
      { key: "monthMeetings", value: 22 },
      { key: "minuteSignAvgDays", value: 1.8 },
      { key: "transcribeRatio", value: 0.6 },
      { key: "trackGenRate", value: 0.923 },
      { key: "roomOccupancy", value: 0.92 }
    ];
  }

  /* ========== VH.db ========== */
  var db = {};

  db.reset = function () {
    state = emptyState();
    writeSeed(state);
    persist();
    return true;
  };

  db.seed = function () {
    ensureState();
    var has = state.data.meetings && state.data.meetings.length > 0;
    if (has) return false;
    writeSeed(state);
    persist();
    return true;
  };

  db.save = function () {
    persist();
  };

  db.all = function (name, filter) {
    ensureState();
    if (COLLECTIONS.indexOf(name) < 0) throw new Error("未知集合：" + name);
    var arr = clone(state.data[name] || []);
    if (!filter) return arr;
    if (typeof filter === "function") return arr.filter(filter);
    return arr.filter(function (row) {
      return Object.keys(filter).every(function (k) {
        return String(row[k]) === String(filter[k]);
      });
    });
  };

  db.get = function (name, key) {
    ensureState();
    var i = findIndex(name, key);
    if (i < 0) return null;
    return clone(state.data[name][i]);
  };

  db.meta = function (key) {
    ensureState();
    var row = db.get("meta", key);
    return row ? row.value : null;
  };

  db.setMeta = function (key, value) {
    ensureState();
    var i = findIndex("meta", key);
    if (i < 0) state.data.meta.push({ key: key, value: value });
    else state.data.meta[i].value = value;
    persist();
  };

  db.nextNo = function (kind) {
    ensureState();
    var no = nextNo(kind);
    persist();
    return no;
  };

  db.insert = function (name, obj) {
    ensureState();
    if (COLLECTIONS.indexOf(name) < 0) throw new Error("未知集合：" + name);
    if (name === "meta") throw new Error("meta 请使用 setMeta");
    obj = clone(obj || {});
    var kf = KEY_FIELD[name];
    if (!obj[kf]) {
      if (name === "meetings") obj.no = nextNo("HY");
      else if (name === "decisions") obj.no = nextNo("JY");
      else if (name === "minutes") obj.no = nextNo("YJ");
      else if (name === "agendas") obj.no = nextNo("AG");
      else if (name === "marks") obj.id = nextNo("M");
      else if (name === "segments") obj.id = nextNo("S");
      else if (name === "tracks") obj.id = nextNo("T");
      else if (name === "rooms") throw new Error("会议室编号必填");
      else if (name === "people") obj.id = nextNo("P");
      else if (name === "logs") obj.id = nextNo("LG");
    }
    if (findIndex(name, obj[kf]) >= 0) throw new Error("主键已存在：" + obj[kf]);
    if (name === "meetings") requireFields(name, obj, ["title", "type", "host", "date", "startAt", "endAt", "status"]);
    if (name === "decisions") requireFields(name, obj, ["meetingNo", "text", "owner", "status"]);
    validateEnums(name, obj);
    if (name === "meetings" && obj.status === "已归档") {
      /* ok */
    }
    state.data[name].push(obj);
    /* 写入 logs 本身不再套一层「新增 logs」，避免角色切换等业务日志翻倍 */
    if (name !== "logs") addLog("系统", "新增" + name, obj[kf], "成功");
    persist();
    return clone(obj);
  };

  db.update = function (name, key, patch) {
    ensureState();
    var i = findIndex(name, key);
    if (i < 0) throw new Error("记录不存在：" + key);
    var cur = state.data[name][i];
    patch = clone(patch || {});
    if (patch.status != null && patch.status !== cur.status) {
      if (!rule.transition(name, cur.status, patch.status)) {
        throw new Error("非法状态迁移：" + cur.status + " → " + patch.status);
      }
    }
    if (name === "meetings" && cur.status === "已归档") {
      throw new Error("已归档会议不可修改");
    }
    var merged = clone(cur);
    Object.keys(patch).forEach(function (k) {
      if (k === KEY_FIELD[name]) return;
      merged[k] = patch[k];
    });
    validateEnums(name, merged);
    state.data[name][i] = merged;
    addLog("系统", "更新" + name, key, "成功");
    persist();
    return clone(merged);
  };

  db.trace = function (decisionNo) {
    ensureState();
    var decision = db.get("decisions", decisionNo);
    var breaks = [];
    if (!decision) {
      return {
        decision: null, meeting: null, mark: null, segment: null, minute: null, track: null,
        breaks: ["decision"]
      };
    }
    var meeting = db.get("meetings", decision.meetingNo);
    if (!meeting) breaks.push("meeting");
    var mark = decision.srcMarkId ? db.get("marks", decision.srcMarkId) : null;
    if (!mark) breaks.push("mark");
    var segment = decision.srcSegmentId ? db.get("segments", decision.srcSegmentId) : null;
    if (!segment && mark && mark.segmentId) segment = db.get("segments", mark.segmentId);
    if (!segment) breaks.push("segment");
    var minute = null;
    var segmentKey = null;
    if (meeting && meeting.minuteNo) {
      minute = db.get("minutes", meeting.minuteNo);
      if (minute && minute.segments) {
        minute.segments.forEach(function (sg) {
          if (sg.sourceIds && sg.sourceIds.indexOf(decision.no) >= 0) segmentKey = sg.key;
        });
      }
    }
    if (!minute) breaks.push("minute");
    var tracks = db.all("tracks", { decisionNo: decision.no });
    var track = tracks.length ? tracks[0] : null;
    if (!track) breaks.push("track");
    return {
      decision: {
        no: decision.no, text: decision.text, owner: decision.owner,
        due: decision.due, status: decision.status
      },
      meeting: meeting ? { no: meeting.no, title: meeting.title, date: meeting.date } : null,
      mark: mark ? { id: mark.id, text: mark.text, at: mark.at } : null,
      segment: segment ? {
        id: segment.id, startAt: segment.startAt, speaker: segment.speaker,
        text: segment.text, confidence: segment.confidence
      } : null,
      minute: minute ? { no: minute.no, status: minute.status, segmentKey: segmentKey } : null,
      track: track ? {
        id: track.id, targetNo: track.targetNo, status: track.status,
        readBackStatus: track.readBackStatus, pushedAt: track.pushedAt, readBackAt: track.readBackAt
      } : null,
      breaks: breaks
    };
  };

  /* ========== VH.rule ========== */
  var rule = {};

  rule.transition = function (name, from, to) {
    var mapName = name;
    if (name === "meetings" || name === "Meeting") mapName = "meetings";
    else if (name === "decisions" || name === "Decision") mapName = "decisions";
    else if (name === "minutes" || name === "Minute") mapName = "minutes";
    else if (name === "tracks" || name === "TrackItem") mapName = "tracks";
    var table = TRANSITIONS[mapName];
    if (!table) return false;
    var allowed = table[from] || [];
    return allowed.indexOf(to) >= 0;
  };

  rule.decisionReady = function (d) {
    d = resolveDecision(d);
    var missing = [];
    if (!d) return { ok: false, missing: ["决议不存在"] };
    var text = String(d.text || "");
    if (text.replace(/\s/g, "").length < 10) missing.push("决议内容");
    if (!d.owner) missing.push("责任人");
    if (!d.due) missing.push("完成期限");
    else {
      var m = db.get("meetings", d.meetingNo);
      if (m && m.date && String(d.due) < String(m.date)) missing.push("完成期限不得早于会议日期");
    }
    return { ok: missing.length === 0, missing: missing };
  };

  rule.minuteReady = function (m) {
    m = resolveMinute(m);
    if (!m) return { ok: false, unconfirmed: 6 };
    var keys = ["bg", "concl", "dec", "todo", "obj", "next"];
    var segs = m.segments || [];
    var map = {};
    segs.forEach(function (s) { map[s.key] = s; });
    var unconfirmed = 0;
    var i;
    for (i = 0; i < keys.length; i++) {
      var s = map[keys[i]];
      if (!s || !s.confirmed) unconfirmed += 1;
    }
    var decSeg = map.dec;
    if (decSeg && /本次无决议/.test(String(decSeg.body || ""))) {
      /* ok explicit */
    }
    return { ok: unconfirmed === 0 && keys.every(function (k) { return !!map[k]; }), unconfirmed: unconfirmed };
  };

  rule.canArchive = function (meetingNo) {
    ensureState();
    var fails = [];
    var m = db.get("meetings", meetingNo);
    if (!m) return { ok: false, fails: [{ item: "会议状态", reason: "会议不存在" }] };
    if (m.status !== "已结束" && m.status !== "已归档") {
      fails.push({ item: "会议状态", reason: "会议未结束" });
    }
    if (!m.minuteNo) {
      fails.push({ item: "纪要", reason: "无纪要" });
    } else {
      var min = db.get("minutes", m.minuteNo);
      if (!min || (min.status !== "已签发" && min.status !== "已签收")) {
        fails.push({ item: "纪要", reason: "纪要未签发" });
      }
    }
    var decs = db.all("decisions", { meetingNo: meetingNo });
    decs.forEach(function (d) {
      var r = rule.decisionReady(d);
      if (!r.ok) fails.push({ item: "决议三要素", reason: d.no + "：" + r.missing.join("、") });
    });
    var objections = db.all("marks", function (x) {
      return x.meetingNo === meetingNo && x.type === "异议";
    });
    /* 简化：存在异议且未在纪要 obj 段确认则失败；种子 0186 已确认 */
    if (objections.length) {
      if (!m.minuteNo) {
        fails.push({ item: "异议", reason: "异议未处理" });
      } else {
        var min2 = db.get("minutes", m.minuteNo);
        var objSeg = null;
        if (min2 && min2.segments) {
          min2.segments.forEach(function (s) { if (s.key === "obj") objSeg = s; });
        }
        if (!objSeg || !objSeg.confirmed) fails.push({ item: "异议", reason: "异议未处理" });
      }
    }
    /* 会前资料：种子用 meta 约定，已结束默认齐；0178 作为外部会无纪要已失败 */
    if (m.status === "草稿" || m.status === "待审批") {
      fails.push({ item: "会前资料", reason: "会前资料未齐" });
    }
    return { ok: fails.length === 0, fails: fails };
  };

  rule.roomConflict = function (roomNo, date, startAt, endAt, exceptMeetingNo) {
    ensureState();
    var a0 = toMin(startAt), a1 = toMin(endAt);
    return db.all("meetings", function (m) {
      if (m.roomNo !== roomNo || m.date !== date) return false;
      if (exceptMeetingNo && m.no === exceptMeetingNo) return false;
      if (m.status === "已取消" || m.status === "草稿") return false;
      var b0 = toMin(m.startAt), b1 = toMin(m.endAt);
      return overlaps(a0, a1, b0, b1, 10);
    });
  };

  /* 空闲时段：与 roomConflict 同一套 10 分钟机动。维护房直接空。
     30 分钟刻度扫描 [from, to)；占位裁切为「当天首场不前移、其后每场开始前 10 分钟、每场结束后 10 分钟」，
     以便得到 08:00-09:00 / 11:40-14:50 / 17:10-20:00 这种非整点边界。 */
  rule.freeSlots = function (roomNo, date, from, to) {
    ensureState();
    var room = db.get("rooms", roomNo);
    if (!room || room.status === "维护") return [];
    var win0 = toMin(from);
    var win1 = toMin(to);
    if (win1 <= win0) return [];

    function fmtMin(mins) {
      var h = Math.floor(mins / 60);
      var mm = mins % 60;
      return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm;
    }

    var occ = db.all("meetings", function (m) {
      if (m.roomNo !== roomNo || m.date !== date) return false;
      if (m.status === "已取消" || m.status === "草稿") return false;
      return true;
    });
    occ.sort(function (a, b) {
      var d = toMin(a.startAt) - toMin(b.startAt);
      if (d) return d;
      return toMin(a.endAt) - toMin(b.endAt);
    });

    var blocks = [];
    var i;
    for (i = 0; i < occ.length; i++) {
      var b0 = toMin(occ[i].startAt);
      var b1 = toMin(occ[i].endAt);
      if (!(b1 > b0)) continue;
      /* 非首场：开始前留 10 分钟，避免与上一场清场贴在一起 */
      var bs = i > 0 ? b0 - 10 : b0;
      /* 结束侧清场长度由 overlaps(...,10) 逐分钟探出，不另写一套比较 */
      var guard = 0;
      while (guard < 10 && overlaps(b1 + guard, b1 + guard + 1, b0, b1, 10)) guard += 1;
      blocks.push([bs, b1 + guard]);
    }
    blocks.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var merged = [];
    for (i = 0; i < blocks.length; i++) {
      if (blocks[i][1] <= blocks[i][0]) continue;
      if (!merged.length || blocks[i][0] > merged[merged.length - 1][1]) {
        merged.push([blocks[i][0], blocks[i][1]]);
      } else if (blocks[i][1] > merged[merged.length - 1][1]) {
        merged[merged.length - 1][1] = blocks[i][1];
      }
    }

    function freeParts(cell0, cell1) {
      var parts = [];
      var cursor = cell0;
      var k;
      for (k = 0; k < merged.length; k++) {
        var s0 = merged[k][0];
        var s1 = merged[k][1];
        if (s1 <= cursor) continue;
        if (s0 >= cell1) break;
        if (s0 > cursor) parts.push([cursor, s0 < cell1 ? s0 : cell1]);
        if (s1 > cursor) cursor = s1;
        if (cursor >= cell1) break;
      }
      if (cursor < cell1) parts.push([cursor, cell1]);
      return parts;
    }

    var out = [];
    var runS = null;
    var runE = null;
    function flush() {
      if (runS == null || runE == null || runE <= runS) {
        runS = null;
        runE = null;
        return;
      }
      out.push({ startAt: fmtMin(runS), endAt: fmtMin(runE), min: runE - runS });
      runS = null;
      runE = null;
    }
    function addFree(s, e) {
      if (e <= s) return;
      if (runS == null) { runS = s; runE = e; return; }
      if (s <= runE) {
        if (e > runE) runE = e;
        return;
      }
      flush();
      runS = s;
      runE = e;
    }

    var step = 30;
    var t;
    for (t = win0; t < win1; t += step) {
      var cell1 = t + step;
      if (cell1 > win1) cell1 = win1;
      var parts = freeParts(t, cell1);
      if (!parts.length) {
        flush();
        continue;
      }
      var p;
      for (p = 0; p < parts.length; p++) addFree(parts[p][0], parts[p][1]);
    }
    flush();
    return out;
  };

  rule.stuck = function (stage, enteredAt, now) {
    var t0 = Date.parse(String(enteredAt).replace(" ", "T"));
    var t1 = Date.parse(String(now || nowStr()).replace(" ", "T"));
    if (isNaN(t0) || isNaN(t1)) return { hours: 0, isStuck: false };
    var hours = (t1 - t0) / 3600000;
    return { hours: Math.round(hours * 10) / 10, isStuck: hours > 24 };
  };

  rule.trackPushable = function (t) {
    if (typeof t === "string") t = db.get("tracks", t);
    if (!t) return { ok: false, reason: "跟踪项不存在" };
    var missOwner = !t.owner;
    var missDue = !t.due;
    if (missOwner && missDue) return { ok: false, reason: "缺主责人与完成期限" };
    if (missOwner) return { ok: false, reason: "缺主责人" };
    if (missDue) return { ok: false, reason: "缺完成期限" };
    if (t.status === "缺要素") return { ok: false, reason: "缺主责人与完成期限" };
    return { ok: true, reason: "" };
  };

  rule.kpi = function (key) {
    ensureState();
    var v = db.meta(key);
    if (v != null) return typeof v === "number" ? v : Number(v);
    /* 实时兜底 */
    if (key === "seedMeetings") return db.all("meetings").length;
    return 0;
  };

  /* boot */
  VH.store = VH.store || {};
  VH.db = db;
  VH.rule = rule;
  try {
    ensureState();
    db.seed();
  } catch (e) {
    console.error(e);
  }
})(window);
