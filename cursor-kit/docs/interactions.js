
(function(){
  "use strict";
  var host=document.getElementById('viewHost');
  /* 分类树：点击父节点逐级展开 / 收起（叶子节点不响应） */
  [].forEach.call(document.querySelectorAll('.rtree .rt'),function(r){
    var li=r.parentNode; if(!li||!li.querySelector) return;
    var ch=li.querySelector(':scope > .tchildren'); if(!ch) return;
    r.addEventListener('click',function(){
      var c=li.classList.toggle('collapsed');
      r.classList.toggle('collapsed',c);
      ch.hidden=c;
    });
  });
  var crumb=document.getElementById('crumbView');
  var navItems=[].slice.call(document.querySelectorAll('.nav-item'));
  var views=[].slice.call(document.querySelectorAll('.view'));

  function setTxt(id,txt){var e=document.getElementById(id);if(e)e.textContent=txt;}

  function show(id){
    var found=false;
    views.forEach(function(v){var on=(v.id===id);v.classList.toggle('active',on);if(on)found=true;});
    if(!found)return;
    navItems.forEach(function(n){n.classList.toggle('active',n.getAttribute('data-view')===id);});
    var cur=navItems.filter(function(n){return n.getAttribute('data-view')===id;})[0];
    if(cur&&crumb)crumb.textContent=cur.getAttribute('data-label');
    if(host)host.scrollTop=0;
  }

  navItems.forEach(function(n){
    n.addEventListener('click',function(){show(n.getAttribute('data-view'));});
  });

  document.addEventListener('click',function(e){
    var g=e.target.closest('[data-goto]');
    if(g){e.preventDefault();show(g.getAttribute('data-goto'));}
  });

  /* 页签：作用域限定在最近的 .tabgroup */
  document.querySelectorAll('.tabgroup').forEach(function(g){
    [].slice.call(g.querySelectorAll('.tab')).filter(function(x){return x.closest('.tabgroup')===g;}).forEach(function(t){
      t.addEventListener('click',function(){
        if(t.classList.contains('disabled'))return;
        [].slice.call(g.querySelectorAll('.tab')).filter(function(x){return x.closest('.tabgroup')===g;}).forEach(function(x){x.classList.toggle('active',x===t);});
        var k=t.getAttribute('data-tab');
        [].slice.call(g.querySelectorAll('.pane')).filter(function(q){return q.closest('.tabgroup')===g;}).forEach(function(p){p.classList.toggle('active',p.getAttribute('data-pane')===k);});
      });
    });
  });

  /* 采购类型双轨联动 */
  function applyType(view,t){
    if(!view)return;
    view.setAttribute('data-doctype',t);
    view.querySelectorAll('.pt-goods').forEach(function(e){e.hidden=(t!=='goods');});
    view.querySelectorAll('.pt-svc').forEach(function(e){e.hidden=(t!=='svc');});
    view.querySelectorAll('[data-g]').forEach(function(e){
      var v=(t==='goods')?e.getAttribute('data-g'):e.getAttribute('data-s');
      if(v===null)return;
      if(e.tagName==='INPUT'||e.tagName==='TEXTAREA'){e.value=v;}else{e.textContent=v;}
    });
    view.querySelectorAll('[data-typetag]').forEach(function(e){
      e.className='type '+(t==='goods'?'goods':'svc');
      e.textContent=(t==='goods'?'货物类':'服务类');
    });
    view.querySelectorAll('.seg[data-role="doctype"] button').forEach(function(b){
      b.classList.toggle('on',b.getAttribute('data-type')===t);
    });
    view.querySelectorAll('input[name="ptype"]').forEach(function(r){r.checked=(r.value===t);});
  }

  views.forEach(function(v){
    var t=v.getAttribute('data-doctype');
    if(t)applyType(v,t);
  });

  document.querySelectorAll('.seg[data-role="doctype"]').forEach(function(seg){
    seg.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click',function(){
        applyType(seg.closest('.view'),b.getAttribute('data-type'));
      });
    });
  });

  document.querySelectorAll('input[name="ptype"]').forEach(function(r){
    r.addEventListener('change',function(){
      if(r.checked)applyType(r.closest('.view'),r.value);
    });
  });

  /* 采购明细增行与合计 */
  function money(n){return '￥'+n.toLocaleString('zh-CN',{maximumFractionDigits:2});}
  function recalc(){
    var tb=document.getElementById('goodsRows');
    if(!tb)return;
    var total=0;
    tb.querySelectorAll('tbody tr').forEach(function(tr){
      var q=tr.querySelector('.qty'),p=tr.querySelector('.price'),cell=tr.querySelector('.sub');
      var qn=q?(parseFloat(q.value)||0):0, pn=p?(parseFloat(p.value)||0):0;
      var sub=qn*pn; total+=sub;
      if(cell)cell.textContent=money(sub);
    });
    var t=document.getElementById('goodsTotal');
    if(t)t.textContent=money(total);
  }

  document.querySelectorAll('[data-addrow]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var tb=document.getElementById(btn.getAttribute('data-addrow'));
      if(!tb)return;
      var tr=document.createElement('tr');
      tr.className='mrow';
      tr.innerHTML='<td><input type="text" value="新增明细"></td>'
        +'<td><input type="text" placeholder="规格型号"></td>'
        +'<td><input type="text" value="台"></td>'
        +'<td><input class="qty num" type="text" value="1" style="text-align:right"></td>'
        +'<td><input class="price num" type="text" value="0" style="text-align:right"></td>'
        +'<td class="money sub">￥0</td>'
        +'<td><input type="text" placeholder="备注"></td>'
        +'<td><button class="lk mut">删除</button></td>';
      tb.querySelector('tbody').appendChild(tr);
      recalc();
    });
  });

  document.addEventListener('click',function(e){
    var del=e.target.closest('.mrow .lk.mut');
    if(del&&del.textContent.trim()==='删除'){
      var row=del.closest('tr');
      if(row&&row.parentNode){row.parentNode.removeChild(row);recalc();}
    }
  });

  document.addEventListener('input',function(e){
    if(e.target.classList&&(e.target.classList.contains('qty')||e.target.classList.contains('price')))recalc();
  });

  /* 验收结论 → 不合格处理 */
  document.querySelectorAll('input[name="accResult"]').forEach(function(r){
    r.addEventListener('change',function(){
      var box=document.getElementById('rejectBox');
      if(box&&r.checked)box.hidden=(r.value!=='no');
    });
  });

  /* 供应商准入：服务类资质项 */
  var supCat=document.getElementById('supCat');
  if(supCat){
    supCat.addEventListener('change',function(){
      var q=document.getElementById('svcQual');
      if(q)q.hidden=(supCat.value!=='sv');
    });
  }

  /* 审批卡随选中需求联动 */
  var at=document.getElementById('apprTable');
  if(at){
    var rows=[].slice.call(at.querySelectorAll('tbody tr[data-sel]'));
    rows.forEach(function(tr){
      tr.addEventListener('click',function(){
        at.querySelectorAll('tbody tr').forEach(function(r){r.classList.toggle('sel',r===tr);});
        var d=tr.dataset;
        setTxt('apNo',d.no);
        var tp=document.getElementById('apType');
        if(tp)tp.innerHTML=(d.type==='svc')?'<span class="type svc">服务类</span>':'<span class="type goods">货物类</span>';
        setTxt('apDept',d.dept);
        setTxt('apAmt',d.amt);
        setTxt('apUsed',d.used);
        setTxt('apAfter',d.after);
        setTxt('apBal',d.bal);
        var svc=document.getElementById('svcReview');
        if(svc)svc.hidden=(d.type!=='svc');
        var box=document.getElementById('mergeBox');
        var btn=document.getElementById('mergeBtn');
        if(d.merge){
          if(box){box.hidden=false;var mt=document.getElementById('mergeText');if(mt)mt.textContent=d.merge;}
          if(btn)btn.hidden=false;
        }else{
          if(box)box.hidden=true;
          if(btn)btn.hidden=true;
        }
      });
    });
  }

  /* 供应商画像随选中行联动 */
  var st=document.getElementById('supTable');
  if(st){
    st.querySelectorAll('tbody tr[data-sel]').forEach(function(tr){
      tr.addEventListener('click',function(){
        st.querySelectorAll('tbody tr').forEach(function(r){r.classList.toggle('sel',r===tr);});
        var d=tr.dataset;
        setTxt('spName',d.name);
        setTxt('spYears',d.years);
        setTxt('spOrders',d.orders);
        setTxt('spAmt',d.amt);
        setTxt('spAnom',d.anom);
        setTxt('spResp',d.resp);
        setTxt('spCat',d.cat);
        var sc=document.getElementById('spScore');
        if(sc)sc.innerHTML=d.score+' <small>/ 5.0</small>';
        var wrap=document.getElementById('spSvcWrap');
        if(wrap){
          var isSvc=(d.cat==='服务');
          wrap.hidden=!isSvc;
          if(isSvc){setTxt('spTeam',d.team);setTxt('spCity',d.city);setTxt('spCases',d.cases);}
        }
      });
    });
  }

  /* 开关 */
  document.querySelectorAll('.sw').forEach(function(s){
    s.addEventListener('click',function(){s.classList.toggle('on');});
  });

  /* 台账阶段导航 */
  document.querySelectorAll('.stages .stage').forEach(function(s){
    s.addEventListener('click',function(){
      s.parentNode.querySelectorAll('.stage').forEach(function(x){x.classList.toggle('active',x===s);});
    });
  });

  /* 满意度方点 */
  document.querySelectorAll('.dots').forEach(function(g){
    g.querySelectorAll('.dot').forEach(function(dt,i){
      dt.addEventListener('click',function(){
        g.querySelectorAll('.dot').forEach(function(x,j){x.classList.toggle('on',j<=i);});
      });
    });
  });

  /* 流程画布节点选中 */
  document.querySelectorAll('.fnode').forEach(function(n){
    n.addEventListener('click',function(){
      n.parentNode.querySelectorAll('.fnode').forEach(function(x){x.classList.toggle('cur',x===n);});
    });
  });

  /* 表单画布字段选中 */
  document.querySelectorAll('.ffld').forEach(function(f){
    f.addEventListener('click',function(){
      f.parentNode.querySelectorAll('.ffld').forEach(function(x){x.classList.toggle('on',x===f);});
    });
  });

  recalc();
  /* ===== v-19 采购分类：三级分类树 + 新增/修改/停用分类 + 全系统取数 ===== */
(function(){
  "use strict";
  var v=document.getElementById('v-19'); if(!v)return;

  /* ---------- 数据：类型 → 一级 → 二级 → 三级 → 条目（q=真实条目数，it=展示样例） ---------- */
  var CAT=[
    {t:'WL',n:'货物类',subj:'—',asset:0,tax:'13%',c:[
      {n:'办公设备',subj:'设备购置费',asset:1,tax:'13%',c:[
        {n:'计算机设备',u:'台',c:[
          {n:'结构计算工作站',q:6,u:'台',it:[
            ['结构计算工作站 64 核','塔式 64 核 256G',42000,2],
            ['结构计算工作站 32 核','塔式 32 核 128G',26000,3],
            ['图形计算节点','双路 48 核 192G',38000,0],
            ['算力扩展卡组','GPU 24G ×2',18000,1,1]]},
          {n:'图形工作站',q:7,u:'台',it:[
            ['图形工作站（单路）','16 核 64G',18600,1],
            ['图形工作站（双路）','32 核 128G',29800,2],
            ['移动图形工作站','15.6 寸 16 核 32G',21500,1]]},
          {n:'显示与外设',q:5,u:'台',it:[
            ['显示器 27 寸 4K','IPS 3840×2160',2480,6],
            ['显示器 32 寸 2K','VA 2560×1440',1980,3],
            ['键鼠套装','无线 静音',260,12,1]]}]},
        {n:'机房设施',u:'套',c:[
          {n:'机柜与布线',q:5,u:'套',it:[['机柜 42U','600×1000 含理线',3200,2],['配线架 24 口','Cat6 含模块',860,4]]},
          {n:'供配电与 UPS',q:4,u:'套',it:[['不间断电源 3kVA','在线式 2h 备电',5200,2],['蓄电池组','12V 100Ah ×8',6800,1]]},
          {n:'机房空调与监控',q:3,u:'套',it:[['精密空调 5.5kW','恒温恒湿 含安装',26000,1],['温湿度监控','8 探头 含告警',4200,1]]}]},
        {n:'设备配件',u:'套',c:[
          {n:'绘图仪配件',q:9,u:'套',it:[['进纸辊组件','适配 44 寸机型',4200,2],['硒鼓组件 黑色','高容量 12000 页',1680,5]]},          {n:'打印设备配件',q:4,u:'套',it:[['定影单元','适配 A3 复合机',2400,1],['搓纸轮组','3 件套',320,3]]},
          {n:'通用配件',q:3,u:'个',it:[['电源适配器 19V','90W 原厂',180,4,1],['数据线缆','Type-C 2m',96,8]]}]}]},
      {n:'办公耗材',subj:'办公耗材',asset:0,tax:'13%',c:[
        {n:'工程图纸纸',u:'卷',c:[
          {n:'工程图纸卷纸',q:6,u:'卷',it:[['工程复印纸 A0','80g 卷装 50m',260,20],['描图纸 A1','90g 卷装 50m',320,6,1]]},
          {n:'复印纸',q:5,u:'包',it:[['复印纸 A4','80g 500 张/包',24,120],['复印纸 A3','80g 500 张/包',46,40]]},
          {n:'特种纸',q:3,u:'包',it:[['彩喷纸 A2','120g 100 张/包',88,10,1]]}]},
        {n:'打印耗材',u:'支',c:[
          {n:'墨盒与墨粉',q:9,u:'支',it:[['墨粉盒 黑色','适配复合机 高容量',380,24],['彩色墨盒套装','四色 一套',460,12,1]]},
          {n:'硒鼓',q:5,u:'支',it:[['硒鼓 黑色','高容量 12000 页',680,8]]},
          {n:'绘图仪墨水',q:3,u:'套',it:[['绘图仪墨水 四色','130ml ×4',780,6]]}]},
        {n:'文具用品',u:'盒',c:[
          {n:'书写文具',q:4,u:'盒',it:[['中性笔 0.5','12 支/盒',36,30]]},
          {n:'装订用品',q:3,u:'盒',it:[['装订夹条 A4','10 支/盒',28,20,1]]}]}]},
      {n:'办公家具',subj:'办公家具',asset:1,tax:'13%',c:[
        {n:'办公桌椅',u:'套',c:[
          {n:'工位与桌椅',q:5,u:'套',it:[['员工工位 1.4m','屏风 含活动柜',1680,6],['人体工学椅','网布 可调节',980,10]]},
          {n:'会议桌椅',q:4,u:'套',it:[['会议桌 3.6m','12 人位 含线盒',4200,1,1]]}]},
        {n:'储物与收纳',u:'个',c:[
          {n:'文件柜',q:4,u:'个',it:[['钢制文件柜','四门 1.8m',860,8]]},
          {n:'货架与推车',q:3,u:'个',it:[['层板货架','4 层 2m 承重 200kg',520,4]]}]}]},
      {n:'劳保用品',subj:'劳保用品',asset:0,tax:'13%',c:[
        {n:'防护用品',u:'件',c:[
          {n:'安全帽与护具',q:4,u:'件',it:[['安全帽','ABS 带下颏带',46,20],['反光背心','均码 高亮',38,15,1]]},
          {n:'劳保鞋服',q:3,u:'双',it:[['劳保鞋','防砸防刺穿',180,12]]}]},
        {n:'清洁用品',u:'瓶',c:[
          {n:'清洁剂',q:3,u:'瓶',it:[['多效清洁剂','5L',68,10]]},
          {n:'清洁工具',q:2,u:'套',it:[['尘推套装','60cm 含替换头',96,6]]}]}]}]},
    {t:'FW',n:'服务类',subj:'—',asset:0,tax:'6%',c:[
      {n:'设备维保',subj:'设备维保费',asset:0,tax:'6%',c:[
        {n:'办公设备维保',u:'年',c:[
          {n:'绘图仪维保',q:4,u:'年',it:[['绘图仪年度维保','4 次保养 + 不限次故障',36000,1]]},
          {n:'打印复印设备维保',q:4,u:'年',it:[['复合机年度维保','季度保养 4 次',12000,2]]}]},
        {n:'机电空调维保',u:'年',c:[
          {n:'空调维保',q:4,u:'年',it:[['空调维保（多联机）','季度保养 2 次',18000,1]]},
          {n:'电梯与配电维保',q:2,u:'年',it:[['配电房巡检','月度 12 次',9600,1]]}]}]},
      {n:'软件与信息服务',subj:'软件与信息服务费',asset:0,tax:'6%',c:[
        {n:'软件授权',u:'年',c:[
          {n:'设计软件授权',q:4,u:'年',it:[['审图软件年度授权','50 节点',81500,1],['BIM 协同平台授权','20 并发',68000,1]]},
          {n:'办公软件与协作',q:3,u:'年',it:[['办公套件订阅','50 席 一年',12800,1]]}]},
        {n:'数据与云服务',u:'年',c:[
          {n:'云主机与存储',q:3,u:'年',it:[['云主机 8C32G','3 台 年付',21600,1]]},
          {n:'数据与接口服务',q:2,u:'年',it:[['图纸存储扩容','2TB 年付',4800,1]]}]}]},
      {n:'后勤服务',subj:'后勤服务费',asset:0,tax:'6%',c:[
        {n:'物业与绿植',u:'年',c:[
          {n:'绿植养护',q:3,u:'年',it:[['办公区绿植养护','月度 1 次 42 盆',9600,1]]},
          {n:'保洁与保安',q:3,u:'年',it:[['办公区保洁','日 2 次',42000,1]]}]},
        {n:'印刷与装订',u:'次',c:[
          {n:'标书装订',q:2,u:'次',it:[['标书装订','每套 3 册',260,12]]},
          {n:'晒图与复印',q:2,u:'张',it:[['工程图晒图','A0 每张',8,800]]}]}]},
      {n:'专业咨询',subj:'专业咨询费',asset:0,tax:'6%',c:[
        {n:'审图与咨询',u:'项',c:[
          {n:'精细化审图',q:3,u:'项',it:[['精细化审图（建筑）','按建筑面积计价',6,12]]},
          {n:'设计优化咨询',q:2,u:'项',it:[['结构设计优化','按项目 含意见书',48000,1]]}]},
        {n:'检测与认证',u:'项',c:[
          {n:'材料与结构检测',q:2,u:'项',it:[['材料检测','每批次 含报告',3200,3]]},
          {n:'体系认证',q:1,u:'项',it:[['质量体系认证','ISO 9001 三年',28000,1]]}]}]}]}
  ];

  /* ---------- 索引：编码 / 上级 / 层级 / 条目编码 ---------- */
  var IDX={}, ROOT=[];
  function p2(n){return n<10?'0'+n:''+n;}
  function p3(n){return n<10?'00'+n:n<100?'0'+n:''+n;}
  function walk(list,parent,type,lv){
    list.forEach(function(nd,i){
      nd.p=parent; nd.type=type; nd.lv=lv;
      nd.code=(parent? parent.code+'-' : type.t+'-')+p2(i+1);
      nd.seq=i+1;
      if(lv<3){
        nd.items=[];
        walk(nd.c,nd,type,lv+1);
      }else{
        nd.items=(nd.it||[]).map(function(r,k){
          return {code:nd.code+'-'+p3(k+1),n:r[0],s:r[1],p:r[2],used:r[3],off:r[4]||0};
        });
      }
      IDX[nd.code]=nd;
    });
  }
  CAT.forEach(function(t){ t.lv=0; t.code=t.t; t.p=null; IDX[t.t]=t; walk(t.c,t,t,1); });

  function sub(nd){          /* 子树条目数 */
    if(nd.lv===3) return nd.q;
    if(nd.lv===0) return nd.c.reduce(function(a,x){return a+sub(x);},0);
    return nd.c.reduce(function(a,x){return a+sub(x);},0);
  }
  var DOCW={'WL-01':9,'WL-02':12,'WL-03':3,'WL-04':2,'FW-01':2,'FW-02':2,'FW-03':1,'FW-04':1};
  function rootOf(nd){while(nd.lv>1)nd=nd.p;return nd;}
  function docs(nd){var r=rootOf(nd),w=DOCW[r.code]||1;return Math.max(0,Math.round(w*sub(nd)/sub(r)));}
  function effOff(nd){       /* 节点自身或任一祖先被停用 */
    var x=nd;
    while(x){ if(x.off) return true; x=x.p; }
    return false;
  }
  function itemOff(x,l3){return !!x.off||effOff(l3);}
  function cnt(nd){
    if(nd.lv===3){var on=nd.items.filter(function(x){return !itemOff(x,nd);}).length;return {on:on,off:nd.items.length-on,q:nd.q};}
    var offC=0;
    (function rec(n){(n.c||[]).forEach(function(x){if(x.lv===3){offC+=x.items.filter(function(y){return itemOff(y,x);}).length;}else rec(x);});})(nd);
    return {q:sub(nd),off:offC};
  }

  var sel='WL-01-01', open={'WL':1,'WL-01':1}, allOpen=false, q='', iq='';
  var toastEl=null, tt=null;
  function toast(m){
    if(!toastEl){toastEl=document.createElement('div');toastEl.className='pl-toast';toastEl.id='ccToast';document.body.appendChild(toastEl);}
    toastEl.innerHTML=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('on');},3000);
  }
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function money(n){return '￥'+Number(n).toLocaleString('en-US');}

  /* ---------- 树 ---------- */
  function hit(nd){
    if(!q) return true;
    if((nd.n+' '+nd.code).toLowerCase().indexOf(q)>=0) return true;
    if(nd.lv===3) return nd.items.some(function(x){return (x.n+' '+x.s+' '+x.code).toLowerCase().indexOf(q)>=0;});
    return (nd.c||[]).some(hit);
  }
  function rowsHtml(list){
    var h='';
    list.forEach(function(nd){
      if(!hit(nd)) return;
      var kids=nd.c&&nd.c.length, op=q?true:!!open[nd.code];
      var c=cnt(nd);
      h+='<li><div class="cc-row'+(sel===nd.code?' on':'')+((nd.off||nd.status===0)?' off':'')+'" data-c="'+nd.code+'">'
        +'<i class="cc-car'+(kids?(op?'':' cl'):' none')+'"></i>'
        +'<span class="cc-nm">'+esc(nd.n)+'</span>'
        +'<span class="cc-lv'+(nd.lv===1?' l1':'')+'">'+(nd.lv===0?'类':nd.lv===1?'一':nd.lv===2?'二':'三')+'</span>'
        +'<span class="cc-cnt">'+(nd.lv===3?nd.q:kids)+'</span>'
        +'<span class="cc-act">'
        +(nd.lv<3?'<button data-x="add" title="新增下级分类">＋</button>':'')
        +'<button data-x="edit" title="编辑分类">改</button>'
        +'<button data-x="off" title="停用 / 启用">'+(nd.off?'启':'停')+'</button>'
        +'</span></div>';
      if(kids) h+='<ul class="cc-ul"'+(op?'':' hidden')+'>'+rowsHtml(nd.c)+'</ul>';
      h+='</li>';
    });
    return h;
  }
  function renderTree(){
    var h='<ul class="cc-ul">', any=false;
    CAT.forEach(function(t){ if(hit(t)){ h+=rowsHtml([t]); any=true; } });
    h+='</ul>';
    if(!any) h='<div style="padding:18px 16px;color:#8A8478;font-size:12px;line-height:1.7">没有匹配的分类或条目<br>可换关键词，或清空搜索后从头浏览</div>';
    var box=document.getElementById('ccTree'); if(box) box.innerHTML=h;
    var cl=document.getElementById('ccSearchClear'); if(cl) cl.hidden=!q;
  }

  /* ---------- 详情 ---------- */
  function kv(dt,dd){return '<div class="cc-f"><dt>'+dt+'</dt><dd title="'+esc(dd)+'">'+esc(dd)+'</dd></div>';}
  function pathHtml(nd){
    var a=[],x=nd;
    while(x){a.unshift(x);x=x.p;}
    return a.map(function(n,i){return (i===a.length-1?'<b>'+esc(n.n)+'</b>':esc(n.n))+(i<a.length-1?'<i>/</i>':'');}).join('');
  }
  function minors(){
    var nd=IDX[sel]||IDX['WL-01-01'];
    document.getElementById('ccDetTitle').textContent=(nd.p?nd.p.n+' / ':'')+nd.n;
    var lvTxt=nd.lv===0?'类型':nd.lv===1?'一级分类':nd.lv===2?'二级分类':'三级分类';
    var badge=document.getElementById('ccDetBadge');
    badge.textContent=nd.off?'已停用':'启用';badge.className='badge '+(nd.off?'off':'ok');
    var c=cnt(nd),offNum=nd.off?1:0;
    var h='';
    h+=kv('分类编码',nd.code);
    h+=kv('层级',lvTxt+(nd.lv<3?'（下设 '+(nd.c?nd.c.length:0)+' 个'+(nd.lv===0?'一级':nd.lv===1?'二级':'三级')+'）':'（挂条目）'));
    h+=kv('上级分类',nd.p?nd.p.n+(nd.p.p?' / '+nd.p.p.n:''):'—');
    h+=kv('类型',nd.type.n+'（'+nd.type.t+'）');
    h+=kv('默认预算科目',subjOf(nd)+(nd.subj?'':'（继承上级）'));
    h+=kv('默认计量单位',unitOf(nd)+(nd.u?'':'（继承上级）'));
    h+=kv('默认税率',nd.tax||nd.type.tax||'13%');
    h+=kv('资产登记',nd.lv===0?'—':(assetOf(nd)?'需登记（验收建卡）':'不需登记（直接费用化）'));
    h+=kv('目录条目',c.q+' 条'+(nd.lv===3?(c.off?'（停用 '+c.off+' 条）':''):'（含下级）'));
    h+=kv('引用单据',docs(nd)+' 单');
    h+=kv('最近变更',nd.chg||'2026-11-20 发布');
    h+=kv('状态',nd.off?'已停用 · 不出现在下拉':'启用 · 参与取数');
    document.getElementById('ccDetail').innerHTML='<div style="grid-column:1 / -1" class="cc-path">'+pathHtml(nd)+'</div>'+h;
    /* 子表 */
    var hd=document.getElementById('ccSubHd'), hdr=document.getElementById('ccSubHdR'), sub=document.getElementById('ccSub');
    if(nd.lv<3){
      hd.textContent=nd.lv===0?'一级分类':'下级分类';
      hdr.textContent=nd.c.length+' 个'+(nd.lv===0?'一级':nd.lv===1?'二级':'三级')+' · 共 '+sub0(nd)+' 条条目'+(cnt(nd).off?' · 停用 '+cnt(nd).off+' 条':'');
      var s='<div class="card-bd flush"><div class="tblwrap"><table class="tbl dense" style="table-layout:fixed">'
        +'<colgroup><col style="width:132px"><col><col style="width:52px"><col style="width:64px"><col style="width:120px"><col style="width:54px"><col style="width:60px"><col style="width:110px"></colgroup>'
        +'<thead><tr><th>编码</th><th>名称</th><th class="num">下级</th><th class="num">条目</th><th>默认预算科目</th><th>资产</th><th>状态</th><th>操作</th></tr></thead><tbody>';
      nd.c.forEach(function(x){
        var cc=cnt(x);
        s+='<tr><td class="td-code">'+x.code+'</td><td>'+esc(x.n)+'</td><td class="num">'+(x.lv<3?x.c.length:0)+'</td><td class="num">'+cc.q+'</td><td class="voc">'+esc(subjOf(x))+'</td><td>'+(assetOf(x)?'是':'否')+'</td><td><span class="badge '+(x.off?'off':'ok')+'">'+(x.off?'停用':'启用')+'</span></td><td><button class="lk" data-go-c="'+x.code+'">进入</button><button class="lk" data-ed-c="'+x.code+'">编辑</button></td></tr>';
      });
      s+='</tbody></table></div></div><div class="matnote">一级改科目会级联到全部下级与新单据；停用会级联下级与条目，历史单据按快照保留</div>';
      sub.innerHTML=s;
    }else{
      hd.textContent='目录条目';
      var list=nd.items.filter(function(x){return !iq||(x.n+' '+x.s+' '+x.code).toLowerCase().indexOf(iq)>=0;});
      var onN=nd.items.filter(function(x){return !itemOff(x,nd);}).length;
      hdr.textContent='共 '+nd.q+' 条 · 显示 '+nd.items.length+' 条 · 在用 '+onN+' / 停用 '+(nd.items.length-onN);
      var t='<div class="cc-sbtb"><div class="cc-search"><input type="text" id="ccItemQ" placeholder="搜条目名称 / 编码" value="'+esc(iq)+'"></div><button class="btn sm" data-x="additem">＋ 新增条目</button><span class="mini">共 '+list.length+' 条显示 · 全部只读带出到采购单据</span></div>'
        +'<div class="tblwrap"><table class="tbl dense cat" style="table-layout:fixed">'
        +'<colgroup><col style="width:140px"><col><col style="width:24%"><col style="width:44px"><col style="width:86px"><col style="width:64px"><col style="width:60px"><col style="width:86px"></colgroup>'
        +'<thead><tr><th>编码</th><th>条目名称</th><th>规格型号</th><th>单位</th><th class="money">参考单价</th><th class="num">年度选用</th><th>状态</th><th>操作</th></tr></thead><tbody>';
      if(!list.length) t+='<tr><td colspan="8" class="mini" style="text-align:center;height:60px">无匹配条目</td></tr>';
      list.forEach(function(x){
        var of=itemOff(x,nd);
        t+='<tr><td class="td-code">'+x.code+'</td><td>'+esc(x.n)+'</td><td class="voc">'+esc(x.s)+'</td><td class="voc">'+esc(x.u||nd.u||'')+'</td><td class="money">'+money(x.p)+'</td><td class="num">'+x.used+'</td><td><span class="badge '+(of?'off':'ok')+'">'+(of?'停用':'在用')+'</span></td><td><button class="lk" data-ed-i="'+x.code+'">编辑</button><button class="lk '+(of?'':'bad')+'" data-og-i="'+x.code+'">'+(of?'启用':'停用')+'</button></td></tr>';
      });
      t+='</tbody></table></div><div class="matnote">共 '+nd.q+' 条，显示 '+list.length+' 条；停用条目不出现在需求、询价、订单、零星采购的下拉中，已引用单据按原快照保留</div>';
      sub.innerHTML=t;
      var box=document.getElementById('ccItemQ');
      if(box){box.addEventListener('input',function(){iq=box.value.trim().toLowerCase();minors();var b2=document.getElementById('ccItemQ');if(b2){b2.focus();b2.setSelectionRange(b2.value.length,b2.value.length);}});}
    }
    document.getElementById('ccDetAdd').disabled=nd.lv>=3;
    document.getElementById('ccDetOff').textContent=nd.off?'启用':'停用';
  }
  function sub0(nd){return sub(nd);}
  function subjOf(nd){
    var x=nd;
    while(x){ if(x.subj&&x.subj!=='—') return x.subj; x=x.p; }
    return nd.type.subj&&nd.type.subj!=='—'?nd.type.subj:'未设科目';
  }
  function unitOf(nd){
    var x=nd;
    while(x){ if(x.u) return x.u; x=x.p; }
    return '按条目';
  }
  function assetOf(nd){
    var x=nd;
    while(x){ if(typeof x.asset==='number') return x.asset; x=x.p; }
    return 0;
  }

  /* ---------- KPI ---------- */
  function kpis(){
    var l1=0,l2=0,l3=0,it=0,off=0;
    CAT.forEach(function(t){
      l1+=t.c.length;
      t.c.forEach(function(a){
        l2+=a.c.length;
        a.c.forEach(function(b){
          l3+=b.c.length;
          b.c.forEach(function(c3){
            it+=c3.q;
            off+=c3.items.filter(function(x){return itemOff(x,c3);}).length;
          });
        });
      });
    });
    var set=function(id,x){var e=document.getElementById(id);if(e)e.textContent=x;};
    set('ccK1',l1);set('ccK2',l2);set('ccK3',l3);set('ccK4',it);set('ccK5',off);
    set('ccKpItems',it);set('ccKpOn',it-off);set('ccKpOff',off);
    set('ccKpCat',l3);set('ccKpL1',l1);set('ccKpL2',l2);
  }

  /* ---------- 渲染入口 ---------- */
  function render(){renderTree();minors();kpis();}

  /* ---------- 树交互 ---------- */
  document.getElementById('ccTree').addEventListener('click',function(e){
    var row=e.target.closest('.cc-row'); if(!row) return;
    var code=row.getAttribute('data-c'), nd=IDX[code]; if(!nd) return;
    var b=e.target.closest('button');
    if(b){
      e.stopPropagation();
      var x=b.getAttribute('data-x');
      if(x==='add'){ccOpen('new',null,nd);return;}
      if(x==='edit'){ccOpen('edit',nd,null);return;}
      if(x==='off'){toggleOff(nd);return;}
      return;
    }
    if(e.target.classList.contains('cc-car')){
      if(!(nd.c&&nd.c.length)) return;
      open[code]=!open[code];
      renderTree();
      return;
    }
    sel=code;iq='';render();
  });

  function toggleOff(nd){
    var on=!nd.off;
    nd.off=on?1:0;
    nd.chg=today()+' '+nowHM()+' · '+(on?'停用':'启用');
    bump(on?'停用':'启用',nd);
    render();syncCl();
    toast((on?'已停用':'已启用')+' <b>'+esc(nd.n)+'</b>（'+nd.code+'）· 该分类'+(on?'及其下级、条目不再出现在任何下拉':'及其下级、条目恢复取数'));
  }

  /* ---------- 分类弹窗 ---------- */
  var ccMask=document.getElementById('ccMask'), modal={mode:'new',node:null,parent:null,lv:1};
  var ccParent=document.getElementById('ccParent'), ccKind=document.getElementById('ccKind');
  function pad2(n){return n<10?'0'+n:''+n;}
  function today(){var d=new Date();return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());}
  function nowHM(){var d=new Date();return pad2(d.getHours())+':'+pad2(d.getMinutes());}

  function fillParents(presetParent){
    var h='<option value="">— 作为一级分类 —</option>';
    CAT.forEach(function(t){
      t.c.forEach(function(a){
        h+='<option value="'+a.code+'">'+t.n+' / '+a.n+'（一级）</option>';
        a.c.forEach(function(b){
          h+='<option value="'+b.code+'">'+t.n+' / '+a.n+' / '+b.n+'（二级）</option>';
        });
      });
    });
    ccParent.innerHTML=h;
    ccParent.value=presetParent||'';
  }
  function lvOfParent(code){
    if(!code) return 1;
    var p=IDX[code]; return p?p.lv+1:1;
  }
  function nextCode(parentCode,lv){
    var parent=parentCode?IDX[parentCode]:null;
    var list=parent?parent.c:CAT[0].c; // 仅用于取序号长度；下面按真实类型取
    var type=parent?parent.type:(ccKind.value==='FW'?CAT[1]:CAT[0]);
    list=parent?parent.c:type.c;
    var seq=list.length+1;
    var base=parent?parent.code:type.t;
    return {code:base+'-'+pad2(seq),seq:seq};
  }
  function ccMode(){
    var parentCode=ccParent.value;
    var lv=modal.mode==='edit'?modal.node.lv:lvOfParent(parentCode);
    var parent=parentCode?IDX[parentCode]:(modal.mode==='edit'?modal.node.p:null);
    var type=modal.mode==='edit'?modal.node.type:(parent?parent.type:(ccKind.value==='FW'?CAT[1]:CAT[0]));
    var codeInfo=modal.mode==='edit'?{code:modal.node.code,seq:modal.node.seq}:nextCode(parentCode,lv);
    return {lv:lv,parent:parent,type:type,code:codeInfo.code,seq:codeInfo.seq};
  }
  function calcChecks(){
    var st=ccMode();
    var name=(document.getElementById('ccName').value||'').trim();
    var siblings=(st.lv===1?st.type.c:(st.parent?st.parent.c:[]));
    var dup=siblings.some(function(x){return x.n===name&&(!modal.node||x!==modal.node);});
    var memo=(document.getElementById('ccMemo').value||'').trim();
    var docsNow=modal.mode==='edit'?docs(modal.node):0;
    var list=[
      {ok:name.length>=2,t:name.length>=2?'名称已填（≥2 字）':'分类名称未填或过短'},
      {ok:name.length>=2&&!dup,t:name.length<2?'待填名称后校验同级重名':dup?'同级已有同名分类':'同级不重名'},
      {ok:st.lv<=3,t:st.lv<=3?'层级合法（第 '+st.lv+' 级）':'最多三级，不可再加下级'},
      {ok:true,t:'编码唯一：'+st.code},
      {ok:!(modal.mode==='edit'&&docsNow>0&&memo.length<10),t:(modal.mode==='edit'&&docsNow>0)?(memo.length>=10?'已引用分类，变更说明 '+memo.length+' 字':'已引用 '+docsNow+' 单，变更说明需 ≥10 字'):'无需变更说明'}
    ];
    var h='';
    list.forEach(function(x){h+='<span class="'+(x.ok?'ok':'bad')+'"><i>'+(x.ok?'✓':'!')+'</i>'+x.t+'</span>';});
    document.getElementById('ccChk').innerHTML=h;
    return {ok:list.every(function(x){return x.ok;}),st:st,name:name,dup:dup,memo:memo,docsNow:docsNow};
  }
  function refreshModal(){
    var st=ccMode();
    document.getElementById('ccCode').textContent=st.code;
    document.getElementById('ccPrev').textContent=st.code;
    document.getElementById('ccLv').textContent=st.lv===1?'一级分类':st.lv===2?'二级分类':'三级分类';
    document.getElementById('ccNextSeq').textContent='同级下一个流水：'+pad2(st.seq);
    var path=[st.type.n];
    var p=st.parent;var arr=[];while(p){arr.unshift(p.n);p=p.p;}
    document.getElementById('ccPath').innerHTML=path.concat(arr).join(' <i>/</i> ');
    var subj=(st.parent?st.parent.subj:st.type.subj);
    if(subj&&subj!=='—'&&document.getElementById('ccSubj').value!==subj){/* keep user's pick */}
    var node=modal.node;
    var it=node?sub(node):0;
    document.getElementById('ccImpChild').textContent=node?(node.lv<3?node.c.length:0):0;
    document.getElementById('ccImpItem').textContent=it;
    document.getElementById('ccImpDoc').textContent=node?docs(node):'—';
    document.getElementById('ccImpSup').textContent=node?Math.max(0,Math.round(it/6)):0;
    calcChecks();
  }
  function ccOpen(mode,node,parent){
    modal={mode:mode,node:node||null,parent:parent||null};
    var st;
    ccKind.disabled=(mode==='edit');
    ccParent.disabled=(mode==='edit');
    document.getElementById('ccTtl').textContent=mode==='edit'?'编辑分类':'新增分类';
    document.getElementById('ccHint').textContent=mode==='edit'
      ?'编码与上级不可改 · 更名 / 改科目 / 停用发布后对新单据生效 · 历史单据按原快照保留'
      :'系统管理员提交即发布 · 发布后新单据生效，历史单据按原快照保留';
    document.getElementById('ccErr').textContent='';
    document.getElementById('ccMemo').value='';
    if(mode==='edit'){
      ccKind.value=node.type.t;
      fillParents(node.p?node.p.code:'');
      document.getElementById('ccName').value=node.n;
      document.getElementById('ccSubj').value=subjOf(node);
      document.getElementById('ccUnit').value=unitOf(node);
      document.getElementById('ccTax').value=node.tax||node.type.tax||'13%';
      document.getElementById('ccAsset').classList.toggle('on',!!assetOf(node));
      document.getElementById('ccStatus').value=node.off?'0':'1';
      document.getElementById('ccSort').value=node.seq||1;
      document.getElementById('ccMemo2').value=node.memo||'';
      document.getElementById('ccMemoReq').hidden=docs(node)===0;
    }else{
      var lv=parent?parent.lv+1:1;
      ccKind.value=parent?parent.type.t:'WL';
      fillParents(parent&&parent.lv<3?parent.code:'');
      document.getElementById('ccName').value='';
      document.getElementById('ccSubj').value=parent?subjOf(parent):'设备购置费';
      document.getElementById('ccUnit').value=parent?unitOf(parent):'项';
      document.getElementById('ccTax').value=parent?parent.tax||parent.type.tax:'13%';
      document.getElementById('ccAsset').classList.toggle('on',!!(parent&&parent.asset));
      document.getElementById('ccStatus').value='1';
      document.getElementById('ccSort').value=lv===1?(parent?0:0)+1:1;
      document.getElementById('ccMemo2').value='';
      document.getElementById('ccMemoReq').hidden=true;
    }
    ccMask.hidden=false;document.body.classList.add('masked');
    refreshModal();
    document.getElementById('ccName').focus();
  }
  function ccClose(){ccMask.hidden=true;document.body.classList.remove('masked');}

  ccKind.addEventListener('change',function(){fillParents('');refreshModal();});
  ccParent.addEventListener('change',function(){refreshModal();});
  ['ccName','ccMemo'].forEach(function(id){var e=document.getElementById(id);e.addEventListener('input',function(){calcChecks();});});
  document.getElementById('ccAsset').addEventListener('click',function(){this.classList.toggle('on');});
  document.getElementById('ccStatus').addEventListener('change',function(){
    if(this.value==='0') toast('停用会级联下级分类与条目，历史单据按快照保留');
  });
  document.querySelectorAll('[data-cc-close]').forEach(function(b){b.addEventListener('click',ccClose);});
  ccMask.addEventListener('click',function(e){if(e.target===ccMask)ccClose();});
  document.getElementById('ccNew').addEventListener('click',function(){ccOpen('new',null,null);});
  document.getElementById('ccAddRoot').addEventListener('click',function(){ccOpen('new',null,null);});
  document.getElementById('ccDetAdd').addEventListener('click',function(){var nd=IDX[sel];ccOpen('new',null,nd);});
  document.getElementById('ccDetEdit').addEventListener('click',function(){ccOpen('edit',IDX[sel],null);});
  document.getElementById('ccDetOff').addEventListener('click',function(){toggleOff(IDX[sel]);});
  document.getElementById('ccDetBadge').addEventListener('click',function(){toggleOff(IDX[sel]);});

  document.getElementById('ccSub').addEventListener('click',function(e){
    var g=e.target.closest('[data-go-c]'), ed=e.target.closest('[data-ed-c]'), ai=e.target.closest('[data-x="additem"]'),
        ei=e.target.closest('[data-ed-i]'), oi=e.target.closest('[data-og-i]');
    if(g){sel=g.getAttribute('data-go-c');iq='';render();open[sel]=1;renderTree();return;}
    if(ed){ccOpen('edit',IDX[ed.getAttribute('data-ed-c')],null);return;}
    if(ai){niOpen(sel);return;}
    if(ei){niOpen(sel,ei.getAttribute('data-ed-i'));return;}
    if(oi){
      var nd=IDX[sel],it=nd.items.filter(function(x){return x.code===oi.getAttribute('data-og-i');})[0];
      if(it){it.off=it.off?0:1;nd.chg=today()+' '+nowHM()+' · 条目'+(it.off?'停用':'启用');render();
        toast(esc(it.n)+' 已'+(it.off?'停用':'启用')+' · 下拉同步，历史单据不变');}
      return;
    }
  });

  var ccSubmit=document.getElementById('ccSubmit');
  ccSubmit.addEventListener('click',function(){
    var r=calcChecks(), st=r.st, err=document.getElementById('ccErr');
    var memo=r.memo;
    if(modal.mode==='edit'&&r.docsNow>0&&memo.length<10){err.textContent='该分类已被 '+r.docsNow+' 张单据引用，变更说明需 ≥10 字';return;}
    var name=r.name;
    if(!r.ok&&r.dup){err.textContent='同级已有同名分类';return;}
    if(name.length<2){err.textContent='分类名称必填（≥2 字）';return;}
    var subj=document.getElementById('ccSubj').value;
    var unit=document.getElementById('ccUnit').value;
    var tax=document.getElementById('ccTax').value;
    var asset=document.getElementById('ccAsset').classList.contains('on')?1:0;
    var off=document.getElementById('ccStatus').value==='0';
    if(modal.mode==='new'){
      var parent=st.parent;
      var node={n:name,c:[],items:[],lv:st.lv,p:parent,type:st.type,code:st.code,seq:st.seq,
        subj:subj,u:unit,tax:tax,asset:asset,off:off?1:0,q:0,it:[],chg:today()+' '+nowHM()+' · 新增'};
      (parent?parent.c:st.type.c).push(node);
      IDX[node.code]=node;
      open[node.code]=1; if(parent) open[parent.code]=1;
      sel=node.code; iq='';
      bump('新增分类',node);
      toast('已发布 <b>'+esc(node.n)+'</b>（'+node.code+'）· 第 '+node.lv+' 级 · 立即可在需求申请中选择');
    }else{
      var nd=modal.node;
      var oldName=nd.n;
      nd.n=name;nd.subj=subj;nd.u=unit;nd.tax=tax;nd.asset=asset;
      nd.off=off?1:0;
      nd.memo=document.getElementById('ccMemo2').value||'';
      nd.chg=today()+' '+nowHM()+' · 编辑';
      bump('修改分类',nd);
      toast('已保存 <b>'+esc(nd.n)+'</b>（'+nd.code+'）'+(oldName!==nd.n?'· 原名「'+esc(oldName)+'」保留在历史单据快照中':''));
    }
    ccClose();render();
  });

  /* 变更记录：写进「分类变更申请」页签（已发布行） */
  var clSeq=22, verSeq=5;
  function syncCl(){
    var tb=document.getElementById('ccClBody'); if(!tb)return;
    var wait=0;
    tb.querySelectorAll('tr').forEach(function(tr){ if(tr.querySelector('.badge.wait')) wait++; });
    var c1=document.getElementById('ccClCnt'); if(c1) c1.textContent='待审 '+wait;
    var c2=document.getElementById('ccClWait'); if(c2) c2.textContent=wait;
  }
  function bump(kind,nd){
    var tb=document.getElementById('ccClBody'); if(!tb)return;
    var no='CL-2026-00'+(clSeq++);
    var path=[];var p=nd;while(p){path.unshift(p.n);p=p.p;}
    var tr=document.createElement('tr');
    tr.innerHTML='<td class="td-code">'+no+'</td><td><span class="tag">'+kind+'</span></td><td>'+esc(path.join(' / '))+'</td>'
      +'<td class="voc mini">编码 '+nd.code+' · '+(nd.off?'已停用':'启用')+'</td><td class="voc">采购管理部</td><td>赵磊</td>'
      +'<td><span class="badge ok">已发布</span></td><td><button class="lk mut">查看</button></td>';
    tb.insertBefore(tr,tb.firstChild);
    verSeq++;
    var ver=document.getElementById('ccVer');
    if(ver) ver.textContent='版本 v3.'+verSeq+' · '+today()+' '+nowHM()+' 发布（本次）';
    syncCl();
  }

  /* ---------- 搜索 / 展开 ---------- */
  var inp=document.getElementById('ccSearch');
  inp.addEventListener('input',function(){q=inp.value.trim().toLowerCase();renderTree();});
  document.getElementById('ccSearchClear').addEventListener('click',function(){inp.value='';q='';renderTree();inp.focus();});
  document.getElementById('ccExpand').addEventListener('click',function(){
    allOpen=!allOpen;
    (function rec(list){(list||[]).forEach(function(n){open[n.code]=allOpen;rec(n.c);});})(CAT);
    this.textContent=allOpen?'全部收起':'全部展开';
    renderTree();
  });

  /* ---------- 新增 / 编辑条目（#niMask） ---------- */
  var niMask=document.getElementById('niMask');
  var niKind=document.getElementById('niKind'),niL1=document.getElementById('niL1'),niL2=document.getElementById('niL2'),niL3=document.getElementById('niL3'),
      niName=document.getElementById('niName'),niSpec=document.getElementById('niSpec'),niUnit=document.getElementById('niUnit'),
      niPrice=document.getElementById('niPrice'),niAsset=document.getElementById('niAsset'),niCode=document.getElementById('niCode'),
      niMemo=document.getElementById('niMemo'),niErr=document.getElementById('niErr'),niBudgetRo=document.getElementById('niBudgetRo'),
      niTitle=niMask.querySelector('.dlg-hd b'),niBtn=document.getElementById('niSubmit'),niEditItem=null;

  function fillL1(){
    var t=IDX[niKind.value]; niL1.innerHTML='';
    t.c.forEach(function(a){niL1.innerHTML+='<option value="'+a.code+'">'+a.n+'</option>';});
    fillL2();
  }
  function fillL2(){
    var a=IDX[niL1.value]; niL2.innerHTML='';
    if(!a){return;}
    a.c.forEach(function(b){niL2.innerHTML+='<option value="'+b.code+'">'+b.n+'</option>';});
    fillL3();
  }
  function fillL3(){
    var b=IDX[niL2.value]; niL3.innerHTML='';
    if(!b){return;}
    b.c.forEach(function(c3){niL3.innerHTML+='<option value="'+c3.code+'">'+c3.n+'</option>';});
    syncNi();
  }
  function syncNi(){
    var b=IDX[niL2.value], c3=IDX[niL3.value], a=b?b.p:null;
    if(a){niBudgetRo.textContent=a.subj||'随分类继承';niAsset.classList.toggle('on',!!a.asset);}
    if(b&&b.u) niUnit.value=b.u;
    if(c3){
      var seq=c3.q+1;
      niCode.textContent=c3.code+'-'+p3(seq);
    }
    var qu=document.getElementById('niQtyU'); if(qu) qu.textContent=(niUnit.value||'件')+' / 年';
  }
  function niOpen(presetL3,editCode){
    niErr.textContent='';
    niEditItem=null;
    var l3=presetL3?IDX[presetL3]:(IDX[sel]&&IDX[sel].lv===3?IDX[sel]:IDX['WL-01-01-01']);
    niKind.value=l3.type.t; fillL1();
    niL1.value=l3.p.p.code; fillL2();
    niL2.value=l3.p.code; fillL3();
    niL3.value=l3.code; syncNi();
    if(editCode){
      var it=l3.items.filter(function(x){return x.code===editCode;})[0];
      if(it){
        niEditItem=it;
        niTitle.textContent='编辑目录条目';
        niBtn.textContent='提交变更';
        niName.value=it.n;niSpec.value=it.s;niPrice.value=it.p;niUnit.value=it.u||l3.u;niMemo.value='';
      }
    }else{
      niTitle.textContent='新增目录条目';
      niBtn.textContent='提交审批';
      niName.value='';niSpec.value='';niPrice.value='';niMemo.value='';
    }
    niMask.hidden=false;document.body.classList.add('masked');
    niName.focus();
  }
  function niClose(){niMask.hidden=true;document.body.classList.remove('masked');}
  niKind.addEventListener('change',function(){fillL1();});
  niL1.addEventListener('change',fillL2);
  niL2.addEventListener('change',fillL3);
  niL3.addEventListener('change',syncNi);
  niUnit.addEventListener('change',function(){var qu=document.getElementById('niQtyU');if(qu)qu.textContent=(niUnit.value||'件')+' / 年';});
  niAsset.addEventListener('click',function(){niAsset.classList.toggle('on');});
  document.getElementById('niOpen').addEventListener('click',function(){niOpen();});
  document.querySelectorAll('[data-ni-close]').forEach(function(b){b.addEventListener('click',niClose);});
  niMask.addEventListener('click',function(e){if(e.target===niMask)niClose();});
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape')return;
    if(!ccMask.hidden)ccClose(); else if(!niMask.hidden)niClose();
  });

  niBtn.addEventListener('click',function(){
    var name=niName.value.trim(),spec=niSpec.value.trim(),price=parseFloat(niPrice.value);
    if(name.length<2){niErr.textContent='条目名称必填（≥2 字）';return;}
    if(spec.length<2){niErr.textContent='规格型号必填';return;}
    if(!(price>0)){niErr.textContent='参考单价需大于 0';return;}
    var c3=IDX[niL3.value],no='CL-2026-00'+(clSeq++);
    var tb=document.getElementById('ccClBody');
    var tr=document.createElement('tr');
    tr.innerHTML='<td class="td-code">'+no+'</td><td><span class="tag">'+(niEditItem?'修改条目':'新增条目')+'</span></td><td>'+esc(name)+'</td>'
      +'<td class="voc mini">'+esc(c3.code)+' · '+esc(spec)+' · '+money(price)+'</td><td class="voc">行政管理部</td><td>王敏</td>'
      +'<td><span class="badge wait">待审批</span></td><td><button class="lk">处理</button></td>';
    if(tb) tb.insertBefore(tr,tb.firstChild);
    toast('已提交 <b>'+no+'</b> · '+esc(c3.n)+' 下的'+(niEditItem?'变更':'新增条目')+'，采购主管 + 系统管理员审批后发布');
    niClose();
  });

  /* 初始化 */
  render();syncCl();
})();

/* ===== 新增供应商（v-07 页头 → 弹窗 → 准入申请） ===== */
  (function(){
    var mask=document.getElementById('svMask');
    if(!mask) return;
    var btn=document.getElementById('svOpen');
    var eName=document.getElementById('svName'), eCode=document.getElementById('svCode'),
        eKind=document.getElementById('svKind'), eScope=document.getElementById('svScope'),
        eMode=document.getElementById('svMode'), eGrade=document.getElementById('svGrade'),
        eContact=document.getElementById('svContact'), ePhone=document.getElementById('svPhone'),
        eMail=document.getElementById('svMail'), eCity=document.getElementById('svCity'),
        eBank=document.getElementById('svBank'), eAcct=document.getElementById('svAcct'),
        eTax=document.getElementById('svTax'), eMemo=document.getElementById('svMemo'),
        eNo=document.getElementById('svNo'), eApplyNo=document.getElementById('svApplyNo'),
        eErr=document.getElementById('svErr'), eSubmit=document.getElementById('svSubmit'),
        eQual=document.getElementById('svQual');
    if(!eName||!eSubmit) return;

    var SCOPE={'物资':['办公耗材','办公设备','办公家具','劳保用品','软件授权','印刷耗材'],
               '服务':['设备维保','机电维保','软件与信息服务','后勤服务','专业咨询','印刷外协']};
    var svSeq=7, pending=null;

    function nextSupNo(){
      var max=0;
      document.querySelectorAll('#supTable tbody tr td.num').forEach(function(td){
        var m=/^SUP-(\d{4})$/.exec(td.textContent.trim());
        if(m&&+m[1]>max) max=+m[1];
      });
      return 'SUP-'+String(max+1).padStart(4,'0');
    }
    function fillScope(){
      var arr=SCOPE[eKind.value]||[];
      eScope.innerHTML=arr.map(function(s){return '<option>'+s+'</option>';}).join('');
      if(eQual) eQual.querySelectorAll('.sz').forEach(function(el){ el.hidden=(eKind.value!=='服务'); });
    }
    function reset(){
      eName.value=''; eCode.value=''; eContact.value=''; ePhone.value='';
      eMail.value=''; eBank.value=''; eAcct.value=''; eMemo.value='';
      eCity.value='成都'; eGrade.value='B'; eMode.value='框架协议'; eTax.value='一般纳税人';
      eKind.value='物资'; fillScope(); eErr.textContent='';
    }
    function open(){
      eErr.textContent='';
      eNo.textContent=nextSupNo();
      eApplyNo.textContent='SV-2026-'+String(svSeq).padStart(4,'0');
      fillScope();
      mask.hidden=false; document.body.classList.add('masked');
      setTimeout(function(){ eName.focus(); },30);
    }
    function close(){ mask.hidden=true; document.body.classList.remove('masked'); }

    if(btn) btn.addEventListener('click',open);
    mask.querySelectorAll('[data-sv-close]').forEach(function(b){ b.addEventListener('click',close); });
    mask.addEventListener('click',function(e){ if(e.target===mask) close(); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!mask.hidden) close(); });
    eKind.addEventListener('change',fillScope);

    eSubmit.addEventListener('click',function(){
      var nm=eName.value.trim(), cd=eCode.value.trim().toUpperCase(),
          ct=eContact.value.trim(), ph=ePhone.value.trim();
      if(!nm){ eErr.textContent='请填写供应商名称'; eName.focus(); return; }
      if(!/^[0-9A-Z]{18}$/.test(cd)){ eErr.textContent='统一社会信用代码须为 18 位大写字母或数字'; eCode.focus(); return; }
      if(!ct){ eErr.textContent='请填写联系人'; eContact.focus(); return; }
      if(!/^1\d{10}$/.test(ph)){ eErr.textContent='联系电话须为 11 位手机号'; ePhone.focus(); return; }

      var supNo=nextSupNo(), apNo='SV-2026-'+String(svSeq).padStart(4,'0');
      var cat=eKind.value, sc=eScope.value, md=eMode.value, gp=eGrade.value,
          city=eCity.value.trim()||'成都', bk=eBank.value.trim(), ac=eAcct.value.trim();

      /* 台账首行插入「待准入」供应商 */
      var tb=document.querySelector('#supTable tbody');
      var tr=document.createElement('tr');
      tr.className='rownew';
      tr.setAttribute('data-sel','');
      tr.dataset.name=nm; tr.dataset.years='0'; tr.dataset.orders='0 单';
      tr.dataset.amt='￥0'; tr.dataset.anom='0 次'; tr.dataset.resp='—';
      tr.dataset.score='0'; tr.dataset.cat=cat;
      if(cat==='服务'){ tr.dataset.team='—'; tr.dataset.city=city; tr.dataset.cases='0 个'; }
      tr.innerHTML='<td class="num">'+supNo+'</td>'+
        '<td class="two"><b>'+nm+'</b><span>'+sc+' · '+md+'</span></td>'+
        '<td>'+cat+'</td><td>'+sc+'</td><td>'+ct+'</td>'+
        '<td><span class="tag">'+gp+'</span></td>'+
        '<td class="money">￥0</td><td class="num">—</td>'+
        '<td><span class="badge wait">待准入</span></td>'+
        '<td><button class="lk">查看</button></td>';
      tr.addEventListener('click',function(){
        document.querySelectorAll('#supTable tbody tr').forEach(function(r){ r.classList.toggle('sel',r===tr); });
        setTxt('spName',nm); setTxt('spYears','0'); setTxt('spOrders','0 单');
        setTxt('spAmt','￥0'); setTxt('spAnom','0 次'); setTxt('spResp','—'); setTxt('spCat',cat);
        var scEl=document.getElementById('spScore'); if(scEl) scEl.innerHTML='0.0 <small>/ 5.0</small>';
        var bar=document.querySelector('#v-07 .prog .bar i'); if(bar) bar.style.width='0%';
        var gEl=document.querySelector('#v-07 .prog em'); if(gEl) gEl.textContent='等级 待评';
        var wrap=document.getElementById('spSvcWrap');
        if(wrap){
          wrap.hidden=(cat!=='服务');
          if(cat==='服务'){ setTxt('spTeam','—'); setTxt('spCity',city); setTxt('spCases','0 个'); }
        }
        var ya=document.getElementById('spYearAmt'); if(ya) ya.textContent='￥0';
      });
      tb.insertBefore(tr,tb.firstChild);
      var cnt=document.querySelectorAll('#supTable tbody tr').length;
      var tf=document.querySelector('#supTable tfoot tr td');
      if(tf) tf.textContent='本页合计 '+cnt+' 家';

      /* 回填「准入申请」表单并提示已生成申请单 */
      var aN=document.getElementById('apName'), aC=document.getElementById('apCode'),
          aK=document.getElementById('supCat'), aS=document.getElementById('apScope'),
          aCt=document.getElementById('apContact'), aP=document.getElementById('apPhone'),
          aB=document.getElementById('apBank'), aM=document.getElementById('apMemo');
      if(aN) aN.value=nm;
      if(aC) aC.value=cd;
      if(aK){ aK.value=(cat==='服务'?'sv':'wz'); aK.dispatchEvent(new Event('change')); }
      if(aS) aS.value=sc;
      if(aCt) aCt.value=ct;
      if(aP) aP.value=ph;
      if(aB) aB.value=bk;
      var aAc=document.getElementById('apAcct');
      if(aAc&&ac) aAc.textContent='**** **** **** '+ac;
      if(aM) aM.value=eMemo.value.trim()||('准入申请 '+apNo+'：来源「新增供应商」，'+cat+' · '+sc+' · '+md+'，待补充资质核验记录。');
      var nt=document.getElementById('apNotice');
      if(nt){
        nt.hidden=false;
        nt.innerHTML='<span>已生成准入申请 <b>'+apNo+'</b> · '+nm+'（'+cat+' · '+sc+'）待提交审批；通过后下发编码 '+supNo+' 并进入台账。</span>';
      }

      pending={ tr:tr, no:supNo, apNo:apNo, name:nm };
      svSeq++;
      close(); reset();
      var tab=document.querySelector('#v-07 .tab[data-tab="entry"]');
      if(tab) tab.click();
    });

    /* 准入申请表单提交 → 台账状态转「审批中」 */
    var apSubmit=document.getElementById('apSubmit');
    if(apSubmit) apSubmit.addEventListener('click',function(){
      if(!pending) return;
      var b=pending.tr.querySelector('.badge');
      if(b){ b.className='badge wait'; b.textContent='审批中'; }
      var nt=document.getElementById('apNotice');
      if(nt){
        nt.hidden=false;
        nt.innerHTML='<span>准入申请 <b>'+pending.apNo+'</b> 已提交 · 采购主管与质量合规复核中；通过后下发编码 '+pending.no+' 并进入台账。</span>';
      }
      apSubmit.disabled=true; apSubmit.textContent='已提交审批';
    });

    reset();
  })();
        /* ===== 新建采购合同（v-09 页头 → 全屏起草工作台 → 台账） ===== */
  (function(){
    var sheet=document.getElementById('ctMask');
    if(!sheet) return;
    var btn=document.getElementById('ctOpen');
    var E={};
    ['name','type','sup','supInfo','sup2','supCode','legal','bank','acct','addr','signer1','no','no2','to','toLb','src','sign','tax','bond','check','owner','dept','memo','itemsBody','planBody','sum','net','taxAmt','gross','cap','err','submit','save','addRow','fromOrder','planReset','planSum','planTip','checkList','chkCnt','typeTag','text','copies','files','fileTip','addFile']
      .forEach(function(k){ E[k]=document.getElementById('ct'+k.charAt(0).toUpperCase()+k.slice(1)); });

    var TYPE={goods:{n:'货物类',c:'goods',p:'PC'},svc:{n:'服务类',c:'svc',p:'PC'},fa:{n:'框架协议',c:'fa',p:'FA'}};
    var ME={n:'四川维海科技有限公司',code:'91510100MA6C8X2L4T'};
    var SUP={
      '成都文印耗材有限公司':{code:'91510100MA6C1P7X2B',addr:'成都市武侯区科华北路 62 号 3 栋 5 层',legal:'张建国',bank:'中国银行成都高新支行',acct:'1260 0188 0090 1234',ct:'张伟 · 028-8512 3344 · A 级'},
      '精工设备服务部':{code:'91510100MA6C2K9Y31',addr:'成都市金牛区蜀汉路 289 号',legal:'李海平',bank:'建设银行成都金牛支行',acct:'5100 1536 0080 5021',ct:'李海 · 028-8663 7712 · A 级'},
      '卓越云服':{code:'91110108MA01T7QK5F',addr:'北京市海淀区中关村大街 18 号',legal:'王振',bank:'招商银行北京中关村支行',acct:'1109 0877 6610 801',ct:'王倩 · 400-820-1122 · B 级'},
      '恒达机电工程':{code:'91510100MA6C3M2P7X',addr:'成都市成华区建设北路 66 号',legal:'刘志强',bank:'农业银行成都成华支行',acct:'2201 0102 0100 3345',ct:'刘强 · 028-8733 9021 · B 级'},
      '成都联创电子':{code:'91510100MA6C4R8N2K',addr:'成都市高新区天府三街 199 号',legal:'陈立群',bank:'工商银行成都高新支行',acct:'4402 0021 0910 0188',ct:'陈曦 · 028-8455 6600 · A 级'},
      '维海办公家具':{code:'91510100MA6C5T1L9D',addr:'成都市新都区家具产业园 A 区',legal:'赵明远',bank:'成都银行新都支行',acct:'8001 2233 4455 6677',ct:'赵敏 · 028-8123 4488 · B 级'},
      '四季园林':{code:'91510100MA6C6V3J5H',addr:'成都市温江区花木大道 88 号',legal:'周成林',bank:'农商银行温江支行',acct:'9010 5566 7788 9900',ct:'周涛 · 028-8990 1234 · C 级'}
    };
    var PLANS={
      '预付 30%':[[30,'合同生效后 7 个工作日内支付',7],[70,'到货验收合格后 15 个工作日内支付',40]],
      '分期（3:4:3）':[[30,'合同生效后 7 个工作日内支付',7],[40,'到货验收合格后支付',40],[30,'质保期满 12 个月后支付',400]],
      '季度结算':[[25,'第一季度服务考核通过后',90],[25,'第二季度服务考核通过后',180],[25,'第三季度服务考核通过后',270],[25,'第四季度服务考核通过后',360]],
      '月结 30 天':[[100,'按月据实结算，账期 30 天',30]],
      '验收后一次付清':[[100,'验收合格后 30 日内一次付清',40]]
    };
    var DEF=[
      {n:'结构计算工作站',s:'双路 64 核 · 128GB · 2TB',u:'台',q:2,p:54600,r:'13%'},
      {n:'配套安装与调试',s:'现场安装 · 参数校准 · 培训',u:'项',q:1,p:0,r:'13%'}
    ];
    var FILES=[
      {t:'正本',n:'合同正本（双方盖章扫描件）',m:'待上传'},
      {t:'报价单',n:'SO-2026-0032 · 报价单（3 家比价）',m:'王敏 上传 · 2026-12-08 · PDF 2.1MB'},
      {t:'资质',n:'营业执照与一般纳税人资格',m:'准入已核验 · 2026-11-20'}
    ];

    function money(n){ return '￥'+Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2}); }
    function num(t){ return Number(String(t).replace(/[^\d.\-]/g,''))||0; }
    function prefix(){ return (TYPE[E.type.value]||TYPE.goods).p; }
    function pay(){ var el=document.getElementById('ctPay'); return el?el.value:'预付 30%'; }

    function nextNo(){
      var pre=prefix(), max=0, re=new RegExp('^'+pre+'-2026-(\\d{4})$');
      document.querySelectorAll('#ctTable tbody tr').forEach(function(tr){
        var m=re.exec((tr.children[0].textContent||'').trim());
        if(m&&+m[1]>max) max=+m[1];
      });
      return pre+'-2026-'+String(max+1).padStart(4,'0');
    }
    function fillSup(){
      var out=[];
      document.querySelectorAll('#supTable tbody tr').forEach(function(tr){
        var b=tr.querySelector('td.two b'), st=tr.querySelector('.badge');
        var nm=b?b.textContent.trim():'';
        if(nm&&st&&/在用/.test(st.textContent)&&out.indexOf(nm)<0) out.push(nm);
      });
      document.querySelectorAll('#ctTable tbody tr').forEach(function(tr){
        var nm=(tr.children[3].textContent||'').trim();
        if(nm&&out.indexOf(nm)<0) out.push(nm);
      });
      var cur=E.sup.value;
      E.sup.innerHTML=out.map(function(n){ return '<option>'+n+'</option>'; }).join('');
      if(cur&&out.indexOf(cur)>=0) E.sup.value=cur;
      fillParty();
    }
    function fillParty(){
      var v=E.sup.value||'', d=SUP[v];
      E.supInfo.textContent=d?d.ct:(v?'联系人待补充':'—');
      E.sup2.textContent=v||'—';
      E.supCode.textContent=d?d.code:'—';
      E.legal.value=d?d.legal:'';
      E.bank.value=d?d.bank:'';
      E.acct.value=d?d.acct:'';
      E.addr.value=d?d.addr:'';
      checks();
    }
    function dateAdd(base,days){
      var d=base?new Date(base):new Date('2026-12-10');
      if(isNaN(d.getTime())) d=new Date('2026-12-10');
      d.setDate(d.getDate()+days);
      var m=String(d.getMonth()+1).padStart(2,'0'), dd=String(d.getDate()).padStart(2,'0');
      return d.getFullYear()+'-'+m+'-'+dd;
    }

    function rowHTML(d){
      return '<td class="num ci-idx"></td>'+
        '<td><input class="ci-name" type="text" value="'+(d?d.n:'')+'" placeholder="品名 / 服务项"></td>'+
        '<td><input class="ci-spec" type="text" value="'+(d?d.s:'')+'" placeholder="规格型号"></td>'+
        '<td><input class="ci-unit" type="text" value="'+(d?d.u:'')+'" placeholder="单位"></td>'+
        '<td><input class="ci-qty" type="number" min="0" step="1" value="'+(d?d.q:1)+'"></td>'+
        '<td><input class="ci-price" type="number" min="0" step="100" value="'+(d?d.p:0)+'"></td>'+
        '<td><select class="ci-tax">'+['13%','9%','6%','3%','免税'].map(function(t){
            return '<option'+(d&&d.r===t?' selected':'')+'>'+t+'</option>'; }).join('')+'</select></td>'+
        '<td class="money ci-amt">￥0</td>'+
        '<td><button class="lk mut ci-del">删除</button></td>';
    }
    function addRow(d){
      var tr=document.createElement('tr');
      tr.innerHTML=rowHTML(d);
      E.itemsBody.appendChild(tr);
      tr.querySelectorAll('input,select').forEach(function(el){
        el.addEventListener('input',recalc);
        el.addEventListener('change',recalc);
      });
      tr.querySelector('.ci-del').addEventListener('click',function(){
        if(E.itemsBody.children.length<=1){ return; }
        tr.remove(); recalc();
      });
      recalc();
      return tr;
    }
    function lineAmt(tr){
      var q=num(tr.querySelector('.ci-qty').value), p=num(tr.querySelector('.ci-price').value);
      return Math.round(q*p*100)/100;
    }
    function rate(tr){
      var t=tr.querySelector('.ci-tax').value;
      return t==='免税'?0:parseFloat(t)/100||0;
    }
    function totals(){
      var gross=0, net=0;
      E.itemsBody.querySelectorAll('tr').forEach(function(tr){
        var a=lineAmt(tr), r=rate(tr);
        tr.querySelector('.ci-amt').textContent=money(a);
        gross+=a; net+=a/(1+r);
      });
      return {gross:Math.round(gross*100)/100, net:Math.round(net*100)/100, tax:Math.round((gross-net)*100)/100};
    }
    function rmb(n){
      n=Math.round(Number(n||0)*100)/100;
      if(!n) return '零元整';
      var D=['零','壹','贰','叁','肆','伍','陆','柒','捌','玖'], U=['','拾','佰','仟'], G=['','万','亿'];
      var s=Math.round(n*100), jiao=Math.floor(s/10)%10, fen=s%10, yuan=Math.floor(s/100);
      var out='', gi=0;
      while(yuan>0){
        var part=yuan%10000, ps='', zero=false;
        for(var i=0;i<4;i++){
          var dig=part%10;
          if(dig===0){ if(ps!=='') zero=true; }
          else { ps=D[dig]+U[i]+(zero?'零':'')+ps; zero=false; }
          part=Math.floor(part/10);
        }
        if(ps!=='') out=ps+G[gi]+out;
        yuan=Math.floor(yuan/10000); gi++;
      }
      out=(out||'')+'元';
      if(!jiao&&!fen) out+='整';
      else { if(jiao) out+=D[jiao]+'角'; if(fen) out+=D[fen]+'分'; }
      return out;
    }

    function renderPlan(){
      var t=totals(), p=pay();
      var rows=PLANS[p]||PLANS['预付 30%'], sign=E.sign.value||'2026-12-10';
      var html='';
      rows.forEach(function(r,i){
        html+='<tr><td class="num">'+(i+1)+'</td>'+
          '<td class="num"><input class="pl-pct" type="number" min="0" max="100" step="5" value="'+r[0]+'"></td>'+
          '<td class="money pl-amt">'+money(t.gross*r[0]/100)+'</td>'+
          '<td>'+r[1]+'</td>'+
          '<td class="num">'+dateAdd(sign,r[2])+'</td></tr>';
      });
      E.planBody.innerHTML=html;
      E.planBody.querySelectorAll('.pl-pct').forEach(function(inp){
        inp.addEventListener('input',function(){
          var sum=0;
          E.planBody.querySelectorAll('.pl-pct').forEach(function(x){ sum+=num(x.value); });
          E.planBody.querySelectorAll('tr').forEach(function(tr){
            tr.querySelector('.pl-amt').textContent=money(t.gross*num(tr.querySelector('.pl-pct').value)/100);
          });
          E.planSum.textContent=sum+'%';
          E.planTip.textContent=(Math.round(sum)===100?'比例合计 100%，可提交':'比例合计 '+sum+'%，须调整为 100%');
          E.planTip.style.color=(Math.round(sum)===100?'':'var(--bad)');
          checks();
        });
      });
      var sum=0;
      E.planBody.querySelectorAll('.pl-pct').forEach(function(x){ sum+=num(x.value); });
      E.planSum.textContent=sum+'%';
      E.planTip.textContent=(Math.round(sum)===100?'比例合计 100%，可提交':'比例合计 '+sum+'%，须调整为 100%');
      E.planTip.style.color=(Math.round(sum)===100?'':'var(--bad)');
    }


    function recalc(){
      var t=totals();
      E.sum.textContent=money(t.gross);
      E.net.textContent=money(t.net);
      E.taxAmt.textContent=money(t.tax);
      E.gross.textContent=money(t.gross);
      E.cap.textContent=rmb(t.gross);
      var i=0;
      E.itemsBody.querySelectorAll('tr').forEach(function(tr){ tr.querySelector('.ci-idx').textContent=(++i); });
      renderPlan();
      checks();
    }

    function renderFiles(){
      if(!E.files) return;
      E.files.innerHTML=FILES.map(function(f,i){
        var wait=/待上传/.test(f.m);
        return '<div class="ck'+(wait?'':' ok')+'"><i>'+(wait?'!':'✓')+'</i><span><b style="font-weight:600">'+f.t+'</b>　'+f.n+' · '+f.m+'</span><button class="lk mut" data-fi="'+i+'" style="margin-left:8px">移除</button></div>';
      }).join('');
      var ok=FILES.some(function(f){ return f.t==='正本'&&!/待上传/.test(f.m); });
      if(E.fileTip) E.fileTip.textContent=ok?' · 合同正本已上传':' · 合同正本待上传';
      E.files.querySelectorAll('[data-fi]').forEach(function(b){
        b.addEventListener('click',function(){ FILES.splice(+b.getAttribute('data-fi'),1); renderFiles(); checks(); });
      });
      checks();
    }

    function planPct(){
      var sum=0;
      E.planBody.querySelectorAll('.pl-pct').forEach(function(x){ sum+=num(x.value); });
      return sum;
    }
    function issues(){
      var t=totals(), out=[];
      out.push([!!E.name.value.trim(),'合同名称已填写']);
      out.push([!!E.sup.value,'已选择在用供应商']);
      out.push([t.gross>0,'合同明细金额大于 0']);
      out.push([Math.round(planPct())===100,'付款计划比例合计 100%']);
      out.push([!!E.sign.value,'签订日期已填写']);
      out.push([!!E.to.value,'期限（止）/ 交货日已填写']);
      out.push([!!E.bank.value.trim()&&!!E.acct.value.trim(),'乙方开户行与账号已填']);
      out.push([FILES.some(function(f){ return f.t==='正本'&&!/待上传/.test(f.m); }),'合同正本已上传']);
      return out;
    }
    function checks(){
      var list=issues(), ok=list.filter(function(x){ return x[0]; }).length;
      E.checkList.innerHTML=list.map(function(x){
        return '<div class="ck'+(x[0]?' ok':'')+'"><i>'+(x[0]?'✓':'!')+'</i><span>'+x[1]+'</span></div>';
      }).join('');
      if(E.chkCnt) E.chkCnt.textContent=ok+'/'+list.length;
      return ok===list.length;
    }

    function syncType(){
      var t=TYPE[E.type.value]||TYPE.goods;
      var no=nextNo();
      E.no.textContent=no;
      if(E.no2) E.no2.textContent=no;
      if(E.toLb) E.toLb.textContent=(t.c==='fa'?'框架有效期（止）':(t.c==='svc'?'服务期（止）':'交货日'));
      E.typeTag.innerHTML='<span class="type '+t.c+'">'+t.n+'</span>';
      var hint=document.getElementById('ctPlanHint');
      if(hint) hint.textContent=(t.c==='fa'?'框架协议按额度管理，付款计划为额度使用节奏':'按付款方式自动生成，比例可改，合计须 100%');
      recalc();
    }
    function open(){
      E.err.textContent='';
      fillSup(); syncType(); renderFiles();
      sheet.hidden=false; document.body.classList.add('masked');
      setTimeout(function(){ E.name.focus(); },30);
    }
    function close(){ sheet.hidden=true; document.body.classList.remove('masked'); }

    function reset(){
      E.name.value=''; E.memo.value='';
      E.sign.value='2026-12-10'; E.to.value='2027-01-09';
      E.type.value='goods'; E.tax.value='13%';
      var ps=document.getElementById('ctPay'); if(ps) ps.value='预付 30%';
      E.bond.value='不收取'; E.check.value='到货验收（数量 + 外观 + 参数）';
      E.err.textContent='';
      E.itemsBody.innerHTML='';
      DEF.forEach(function(d){ addRow(d); });
      FILES=[
        {t:'正本',n:'合同正本（双方盖章扫描件）',m:'待上传'},
        {t:'报价单',n:'SO-2026-0032 · 报价单（3 家比价）',m:'王敏 上传 · 2026-12-08 · PDF 2.1MB'},
        {t:'资质',n:'营业执照与一般纳税人资格',m:'准入已核验 · 2026-11-20'}
      ];
      var b=sheet.querySelector('.badge'); if(b){ b.textContent='草稿'; b.className='badge'; }
      syncType(); renderFiles();
    }

    if(btn) btn.addEventListener('click',open);
    sheet.querySelectorAll('[data-ct-close]').forEach(function(b){ b.addEventListener('click',close); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!sheet.hidden) close(); });
    E.type.addEventListener('change',syncType);
    E.name.addEventListener('input',checks);
    E.to.addEventListener('change',checks);
    E.sup.addEventListener('change',fillParty);
    var paySel=document.getElementById('ctPay');
    if(paySel) paySel.addEventListener('change',function(){ renderPlan(); checks(); });
    E.sign.addEventListener('change',function(){ renderPlan(); checks(); });
    E.memo.addEventListener('input',checks);
    ['legal','bank','acct','addr'].forEach(function(k){ if(E[k]) E[k].addEventListener('input',checks); });
    E.addRow.addEventListener('click',function(){ addRow(null); });
    E.fromOrder.addEventListener('click',function(){
      var src=(E.src.value||'').split(' · ')[0];
      var set = /0032/.test(src) ? DEF : (/0026/.test(src)
        ? [{n:'绘图仪年度维保',s:'季度保养 4 次 · 年度总包',u:'年',q:1,p:36000,r:'6%'}]
        : [{n:'办公耗材框架采购',s:'按目录内品类下单',u:'批',q:1,p:120000,r:'13%'}]);
      E.itemsBody.innerHTML='';
      set.forEach(function(d){ addRow(d); });
    });
    E.planReset.addEventListener('click',function(){ renderPlan(); checks(); });
    E.addFile.addEventListener('click',function(){
      var wait=FILES.filter(function(f){ return f.t==='正本'&&/待上传/.test(f.m); })[0];
      if(wait){ wait.m='王敏 上传 · 2026-12-10 · PDF 4.2MB'; }
      else { FILES.push({t:'补充',n:'补充附件 '+(FILES.length+1)+'（补充协议 / 条款扫描件）',m:'王敏 上传 · 2026-12-10'}); }
      renderFiles();
    });
    E.save.addEventListener('click',function(){
      var b=sheet.querySelector('.badge');
      if(b){ b.textContent='草稿已保存'; b.className='badge wait'; }
      E.err.textContent='草稿 '+nextNo()+' 已保存，可稍后继续编辑';
      setTimeout(function(){ E.err.textContent=''; },2600);
    });

    E.submit.addEventListener('click',function(){
      if(!checks()){
        var bad=issues().filter(function(x){ return !x[0]; })[0];
        E.err.textContent='未通过：'+bad[1];
        return;
      }
      var t=totals(), tp=TYPE[E.type.value]||TYPE.goods;
      var amt=t.gross, no=nextNo(), sign=E.sign.value||'—';
      var p=pay();
      var src=(E.src.value||'').split(' · ')[0];
      var to=E.to.value||sign;
      var period=(tp.c==='goods')?'交货期 '+to:(tp.c==='fa'?'框架有效期至 '+to:(sign+' 至 '+to));

      var tr=document.createElement('tr');
      tr.className='rownew';
      tr.innerHTML='<td class="num">'+no+'</td>'+
        '<td class="two"><b>'+E.name.value.trim()+'</b><span>'+(src==='不关联'?'直接起草':src)+' · '+p+'</span></td>'+
        '<td><span class="type '+tp.c+'">'+tp.n+'</span></td>'+
        '<td>'+E.sup.value+'</td>'+
        '<td class="money">'+money(amt)+'</td>'+
        '<td class="w">'+period+'</td>'+
        '<td class="num">'+sign+'</td>'+
        '<td><span class="prog"><span class="bar grey"><i style="width:0%"></i></span><em>0%</em></span></td>'+
        '<td><span class="badge wait">待审批</span></td>'+
        '<td><button class="lk">查看</button></td>';
      var tb=document.querySelector('#ctTable tbody');
      tb.insertBefore(tr,tb.firstChild);

      function selectRow(){
        document.querySelectorAll('#ctTable tbody tr').forEach(function(r){ r.classList.toggle('sel',r===tr); });
        var kv=document.querySelector('#v-09 .aside .card .kv');
        if(kv) kv.innerHTML='<dt>合同编号</dt><dd>'+no+'</dd><dt>供应商</dt><dd>'+E.sup.value+'</dd>'+
          '<dt>合同金额</dt><dd>'+money(amt)+'</dd><dt>付款方式</dt><dd>'+p+'</dd>'+
          '<dt>签订日期</dt><dd>'+sign+'</dd>'+
          '<dt>关联单号</dt><dd class="mini">'+(src==='不关联'?'直接起草':src)+'</dd>';
        var hd=document.querySelector('#v-09 .aside .card .card-hd .hd-r');
        if(hd) hd.innerHTML='<span class="type '+tp.c+'">'+tp.n+'</span>';
      }
      tr.addEventListener('click',selectRow);
      selectRow();

      var rows=document.querySelectorAll('#ctTable tbody tr'), sum=0, g=0, s=0, f=0;
      rows.forEach(function(r){
        var v=num(r.children[4].textContent), c=r.children[2].textContent;
        sum+=v;
        if(/货物/.test(c)) g+=v; else if(/服务/.test(c)) s+=v; else f+=v;
      });
      var tf=document.querySelector('#ctTable tfoot tr');
      if(tf){
        tf.children[0].textContent='本页合计 '+rows.length+' 份';
        tf.children[1].textContent=money(sum);
        tf.children[2].textContent='货物 '+money(g)+' · 服务 '+money(s)+' · 框架 '+money(f);
      }
      var pg=document.querySelector('#v-09 .pager span');
      if(pg) pg.textContent='共 '+(17+(rows.length-7))+' 份 · 每页 10 条';

      var kpi=document.querySelectorAll('#v-09 .kpi')[3];
      if(kpi){
        var k=kpi.querySelector('.k-v');
        k.textContent=money(num(k.textContent)+amt);
      }
      document.querySelectorAll('#v-09 .vh-meta span').forEach(function(sp){
        if(/合同总额/.test(sp.textContent)) sp.textContent='合同总额 '+money(num(sp.textContent)+amt);
      });

      close(); reset();
    });

    reset();
  })();

  /* ===== 合同结算（v-09 行内「结算」→ 结算工作台 → 回写台账） ===== */
  (function(){
    var sheet=document.getElementById('stMask');
    if(!sheet) return;
    var E={};
    ['no','name','sup','no2','amt','pay','period','body','due','paid','now','tip','deduct','penalty','retain','net','k1','k2','k3','k4','k5','cap','m1','m2','m3','m4','chkCnt','chkList','err','submit','save','state','seq']
      .forEach(function(k){ E[k]=document.getElementById('st'+k.charAt(0).toUpperCase()+k.slice(1)); });

    var PLANS={
      '预付 30%':[[30,'合同生效后 7 个工作日内支付'],[70,'到货验收合格后 15 个工作日内支付']],
      '分期（3:4:3）':[[30,'合同生效后 7 个工作日内支付'],[40,'到货验收合格后支付'],[30,'质保期满 12 个月后支付']],
      '季度结算':[[25,'第一季度服务考核通过后'],[25,'第二季度服务考核通过后'],[25,'第三季度服务考核通过后'],[25,'第四季度服务考核通过后']],
      '月结 30 天':[[100,'按月据实结算，账期 30 天']],
      '验收后一次付清':[[100,'验收合格后 30 日内一次付清']]
    };
    var curTr=null, rows=[], seq=1;

    function money(n){ return '￥'+Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2}); }
    function num(t){ return Number(String(t).replace(/[^\d.\-]/g,''))||0; }
    function rmb(n){
      n=Math.round(Number(n||0)*100)/100;
      if(!n) return '零元整';
      var D=['零','壹','贰','叁','肆','伍','陆','柒','捌','玖'], U=['','拾','佰','仟'], G=['','万','亿'];
      var s=Math.round(n*100), jiao=Math.floor(s/10)%10, fen=s%10, yuan=Math.floor(s/100);
      var out='', gi=0;
      while(yuan>0){
        var part=yuan%10000, ps='', zero=false;
        for(var i=0;i<4;i++){
          var dig=part%10;
          if(dig===0){ if(ps!=='') zero=true; }
          else { ps=D[dig]+U[i]+(zero?'零':'')+ps; zero=false; }
          part=Math.floor(part/10);
        }
        if(ps!=='') out=ps+G[gi]+out;
        yuan=Math.floor(yuan/10000); gi++;
      }
      out=(out||'')+'元';
      if(!jiao&&!fen) out+='整';
      else { if(jiao) out+=D[jiao]+'角'; if(fen) out+=D[fen]+'分'; }
      return out;
    }
    function planKey(p){
      if(/预付/.test(p)) return '预付 30%';
      if(/季度|按季/.test(p)) return '季度结算';
      if(/月结/.test(p)) return '月结 30 天';
      if(/分期/.test(p)) return '分期（3:4:3）';
      if(/一次/.test(p)) return '验收后一次付清';
      return '预付 30%';
    }

    function buildRows(pay, amt, pct){
      var def=PLANS[planKey(pay)]||PLANS['预付 30%'];
      var paidTotal=Math.round(amt*(pct||0)/100*100)/100, remain=paidTotal, out=[];
      def.forEach(function(r,i){
        var due=Math.round(amt*r[0]/100*100)/100;
        var paid=Math.min(due, Math.max(0, remain));
        remain=Math.round((remain-paid)*100)/100;
        out.push({i:i+1,pct:r[0],cond:r[1],due:due,paid:paid,now:0,
          ys:/生效后/.test(r[1])?'—':'',fp:'',done:paid>=due});
      });
      var first=out.filter(function(x){ return !x.done; })[0];
      if(first) first.now=Math.round((first.due-first.paid)*100)/100;
      return out;
    }

    function render(){
      E.body.innerHTML=rows.map(function(r,idx){
        var st=r.paid>=r.due?'已结清':(num(r.now)>0?'待付款':'待结算');
        var cl=r.paid>=r.due?'run':(num(r.now)>0?'wait':'');
        return '<tr><td class="num">'+r.i+'</td>'+
          '<td class="money">'+money(r.due)+'</td>'+
          '<td class="money">'+money(r.paid)+'</td>'+
          '<td><input class="num st-now" type="number" min="0" step="100" value="'+r.now+'"></td>'+
          '<td>'+r.cond+'</td>'+
          '<td><input class="st-ys" type="text" value="'+r.ys+'" placeholder="'+(/生效后/.test(r.cond)?'无需验收':'填写验收单号')+'"></td>'+
          '<td><input class="st-fp" type="text" value="'+r.fp+'" placeholder="填写发票号"></td>'+
          '<td><span class="badge '+cl+'">'+st+'</span></td></tr>';
      }).join('');
      E.body.querySelectorAll('tr').forEach(function(tr,idx){
        tr.querySelector('.st-now').addEventListener('input',function(){ rows[idx].now=num(this.value); calc(); });
        tr.querySelector('.st-ys').addEventListener('input',function(){ rows[idx].ys=this.value; calc(); });
        tr.querySelector('.st-fp').addEventListener('input',function(){ rows[idx].fp=this.value; calc(); });
      });
      calc();
    }

    function calc(){
      var dueSum=0, paidSum=0, nowSum=0;
      rows.forEach(function(r){ dueSum+=r.due; paidSum+=r.paid; nowSum+=num(r.now); });
      var ded=num(E.deduct.value), pen=num(E.penalty.value), ret=num(E.retain.value);
      var net=Math.round((nowSum-ded-pen-ret)*100)/100;
      var amt=num(E.amt.getAttribute('data-v')||0);

      E.due.textContent=money(dueSum);
      E.paid.textContent=money(paidSum);
      E.now.textContent=money(nowSum);
      E.k1.textContent=money(amt);
      E.k2.textContent=money(paidSum);
      E.k3.textContent=money(nowSum);
      E.k4.textContent=money(ded+pen+ret);
      E.k5.textContent=money(net);
      E.net.textContent=money(net);
      if(E.cap) E.cap.textContent=rmb(net);

      var recv=Math.round((paidSum+nowSum)*100)/100;
      E.m1.textContent=money(amt);
      E.m2.textContent=money(recv);
      E.m3.textContent=money(recv);
      var diff=Math.round((amt-recv)*100)/100;
      var rate=amt?Math.abs(diff)/amt*100:0;
      E.m4.textContent=money(diff)+(rate<=2?' · 匹配':' · 差 '+rate.toFixed(1)+'%');
      E.m4.style.color=(rate<=2?'var(--ok)':'var(--bad)');
      E.tip.textContent=(rate<=2?'三单匹配通过，差异在 2% 内':'差异超 2%，财务将驳回');
      E.tip.style.color=(rate<=2?'':'var(--bad)');
      checks();
    }

    function issues(){
      var nowSum=0, needYs=true, needFp=true;
      rows.forEach(function(r){
        var n=num(r.now); nowSum+=n;
        if(n>0&&!/生效后/.test(r.cond)&&(!r.ys||r.ys==='—')) needYs=false;
        if(n>0&&!r.fp) needFp=false;
      });
      var ded=num(E.deduct.value), pen=num(E.penalty.value), ret=num(E.retain.value);
      var net=Math.round((nowSum-ded-pen-ret)*100)/100;
      var out=[];
      out.push([nowSum>0,'本次结算金额大于 0']);
      out.push([needYs,'验收期次已填验收单号']);
      out.push([needFp,'已填发票号']);
      out.push([net>0,'本次实付大于 0']);
      return out;
    }
    function checks(){
      var list=issues(), ok=list.filter(function(x){ return x[0]; }).length;
      E.chkList.innerHTML=list.map(function(x){
        return '<div class="ck'+(x[0]?' ok':'')+'"><i>'+(x[0]?'✓':'!')+'</i><span>'+x[1]+'</span></div>';
      }).join('');
      if(E.chkCnt) E.chkCnt.textContent=ok+'/'+list.length;
      return ok===list.length;
    }

    function open(tr){
      curTr=tr;
      var no=(tr.children[0].textContent||'').trim();
      var nm=tr.querySelector('td.two b')?tr.querySelector('td.two b').textContent.trim():'';
      var sup=(tr.children[3].textContent||'').trim();
      var amt=num(tr.children[4].textContent);
      var period=(tr.children[5].textContent||'').trim();
      var spanEl=tr.querySelector('td.two span');
      var pay=(spanEl?(spanEl.textContent.split('·')[0]||'').trim():'')||'预付 30%';
      var pct=parseInt(((tr.querySelector('.prog em')||{}).textContent||'0'),10)||0;
      var state=(tr.querySelector('.badge')||{}).textContent||'';
      E.no.textContent=no; E.name.textContent=nm; E.sup.textContent=sup;
      E.no2.textContent=no; E.pay.textContent=(PLANS[pay]?pay:planKey(pay)+'（按合同默认）'); E.period.textContent=period;
      E.amt.textContent=money(amt); E.amt.setAttribute('data-v',amt);
      E.state.textContent=state||'执行中';
      E.seq.textContent='第 '+(pct>=100?'—':Math.max(1,Math.round(pct/25)+1))+' 次结算';
      E.deduct.value='0'; E.penalty.value='0'; E.retain.value='0'; E.err.textContent='';
      rows=buildRows(pay, amt, pct);
      render();
      sheet.hidden=false; document.body.classList.add('masked');
    }
    function close(){ sheet.hidden=true; document.body.classList.remove('masked'); }

    function toast(msg){
      var host=document.querySelector('#v-09 .view-head');
      if(!host||!host.parentNode) return;
      var old=document.getElementById('stToast'); if(old) old.remove();
      var d=document.createElement('div'); d.className='note'; d.id='stToast';
      d.innerHTML='<span>'+msg+'</span>';
      host.parentNode.insertBefore(d,host.nextSibling);
      setTimeout(function(){ if(d.parentNode) d.remove(); },5200);
    }
    function setKv(label,val){
      document.querySelectorAll('#v-09 .aside .kvline').forEach(function(l){
        var s=l.querySelector('span'), b=l.querySelector('b');
        if(s&&b&&s.textContent.trim()===label) b.textContent=val;
      });
    }
    function kvVal(label){
      var v=0;
      document.querySelectorAll('#v-09 .aside .kvline').forEach(function(l){
        var s=l.querySelector('span'), b=l.querySelector('b');
        if(s&&b&&s.textContent.trim()===label) v=num(b.textContent);
      });
      return v;
    }

    E.submit.addEventListener('click',function(){
      if(!checks()){
        E.err.textContent='未通过：'+issues().filter(function(x){ return !x[0]; })[0][1];
        return;
      }
      var amt=num(E.amt.getAttribute('data-v')||0);
      var paidSum=0, nowSum=0;
      rows.forEach(function(r){ paidSum+=r.paid; nowSum+=num(r.now); });
      var ded=num(E.deduct.value), pen=num(E.penalty.value), ret=num(E.retain.value);
      var net=Math.round((nowSum-ded-pen-ret)*100)/100;
      var after=Math.round((paidSum+nowSum)*100)/100;
      var pct=Math.min(100, Math.round(after/amt*100));
      var no='JS-2026-'+String(seq).padStart(4,'0'); seq++;

      if(curTr){
        var bar=curTr.querySelector('.prog .bar i'), em=curTr.querySelector('.prog em');
        if(bar) bar.style.width=pct+'%';
        if(em) em.textContent=pct+'%';
        var badge=curTr.querySelector('.badge');
        if(badge){
          if(pct>=100){ badge.className='badge done'; badge.textContent='已完成'; }
          else if(/待签署/.test(badge.textContent)){ /* 保持待签署 */ }
          else { badge.className='badge run'; badge.textContent='执行中'; }
        }
      }
      setKv('合同已付款', money(kvVal('合同已付款')+net));
      setKv('待结算', money(Math.max(0, Math.round((amt-after)*100)/100)));
      if(ded+pen>0) setKv('考核扣款', money(kvVal('考核扣款')+ded+pen));

      toast('已提交结算 <b>'+no+'</b> · 本次实付 '+money(net)+'（结算 '+money(nowSum)+'，扣款 '+money(ded+pen+ret)+'）· 财务复核 → 总经理签批');
      close();
    });

    E.save.addEventListener('click',function(){
      E.err.textContent='结算草稿已保存（本次结算 '+E.k3.textContent+'），可稍后继续';
      setTimeout(function(){ E.err.textContent=''; },2600);
    });

    sheet.querySelectorAll('[data-st-close]').forEach(function(b){ b.addEventListener('click',close); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!sheet.hidden) close(); });
    ['deduct','penalty','retain'].forEach(function(k){ if(E[k]) E[k].addEventListener('input',calc); });

    /* 台账每行注入「结算」按钮 */
    function decorate(){
      var tb=document.querySelector('#ctTable tbody');
      if(!tb) return;
      tb.querySelectorAll('tr').forEach(function(tr){
        var td=tr.lastElementChild;
        if(!td) return;
        td.classList.add('ops');
        if(!td.querySelector('.st-open')){
          var b=document.createElement('button');
          b.className='lk st-open';
          b.textContent='结算';
          td.appendChild(b);
        }
        if(!tr.dataset.selb){
          tr.dataset.selb='1';
          tr.addEventListener('click',function(e){
            if(e.target.closest('.lk')) return;
            tb.querySelectorAll('tr').forEach(function(r){ r.classList.toggle('sel',r===tr); });
          });
        }
      });
    }
    decorate();
    var tb2=document.querySelector('#ctTable tbody');
    if(tb2&&window.MutationObserver){
      new MutationObserver(function(){ decorate(); }).observe(tb2,{childList:true});
    }
    function currentRow(){
      var tb=document.querySelector('#ctTable tbody');
      if(!tb) return null;
      return tb.querySelector('tr.sel')||tb.querySelector('tr');
    }
    ['stAsideOpen','stAsideBtn'].forEach(function(id){
      var b=document.getElementById(id);
      if(b) b.addEventListener('click',function(){
        var tr=currentRow();
        if(tr) open(tr);
      });
    });
    document.addEventListener('click',function(e){
      var b=e.target.closest?e.target.closest('.st-open'):null;
      if(!b) return;
      e.preventDefault();
      var tr=b.closest('tr');
      if(tr) open(tr);
    });
  })();
  /* ===== 新建货物采购订单（v-11 页头 → 全屏订单工作台 → 订单表） ===== */
  (function(){
    var sheet=document.getElementById('poMask');
    if(!sheet) return;
    var E={};
    ['name','no','contract','req','sup','date','due','urgent','memo','itemsBody','sum','net','tax','gross','cap','quota','pre','err','save','submit','addRow','fromContract','place','recv','phone','ship','check','inv','payRo','chkList','chkCnt','typeTag']
      .forEach(function(k){ E[k]=document.getElementById('po'+k.charAt(0).toUpperCase()+k.slice(1)); });

    var TEMPLATES={
      'FA-2026-0007':{sup:'成都文印耗材有限公司',pay:'月结 30 天',rows:[{n:'大幅面工程复印纸 A0',s:'80g 卷装 · 914mm',u:'箱',q:20,p:1430,r:'13%'}]},
      'PC-2026-0027':{sup:'成都联创电子',pay:'分期（3:4:3）',rows:[{n:'结构计算工作站',s:'塔式 32 核 · 128G · 2TB',u:'台',q:2,p:27300,r:'13%'}]},
      'PC-2026-0042':{sup:'卓越云服',pay:'验收后一次付清',rows:[{n:'审图软件年度授权',s:'50 节点 · 1 年',u:'套',q:1,p:81500,r:'6%'}]},
      'PC-2026-0038':{sup:'精工设备服务部',pay:'季度结算',rows:[{n:'绘图仪进纸辊组件',s:'原厂配件 · 含安装',u:'套',q:2,p:4200,r:'13%'}]},
      'PC-2026-0019':{sup:'维海办公家具',pay:'分期（3:4:3）',rows:[{n:'防静电工作台 1.8m',s:'双人位 · 含接地',u:'张',q:1,p:3200,r:'13%'}]},
      'PC-2026-0022':{sup:'四季园林',pay:'按季',rows:[{n:'绿植养护物料',s:'营养土 · 花盆 · 药剂',u:'批',q:1,p:2400,r:'6%'}]}
    };

    function money(n){ return '￥'+Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2}); }
    function num(t){ return Number(String(t).replace(/[^\d.\-]/g,''))||0; }
    function rmb(n){
      n=Math.round(Number(n||0)*100)/100;
      if(!n) return '零元整';
      var D=['零','壹','贰','叁','肆','伍','陆','柒','捌','玖'], U=['','拾','佰','仟'], G=['','万','亿'];
      var s=Math.round(n*100), jiao=Math.floor(s/10)%10, fen=s%10, yuan=Math.floor(s/100);
      var out='', gi=0;
      while(yuan>0){
        var part=yuan%10000, ps='', zero=false;
        for(var i=0;i<4;i++){
          var dig=part%10;
          if(dig===0){ if(ps!=='') zero=true; }
          else { ps=D[dig]+U[i]+(zero?'零':'')+ps; zero=false; }
          part=Math.floor(part/10);
        }
        if(ps!=='') out=ps+G[gi]+out;
        yuan=Math.floor(yuan/10000); gi++;
      }
      out=(out||'')+'元';
      if(!jiao&&!fen) out+='整';
      else { if(jiao) out+=D[jiao]+'角'; if(fen) out+=D[fen]+'分'; }
      return out;
    }
    function rows(){ return Array.prototype.slice.call(document.querySelectorAll('#ctTable tbody tr')); }

    function nextNo(){
      var max=0, re=/^PO-2026-(\d{4})$/;
      document.querySelectorAll('#poTable tbody tr').forEach(function(tr){
        var m=re.exec((tr.children[0].textContent||'').trim());
        if(m&&+m[1]>max) max=+m[1];
      });
      return 'PO-2026-'+String(max+1).padStart(4,'0');
    }

    function fillSelects(){
      var opts=['<option value="">不关联（直接下单）</option>'], seen={};
      rows().forEach(function(tr){
        var no=(tr.children[0].textContent||'').trim();
        var nm=tr.querySelector('td.two b')?tr.querySelector('td.two b').textContent.trim():'';
        if(!no||seen[no]) return;
        seen[no]=1;
        opts.push('<option value="'+no+'">'+no+' · '+nm+'</option>');
      });
      E.contract.innerHTML=opts.join('');

      var sups=[], s2={};
      document.querySelectorAll('#supTable tbody tr').forEach(function(tr){
        var b=tr.querySelector('td.two b'), st=tr.querySelector('.badge');
        var nm=b?b.textContent.trim():'';
        if(nm&&st&&/在用/.test(st.textContent)&&!s2[nm]){ s2[nm]=1; sups.push(nm); }
      });
      rows().forEach(function(tr){
        var nm=(tr.children[3].textContent||'').trim();
        if(nm&&!s2[nm]){ s2[nm]=1; sups.push(nm); }
      });
      E.sup.innerHTML=sups.map(function(n){ return '<option>'+n+'</option>'; }).join('');
    }

    function rowHTML(d){
      return '<td class="num pi-idx"></td>'+
        '<td><input class="pi-name" type="text" value="'+(d?d.n:'')+'" placeholder="品名 / 采购内容"></td>'+
        '<td><input class="pi-spec" type="text" value="'+(d?d.s:'')+'" placeholder="规格型号"></td>'+
        '<td><input class="pi-unit" type="text" value="'+(d?d.u:'')+'" placeholder="单位"></td>'+
        '<td><input class="pi-qty" type="number" min="0" step="1" value="'+(d?d.q:1)+'"></td>'+
        '<td><input class="pi-price" type="number" min="0" step="10" value="'+(d?d.p:0)+'"></td>'+
        '<td><select class="pi-tax">'+['13%','9%','6%','3%','免税'].map(function(t){
            return '<option'+(d&&d.r===t?' selected':'')+'>'+t+'</option>'; }).join('')+'</select></td>'+
        '<td class="money pi-amt">￥0</td>'+
        '<td><button class="lk mut pi-del">删除</button></td>';
    }
    function addRow(d){
      var tr=document.createElement('tr');
      tr.innerHTML=rowHTML(d);
      E.itemsBody.appendChild(tr);
      tr.querySelectorAll('input,select').forEach(function(el){
        el.addEventListener('input',recalc);
        el.addEventListener('change',recalc);
      });
      tr.querySelector('.pi-del').addEventListener('click',function(){
        if(E.itemsBody.children.length<=1) return;
        tr.remove(); recalc();
      });
      recalc();
      return tr;
    }
    function totals(){
      var gross=0, net=0;
      E.itemsBody.querySelectorAll('tr').forEach(function(tr){
        var q=num(tr.querySelector('.pi-qty').value), p=num(tr.querySelector('.pi-price').value);
        var a=Math.round(q*p*100)/100;
        var t=tr.querySelector('.pi-tax').value;
        var r=t==='免税'?0:parseFloat(t)/100||0;
        tr.querySelector('.pi-amt').textContent=money(a);
        gross+=a; net+=a/(1+r);
      });
      return {gross:Math.round(gross*100)/100, net:Math.round(net*100)/100, tax:Math.round((gross-net)*100)/100};
    }
    function preRate(){
      var t=E.payRo.textContent;
      if(/预付 30%/.test(t)) return 0.3;
      if(/分期/.test(t)) return 0.3;
      return 0;
    }
    function recalc(){
      var t=totals();
      E.sum.textContent=money(t.gross);
      E.net.textContent=money(t.net);
      E.tax.textContent=money(t.tax);
      E.gross.textContent=money(t.gross);
      E.cap.textContent=rmb(t.gross);
      var i=0;
      E.itemsBody.querySelectorAll('tr').forEach(function(tr){ tr.querySelector('.pi-idx').textContent=(++i); });
      E.quota.textContent=(E.contract.value==='FA-2026-0007')?('已用 '+money(t.gross)+' / ￥120,000'):'—';
      E.pre.textContent=money(t.gross*preRate());
      checks();
    }

    function issues(){
      var t=totals(), out=[];
      var qty=0;
      E.itemsBody.querySelectorAll('.pi-qty').forEach(function(x){ qty+=num(x.value); });
      out.push([!!E.name.value.trim(),'订单名称已填写','请填写订单名称']);
      out.push([!!E.sup.value,'已选择在用供应商','请选择在用供应商']);
      out.push([t.gross>0,'明细金额大于 0','明细金额须大于 0']);
      out.push([!!E.due.value,'约定到货日期已填写','请填写约定到货日期']);
      out.push([!!E.place.value.trim()&&!!E.recv.value.trim()&&!!E.phone.value.trim(),'交货地点 / 收货人 / 电话已填','请补全交货地点、收货人、电话']);
      out.push([!!E.contract.value||E.req.value!=='不关联','已关联合同或采购申请','请关联合同或采购申请']);
      out._qty=qty;
      return out;
    }
    function checks(){
      var list=issues(), ok=list.filter(function(x){ return x[0]; }).length;
      E.chkList.innerHTML=list.map(function(x){
        return '<div class="ck'+(x[0]?' ok':'')+'"><i>'+(x[0]?'✓':'!')+'</i><span>'+x[1]+'</span></div>';
      }).join('');
      E.chkCnt.textContent=ok+'/'+list.length; if(ok===list.length) E.err.textContent='';
      return ok===list.length;
    }

    function applyContract(){
      var v=E.contract.value, tpl=TEMPLATES[v];
      if(tpl){
        E.sup.value=tpl.sup;
        E.payRo.textContent=tpl.pay+' · 按合同节点付款';
        E.itemsBody.innerHTML='';
        tpl.rows.forEach(function(d){ addRow(d); });
        var r0=tpl.rows[0];
        E.name.value=r0.n+' '+r0.q+' '+r0.u;
      }else{
        E.payRo.textContent='预付 30% · 到货验收后付 70%';
      }
      recalc();
    }

    function open(){
      E.err.textContent='';
      E.name.value=''; E.memo.value='';
      E.date.value='2026-12-10'; E.due.value='2026-12-20';
      E.urgent.value='否'; E.inv.value='增值税专用发票 13%';
      E.place.value='成都市高新区天府大道北段 1700 号 12F 物资库';
      E.recv.value='王敏'; E.phone.value='138****6621';
      E.contract.value=''; E.req.value='不关联';
      fillSelects();
      E.itemsBody.innerHTML='';
      addRow(null); addRow(null);
      E.no.textContent=nextNo();
      E.payRo.textContent='预付 30% · 到货验收后付 70%';
      var b=sheet.querySelector('.badge'); if(b){ b.textContent='草稿'; b.className='badge'; }
      recalc();
      sheet.hidden=false; document.body.classList.add('masked');
      setTimeout(function(){ E.name.focus(); },30);
    }
    function close(){ sheet.hidden=true; document.body.classList.remove('masked'); }

    function toast(msg){
      var host=document.querySelector('#v-11 .view-head');
      if(!host||!host.parentNode) return;
      var old=document.getElementById('poToast'); if(old) old.remove();
      var d=document.createElement('div'); d.className='note'; d.id='poToast';
      d.innerHTML='<span>'+msg+'</span>';
      host.parentNode.insertBefore(d,host.nextSibling);
      setTimeout(function(){ if(d.parentNode) d.remove(); },5200);
    }

    var btn=document.getElementById('poOpen');
    if(btn) btn.addEventListener('click',open);
    sheet.querySelectorAll('[data-po-close]').forEach(function(b){ b.addEventListener('click',close); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!sheet.hidden) close(); });
    E.contract.addEventListener('change',applyContract);
    E.name.addEventListener('input',checks);
    E.due.addEventListener('change',checks);
    E.sup.addEventListener('change',checks);
    E.place.addEventListener('input',checks);
    E.recv.addEventListener('input',checks);
    E.phone.addEventListener('input',checks);
    E.req.addEventListener('change',checks);
    E.addRow.addEventListener('click',function(){ addRow(null); });
    E.fromContract.addEventListener('click',applyContract);
    E.save.addEventListener('click',function(){
      var b=sheet.querySelector('.badge');
      if(b){ b.textContent='草稿已保存'; b.className='badge wait'; }
      E.err.textContent='草稿 '+nextNo()+' 已保存，可稍后继续';
      setTimeout(function(){ E.err.textContent=''; },2600);
    });

    E.submit.addEventListener('click',function(){
      if(!checks()){
        var bad=issues().filter(function(x){ return !x[0]; })[0]; E.err.textContent=(bad&&bad[2]?bad[2]:'请补全必填项');
        return;
      }
      var t=totals(), no=nextNo();
      var qty=0;
      E.itemsBody.querySelectorAll('.pi-qty').forEach(function(x){ qty+=num(x.value); });
      var first=E.itemsBody.querySelector('tr');
      var nm=first.querySelector('.pi-name').value.trim();
      var spec=first.querySelector('.pi-spec').value.trim();
      var unit=first.querySelector('.pi-unit').value.trim();
      var cnt=E.itemsBody.children.length;
      var desc=(spec||(qty+' '+unit))+(cnt>1?'（共 '+cnt+' 项）':'');
      var ct=E.contract.value||'—';
      var date=E.date.value||'2026-12-10';

      var tr=document.createElement('tr');
      tr.className='rownew';
      tr.innerHTML='<td class="num">'+no+'</td>'+
        '<td class="two"><b>'+E.name.value.trim()+'</b><span>'+desc+'</span></td>'+
        '<td>'+E.sup.value+'</td>'+
        '<td class="num">'+ct+'</td>'+
        '<td class="money">'+money(t.gross)+'</td>'+
        '<td class="num">'+date+'</td>'+
        '<td class="num">'+E.due.value+'</td>'+
        '<td class="num">—</td>'+
        '<td><span class="prog"><span class="bar grey"><i style="width:0%"></i></span><em>0/'+qty+'</em></span></td>'+
        '<td><span class="badge wait">在途</span></td>'+
        '<td><button class="lk" data-goto="v-12">跟踪</button></td>';
      var tb=document.getElementById('poBody');
      tb.insertBefore(tr,tb.firstChild);

      /* KPI：货物在途 +1、在途金额累加 */
      var k1=document.querySelector('#v-11 .kpi .k-v');
      if(k1) k1.innerHTML=(num(k1.textContent)+1)+' <small>单</small>';
      var kpis=document.querySelectorAll('#v-11 .kpi .k-v');
      if(kpis[3]) kpis[3].textContent=money(num(kpis[3].textContent)+t.gross);
      document.querySelectorAll('#v-11 .vh-meta span').forEach(function(sp){
        if(/在途金额/.test(sp.textContent)) sp.textContent='在途金额 '+money(num(sp.textContent)+t.gross);
      });

      /* 页脚与分页 */
      var rows2=document.querySelectorAll('#poTable tbody tr');
      var footSum=0;
      rows2.forEach(function(r){ footSum+=num(r.children[4].textContent); });
      var tf=document.querySelector('#poTable tfoot tr');
      if(tf){
        tf.children[0].textContent='本页合计 '+rows2.length+' 单';
        tf.children[1].textContent=money(footSum);
      }
      var pg=document.querySelector('#v-11 .pane[data-pane="goods"] .pager span');
      if(pg) pg.textContent='共 '+(9+(rows2.length-7))+' 单 · 每页 10 条';
      var cntEl=document.querySelector('#v-11 .tab[data-tab="goods"] .cnt');
      if(cntEl) cntEl.textContent=String(9+(rows2.length-7));

      toast('订单 <b>'+no+'</b> 已提交 · '+money(t.gross)+' · '+desc+' · 由 采购主管 复核后向 '+E.sup.value+' 下单');
      close();
    });

    checks();
  })();
})();
/* ===== 新建服务派工（v-11 服务订单与派工 → 页头「新建派工」） ===== */
(function(){
  var sheet=document.getElementById('dpMask');
  if(!sheet) return;
  var pane=document.querySelector('#v-11 .pane[data-pane="svc"]');
  if(!pane) return;

  var E={
    no:document.getElementById('dpNo'),
    order:document.getElementById('dpOrder'),
    type:document.getElementById('dpType'),
    sup:document.getElementById('dpSup'),
    ct:document.getElementById('dpCt'),
    period:document.getElementById('dpPeriod'),
    time:document.getElementById('dpTime'),
    due:document.getElementById('dpDue'),
    done:document.getElementById('dpDone'),
    eng:document.getElementById('dpEngineer'),
    addr:document.getElementById('dpAddr'),
    recv:document.getElementById('dpRecv'),
    phone:document.getElementById('dpPhone'),
    window:document.getElementById('dpWindow'),
    pass:document.getElementById('dpPass'),
    accept:document.getElementById('dpAccept'),
    content:document.getElementById('dpContent'),
    items:document.getElementById('dpItemsBody'),
    addItem:document.getElementById('dpAddItem'),
    parts:document.getElementById('dpPartBody'),
    partAdd:document.getElementById('dpPartAdd'),
    partSum:document.getElementById('dpPartSum'),
    contractAmt:document.getElementById('dpContractAmt'),
    partAmt:document.getElementById('dpPartAmt'),
    urgentAmt:document.getElementById('dpUrgentAmt'),
    extra:document.getElementById('dpExtra'),
    cap:document.getElementById('dpCap'),
    sla:document.getElementById('dpSla'),
    penalty:document.getElementById('dpPenalty'),
    safe:document.getElementById('dpSafe'),
    chkList:document.getElementById('dpChkList'),
    chkCnt:document.getElementById('dpChkCnt'),
    err:document.getElementById('dpErr'),
    save:document.getElementById('dpSave'),
    submit:document.getElementById('dpSubmit')
  };

  var AMT={'SO-2026-0031':9000,'SO-2026-0033':8000,'SO-2026-0024':3200,'SO-2026-0028':1800,'SO-2026-0019':6000};
  var ENG={
    '精工设备服务部':['岳工 · 绘图仪维保','陈工 · 机电维保'],
    '四季园林':['罗工 · 绿植养护','周工 · 绿化施工'],
    '安泰消防':['何工 · 消防设施','郭工 · 消防检测'],
    '卓越云服':['江工 · 网络运维','许工 · 桌面运维'],
    '恒达机电工程':['陈工 · 机电维保']
  };
  var SLA={
    '预防性保养':{resp:24,arrive:24,fix:48,urgent:0},
    '故障处理':{resp:4,arrive:24,fix:48,urgent:0},
    '紧急到场':{resp:1,arrive:1,fix:8,urgent:500},
    '整改复检':{resp:24,arrive:48,fix:72,urgent:0}
  };
  var today='2026-12-10';
  var dueAuto=true;

  function money(n){ return '￥'+Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2}); }
  function num(t){ return Number(String(t).replace(/[^\d.\-]/g,''))||0; }
  function dpRmb(n){
    n=Math.round(Number(n||0)*100)/100;
    if(!n) return '零元整';
    var D=['零','壹','贰','叁','肆','伍','陆','柒','捌','玖'], U=['','拾','佰','仟'], G=['','万','亿'];
    var s=Math.round(n*100), jiao=Math.floor(s/10)%10, fen=s%10, yuan=Math.floor(s/100);
    var out='', gi=0;
    while(yuan>0){
      var part=yuan%10000, ps='', zero=false;
      for(var i=0;i<4;i++){
        var dig=part%10;
        if(dig===0){ if(ps!=='') zero=true; }
        else { ps=D[dig]+U[i]+(zero?'零':'')+ps; zero=false; }
        part=Math.floor(part/10);
      }
      if(ps) out=ps+G[gi]+out;
      gi++; yuan=Math.floor(yuan/10000);
    }
    out=out||'零';
    if(jiao===0&&fen===0) return out+'元整';
    return out+'元'+(jiao?D[jiao]+'角':'')+(fen?D[fen]+'分':'');
  }
  function fmt(dt){ return dt?String(dt).replace('T',' '):''; }
  function pad2(n){ return String(n).padStart(2,'0'); }
  function addHours(dt,h){
    var d=new Date(dt); if(isNaN(d)) return dt;
    d.setTime(d.getTime()+h*3600000);
    return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())+'T'+pad2(d.getHours())+':'+pad2(d.getMinutes());
  }

  /* 服务订单读取（状态 + 服务期决定能不能派工） */
  function soRows(){
    var tbl=pane.querySelector('.col .card table');
    if(!tbl) return [];
    return [].map.call(tbl.querySelectorAll('tbody tr'),function(tr){
      var b=tr.querySelector('td.two b'), sp=tr.querySelector('td.two span');
      var bd=tr.querySelector('.badge');
      return {
        no:(tr.children[0].textContent||'').trim(),
        name:b?b.textContent.trim():'',
        sub:sp?sp.textContent.trim():'',
        sup:(tr.children[2].textContent||'').trim(),
        ct:(tr.children[3].textContent||'').trim(),
        period:(tr.children[4].textContent||'').trim(),
        freq:(tr.children[5].textContent||'').trim(),
        done:(tr.children[6].textContent||'').trim(),
        sla:(tr.children[7].textContent||'').trim(),
        status:bd?bd.textContent.trim():''
      };
    });
  }
  function endDate(period){
    var m=/至\s*(\d{4}-\d{2}-\d{2})/.exec(period||'');
    return m?m[1]:'';
  }
  function usable(r){
    if(/关闭|终止/.test(r.status)) return false;
    var e=endDate(r.period);
    return !e||e>=today;
  }

  function fillOrders(){
    var rows=soRows().filter(usable);
    E.order.innerHTML=rows.map(function(r){
      return '<option value="'+r.no+'">'+r.no+' · '+r.name+'</option>';
    }).join('')||'<option value="">无可用服务订单</option>';
  }

  function fillEngineer(){
    var sup=E.sup.textContent.trim();
    var list=ENG[sup]||['待指派'];
    E.eng.innerHTML=list.map(function(n){ return '<option>'+n+'</option>'; }).join('');
  }

  function applyOrder(){
    var v=E.order.value;
    var r=soRows().filter(function(x){ return x.no===v; })[0];
    if(!r){
      E.sup.textContent='—'; E.ct.textContent='—'; E.period.textContent='—'; E.done.textContent='—';
      E.contractAmt.textContent='—'; fillEngineer(); recalc(); return;
    }
    E.sup.textContent=r.sup;
    E.ct.textContent=r.ct;
    E.period.textContent=r.period;
    E.done.textContent=r.done+' · '+r.freq+'（SLA '+r.sla+'）';
    E.contractAmt.textContent=money(AMT[v]||0);
    fillEngineer();
    fillItems(r);
    recalc();
  }

  /* 作业项：按服务订单类型给默认清单 */
  function itemsFor(r){
    var t=E.type.value;
    if(/绘图仪/.test(r.name)) return [['进纸机构检查与组件更换','卡纸率 ≤1/500 张，走纸精度 ±0.1mm'],['走纸精度复测','A0 连续 20 张无偏移'],['保养记录与现场签认','服务确认单签字留档']];
    if(/绿植/.test(r.name)) return [['病株更换与修剪','枯黄率 ≤5%'],['水肥与虫害处理','无虫害复发'],['现场清场','无泥土杂物遗留']];
    if(/消防/.test(r.name)) return [['探测器与主机联动测试','报警响应 ≤10s'],['疏散指示与应急照明','全部点亮'],['检测报告出具','3 个工作日内']];
    if(/网络/.test(r.name)) return [['核心交换机巡检','端口无 CRC 错误'],['链路与备份策略核对','备份成功率 100%'],['巡检报告','当日提交']];
    if(/空调/.test(r.name)) return [['滤网清洗与冷媒检测','出风温差 8–12℃'],['排水与电气检查','无渗漏、无过热']];
    return [['常规检查','按合同服务标准执行']];
  }
  function fillItems(r){
    E.items.innerHTML='';
    itemsFor(r).forEach(function(x){ addItem(x[0],x[1]); });
  }
  function addItem(n,s){
    var tr=document.createElement('tr');
    tr.innerHTML='<td class="num pi-idx"></td>'+
      '<td><input class="dp-i-name" type="text" value="'+(n||'')+'" placeholder="如：走纸精度复测"></td>'+
      '<td><input class="dp-i-std" type="text" value="'+(s||'')+'" placeholder="验收标准 / 合格判据"></td>'+
      '<td><button class="lk dp-i-del">删除</button></td>';
    tr.querySelector('.dp-i-del').addEventListener('click',function(){
      if(E.items.children.length<=1) return;
      tr.remove(); renum(); checks();
    });
    E.items.appendChild(tr);
    renum(); checks();
  }
  function renum(){
    [].forEach.call(E.items.children,function(tr,i){ tr.querySelector('.pi-idx').textContent=(i+1); });
  }

  function addPart(n,q,p){
    var tr=document.createElement('tr');
    tr.innerHTML='<td class="num pi-idx"></td>'+
      '<td><input class="dp-p-name" type="text" value="'+(n||'')+'" placeholder="备件名称 / 规格"></td>'+
      '<td><input class="dp-p-qty" type="number" min="0" step="1" value="'+(q!=null?q:1)+'"></td>'+
      '<td><input class="dp-p-price" type="number" min="0" step="0.01" value="'+(p!=null?p:0)+'"></td>'+
      '<td class="money dp-p-amt">￥0</td>'+
      '<td><button class="lk dp-p-del">删除</button></td>';
    tr.querySelectorAll('input').forEach(function(el){ el.addEventListener('input',recalc); });
    tr.querySelector('.dp-p-del').addEventListener('click',function(){ tr.remove(); recalc(); });
    E.parts.appendChild(tr);
    [].forEach.call(E.parts.children,function(t,i){ t.querySelector('.pi-idx').textContent=(i+1); });
  }

  function partTotal(){
    var sum=0;
    [].forEach.call(E.parts.children,function(tr){
      var q=num(tr.querySelector('.dp-p-qty').value), p=num(tr.querySelector('.dp-p-price').value);
      var a=Math.round(q*p*100)/100;
      tr.querySelector('.dp-p-amt').textContent=money(a);
      sum+=a;
    });
    return Math.round(sum*100)/100;
  }

  function safeOk(){
    var all=E.safe.querySelectorAll('.ck');
    var on=E.safe.querySelectorAll('.ck.ok');
    return all.length>0&&all.length===on.length;
  }

  function recalc(){
    var parts=partTotal();
    var t=SLA[E.type.value]||SLA['故障处理'];
    var urgent=t.urgent;
    E.partSum.textContent=money(parts);
    E.partAmt.textContent=money(parts);
    E.urgentAmt.textContent=money(urgent);
    var extra=Math.round((parts+urgent)*100)/100;
    E.extra.textContent=money(extra);
    E.cap.textContent=dpRmb(extra);
    E.sla.textContent='响应 ≤'+t.resp+'h · 到场 ≤'+t.arrive+'h · 修复 ≤'+t.fix+'h';
    E.penalty.textContent='超 1h 扣 ￥200（上限 ￥2,000）';
    if(dueAuto&&E.time.value) E.due.value=addHours(E.time.value,t.arrive);
    checks();
  }

  function issues(){
    var out=[];
    var r=soRows().filter(function(x){ return x.no===E.order.value; })[0];
    var t1=E.time.value, t2=E.due.value;
    out.push([!!E.order.value&&!!r,'已选择可派工的服务订单','请选择执行中的服务订单']);
    out.push([!!E.eng.value,'工程师已指派','请指派到场工程师']);
    out.push([!!t2&&(!t1||new Date(t2)>=new Date(t1)),'要求到场不早于派工时间','要求到场须晚于派工时间']);
    out.push([!!E.addr.value.trim()&&!!E.recv.value.trim()&&!!E.phone.value.trim(),'地址 / 联系人 / 电话已填','请补全现场地址、联系人与电话']);
    out.push([E.content.value.trim().length>=10,'作业内容已描述（≥10 字）','请描述故障现象或作业内容（≥10 字）']);
    var n=0; [].forEach.call(E.items.children,function(tr){ if(tr.querySelector('.dp-i-name').value.trim()) n++; });
    out.push([n>0,'作业项 ≥ 1 条','请至少填写一条作业项']);
    out.push([safeOk(),'安全交底 4 项已确认','请逐项确认安全交底']);
    return out;
  }
  function checks(){
    var list=issues(), ok=list.filter(function(x){ return x[0]; }).length;
    E.chkList.innerHTML=list.map(function(x){
      return '<div class="ck'+(x[0]?' ok':'')+'"><i>'+(x[0]?'✓':'!')+'</i><span>'+x[1]+'</span></div>';
    }).join('');
    E.chkCnt.textContent=ok+'/'+list.length;
    if(ok===list.length) E.err.textContent='';
    return ok===list.length;
  }

  function nextNo(){
    var max=0, re=/^DS-2026-(\d{4})$/;
    var rows=dispatchRows();
    rows.forEach(function(tr){
      var m=re.exec((tr.children[0].textContent||'').trim());
      if(m&&+m[1]>max) max=+m[1];
    });
    return 'DS-2026-'+String(max+1).padStart(4,'0');
  }
  function dispatchRows(){
    var tbls=pane.querySelectorAll('table');
    var dt=tbls[1];
    return dt?[].slice.call(dt.querySelectorAll('tbody tr')):[];
  }

  function open(pre){
    if(pre&&pre.preventDefault){ pre=null; }
    E.err.textContent='';
    E.content.value='';
    E.addr.value='成都市高新区天府大道北段 1700 号 3F 出图室';
    E.recv.value='王敏'; E.phone.value='138****6621';
    E.time.value='2026-12-10T09:00';
    dueAuto=true;
    E.type.value='故障处理';
    E.window.value='工作日 09:00–18:00';
    E.pass.value='工牌 + 身份证';
    E.accept.value='服务确认单 + 现场签认';
    [].forEach.call(E.safe.querySelectorAll('.ck'),function(ck){ ck.classList.remove('ok'); ck.querySelector('i').textContent='!'; });
    fillOrders();
    E.no.textContent=nextNo();
    E.parts.innerHTML=''; addPart('',1,0);
    applyOrder();
    recalc();
    if(pre){
      if(pre.type){ E.type.value=pre.type; }
      if(pre.content){ E.content.value=pre.content; }
      if(pre.addr){ E.addr.value=pre.addr; }
      if(pre.eng){ [].forEach.call(E.eng.options,function(o){ if(o.text===pre.eng) E.eng.value=pre.eng; }); }
      recalc(); checks();
    }
    var b=sheet.querySelector('.badge'); if(b){ b.textContent='草稿'; b.className='badge'; }
    sheet.hidden=false; document.body.classList.add('masked');
    setTimeout(function(){ try{ E.content.focus({preventScroll:true}); }catch(e){} },30);
  }
  function close(){ sheet.hidden=true; document.body.classList.remove('masked'); }

  function toast(msg){
    var host=document.querySelector('#v-11 .view-head');
    if(!host||!host.parentNode) return;
    var old=document.getElementById('dpToast'); if(old) old.remove();
    var d=document.createElement('div'); d.className='note'; d.id='dpToast';
    d.innerHTML='<span>'+msg+'</span>';
    host.parentNode.insertBefore(d,host.nextSibling);
    setTimeout(function(){ if(d.parentNode) d.remove(); },5200);
  }

  /* 绑定 */
  var openBtn=document.getElementById('dpOpen');
  if(openBtn) openBtn.addEventListener('click',open);
  var quick=document.getElementById('dpQuick');
  if(quick) quick.addEventListener('click',function(){
    var a=pane.querySelector('aside .card'), pre={};
    if(a){
      var sels=a.querySelectorAll('select'), ta=a.querySelector('textarea'), ros=a.querySelectorAll('.ro');
      if(sels[0]) pre.type=sels[0].value;
      if(sels[1]) pre.eng=sels[1].value;
      if(ta&&ta.value.trim()) pre.content=ta.value.trim();
      if(ros[2]) pre.addr=ros[2].textContent.trim();
    }
    open(pre);
  });

  [].forEach.call(sheet.querySelectorAll('[data-dp-close]'),function(b){ b.addEventListener('click',close); });
  sheet.addEventListener('click',function(e){ if(e.target===sheet) close(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!sheet.hidden) close(); });

  E.order.addEventListener('change',applyOrder);
  E.type.addEventListener('change',function(){ recalc(); });
  E.time.addEventListener('change',function(){ dueAuto=true; recalc(); });
  E.due.addEventListener('change',function(){ dueAuto=false; checks(); });
  E.addr.addEventListener('input',checks);
  E.recv.addEventListener('input',checks);
  E.phone.addEventListener('input',checks);
  E.content.addEventListener('input',checks);
  E.eng.addEventListener('change',checks);
  E.addItem.addEventListener('click',function(){ addItem('',''); });
  E.partAdd.addEventListener('click',function(){ addPart('',1,0); recalc(); });

  [].forEach.call(E.safe.querySelectorAll('.ck'),function(ck){
    ck.addEventListener('click',function(){
      ck.classList.toggle('ok');
      ck.querySelector('i').textContent=ck.classList.contains('ok')?'✓':'!';
      checks();
    });
  });

  E.save.addEventListener('click',function(){
    var b=sheet.querySelector('.badge');
    if(b){ b.textContent='草稿已保存'; b.className='badge wait'; }
    E.err.textContent='草稿 '+nextNo()+' 已保存，可稍后继续';
    setTimeout(function(){ E.err.textContent=''; },2600);
  });

  E.submit.addEventListener('click',function(){
    if(!checks()){
      var bad=issues().filter(function(x){ return !x[0]; })[0];
      E.err.textContent=(bad&&bad[2]?bad[2]:'请补全必填项');
      return;
    }
    var no=nextNo(), type=E.type.value;
    var sup=E.sup.textContent.trim();
    var eng=E.eng.value;
    var t1=fmt(E.time.value), t2=fmt(E.due.value);
    var firstItem=E.items.querySelector('.dp-i-name').value.trim();

    var tbl=pane.querySelectorAll('table')[1];
    var tb=tbl?tbl.querySelector('tbody'):null;
    if(tb){
      var tr=document.createElement('tr');
      tr.className='rownew';
      tr.innerHTML='<td class="num">'+no+'</td>'+
        '<td class="num">'+E.order.value+'</td>'+
        '<td>'+type+'</td>'+
        '<td class="num">'+t1+'</td>'+
        '<td class="num">'+t2+'</td>'+
        '<td class="num">—</td>'+
        '<td>'+eng.replace(/\s*·.*$/,'')+'</td>'+
        '<td class="mini">待接单 · 已通知 '+sup+'</td>'+
        '<td><span class="badge wait">待接单</span></td>';
      tb.insertBefore(tr,tb.firstChild);
    }

    /* 派工记录卡头计数 */
    [].forEach.call(pane.querySelectorAll('.card-hd .hd-r'),function(el){
      var m=/(\d+)\s*条/.exec(el.textContent||'');
      if(m&&/本月/.test(el.textContent)) el.textContent='本月 '+(parseInt(m[1],10)+1)+' 条';
    });

    var extra=num(E.extra.textContent);
    toast('派工单 '+no+' 已提交 · '+type+' · '+E.order.value+' · 要求到场 '+t2+(extra>0?(' · 追加 '+money(extra)):'')+' · '+eng.replace(/\s*·.*$/,'')+' 已接单待确认');
    close();
  });

  recalc();
})();


/* ── 付款管理 · 新建付款申请（#pmMask） ── */
(function(){
  var sheet=document.getElementById('pmMask'); if(!sheet) return;

  var E={
    no:document.getElementById('pmNo'), no2:document.getElementById('pmNo2'),
    ct:document.getElementById('pmCt'), period:document.getElementById('pmPeriod'),
    sup:document.getElementById('pmSup'), typeText:document.getElementById('pmTypeText'),
    typeTag:document.getElementById('pmTypeTag'), trigger:document.getElementById('pmTrigger'),
    term:document.getElementById('pmTerm'), date:document.getElementById('pmDate'),
    basis:document.getElementById('pmBasis'), srcNo:document.getElementById('pmSrcNo'),
    match:document.getElementById('pmMatch'), invNo:document.getElementById('pmInvNo'),
    invAmt:document.getElementById('pmInvAmt'), due:document.getElementById('pmDue'),
    scH:document.getElementById('pmScH'), scDue:document.getElementById('pmScDue'),
    scDed:document.getElementById('pmScDed'), scDedLb:document.getElementById('pmScDedLb'),
    scMax:document.getElementById('pmScMax'), payee:document.getElementById('pmPayee'),
    bank:document.getElementById('pmBank'), acct:document.getElementById('pmAcct'),
    method:document.getElementById('pmMethod'), from:document.getElementById('pmFrom'),
    apply:document.getElementById('pmApply'), memo:document.getElementById('pmMemo'),
    files:document.getElementById('pmFiles'), sumDue:document.getElementById('pmSumDue'),
    sumDed:document.getElementById('pmSumDed'), sumApply:document.getElementById('pmSumApply'),
    cap:document.getElementById('pmCap'), ratio:document.getElementById('pmRatio'),
    invDiff:document.getElementById('pmInvDiff'), chkCnt:document.getElementById('pmChkCnt'),
    chkList:document.getElementById('pmChkList'), err:document.getElementById('pmErr'),
    save:document.getElementById('pmSave'), submit:document.getElementById('pmSubmit')
  };

  var today='2026-12-11';
  var TYPE={ svc:{n:'服务类',c:'svc',short:'服务'}, goods:{n:'货物类',c:'goods',short:'货物'}, fa:{n:'框架协议',c:'fa',short:'框架'} };

  var TPL={
    'PC-2026-0038':{ sup:'精工设备服务部', typ:'svc', term:30, trigger:'考核通过', basis:'服务结算单', amount:36000, periods:[
      {p:'第 1 期（2026 Q1）', due:9000, ded:0, inv:'FP-2026-1098', src:'JS-2026-0007', st:'已付'},
      {p:'第 2 期（2026 Q2）', due:9000, ded:0, inv:'FP-2026-1102', src:'JS-2026-0008', st:'已付'},
      {p:'第 3 期（2026 Q3）', due:9000, ded:500, inv:'FP-2026-1198', src:'JS-2026-0009', st:'已申请'},
      {p:'第 4 期（2026 Q4）', due:9000, ded:0, inv:'', src:'JS-2026-0011', st:'未申请'}
    ]},
    'PC-2026-0042':{ sup:'卓越云服', typ:'goods', term:30, trigger:'到货验收', basis:'到货验收单', amount:81500, periods:[
      {p:'首期 30%', due:24450, ded:0, inv:'FP-2026-1177', src:'YS-2026-0081', st:'已付'},
      {p:'第 2 期 50%', due:27166, ded:0, inv:'FP-2026-1203', src:'YS-2026-0088', st:'已申请'},
      {p:'尾款 10%', due:8150, ded:0, inv:'', src:'', st:'未申请'}
    ]},
    'FA-2026-0007':{ sup:'成都文印', typ:'fa', term:45, trigger:'批次验收', basis:'批次验收单', amount:120000, periods:[
      {p:'第 5 批', due:88334, ded:0, inv:'FP-2026-1205', src:'YS-2026-0085', st:'已申请'},
      {p:'第 6 批', due:33500, ded:0, inv:'', src:'YS-2026-0092', st:'未申请'}
    ]},
    'PC-2026-0022':{ sup:'四季园林', typ:'svc', term:30, trigger:'考核通过', basis:'服务结算单', amount:38400, periods:[
      {p:'第 9 期（2026-11）', due:3200, ded:0, inv:'FP-2026-1211', src:'JS-2026-0012', st:'未申请'}
    ]}
  };

  var SUP={
    '精工设备服务部':{ bank:'招商银行成都高新支行', acct:'****3186', short:'精工设备' },
    '卓越云服':{ bank:'中国银行成都天府大道支行', acct:'****4402', short:'卓越云服' },
    '成都文印':{ bank:'成都农商银行青羊支行', acct:'****7715', short:'成都文印' },
    '四季园林':{ bank:'建设银行成都锦城支行', acct:'****2260', short:'四季园林' }
  };

  var cur=null, curP=null;

  function num(v){ var x=parseFloat(String(v==null?'':v).replace(/[^0-9.\-]/g,'')); return isNaN(x)?0:x; }
  function money(n){ return '￥'+Math.round(n).toLocaleString('en-US'); }
  function cap(n){
    var D=['零','壹','贰','叁','肆','伍','陆','柒','捌','玖'], U=['','拾','佰','仟'], G=['','万','亿'];
    var s=Math.round(n*100), jiao=Math.floor(s/10)%10, fen=s%10, yuan=Math.floor(s/100);
    var out='', gi=0;
    while(yuan>0){
      var part=yuan%10000, ps='', zero=false;
      for(var i=0;i<4;i++){
        var dig=part%10;
        if(dig===0){ if(ps!=='') zero=true; }
        else { ps=D[dig]+U[i]+(zero?'零':'')+ps; zero=false; }
        part=Math.floor(part/10);
      }
      if(ps!=='') out=ps+G[gi]+out;
      yuan=Math.floor(yuan/10000); gi++;
    }
    out=(out||'')+'元';
    if(!jiao&&!fen) out+='整';
    else { if(jiao) out+=D[jiao]+'角'; if(fen) out+=D[fen]+'分'; }
    return out;
  }
  function addDays(d,k){
    var t=new Date(d+'T00:00:00'); t.setDate(t.getDate()+k);
    var m=('0'+(t.getMonth()+1)).slice(-2), dd=('0'+t.getDate()).slice(-2);
    return t.getFullYear()+'-'+m+'-'+dd;
  }
  function nextNo(){
    var mx=0;
    [].forEach.call(document.querySelectorAll('#fkBody tr'),function(tr){
      var m=/FK-2026-(\d{4})/.exec(tr.cells[0]?tr.cells[0].textContent:'');
      if(m){ var v=parseInt(m[1],10); if(v>mx) mx=v; }
    });
    return 'FK-2026-'+('000'+(mx+1)).slice(-4);
  }

  function fillCt(){
    E.ct.innerHTML=Object.keys(TPL).map(function(k){
      var t=TPL[k];
      return '<option value="'+k+'">'+k+' · '+t.sup+' · '+TYPE[t.typ].n+'</option>';
    }).join('');
  }

  function fillPeriod(){
    var t=TPL[E.ct.value]; if(!t) return;
    E.period.innerHTML=t.periods.map(function(p,i){
      var tag=p.st==='未申请'?'未申请':(p.st==='已申请'?'已申请':'已付');
      return '<option value="'+i+'">'+p.p+' · '+tag+' · '+money(p.due-p.ded)+'</option>';
    }).join('');
    var first=t.periods.findIndex(function(p){ return p.st==='未申请'; });
    E.period.selectedIndex=first>=0?first:0;
  }

  function apply(){
    var id=E.ct.value, t=TPL[id]; if(!t){ cur=null; curP=null; return; }
    cur=t;
    var idx=parseInt(E.period.value,10)||0;
    curP=t.periods[idx]||t.periods[0];

    E.sup.textContent=t.sup;
    E.typeText.textContent=TYPE[t.typ].n;
    E.typeTag.innerHTML='<span class="type '+TYPE[t.typ].c+'">'+TYPE[t.typ].n+'</span>';
    E.trigger.textContent=t.trigger;
    E.basis.value=t.basis;
    E.term.value=String(t.term);
    E.date.value=addDays(today,t.term);

    E.srcNo.textContent=curP.src||'待补';
    if(curP.src){
      E.match.textContent=(t.typ==='svc'?'四方匹配通过':(t.typ==='goods'?'三单匹配通过':'批次验收通过'));
    } else { E.match.textContent='待匹配（缺依据单据）'; }

    E.invNo.value=curP.inv||'';
    E.invAmt.value=String(curP.due-(curP.q1||0)-(curP.q2||0)-(curP.q3||0));
    E.invAmt.value=String(curP.due-curP.ded);

    E.due.textContent=money(curP.due);
    E.scDue.textContent=money(curP.due);
    E.scDed.textContent='－'+money(curP.ded);
    E.scMax.textContent=money(curP.due-curP.ded);
    E.scH.textContent=(t.typ==='svc'?'服务类结算与扣款':'依据单据与可申请上限');
    E.scDedLb.textContent=curP.ded>0?'考核扣款（响应超时 1 次）':'扣款';

    var s=SUP[t.sup]||{ bank:'—', acct:'—', short:t.sup };
    E.payee.textContent=t.sup;
    E.bank.textContent=s.bank;
    E.acct.textContent=s.acct;

    E.apply.value=String(curP.due-curP.ded);
    E.memo.value='';
    renderFiles();
    recalc(); checks();
  }

  function renderFiles(){
    var list=[];
    if(curP&&curP.src) list.push('依据单-'+curP.src+'.pdf<span>386KB</span>');
    if(curP&&curP.inv) list.push('发票-'+curP.inv+'.pdf<span>168KB</span>');
    E.files.innerHTML=list.length?list.map(function(x){ return '<div class="file">'+x+'</div>'; }).join('')
      :'<div class="file">暂无附件<span>待上传</span></div>';
  }

  function recalc(){
    var due=curP?curP.due:0, ded=curP?curP.ded:0, ap=num(E.apply.value);
    E.sumDue.textContent=money(due);
    E.sumDed.textContent='－'+money(ded);
    E.sumApply.textContent=money(ap);
    E.cap.textContent=cap(ap);
    var amt=cur?cur.amount:0;
    E.ratio.textContent=amt?((ap/amt*100).toFixed(1)+'%'):'—';
    var diff=num(E.invAmt.value)-ap;
    E.invDiff.textContent=(diff<0?'－':'')+money(Math.abs(diff));
    E.invDiff.className=diff<0?'red':'';
    var max=due-ded;
    if(ap>max){ E.apply.style.borderColor='#A34A3A'; } else { E.apply.style.borderColor=''; }
  }

  function issues(){
    var out=[];
    var ap=num(E.apply.value), max=curP?(curP.due-curP.ded):0;
    out.push([!!cur&&!!curP&&curP.st==='未申请','该合同期次可申请付款（未付且未申请）']);
    out.push([/^FP-2026-\d{4}$/.test(E.invNo.value.trim()),'发票号已填（FP-2026-####）']);
    out.push([num(E.invAmt.value)>=ap&&ap>0,'发票金额不小于本次申请']);
    out.push([ap>0&&ap<=max,'本次申请大于 0 且不超可申请上限']);
    out.push([!!E.date.value&&E.date.value>=today,'计划付款日不早于今天']);
    out.push([E.memo.value.trim().length>=10,'付款说明已填写（≥10 字）']);
    out.push([!!(SUP[cur?cur.sup:'']||{}).acct&&!!E.from.value,'收款账户与我方付款账户已确认']);
    return out;
  }

  function checks(){
    var list=issues(), ok=list.filter(function(x){ return x[0]; }).length;
    E.chkList.innerHTML=list.map(function(x){
      return '<div class="ck'+(x[0]?' ok':'')+'"><i>'+(x[0]?'✓':'!')+'</i><span>'+x[1]+'</span></div>';
    }).join('');
    E.chkCnt.textContent=ok+'/'+list.length;
    if(ok===list.length) E.err.textContent='';
    return ok===list.length;
  }

  function firstIssue(){
    var list=issues();
    for(var i=0;i<list.length;i++){ if(!list[i][0]) return list[i][1]; }
    return '';
  }

  function open(){
    E.err.textContent='';
    fillCt();
    E.ct.selectedIndex=0;
    fillPeriod();
    apply();
    E.no.textContent=nextNo(); E.no2.textContent=E.no.textContent;
    var b=sheet.querySelector('.badge'); if(b){ b.textContent='草稿'; b.className='badge'; }
    sheet.hidden=false; document.body.classList.add('masked');
    setTimeout(function(){ try{ E.ct.focus({preventScroll:true}); }catch(e){} },30);
  }
  function close(){ sheet.hidden=true; document.body.classList.remove('masked'); }

  function toast(msg){
    var host=document.querySelector('#v-15 .view-head');
    if(!host||!host.parentNode) return;
    var old=document.getElementById('pmToast'); if(old) old.remove();
    var d=document.createElement('div'); d.className='note'; d.id='pmToast';
    d.innerHTML='<span>'+msg+'</span>';
    host.parentNode.insertBefore(d,host.nextSibling);
    setTimeout(function(){ if(d.parentNode) d.remove(); },5200);
  }

  function stats(){
    var rows=document.querySelectorAll('#fkBody tr').length;
    var pend=0;
    [].forEach.call(document.querySelectorAll('#fkBody tr'),function(tr){
      var t=tr.innerText||'';
      if(/待审批|逾期应付/.test(t)) pend++;
    });
    return { rows:rows, pend:pend };
  }

  function afterSubmit(ap){
    var no=E.no.textContent, t=cur, p=curP;
    var tr=document.createElement('tr');
    tr.className='rownew';
    tr.innerHTML='<td>'+no+'</td>'
      +'<td><span class="type '+TYPE[t.typ].c+'">'+TYPE[t.typ].short+'</span></td>'
      +'<td>'+(SUP[t.sup]?SUP[t.sup].short:t.sup)+'</td>'
      +'<td>'+E.ct.value+'</td>'
      +'<td>'+(p.p.split('（')[0])+'</td>'
      +'<td class="money">'+money(ap)+'</td>'
      +'<td>'+t.trigger+'</td>'
      +'<td>'+E.term.options[E.term.selectedIndex].text+'</td>'
      +'<td>'+(E.invNo.value.trim()||'—')+'</td>'
      +'<td><span class="badge wait">待审批</span></td>'
      +'<td><button class="lk">查看</button></td>';
    var body=document.getElementById('fkBody');
    if(body&&body.firstChild){ body.insertBefore(tr,body.firstChild); } else if(body){ body.appendChild(tr); }

    var cnt=document.getElementById('pmKpiCnt');
    if(cnt) cnt.textContent=String(parseInt(cnt.textContent,10)+1);
    var amt=document.getElementById('pmKpiAmt');
    if(amt) amt.textContent=money(num(amt.textContent)+ap);
    var tabc=document.getElementById('pmTabCnt');
    if(tabc) tabc.textContent=String(parseInt(tabc.textContent,10)+1);
    var todo=document.getElementById('pmTodo');
    if(todo) todo.textContent=String(parseInt(todo.textContent,10)+1);
    var un=document.getElementById('pmUnpaid');
    if(un) un.textContent=money(num(un.textContent)+ap);
    var pg=document.getElementById('pmPager');
    var s=stats();
    if(pg) pg.textContent='共 '+s.rows+' 笔 · 待付款 '+s.pend+' 笔';

    toast('已提交付款申请 '+no+' · '+money(ap)+' · '+t.sup+' · '+E.term.options[E.term.selectedIndex].text+'账期 · 待采购主管复核');
  }

  E.ct.addEventListener('change',function(){ fillPeriod(); apply(); });
  E.period.addEventListener('change',apply);
  E.term.addEventListener('change',function(){ E.date.value=addDays(today,parseInt(E.term.value,10)||0); recalc(); checks(); });
  E.apply.addEventListener('input',function(){ recalc(); checks(); });
  E.invAmt.addEventListener('input',function(){ recalc(); checks(); });
  E.invNo.addEventListener('input',checks);
  E.date.addEventListener('change',checks);
  E.memo.addEventListener('input',checks);
  E.from.addEventListener('change',checks);

  E.save.addEventListener('click',function(){
    var b=sheet.querySelector('.badge'); if(b){ b.textContent='已存草稿'; b.className='badge run'; }
    E.err.textContent='';
    toast('付款申请已存草稿 '+E.no.textContent+'，可稍后继续');
  });

  E.submit.addEventListener('click',function(){
    if(!checks()){ E.err.textContent='未通过：'+firstIssue(); return; }
    var ap=num(E.apply.value);
    afterSubmit(ap);
    close();
  });

  var btn=document.getElementById('pmOpen');
  if(btn) btn.addEventListener('click',function(){ open(); });
  [].forEach.call(sheet.querySelectorAll('[data-pm-close]'),function(b){ b.addEventListener('click',close); });
  sheet.addEventListener('click',function(e){ if(e.target===sheet) close(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!sheet.hidden) close(); });
})();
/* ── 采购结算单 · 新建结算单（#slMask / v-21） ── */
(function(){
  var sheet=document.getElementById('slMask'); if(!sheet) return;

  var E={
    no:document.getElementById('slNo'), no2:document.getElementById('slNo2'),
    ct:document.getElementById('slCt'), period:document.getElementById('slPeriod'),
    sup:document.getElementById('slSup'), typeText:document.getElementById('slTypeText'),
    typeTag:document.getElementById('slTypeTag'), basis:document.getElementById('slBasis'),
    range:document.getElementById('slRange'), src:document.getElementById('slSrc'),
    date:document.getElementById('slDate'), base:document.getElementById('slBase'),
    q1:document.getElementById('slQ1'), q2:document.getElementById('slQ2'), q3:document.getElementById('slQ3'),
    qSum:document.getElementById('slQSum'), qMax:document.getElementById('slQMax'),
    rate:document.getElementById('slRate'), tax:document.getElementById('slTax'),
    net:document.getElementById('slNet'), cap:document.getElementById('slCap'),
    invNo:document.getElementById('slInvNo'), invAmt:document.getElementById('slInvAmt'),
    invDate:document.getElementById('slInvDate'), match:document.getElementById('slMatch'),
    invDiff:document.getElementById('slInvDiff'), srcFile:document.getElementById('slSrcFile'),
    files:document.getElementById('slFiles'), memo:document.getElementById('slMemo'),
    sync:document.getElementById('slSync'), sumBase:document.getElementById('slSumBase'),
    sumQ:document.getElementById('slSumQ'), sumTax:document.getElementById('slSumTax'),
    sumNet:document.getElementById('slSumNet'), sumCap:document.getElementById('slSumCap'),
    ratio:document.getElementById('slRatio'), left:document.getElementById('slLeft'),
    chkCnt:document.getElementById('slChkCnt'), chkList:document.getElementById('slChkList'),
    err:document.getElementById('slErr'), save:document.getElementById('slSave'),
    submit:document.getElementById('slSubmit')
  };

  var today='2026-12-11';
  var TYPE={ svc:{n:'服务结算',s:'服务',c:'svc',rate:'6'}, goods:{n:'货物结算',s:'货物',c:'goods',rate:'13'}, fa:{n:'框架批次结算',s:'框架',c:'fa',rate:'13'} };

  var TPL={
    'PC-2026-0038':{ sup:'精工设备服务部', short:'精工设备', typ:'svc', amount:36000, items:[
      {p:'第 4 期（2026 Q4）', short:'Q4', range:'2026-10-01 至 12-31', basis:'QR-2026-0015', conf:'2026-12-05', due:9000, q2:0, inv:'', st:'未结算'},
      {p:'第 3 期（2026 Q3）', short:'Q3', range:'2026-07-01 至 09-30', basis:'QR-2026-0012', conf:'2026-09-28', due:9000, q2:500, inv:'FP-2026-1198', st:'审批中'},
      {p:'第 2 期（2026 Q2）', short:'Q2', range:'2026-04-01 至 06-30', basis:'QR-2026-0009', conf:'2026-06-26', due:9000, q2:0, inv:'FP-2026-1102', st:'已结算'},
      {p:'第 1 期（2026 Q1）', short:'Q1', range:'2026-01-01 至 03-31', basis:'QR-2026-0002', conf:'2026-03-27', due:9000, q2:0, inv:'FP-2026-1098', st:'已结算'}
    ]},
    'PC-2026-0042':{ sup:'卓越云服', short:'卓越云服', typ:'goods', amount:81500, items:[
      {p:'尾款 10%', short:'尾款', range:'2026-11-01 至 11-30', basis:'YS-2026-0044', conf:'2026-12-08', due:8150, q1:0, inv:'', st:'未结算'},
      {p:'第 2 期 验收 60%', short:'第 2 期', range:'2026-09-01 至 09-30', basis:'YS-2026-0031', conf:'2026-09-24', due:27166, q1:0, inv:'FP-2026-1203', st:'审批中'},
      {p:'首期 签约 30%', short:'首期', range:'2026-06-01 至 06-30', basis:'YS-2026-0025', conf:'2026-06-18', due:24450, q1:0, inv:'FP-2026-1177', st:'已结算'}
    ]},
    'FA-2026-0007':{ sup:'成都文印', short:'成都文印', typ:'fa', amount:120000, items:[
      {p:'第 6 批', short:'第 6 批', range:'2026-11-15 至 12-10', basis:'YS-2026-0041', conf:'2026-12-09', due:33500, q1:0, inv:'', st:'未结算'},
      {p:'第 5 批', short:'第 5 批', range:'2026-10-01 至 11-14', basis:'YS-2026-0028', conf:'2026-11-12', due:88334, q1:0, inv:'FP-2026-1205', st:'已结算'}
    ]},
    'PC-2026-0022':{ sup:'四季园林', short:'四季园林', typ:'svc', amount:38400, items:[
      {p:'第 9 期（2026-11）', short:'2026-11', range:'2026-11-01 至 11-30', basis:'QR-2026-0004', conf:'2026-11-28', due:3200, q2:100, inv:'FP-2026-1211', st:'差异待处理'}
    ]}
  };

  var cur=null, curP=null;

  function num(v){ var x=parseFloat(String(v==null?'':v).replace(/[^0-9.\-]/g,'')); return isNaN(x)?0:x; }
  function money(n){ return '￥'+Math.round(n).toLocaleString('en-US'); }
  function cap(n){
    var D=['零','壹','贰','叁','肆','伍','陆','柒','捌','玖'], U=['','拾','佰','仟'], G=['','万','亿'];
    var s=Math.round(n*100), jiao=Math.floor(s/10)%10, fen=s%10, yuan=Math.floor(s/100);
    var out='', gi=0;
    while(yuan>0){
      var part=yuan%10000, ps='', zero=false;
      for(var i=0;i<4;i++){
        var dig=part%10;
        if(dig===0){ if(ps!=='') zero=true; }
        else { ps=D[dig]+U[i]+(zero?'零':'')+ps; zero=false; }
        part=Math.floor(part/10);
      }
      if(ps!=='') out=ps+G[gi]+out;
      yuan=Math.floor(yuan/10000); gi++;
    }
    out=(out||'')+'元';
    if(!jiao&&!fen) out+='整';
    else { if(jiao) out+=D[jiao]+'角'; if(fen) out+=D[fen]+'分'; }
    return out;
  }
  function nextNo(){
    var mx=0;
    [].forEach.call(document.querySelectorAll('#slBody tr'),function(tr){
      var m=/JS-2026-(\d{4})/.exec(tr.cells[0]?tr.cells[0].textContent:'');
      if(m){ var v=parseInt(m[1],10); if(v>mx) mx=v; }
    });
    return 'JS-2026-'+('000'+(mx+1)).slice(-4);
  }

  function fillCt(){
    E.ct.innerHTML=Object.keys(TPL).map(function(k){
      var t=TPL[k];
      return '<option value="'+k+'">'+k+' · '+t.sup+' · '+TYPE[t.typ].n+'</option>';
    }).join('');
  }

  function fillPeriod(){
    var t=TPL[E.ct.value]; if(!t) return;
    E.period.innerHTML=t.items.map(function(p,i){
      return '<option value="'+i+'">'+p.p+' · '+p.st+' · '+money(p.due)+'</option>';
    }).join('');
    var first=t.items.findIndex(function(p){ return p.st==='未结算'; });
    E.period.selectedIndex=first>=0?first:0;
  }

  function apply(){
    var id=E.ct.value, t=TPL[id]; if(!t){ cur=null; curP=null; return; }
    cur=t;
    var idx=parseInt(E.period.value,10)||0;
    curP=t.items[idx]||t.items[0];

    E.sup.textContent=t.sup;
    E.typeText.textContent=TYPE[t.typ].n;
    E.typeTag.innerHTML='<span class="type '+TYPE[t.typ].c+'">'+TYPE[t.typ].s+'</span>';
    E.basis.textContent=curP.basis;
    E.range.textContent=curP.range;
    E.src.textContent=(t.typ==='svc'?'服务确认单（'+curP.basis+'）+ 季度考核':'到货验收单（'+curP.basis+'）· 三单匹配')
      +(curP.st==='未结算'?' · 已确认 '+curP.conf:' · 已处理 · '+curP.st);
    E.date.value=today;

    E.base.textContent=money(curP.due);
    E.q1.value='0';
    E.q2.value=String(curP.q2||curP.q1||0);
    E.q3.value='0';
    E.rate.value=TYPE[t.typ].rate;

    E.invNo.value=curP.inv||'';
    E.invAmt.value=String(curP.due-(curP.q1||0)-(curP.q2||0)-(curP.q3||0));
    E.invDate.value=curP.conf||today;
    E.match.textContent=curP.inv?'四方匹配通过（依据 + 考核 + 发票）':'待匹配（缺发票）';
    E.srcFile.textContent=curP.basis+'-依据单据.pdf';

    E.memo.value='';
    renderFiles();
    recalc(); checks();
  }

  function renderFiles(){
    var list=[];
    if(curP) list.push('依据单-'+curP.basis+'.pdf<span>386KB</span>');
    if(cur&&curP&&cur.typ==='svc') list.push('考核表-KH-2026-'+curP.basis.slice(-4)+'.pdf<span>246KB</span>');
    if(curP&&curP.inv) list.push('发票-'+curP.inv+'.pdf<span>168KB</span>');
    E.files.innerHTML=list.length?list.map(function(x){ return '<div class="file">'+x+'</div>'; }).join('')
      :'<div class="file">暂无附件<span>待上传</span></div>';
  }

  function calc(){
    var due=curP?curP.due:0;
    var qs=num(E.q1.value)+num(E.q2.value)+num(E.q3.value);
    var net=Math.max(0,due-qs);
    var r=num(E.rate.value);
    var tax=r>0?Math.round(net*r/(100+r)):0;
    return { due:due, qs:qs, net:net, tax:tax };
  }

  function recalc(){
    var c=calc();
    E.qSum.textContent=c.qs?('－'+money(c.qs)):'￥0';
    E.qMax.textContent=money(Math.round(c.due*0.2));
    E.tax.textContent=money(c.tax);
    E.net.textContent=money(c.net);
    E.cap.textContent=cap(c.net);
    E.sumBase.textContent=money(c.due);
    E.sumQ.textContent=c.qs?('－'+money(c.qs)):'￥0';
    E.sumTax.textContent=money(c.tax);
    E.sumNet.textContent=money(c.net);
    E.sumCap.textContent=cap(c.net);
    var amt=cur?cur.amount:0;
    E.ratio.textContent=amt?((c.net/amt*100).toFixed(1)+'%'):'—';
    var used=0;
    if(cur){ cur.items.forEach(function(p){ if(p.st!=='未结算'){ used+=p.due-(p.q2||p.q1||0); } }); }
    E.left.textContent=amt?money(Math.max(0,amt-used-c.net)):'—';
    var diff=num(E.invAmt.value)-c.net;
    E.invDiff.textContent=(diff<0?'－':'')+money(Math.abs(diff));
    E.invDiff.className=Math.abs(diff)>Math.max(1,c.net*0.01)?'red':'';
    E.qSum.className=c.qs? 'ro red':'ro';
  }

  function issues(){
    var c=calc();
    var out=[];
    out.push([!!cur&&!!curP&&curP.st==='未结算','该结算期次可结算（已验收且未结算）']);
    out.push([c.qs<=c.due*0.2,'扣款合计不超应结金额的 20%']);
    out.push([c.net>0,'实结金额大于 0']);
    out.push([/^FP-2026-\d{4}$/.test(E.invNo.value.trim()),'发票号已填（FP-2026-####）']);
    out.push([num(E.invAmt.value)>0&&Math.abs(num(E.invAmt.value)-c.net)<=Math.max(1,c.net*0.01),'发票金额与实结一致（容差 ±1%）']);
    out.push([E.memo.value.trim().length>=10,'结算说明已填写（≥10 字）']);
    out.push([!!E.date.value&&!!curP&&E.date.value>=curP.conf&&E.date.value<=today,'结算日期在依据确认之后且不晚于今天']);
    return out;
  }

  function checks(){
    var list=issues(), ok=list.filter(function(x){ return x[0]; }).length;
    E.chkList.innerHTML=list.map(function(x){
      return '<div class="ck'+(x[0]?' ok':'')+'"><i>'+(x[0]?'✓':'!')+'</i><span>'+x[1]+'</span></div>';
    }).join('');
    E.chkCnt.textContent=ok+'/'+list.length;
    if(ok===list.length) E.err.textContent='';
    return ok===list.length;
  }

  function firstIssue(){
    var list=issues();
    for(var i=0;i<list.length;i++){ if(!list[i][0]) return list[i][1]; }
    return '';
  }

  function open(pre){
    if(pre&&pre.preventDefault){ pre=null; }
    E.err.textContent='';
    fillCt();
    if(pre&&pre.ct&&TPL[pre.ct]){ E.ct.value=pre.ct; } else { E.ct.selectedIndex=0; }
    fillPeriod();
    if(pre&&typeof pre.idx==='number'){ E.period.selectedIndex=pre.idx; }
    apply();
    E.no.textContent=nextNo(); E.no2.textContent=E.no.textContent;
    var b=sheet.querySelector('.badge'); if(b){ b.textContent='草稿'; b.className='badge'; }
    sheet.hidden=false; document.body.classList.add('masked');
    setTimeout(function(){ try{ E.ct.focus({preventScroll:true}); }catch(e){} },30);
  }
  function close(){ sheet.hidden=true; document.body.classList.remove('masked'); }

  function toast(msg){
    var host=document.querySelector('#v-21 .view-head');
    if(!host||!host.parentNode) return;
    var old=document.getElementById('slToast'); if(old) old.remove();
    var d=document.createElement('div'); d.className='note'; d.id='slToast';
    d.innerHTML='<span>'+msg+'</span>';
    host.parentNode.insertBefore(d,host.nextSibling);
    setTimeout(function(){ if(d.parentNode) d.remove(); },5200);
  }

  function stats(){
    var rows=document.querySelectorAll('#slBody tr').length, pend=0;
    [].forEach.call(document.querySelectorAll('#slBody tr'),function(tr){
      if(/待结算/.test(tr.innerText||'')) pend++;
    });
    return { rows:rows, pend:pend };
  }

  function afterSubmit(){
    var c=calc(), no=E.no.textContent, t=cur, p=curP;
    var tr=document.createElement('tr');
    tr.className='rownew';
    tr.innerHTML='<td>'+no+'</td>'
      +'<td><span class="type '+TYPE[t.typ].c+'">'+TYPE[t.typ].s+'</span></td>'
      +'<td>'+t.short+'</td>'
      +'<td>'+E.ct.value+'</td>'
      +'<td>'+p.basis+' · '+p.short+'</td>'
      +'<td class="money">'+money(c.due)+'</td>'
      +'<td class="money'+(c.qs?' accent':'')+'">'+(c.qs?'－'+money(c.qs):'￥0')+'</td>'
      +'<td class="money b">'+money(c.net)+'</td>'
      +'<td>'+(E.invNo.value.trim()||'—')+'</td>'
      +'<td><span class="badge run">审批中</span></td>'
      +'<td><button class="lk">查看</button></td>';
    var body=document.getElementById('slBody');
    if(body){ [].forEach.call(body.querySelectorAll('tr'),function(r){ var t2=r.innerText||''; if(/待结算/.test(t2)&&t2.indexOf(p.basis)>=0&&t2.indexOf(E.ct.value)>=0){ r.parentNode.removeChild(r); } }); }
    if(body&&body.firstChild){ body.insertBefore(tr,body.firstChild); } else if(body){ body.appendChild(tr); }

    var kc=document.getElementById('slKpiCnt'); if(kc) kc.textContent=String(Math.max(0,parseInt(kc.textContent,10)-1));
    var ka=document.getElementById('slKpiAmt'); if(ka) ka.textContent=money(Math.max(0,num(ka.textContent)-c.net));
    var ac=document.getElementById('slKpiApp'); if(ac) ac.textContent=String(parseInt(ac.textContent,10)+1);
    var aa=document.getElementById('slKpiAppAmt'); if(aa) aa.textContent=money(num(aa.textContent)+c.net);
    var tabc=document.getElementById('slTabCnt'); if(tabc) tabc.textContent=String(parseInt(tabc.textContent,10)+1);
    var pg=document.getElementById('slPager'), s=stats();
    if(pg) pg.textContent='共 '+s.rows+' 张结算单 · 待结算 '+s.pend+' 张';

    var tail=E.sync&&E.sync.checked?' · 已生成付款申请（按 '+(t.typ==='fa'?'45':'30')+' 天账期排期）':' · 未生成付款申请';
    toast('已提交结算单 '+no+' · '+money(c.net)+' · '+t.sup+' · '+p.p+' · 待采购主管复核'+tail);
  }

  E.ct.addEventListener('change',function(){ fillPeriod(); apply(); });
  E.period.addEventListener('change',apply);
  E.rate.addEventListener('change',function(){ recalc(); });
  [E.q1,E.q2,E.q3].forEach(function(el){ el.addEventListener('input',function(){ recalc(); checks(); }); });
  E.invNo.addEventListener('input',checks);
  E.invAmt.addEventListener('input',function(){ recalc(); checks(); });
  E.date.addEventListener('change',checks);
  E.memo.addEventListener('input',checks);

  E.save.addEventListener('click',function(){
    var b=sheet.querySelector('.badge'); if(b){ b.textContent='已存草稿'; b.className='badge run'; }
    E.err.textContent='';
    toast('结算单已存草稿 '+E.no.textContent+'，可稍后继续');
  });

  E.submit.addEventListener('click',function(){
    if(!checks()){ E.err.textContent='未通过：'+firstIssue(); return; }
    afterSubmit(); close();
  });

  var btn=document.getElementById('slOpen');
  if(btn) btn.addEventListener('click',function(){ open(); });
  [].forEach.call(document.querySelectorAll('#v-21 [data-sl-pick]'),function(b){
    b.addEventListener('click',function(){
      var v=(b.getAttribute('data-sl-pick')||'').split('|');
      open({ ct:v[0], idx:parseInt(v[1],10)||0 });
    });
  });
  [].forEach.call(sheet.querySelectorAll('[data-sl-close]'),function(b){ b.addEventListener('click',close); });
  sheet.addEventListener('click',function(e){ if(e.target===sheet) close(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!sheet.hidden) close(); });
})();


/* ── 付款管理 · 付款登记（#peMask）：登记即记账，含记账凭证要素 ── */
(function(){
  "use strict";
  var mask=document.getElementById('peMask');
  if(!mask) return;
  var E={};
  ['peHdMeta','peHdTag','peNo','peSup','peCt','pePer','peDuePaid','peCap','peDate','peAmt','peWay','peAcc','pePayee','peSerial','peDed','peDedType','peMemo','peEntryBody','peSumDr','peSumCr','peBalHint','peVNo','peVDate','pePeriod','peAtt','peChecker','peBizNo','peBookSt','peSideDr','peSideCr','peSideDiff','peApAfter','peBankAfter','peCntAfter','peChkCnt','peChkList','peErr','peSubmit','peDraft','peAddLine','peToast'].forEach(function(id){E[id]=document.getElementById(id);});

  var TODAY='2026-12-11';
  var DATA={
    '421':{key:'421',no:'FK-2026-0421',sup:'精工设备服务部',ct:'PC-2026-0038',per:'第 3 期（2026 Q3）',due:8500,paid:0,payee:'招商银行 ****3186',appr:'2026-11-20',tag:'待执行',tagCls:'run'},
    '422':{key:'422',no:'FK-2026-0422',sup:'卓越云服',ct:'PC-2026-0042',per:'第 2 期',due:27166,paid:0,payee:'招商银行 ****7742',appr:'2026-12-01',tag:'待审批',tagCls:'wait'}
  };
  var cur=null, vseq=113, manual=[], lastDr=0, lastCr=0;

  function num(v){var n=parseFloat(String(v).replace(/[,￥\s]/g,''));return isFinite(n)?n:0;}
  function money(n){return '￥'+Number(n||0).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});}
  function money0(n){return '￥'+Number(n||0).toLocaleString('zh-CN',{maximumFractionDigits:2});}
  function toast(msg){
    E.peToast.innerHTML=msg; E.peToast.classList.add('on');
    clearTimeout(toast._t); toast._t=setTimeout(function(){E.peToast.classList.remove('on');},4800);
  }
  function attCount(){ return 3; }

  function baseRows(){
    var amt=num(E.peAmt.value), ded=num(E.peDed.value);
    var isBill=E.peAcc.value.indexOf('票据')>=0;
    var bank=isBill?{code:'1002.02',name:'银行存款—票据户'}:{code:'1002.01',name:'银行存款—基本户'};
    var rows=[
      {code:'2202.01',name:'应付账款—外部单位',aux:cur.sup+' · '+cur.ct,dr:amt+ded,cr:0},
      {code:bank.code,name:bank.name,aux:'账户 '+E.peAcc.value,dr:0,cr:amt}
    ];
    if(ded>0){rows.push({code:'2241.01',name:'其他应付款—'+E.peDedType.value,aux:cur.sup,dr:0,cr:ded});}
    return rows;
  }

  function render(){
    var rows=baseRows(), h='';
    rows.forEach(function(r,i){
      h+='<tr><td class="n">'+(i+1)+'</td>'
        +'<td><input class="txt" value="'+r.code+'" readonly></td>'
        +'<td class="mini">'+r.name+'</td>'
        +'<td class="mini">'+r.aux+'</td>'
        +'<td class="n"><input type="number" step="0.01" min="0" data-dr="'+i+'" value="'+r.dr.toFixed(2)+'"></td>'
        +'<td class="n"><input type="number" step="0.01" min="0" data-cr="'+i+'" value="'+r.cr.toFixed(2)+'"></td>'
        +'<td></td></tr>';
    });
    manual.forEach(function(m,mi){
      h+='<tr><td class="n">'+(rows.length+mi+1)+'</td>'
        +'<td><input class="txt" value="'+m.code+'" data-mcode="'+mi+'"></td>'
        +'<td><input class="txt" value="'+m.name+'" data-mname="'+mi+'"></td>'
        +'<td class="mini">手工分录</td>'
        +'<td class="n"><input type="number" step="0.01" min="0" data-dr="m'+mi+'" data-mi="'+mi+'" value="'+(m.dr?m.dr.toFixed(2):'')+'"></td>'
        +'<td class="n"><input type="number" step="0.01" min="0" data-cr="m'+mi+'" data-mi="'+mi+'" value="'+(m.cr?m.cr.toFixed(2):'')+'"></td>'
        +'<td><button class="lk" data-pedel="'+mi+'" title="删除该行">×</button></td></tr>';
    });
    E.peEntryBody.innerHTML=h;
    sum();
  }

  function sum(){
    var dr=0, cr=0;
    E.peEntryBody.querySelectorAll('[data-dr]').forEach(function(x){dr+=num(x.value);});
    E.peEntryBody.querySelectorAll('[data-cr]').forEach(function(x){cr+=num(x.value);});
    lastDr=Math.round(dr*100)/100; lastCr=Math.round(cr*100)/100;
    var diff=Math.round((lastDr-lastCr)*100)/100;
    E.peSumDr.textContent=money(lastDr); E.peSumCr.textContent=money(lastCr);
    E.peSideDr.textContent=money(lastDr); E.peSideCr.textContent=money(lastCr);
    E.peSideDiff.textContent=money(Math.abs(diff));
    E.peSideDiff.className=diff===0?'pe-ok':'pe-bad';
    E.peBalHint.textContent=diff===0?'借贷平衡 · 差额 ￥0.00':'借贷不平 · 差额 '+money(Math.abs(diff))+'，差额不为 0 不可记账';
    E.peBalHint.className='hint'+(diff===0?'':' red');
    updateSide();
    check();
  }

  function updateSide(){
    var amt=num(E.peAmt.value), ded=num(E.peDed.value);
    E.peApAfter.textContent=money(124500-amt-ded);
    E.peBankAfter.textContent=money(1292500-amt);
    E.peCntAfter.textContent='9 → 10 笔';
    E.peAtt.textContent=attCount()+' 张';
  }

  function check(){
    if(!cur) return false;
    var amt=num(E.peAmt.value), cap=cur.due-cur.paid, ded=num(E.peDed.value);
    var pd=E.peDate.value||'', pm=pd.slice(0,7), period=E.pePeriod.value;
    var diff=Math.round((lastDr-lastCr)*100)/100;
    var memo=E.peMemo.value.trim();
    var list=[
      {ok:amt>0&&amt<=cap,t:'付款金额 '+money(amt)+' ≤ 可付上限 '+money(cap),bad:'付款金额须大于 0 且不超过可付上限'},
      {ok:/^\d{16,24}$/.test(E.peSerial.value.trim()),t:'银行流水号 16–24 位数字',bad:'银行流水号未填或位数不符'},
      {ok:pd>=cur.appr&&pd<=TODAY,t:'付款日期在审批通过日之后、今天之前',bad:'付款日期不在 '+cur.appr+' ~ '+TODAY+' 区间'},
      {ok:period===pm&&period!=='2026-10',t:'会计期间 '+period+' 与付款日期同月、未结账',bad:'会计期间须与付款日期同月且未结账'},
      {ok:diff===0,t:'借贷平衡（借 '+money(lastDr)+' = 贷 '+money(lastCr)+'）',bad:'借贷不平，差额 '+money(Math.abs(diff))},
      {ok:attCount()>=3,t:'附件 '+attCount()+' 张（发票 / 结算单 / 回单）',bad:'附件不足 3 张（发票 / 结算单 / 回单）'},
      {ok:memo.length>=10,t:'凭证摘要 '+memo.length+' 字（≥10）',bad:'凭证摘要少于 10 字'},
      {ok:true,t:'收款账户与合同备案一致',bad:'收款账户与合同备案不一致'}
    ];
    var okN=0, h='';
    list.forEach(function(c){
      if(c.ok) okN++;
      h+='<div class="ck'+(c.ok?' ok':'')+'"><i>'+(c.ok?'✓':'·')+'</i><span>'+(c.ok?c.t:c.bad)+'</span></div>';
    });
    E.peChkList.innerHTML=h;
    E.peChkCnt.textContent=okN+' / '+list.length;
    if(okN<list.length){ E.peErr.textContent=''; } else { E.peErr.textContent=''; }
    return okN===list.length;
  }

  function open(key){
    var d=DATA[key]; if(!d) return;
    if(d.done){ toast('该笔已付款并记账，如需更正请在财务侧走红冲'); return; }
    cur=d; manual=[];
    E.peHdMeta.textContent=d.no+' · '+d.sup+' · 应付 '+money(d.due);
    E.peHdTag.textContent=d.tag; E.peHdTag.className='badge '+d.tagCls;
    E.peNo.textContent=d.no; E.peSup.textContent=d.sup; E.peCt.textContent=d.ct; E.pePer.textContent=d.per;
    E.peDuePaid.textContent=money(d.due)+' / '+money(d.paid);
    E.peCap.textContent=money(d.due-d.paid);
    E.pePayee.textContent=d.payee;
    E.peBizNo.textContent=d.no;
    E.peDate.value=TODAY; E.peVDate.textContent=TODAY;
    E.peAmt.value=String(d.due); E.peDed.value='0'; E.peSerial.value='';
    E.peMemo.value='支付 '+d.ct+' 第 '+(d.per.match(/\d+/)||[''])[0]+' 期'+((d.ct.indexOf('PC-2026-00')===0)?'服务费':'货款');
    E.pePeriod.value='2026-12'; E.peBookSt.textContent='待确认 → 已记账'; E.peBookSt.className='pe-ok';
    E.peVNo.textContent='记-2026-'+(vseq<1000?('000'+vseq).slice(-4):vseq);
    E.peErr.textContent='';
    mask.hidden=false; document.body.classList.add('masked');
    render();
    setTimeout(function(){try{E.peSerial.focus();}catch(e){}},60);
  }

  function close(){
    mask.hidden=true; document.body.classList.remove('masked'); cur=null;
  }

  function submit(){
    if(!cur) return;
    if(!check()){
      E.peErr.textContent='记账校验未通过，请补齐红字项后再提交';
      E.peToast.innerHTML=''; return;
    }
    var key=cur.key, amt=num(E.peAmt.value), ded=num(E.peDed.value);
    var tr=document.getElementById('peRow'+key);
    if(tr) tr=tr.closest('tr');
    var bankNo=(E.peAcc.value.match(/\*+\d+/)||[''])[0];
    if(tr){
      var td=tr.children;
      td[4].innerHTML=money0(amt);
      td[5].innerHTML=money0(amt);
      td[6].textContent=E.peWay.value;
      td[7].textContent=bankNo;
      td[8].textContent=E.peSerial.value.trim();
      td[9].textContent=E.peDate.value;
      td[11].innerHTML='<span class="badge ok">已付款</span>';
      td[12].innerHTML='<button class="lk">回单</button>';
    }
    var kc=document.getElementById('pmKpiCnt'), ka=document.getElementById('pmKpiAmt');
    if(kc){var n=parseInt(kc.textContent,10); if(isFinite(n)&&n>0) kc.textContent=String(n-1);}
    if(ka) ka.textContent='￥115,500';
    var pg=document.querySelector('#v-15 [data-pane="t2"] .pager span');
    if(pg) pg.textContent='共 5 笔 · 待执行 0 笔';
    var vno='记-2026-'+(vseq<1000?('000'+vseq).slice(-4):vseq);
    vseq++;
    DATA[key].done=true;
    var msg='已付款并记账：<b>'+vno+'</b> · 借 应付账款 '+money(amt+ded)+' / 贷 银行存款 '+money(amt)
      +(ded>0?' / 贷 其他应付款 '+money(ded):'')+' · '+cur.sup+' · 已过账至总账';
    close();
    toast(msg);
  }

  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-pe]');
    if(b){
      e.preventDefault();
      if(b.classList.contains('mut')){ toast('该笔仍在付款审批中，审批通过后才能登记付款'); return; }
      open(b.getAttribute('data-pe')); return;
    }
    if(e.target.closest('[data-pe-close]')){ close(); return; }
    var del=e.target.closest('[data-pedel]');
    if(del){ manual.splice(parseInt(del.getAttribute('data-pedel'),10),1); render(); return; }
  });

  E.peEntryBody.addEventListener('input',function(e){
    var t=e.target;
    if(t.dataset.mi!==undefined){
      var mi=parseInt(t.dataset.mi,10);
      if(manual[mi]){ manual[mi].dr=num(t.dataset.dr!==undefined?t.value:manual[mi].dr); manual[mi].cr=num(t.dataset.cr!==undefined?t.value:manual[mi].cr); }
    }
    if(t.dataset.mcode!==undefined){ manual[parseInt(t.dataset.mcode,10)].code=t.value; }
    if(t.dataset.mname!==undefined){ manual[parseInt(t.dataset.mname,10)].name=t.value; }
    sum();
  });

  E.peAmt.addEventListener('input',function(){ if(cur){ render(); } });
  E.peDed.addEventListener('input',function(){ if(cur){ render(); } });
  E.peAcc.addEventListener('change',function(){ if(cur){ render(); } });
  E.peDedType.addEventListener('change',function(){ if(cur){ render(); } });
  E.peDate.addEventListener('change',function(){
    E.peVDate.textContent=E.peDate.value;
    var m=(E.peDate.value||'').slice(0,7);
    var opt=[].filter.call(E.pePeriod.options,function(o){return o.value===m&&!o.disabled;})[0];
    if(opt) E.pePeriod.value=m;
    check();
  });
  E.pePeriod.addEventListener('change',function(){ check(); });
  E.peMemo.addEventListener('input',function(){ check(); });
  E.peSerial.addEventListener('input',function(){ check(); });
  E.peAddLine.addEventListener('click',function(){
    if(!cur) return;
    manual.push({code:'6602.01',name:'管理费用—办公费',dr:0,cr:0});
    render();
  });
  E.peSubmit.addEventListener('click',submit);
  E.peDraft.addEventListener('click',function(){ if(!cur) return; close(); toast('付款登记已存草稿，凭证号未占用，可稍后继续'); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!mask.hidden) close(); });
})();
/* ── 采购计划与预算 · 新增计划（#plMask 全屏工作台） ── */
(function(){
  "use strict";
  var mask=document.getElementById('plMask');
  if(!mask) return;
  var E={};
  ['plHdNo','plHdMeta','plNo','plYear','plType','plDate','plFund','plDemand','plMemo','plBody','plRowCnt','plFootCnt','plSumAmt','plSumQ','plSumRow','plSumPct','plFoot','plTotal','plQSum','plDiff','plYoy','plRatio','plBig','plCap','plLeft','plChkCnt','plChkList','plErr','plSubmit','plDraft','plAdd','plFillAll','plToast'].forEach(function(id){E[id]=document.getElementById(id);});

  var CATS={
    '设备购置费':{type:'货物类',last:380000},
    '办公耗材':{type:'货物类',last:180000},
    '软件与信息服务':{type:'服务类',last:260000},
    '维保服务':{type:'服务类',last:120000},
    '办公家具':{type:'货物类',last:90000},
    '车辆与差旅':{type:'服务类',last:60000},
    '框架协议额度':{type:'框架协议',last:120000}
  };
  var CAP=1400000, LAST=1210000, TODAY='2026-12-12';
  var rows=[], ver=1, submitted=false;

  function num(v){var n=parseFloat(String(v).replace(/[,￥\s]/g,''));return isFinite(n)?n:0;}
  function money0(n){return '￥'+Number(n||0).toLocaleString('zh-CN',{maximumFractionDigits:0});}
  function fmt0(n){return Number(n||0).toLocaleString('zh-CN',{maximumFractionDigits:0});}
  function qs(r){return r.q.reduce(function(a,b){return a+num(b);},0);}
  function tot(){return rows.reduce(function(a,r){return a+num(r.amt);},0);}
  function qall(){return rows.reduce(function(a,r){return a+qs(r);},0);}
  function toast(msg){
    E.plToast.innerHTML=msg; E.plToast.classList.add('on');
    clearTimeout(toast._t); toast._t=setTimeout(function(){E.plToast.classList.remove('on');},4800);
  }
  function bigAmt(n){
    var x=Math.round(n);
    if(!x) return '零元整';
    var D='零壹贰叁肆伍陆柒捌玖', U=['','拾','佰','仟'], G=['','万','亿','万亿'];
    var s='', gi=0, rest=x;
    while(rest>0){
      var part=rest%10000, ps='', zero=false;
      for(var i=3;i>=0;i--){
        var d=Math.floor(part/Math.pow(10,i))%10;
        if(d){ ps+=(zero&&ps?'零':'')+D.charAt(d)+U[i]; zero=false; }
        else if(ps){ zero=true; }
      }
      if(ps){ s=ps+G[gi]+(s&&part<1000?'零':'')+s; }
      rest=Math.floor(rest/10000); gi++;
    }
    return s+'元整';
  }

  function defaults(){
    return [
      {cat:'设备购置费',amt:420000,q:[96000,104000,112000,108000]},
      {cat:'软件与信息服务',amt:280000,q:[70000,70000,70000,70000]},
      {cat:'维保服务',amt:130000,q:[32500,32500,32500,32500]}
    ];
  }
  function opts(sel){
    return Object.keys(CATS).map(function(k){return '<option'+(k===sel?' selected':'')+'>'+k+'</option>';}).join('');
  }

  function render(){
    var h='', t=tot();
    rows.forEach(function(r,i){
      var c=CATS[r.cat]||{type:'—',last:0};
      h+='<tr><td class="num">'+(i+1)+'</td>'
        +'<td><select data-pl-cat="'+i+'">'+opts(r.cat)+'</select></td>'
        +'<td class="mini">'+c.type+'</td>'
        +'<td class="money">'+money0(c.last)+'</td>'
        +'<td class="money"><input type="text" inputmode="decimal" data-pl-amt="'+i+'" value="'+fmt0(r.amt)+'"></td>';
      for(var j=0;j<4;j++){
        h+='<td class="money"><input type="text" inputmode="decimal" data-pl-q="'+i+'-'+j+'" value="'+fmt0(r.q[j])+'"></td>';
      }
      h+='<td class="money'+(Math.abs(qs(r)-num(r.amt))>0.5?' red':'')+'" id="plRowSum'+i+'">'+money0(qs(r))+'</td>'
        +'<td class="mini" id="plRowPct'+i+'">'+(t?((num(r.amt)/t*100).toFixed(1)+'%'):'—')+'</td>'
        +'<td><button class="lk" data-pldel="'+i+'" title="删除该科目">×</button></td></tr>';
    });
    E.plBody.innerHTML=h;
    E.plRowCnt.textContent=rows.length+' 个科目';
    E.plFootCnt.textContent=rows.length;
    sum();
  }

  function sum(){
    var t=tot(), q=qall(), diff=Math.round((t-q)*100)/100;
    E.plSumAmt.textContent=money0(t);
    E.plSumQ.textContent=money0(q);
    E.plSumRow.textContent=money0(t);
    E.plSumPct.textContent='100%';
    E.plTotal.textContent=money0(t);
    E.plQSum.textContent=money0(q);
    E.plDiff.textContent=money0(diff);
    E.plDiff.className=diff===0?'':'red';
    var yoy=LAST?(t-LAST)/LAST:0;
    E.plYoy.textContent=(yoy>0?'+':'')+(yoy*100).toFixed(1)+'%';
    E.plYoy.className=yoy<0?'red':'green';
    E.plRatio.textContent=(t/CAP*100).toFixed(1)+'%';
    E.plBig.textContent=bigAmt(t);
    E.plLeft.textContent=money0(CAP-t);
    E.plFoot.textContent=(diff===0?'季度分解已平衡 · 差额 ￥0':'季度分解差额 '+money0(diff)+'，须调平')+'（合计 '+money0(t)+' / 盘子 '+money0(CAP)+'）';
    rows.forEach(function(r,i){
      var s=document.getElementById('plRowSum'+i);
      if(s){ s.textContent=money0(qs(r)); s.className='money'+(Math.abs(qs(r)-num(r.amt))>0.5?' red':''); }
      var p=document.getElementById('plRowPct'+i);
      if(p) p.textContent=t?((num(r.amt)/t*100).toFixed(1)+'%'):'—';
    });
    check();
  }

  function check(){
    var t=tot(), memo=E.plMemo.value.trim(), year=parseInt(E.plYear.value,10)||0;
    var cats=rows.map(function(r){return r.cat;});
    var dup=cats.some(function(c,i){return cats.indexOf(c)!==i;});
    var zero=rows.some(function(r){return num(r.amt)<=0;});
    var badq=rows.some(function(r){return Math.abs(qs(r)-num(r.amt))>0.5;});
    var yoy=LAST?(t-LAST)/LAST:0;
    var over=Math.abs(yoy)>0.3;
    var list=[
      {ok:year>=2027&&year<=2029,t:'计划年度 '+year+' 在可编区间（2027–2029）',bad:'计划年度须为 2027–2029（提前一年编制）'},
      {ok:rows.length>=3&&!dup,t:'科目 '+rows.length+' 个、无重复',bad:dup?'存在重复预算科目':'明细科目少于 3 个'},
      {ok:!zero,t:'每个科目年度计划金额 > 0',bad:'有科目年度金额为 0'},
      {ok:!badq,t:'各科目季度分解 = 年度金额',bad:'季度分解与年度金额不一致'},
      {ok:t<=CAP,t:'计划总额 '+money0(t)+' ≤ 盘子 '+money0(CAP),bad:'计划总额超出预算盘子 '+money0(CAP)},
      {ok:!over||memo.length>=20,t:'同比 '+((yoy*100).toFixed(1))+'% '+(over?'（已说明）':'（±30% 内）'),bad:'同比偏离超 ±30%，说明须 ≥20 字'},
      {ok:memo.length>=10,t:'计划说明 '+memo.length+' 字（≥10）',bad:'计划说明少于 10 字'},
      {ok:!!E.plDate.value&&E.plDate.value<=TODAY,t:'编制日期不晚于今天（'+TODAY+'）',bad:'编制日期不得晚于今天'}
    ];
    var okN=0, h='';
    list.forEach(function(c){
      if(c.ok) okN++;
      h+='<div class="ck'+(c.ok?' ok':'')+'"><i>'+(c.ok?'✓':'·')+'</i><span>'+(c.ok?c.t:c.bad)+'</span></div>';
    });
    E.plChkList.innerHTML=h;
    E.plChkCnt.textContent=okN+' / '+list.length;
    if(okN===list.length) E.plErr.textContent='';
    return okN===list.length;
  }

  function open(){
    rows=defaults();
    E.plMemo.value='';
    E.plYear.value='2027';
    E.plType.selectedIndex=0;
    E.plDate.value=TODAY;
    E.plNo.textContent='PL-2027-'+('000'+ver).slice(-4);
    E.plHdNo.textContent=E.plNo.textContent;
    E.plHdMeta.textContent='2027 年度计划 · 预算盘子 '+money0(CAP)+' · 编制人 王敏（行政管理部）';
    E.plErr.textContent='';
    mask.hidden=false; document.body.classList.add('masked');
    render();
  }
  function close(){
    mask.hidden=true; document.body.classList.remove('masked');
  }

  function submit(){
    if(!check()){ E.plErr.textContent='提交校验未通过，请补齐红字项'; return; }
    var t=tot(), n=rows.length, no=E.plNo.textContent, yoy=LAST?(t-LAST)/LAST:0;
    var cNo=document.getElementById('plCardNo'), cAmt=document.getElementById('plCardAmt'),
        cCnt=document.getElementById('plCardCnt'), cSt=document.getElementById('plCardSt'),
        cMeta=document.getElementById('plCardMeta'), cView=document.getElementById('plView'),
        cHint=document.getElementById('plCardHint');
    if(cNo){
      cNo.textContent=no;
      cAmt.textContent=money0(t);
      cCnt.textContent=n+' 个科目';
      cSt.innerHTML='<span class="badge wait">待批准</span>';
      cMeta.textContent='已提交 · 待预算复核';
      if(cView) cView.disabled=false;
      if(cHint) cHint.textContent='计划已提交：'+no+' · '+money0(t)+' · '+n+' 个科目 · 待预算复核 → 总经理批准（≥￥1,000,000 加签）。';
    }
    var meta=document.querySelector('#v-05 .vh-meta');
    if(meta){
      if(!document.getElementById('plMetaVal')){
        var sep=document.createElement('span'); sep.className='sep'; sep.textContent='·';
        var val=document.createElement('span'); val.id='plMetaVal';
        meta.appendChild(sep); meta.appendChild(val);
      }
      document.getElementById('plMetaVal').textContent='2027 计划 '+money0(t)+' 待批准';
    }
    submitted=true; ver++;
    close();
    toast('已提交 '+E.plYear.value+' 年度计划 <b>'+no+'</b> · '+money0(t)+' · '+n+' 个科目 · 待预算复核（同比 '+((yoy*100).toFixed(1))+'%）');
  }

  document.addEventListener('click',function(e){
    if(e.target.closest('[data-pl-open]')){
      e.preventDefault();
      if(submitted) toast('已有待批准计划，本次编制将生成新版本 PL-'+E.plYear.value+'-'+('000'+ver).slice(-4));
      open(); return;
    }
    if(e.target.closest('[data-pl-close]')){ close(); return; }
    var del=e.target.closest('[data-pldel]');
    if(del){
      if(rows.length<=1){ toast('至少保留一个预算科目'); return; }
      rows.splice(parseInt(del.getAttribute('data-pldel'),10),1);
      render(); return;
    }
  });

  E.plBody.addEventListener('input',function(e){
    var t=e.target;
    if(t.dataset.plAmt!==undefined){ rows[parseInt(t.dataset.plAmt,10)].amt=num(t.value); sum(); return; }
    if(t.dataset.plQ!==undefined){
      var p=t.dataset.plQ.split('-');
      rows[parseInt(p[0],10)].q[parseInt(p[1],10)]=num(t.value);
      sum(); return;
    }
  });
  E.plBody.addEventListener('change',function(e){
    var t=e.target;
    if(t.dataset.plCat!==undefined){
      rows[parseInt(t.dataset.plCat,10)].cat=t.value;
      render();
    }
  });
  E.plAdd.addEventListener('click',function(){
    var used=rows.map(function(r){return r.cat;});
    var free=Object.keys(CATS).filter(function(k){return used.indexOf(k)<0;})[0];
    if(!free){ toast('7 个预算科目已全部列入计划'); return; }
    rows.push({cat:free,amt:0,q:[0,0,0,0]});
    render();
  });
  E.plFillAll.addEventListener('click',function(){
    rows.forEach(function(r){
      var a=num(r.amt), base=Math.round(a/4/100)*100;
      r.q=[base,base,base,Math.round(a-base*3)];
    });
    render();
    toast('已按季度均分（余数计入 Q4）');
  });
  E.plYear.addEventListener('change',function(){
    E.plNo.textContent='PL-'+E.plYear.value+'-'+('000'+ver).slice(-4);
    E.plHdNo.textContent=E.plNo.textContent;
    E.plHdMeta.textContent=E.plYear.value+' 年度计划 · 预算盘子 '+money0(CAP)+' · 编制人 王敏（行政管理部）';
    check();
  });
  E.plBody.addEventListener('focusout',function(e){
    var t=e.target;
    if(t.dataset.plAmt!==undefined){ t.value=fmt0(rows[parseInt(t.dataset.plAmt,10)].amt); }
    else if(t.dataset.plQ!==undefined){ var a=t.dataset.plQ.split('-'); t.value=fmt0(rows[parseInt(a[0],10)].q[parseInt(a[1],10)]); }
  },true);
  E.plMemo.addEventListener('input',check);
  E.plDate.addEventListener('input',check);
  E.plSubmit.addEventListener('click',submit);
  E.plDraft.addEventListener('click',function(){ close(); toast('已保存草稿 '+E.plNo.textContent+'，未提交审批'); });
  var view=document.getElementById('plView');
  if(view) view.addEventListener('click',function(){ toast('计划待预算复核，批准后可查看版本与科目对比'); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!mask.hidden) close(); });
})();

/* ── 询价比价与定标（v-08 重做：报价可编辑 + 权重评分 + 定标回写 + 新建询价单） ── */
(function(){
  "use strict";
  var view=document.getElementById('v-08');
  if(!view) return;

  var E={};
  ['rfOpen','rfKpiOpen','rfKpiQuote','rfKpiQuoteS','rfKpiBid','rfKpiSave','rfKpiSaveS',
   'rfBody','rfTabQuote','rfToast','rfMask','rfHdNo','rfHdMeta','rfNo','rfType','rfTitle','rfDemand','rfCat',
   'rfBudget','rfDue','rfItemCnt','rfItemBody','rfAddItem','rfSupCnt','rfSupList','rfMode','rfModeTag',
   'rfWeights','rfWSum','rfChkCnt','rfChkList','rfErr','rfSubmit','rfDraft',
   'qtHead','qtTitle','qtBudget','qtDue','qtMode','qtGuardHead','qtBody','qtFoot','qtCnt','qtSpread','qtLow',
   'qtInvite','qtInviteCnt','rfTabQuote',
   'bdHead','bdBody','bdNote','bdWin','bdAmt','bdWhy','bdMeet','bdMeetNote','bdChk','bdSubmit','bdSpNo',
   'wPrice','wDeliver','wBiz','wGuard','wServe','wSum','wReset'].forEach(function(id){E[id]=document.getElementById(id);});

  var RFQ={
    goods:{
      no:'XJ-2026-0021', cat:'货物类', title:'审图软件年度授权 · 50 节点', budget:96000,
      due:'2026-11-26 18:00', unit:'节点', qty:50, deliverUnit:'天', guardLabel:'质保期',
      invite:['成都智联软件','天启信息','卓越云服'],
      quotes:[
        {sup:'成都智联软件', total:86000, days:7,  pay:80,  term:12, team:0, serve:4},
        {sup:'天启信息',     total:92000, days:10, pay:60,  term:24, team:0, serve:3},
        {sup:'卓越云服',     total:81500, days:5,  pay:100, term:12, team:0, serve:6}
      ]
    },
    svc:{
      no:'XJ-2026-0022', cat:'服务类', title:'办公区空调维保年度服务 · 季度 4 次', budget:72000,
      due:'2026-11-30 18:00', unit:'年', qty:1, deliverUnit:'h', guardLabel:'服务团队',
      invite:['恒达机电工程','精工设备服务部','卓越云服'],
      quotes:[
        {sup:'恒达机电工程',  total:62000, days:4, pay:80,  term:12, team:3, serve:5},
        {sup:'精工设备服务部', total:68000, days:4, pay:80,  term:12, team:4, serve:6},
        {sup:'卓越云服',      total:59800, days:2, pay:100, term:12, team:6, serve:8}
      ]
    }
  };

  var ledger=[
    {no:'XJ-2026-0021', cat:'货物类', title:'审图软件年度授权 · 50 节点', budget:96000, inv:3, rep:3, due:'2026-11-26 18:00', st:'评审中', key:'goods'},
    {no:'XJ-2026-0022', cat:'服务类', title:'办公区空调维保年度服务 · 季度 4 次', budget:72000, inv:3, rep:3, due:'2026-11-30 18:00', st:'待定标', key:'svc'},
    {no:'XJ-2026-0023', cat:'货物类', title:'大幅面工程复印纸 A0 · 20 箱', budget:48000, inv:4, rep:0, due:'2026-12-03 18:00', st:'未发起', key:null}
  ];

  var type='goods';
  var W={price:50,deliver:15,biz:10,guard:10,serve:15};
  var DEF={price:50,deliver:15,biz:10,guard:10,serve:15};
  var doneSet={goods:false,svc:false}, spNo='SP-2026-0052', TODAY='2026-12-12';
  var items=[{name:'',spec:'',qty:'',unit:'箱',note:''}];
  var supSel={};

  function num(v){var n=parseFloat(String(v).replace(/[,￥\s]/g,''));return isFinite(n)?n:0;}
  function fmt(n){return Number(n||0).toLocaleString('zh-CN',{maximumFractionDigits:0});}
  function money(n){return '￥'+fmt(n);}
  function one(n){return (Math.round(n*10)/10).toFixed(1);}
  function cur(){return RFQ[type];}
  function toast(m){E.rfToast.innerHTML=m;E.rfToast.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(function(){E.rfToast.classList.remove('on');},4600);}
  function qOf(sup){var q=cur().quotes;for(var i=0;i<q.length;i++){if(q[i].sup===sup)return q[i];}return null;}
  function payText(p){return p>=100?'验收后月结 30 天':(p>=80?'预付 30% · 验收后 70%':'预付 50% · 验收后 50%');}
  function payOpts(p){
    var o=[[100,'验收后月结 30 天'],[80,'预付 30% · 验收后 70%'],[60,'预付 50% · 验收后 50%']];
    return o.map(function(x){return '<option value="'+x[0]+'"'+(x[0]===p?' selected':'')+'>'+x[1]+'</option>';}).join('');
  }
  function termOpts(t){
    var o=[[12,'12 个月'],[24,'24 个月'],[36,'36 个月']];
    return o.map(function(x){return '<option value="'+x[0]+'"'+(x[0]===t?' selected':'')+'>'+x[1]+'</option>';}).join('');
  }

  /* ── 台账 ── */
  function renderLedger(){
    var h='';
    ledger.forEach(function(x,i){
      var st=x.st==='评审中'?'run':(x.st==='待定标'?'wait':(x.st==='已定标'?'ok':'off'));
      var ops;
      if(x.key) ops='<button class="lk" data-rf-go="'+x.key+'">报价</button><button class="lk" data-rf-cmp="'+x.key+'">比价</button>';
      else if(x.st==='未发起') ops='<button class="lk mut" data-rf-start="'+i+'">发起</button>';
      else ops='<button class="lk" data-rf-view="'+i+'">查看</button>';
      h+='<tr><td class="num">'+x.no+'</td>'
        +'<td><span class="type '+(x.cat==='货物类'?'goods':'svc')+'">'+x.cat+'</span></td>'
        +'<td>'+x.title+'</td><td class="money">'+money(x.budget)+'</td>'
        +'<td class="num">'+x.inv+'</td><td class="num">'+x.rep+'</td>'
        +'<td class="num">'+x.due+'</td><td><span class="badge '+st+'">'+x.st+'</span></td>'
        +'<td>'+ops+'</td></tr>';
    });
    E.rfBody.innerHTML=h;
  }

  /* ── 评分 ── */
  function calc(){
    var d=cur(), q=d.quotes, i;
    if(!q.length) return [];
    var minT=Infinity,minD=Infinity,maxS=0;
    for(i=0;i<q.length;i++){
      minT=Math.min(minT,q[i].total);
      minD=Math.min(minD,q[i].days||999);
      maxS=Math.max(maxS,q[i].serve||0);
    }
    var list=q.map(function(r,idx){
      var sP=minT/r.total*W.price;
      var sD=(r.days?minD/r.days:0)*W.deliver;
      var sB=r.pay/100*W.biz;
      var sG=(type==='svc')?Math.min((r.team||0)/6,1)*W.guard:Math.min((r.term||0)/24,1)*W.guard;
      var sS=maxS?((r.serve||0)/maxS)*W.serve:0;
      return {idx:idx,r:r,price:sP,deliver:sD,biz:sB,guard:sG,serve:sS,total:sP+sD+sB+sG+sS,rank:0};
    });
    var sorted=list.slice().sort(function(a,b){return b.total-a.total;});
    sorted.forEach(function(x,k){x.rank=k+1;});
    return list;
  }

  /* ── 报价登记 ── */
  function renderQuotes(){
    var d=cur();
    E.qtHead.textContent=d.no+' · 已报价 '+d.quotes.length+' 家';
    E.qtTitle.textContent=d.title;
    E.qtBudget.textContent=money(d.budget);
    E.qtDue.textContent=d.due;
    E.qtMode.textContent='综合评分 · 价格 '+W.price+' / 交付 '+W.deliver+' / 商务 '+W.biz+' / 保障 '+W.guard+' / 服务 '+W.serve;
    E.qtGuardHead.textContent=d.guardLabel;
    var h='';
    d.quotes.forEach(function(r,i){
      var up=d.qty?Math.round(r.total/d.qty):r.total;
      h+='<tr><td class="num">'+(i+1)+'</td>'
        +'<td class="nm">'+r.sup+'</td>'
        +'<td class="money"><input class="money" type="text" inputmode="decimal" data-qt="up" data-i="'+i+'" value="'+fmt(up)+'"></td>'
        +'<td class="money"><input class="money" type="text" inputmode="decimal" data-qt="total" data-i="'+i+'" value="'+fmt(r.total)+'"></td>'
        +'<td class="money"><input class="money" type="text" inputmode="decimal" data-qt="days" data-i="'+i+'" value="'+r.days+'"></td>'
        +'<td><select data-qt="pay" data-i="'+i+'">'+payOpts(r.pay)+'</select></td>'
        +'<td class="money">'+(type==='svc'
            ? '<input class="money" type="text" inputmode="decimal" data-qt="team" data-i="'+i+'" value="'+r.team+'">'
            : '<select data-qt="term" data-i="'+i+'">'+termOpts(r.term)+'</select>')+'</td>'
        +'<td class="money"><input class="money" type="text" inputmode="decimal" data-qt="serve" data-i="'+i+'" value="'+r.serve+'"></td>'
        +'<td><button class="lk" data-qt-del="'+i+'" title="移除该报价">×</button></td></tr>';
    });
    E.qtBody.innerHTML=h;
    updateAside();
  }

  function updateAside(){
    var d=cur(), q=d.quotes;
    var maxT=0,minT=Infinity;
    q.forEach(function(r){maxT=Math.max(maxT,r.total);minT=Math.min(minT,r.total);});
    if(!q.length){maxT=0;minT=0;}
    var spread=minT?((maxT-minT)/minT*100).toFixed(1):'0.0';
    E.qtCnt.textContent=q.length+' 家';
    E.qtSpread.textContent=spread+'%';
    E.qtLow.textContent=money(minT);
    E.qtInviteCnt.textContent=q.length+' / '+d.invite.length+' 已报';
    E.qtFoot.textContent='有效报价 '+q.length+' 家 · 价差 '+spread+'% · '+(q.length>=3?'满足 ≥3 家比价要求':'不足 3 家，不得定标');
    E.qtInvite.innerHTML=d.invite.map(function(s){
      var got=q.some(function(r){return r.sup===s;});
      return '<div class="inv-i"><i class="dot'+(got?'':' off')+'"></i><span>'+s+'</span><span class="st">'+(got?'已报价':'待报价')+'</span></div>';
    }).join('');
    E.rfTabQuote.textContent=q.length;
    E.rfKpiQuote.innerHTML=q.length+' <small>家</small>';
    E.rfKpiQuoteS.textContent=d.no+' · '+(q.length>=3?'已满足 ≥3 家':'不足 3 家');
    var save=minT?d.budget-minT:0;
    E.rfKpiSave.textContent=money(save);
    E.rfKpiSaveS.textContent='相对预算 '+fmt(d.budget)+' · 让价 '+(minT?((save/d.budget)*100).toFixed(1):'0.0')+'%';
  }

  /* ── 比价与定标 ── */
  function renderBid(){
    var d=cur(), list=calc();
    E.bdHead.textContent=d.no+' · 综合评分法';
    var h='';
    list.forEach(function(x){
      var b=x.rank===1;
      h+='<tr>'
        +'<td>'+x.r.sup+(b?'<span class="rec">推荐</span>':'')+'</td>'
        +'<td class="money'+(b?' best':'')+'">'+money(x.r.total)+'</td>'
        +'<td class="num">'+one(x.price)+'</td>'
        +'<td class="num">'+one(x.deliver)+'</td>'
        +'<td class="num">'+one(x.biz)+'</td>'
        +'<td class="num">'+one(x.guard)+'</td>'
        +'<td class="num">'+one(x.serve)+'</td>'
        +'<td class="num'+(b?' best':'')+'">'+one(x.total)+(b?'<span class="rec">推荐</span>':'')+'</td>'
        +'<td class="ctr'+(b?' best':'')+'">'+x.rank+'</td></tr>';
    });
    E.bdBody.innerHTML=h;

    var maxT=0,minT=Infinity;
    d.quotes.forEach(function(r){maxT=Math.max(maxT,r.total);minT=Math.min(minT,r.total);});
    var spread=minT?((maxT-minT)/minT*100).toFixed(1):'0.0';
    var top=list.filter(function(x){return x.rank===1;})[0];
    E.bdNote.textContent='价差 '+spread+'%，'+(d.quotes.length>=3?'满足':'不足')+' 3 家比价要求 · 推荐依据：综合得分最高'+(top&&top.r.total===minT?'且报价最低':'，报价高于最低价 '+money(top?top.r.total-minT:0))+'。';

    var prev=E.bdWin.value;
    var keep=d.quotes.some(function(r){return r.sup===prev;});
    E.bdWin.innerHTML=d.quotes.map(function(r){return '<option>'+r.sup+'</option>';}).join('');
    var pick=keep?prev:(top?top.r.sup:(d.quotes[0]?d.quotes[0].sup:''));
    E.bdWin.value=pick;
    if(!keep||!E.bdAmt.value){
      var q0=qOf(pick);
      if(q0) E.bdAmt.value=money(q0.total);
    }
    bidCheck();
  }

  function bidCheck(){
    var d=cur(), win=E.bdWin.value, amt=num(E.bdAmt.value), why=E.bdWhy.value.trim();
    var row=qOf(win), cap=row?row.total:0;
    var meets=amt>=50000;
    E.bdMeet.classList.toggle('on',meets||doneSet[type]);
    E.bdMeetNote.textContent=meets?'≥￥50,000 · 已列总经理审批':'<￥50,000 · 部门负责人审批即可';
    var list=[
      {ok:d.quotes.length>=3,t:'有效报价 '+d.quotes.length+' 家（≥3）',bad:'有效报价不足 3 家，不得定标'},
      {ok:!!row,t:'中标供应商：'+(win||'未选'),bad:'请选择中标供应商'},
      {ok:amt>0&&amt<=cap,t:'定标金额 '+money(amt)+' ≤ 该家报价 '+money(cap),bad:'定标金额须 >0 且不超过该家报价 '+money(cap)},
      {ok:why.length>=15,t:'定标理由 '+why.length+' 字（≥15）',bad:'定标理由少于 15 字'},
      {ok:true,t:meets?'审批路径：总经理批准':'审批路径：部门负责人批准',bad:''}
    ];
    var ok=0,h='';
    list.forEach(function(c){
      if(c.ok)ok++;
      h+='<div class="ck'+(c.ok?' ok':'')+'"><i>'+(c.ok?'✓':'·')+'</i><span>'+(c.ok?c.t:c.bad)+'</span></div>';
    });
    E.bdChk.innerHTML=h;
    return ok===list.length;
  }

  /* ── 权重 ── */
  function syncW(){
    E.wPrice.value=W.price;E.wDeliver.value=W.deliver;E.wBiz.value=W.biz;E.wGuard.value=W.guard;E.wServe.value=W.serve;
    var s=W.price+W.deliver+W.biz+W.guard+W.serve;
    E.wSum.textContent='合计 '+s+' / 100';
    E.wSum.className=(s===100?'':'bad');
  }
  function bindW(id,k){
    var el=document.getElementById(id); if(!el)return;
    el.addEventListener('input',function(){
      W[k]=Math.max(0,Math.min(100,num(el.value)));
      syncW();renderBid();renderQuotes();
    });
  }
  bindW('wPrice','price');bindW('wDeliver','deliver');bindW('wBiz','biz');bindW('wGuard','guard');bindW('wServe','serve');
  if(E.wReset) E.wReset.addEventListener('click',function(){
    W={price:DEF.price,deliver:DEF.deliver,biz:DEF.biz,guard:DEF.guard,serve:DEF.serve};
    syncW();renderBid();renderQuotes();
  });

  /* ── 定标 ── */
  if(E.bdWin) E.bdWin.addEventListener('change',function(){
    var q=qOf(E.bdWin.value);
    if(q) E.bdAmt.value=money(q.total);
    bidCheck();
  });
  if(E.bdAmt) E.bdAmt.addEventListener('input',bidCheck);
  if(E.bdWhy) E.bdWhy.addEventListener('input',bidCheck);
  if(E.bdMeet) E.bdMeet.addEventListener('click',function(){
    if(num(E.bdAmt.value)>=50000){ toast('定标金额 ≥￥50,000，必须经总经理审批，不能取消上会'); return; }
    E.bdMeet.classList.toggle('on');
  });

  if(E.bdSubmit) E.bdSubmit.addEventListener('click',function(){
    var d=cur();
    if(doneSet[type]){ toast('该询价单已定标 '+spNo+'，如需变更请走「定标变更」并重新审批'); return; }
    if(!bidCheck()){ toast('定标校验未通过：有效报价、中标价与理由须全部合规'); return; }
    var win=E.bdWin.value, amt=num(E.bdAmt.value), row=qOf(win);
    ledger.forEach(function(x){
      if(x.key===type){ x.st='已定标'; }
    });
    d.quotes.forEach(function(r){ if(r.sup!==win){} });
    doneSet[type]=true;
    renderLedger();renderBid();
    var k=num((E.rfKpiOpen.textContent||'3').replace(/[^\d.]/g,''))-1;
    E.rfKpiOpen.innerHTML=Math.max(0,k)+' <small>单</small>';
    E.rfKpiBid.innerHTML='0 <small>单</small>';
    toast('已定标 <b>'+spNo+'</b> · 中标 '+win+' · '+money(amt)+' · 综合得分 '+one((calc().filter(function(x){return x.r.sup===win;})[0]||{total:0}).total)+' · '+(amt>=50000?'已提交总经理审批':'部门负责人审批')+'（下一步生成采购合同）');
  });

  /* ── 报价表编辑 ── */
  if(E.qtBody) E.qtBody.addEventListener('input',function(e){
    var t=e.target, k=t.getAttribute('data-qt'), i=parseInt(t.getAttribute('data-i'),10);
    if(!k||isNaN(i))return;
    var d=cur(), r=d.quotes[i];
    if(!r)return;
    if(k==='up'){
      r.total=Math.round(num(t.value)*(d.qty||1));
      var sib=t.parentNode.parentNode.querySelector('[data-qt="total"]');
      if(sib)sib.value=fmt(r.total);
    }else if(k==='total'){
      r.total=num(t.value);
      var up=t.parentNode.parentNode.querySelector('[data-qt="up"]');
      if(up&&d.qty)up.value=fmt(Math.round(r.total/d.qty));
    }else if(k==='days'){ r.days=Math.max(1,num(t.value)); }
    else if(k==='term'){ r.term=num(t.value); }
    else if(k==='team'){ r.team=num(t.value); }
    else if(k==='serve'){ r.serve=num(t.value); }
    updateAside();renderBid();
  });
  if(E.qtBody) E.qtBody.addEventListener('change',function(e){
    var t=e.target, k=t.getAttribute('data-qt'), i=parseInt(t.getAttribute('data-i'),10);
    if(k==='pay'){ var r=cur().quotes[i]; if(r)r.pay=num(t.value); renderBid(); }
  });
  if(E.qtBody) E.qtBody.addEventListener('focusout',function(e){
    var t=e.target, k=t.getAttribute('data-qt');
    if(k==='total'||k==='up'||k==='days'||k==='team'||k==='serve'){ t.value=fmt(num(t.value)); }
  },true);
  if(E.qtBody) E.qtBody.addEventListener('click',function(e){
    var b=e.target.closest('[data-qt-del]');
    if(!b)return;
    var i=parseInt(b.getAttribute('data-qt-del'),10);
    cur().quotes.splice(i,1);
    renderQuotes();renderBid();
  });

  /* ── 类型切换 + 台账跳转 ── */
  view.querySelectorAll('.seg[data-role="doctype"] button').forEach(function(b){
    b.addEventListener('click',function(){
      type=b.getAttribute('data-type');
      renderLedger();renderQuotes();renderBid();
    });
  });
  function goTab(name){
    var t=view.querySelector('.tabgroup[data-scope="rfq"] .tab[data-tab="'+name+'"]');
    if(t)t.click();
  }
  if(E.rfBody) E.rfBody.addEventListener('click',function(e){
    var go=e.target.closest('[data-rf-go]'), cmp=e.target.closest('[data-rf-cmp]'),
        st=e.target.closest('[data-rf-start]'), vw=e.target.closest('[data-rf-view]');
    if(go||cmp){
      var k=(go||cmp).getAttribute(go?'data-rf-go':'data-rf-cmp');
      var btn=view.querySelector('.seg[data-role="doctype"] button[data-type="'+k+'"]');
      if(btn)btn.click();
      type=k;renderLedger();renderQuotes();renderBid();
      goTab(go?'quote':'bid');
      return;
    }
    if(st){ toast('该单尚未发起询价，发起后供应商才能报价'); return; }
    if(vw){
      var row=ledger[parseInt(vw.getAttribute('data-rf-view'),10)];
      toast(row.no+' 已报价 '+row.rep+' / '+row.inv+' 家，报价齐备后可进入比价'); return;
    }
  });

  /* ── 新建询价单工作台 ── */
  var SUPPLIERS={
    goods:[{n:'成都智联软件',m:'软件 · 在用'},{n:'天启信息',m:'软件 · 在用'},{n:'卓越云服',m:'云服务 · 在用'},{n:'精工设备服务部',m:'设备维保 · 在用'},{n:'恒达机电工程',m:'机电 · 暂停准入',off:1}],
    svc:[{n:'恒达机电工程',m:'机电 · 在用'},{n:'精工设备服务部',m:'设备维保 · 在用'},{n:'卓越云服',m:'云服务 · 在用'},{n:'成都智联软件',m:'软件 · 在用'},{n:'天启信息',m:'软件 · 暂停准入',off:1}]
  };

  function renderItems(){
    var h='';
    items.forEach(function(it,i){
      h+='<tr><td class="num">'+(i+1)+'</td>'
        +'<td><input type="text" data-rf-name="'+i+'" value="'+it.name+'" placeholder="品名 / 服务项"></td>'
        +'<td><input type="text" data-rf-spec="'+i+'" value="'+it.spec+'" placeholder="规格型号"></td>'
        +'<td><input type="text" data-rf-qty="'+i+'" value="'+it.qty+'" placeholder="0"></td>'
        +'<td><input type="text" data-rf-unit="'+i+'" value="'+it.unit+'"></td>'
        +'<td><input type="text" data-rf-note="'+i+'" value="'+it.note+'" placeholder="选填"></td>'
        +'<td><button class="lk" data-rf-del="'+i+'">×</button></td></tr>';
    });
    E.rfItemBody.innerHTML=h;
    E.rfItemCnt.textContent=items.length+' 行';
  }
  function renderSupList(){
    var t=E.rfType.value, list=SUPPLIERS[t]||[];
    E.rfSupList.innerHTML=list.map(function(s){
      var on=!!supSel[s.n];
      return '<label class="pick'+(on?' on':'')+'"><input type="checkbox" data-rf-sup="'+s.n+'"'+(on?' checked':'')+(s.off?' disabled':'')+'><b>'+s.n+'</b><span class="meta">'+s.m+'</span></label>';
    }).join('');
    var n=Object.keys(supSel).filter(function(k){return supSel[k];}).length;
    E.rfSupCnt.textContent='已选 '+n+' 家（比价需 ≥3 家）';
  }
  function rfCheck(){
    var title=E.rfTitle.value.trim(), budget=num(E.rfBudget.value);
    var supN=Object.keys(supSel).filter(function(k){return supSel[k];}).length;
    var itemOk=items.length>=1&&items.every(function(it){return it.name.trim()&&num(it.qty)>0;});
    var dueOk=!!E.rfDue.value&&E.rfDue.value.replace('T',' ')>TODAY+' 00:00';
    var wsum=W.price+W.deliver+W.biz+W.guard+W.serve;
    var wOk=E.rfMode.value!=='综合评分'||wsum===100;
    var list=[
      {ok:title.length>=8,t:'采购内容 '+title.length+' 字（≥8）',bad:'采购内容少于 8 字'},
      {ok:budget>0,t:'预算金额 '+money(budget),bad:'预算金额须 > 0'},
      {ok:itemOk,t:'询价明细 '+items.length+' 行且数量 > 0',bad:'明细须有品名且数量 > 0'},
      {ok:supN>=3,t:'邀请供应商 '+supN+' 家（≥3）',bad:'邀请供应商少于 3 家（暂停准入不可选）'},
      {ok:dueOk,t:'报价截止 '+E.rfDue.value.replace('T',' '),bad:'报价截止不得早于今天'},
      {ok:wOk,t:'权重合计 '+wsum+'（须 100）',bad:'综合评分权重合计须为 100'}
    ];
    var ok=0,h='';
    list.forEach(function(c){ if(c.ok)ok++; h+='<div class="ck'+(c.ok?' ok':'')+'"><i>'+(c.ok?'✓':'·')+'</i><span>'+(c.ok?c.t:c.bad)+'</span></div>'; });
    E.rfChkList.innerHTML=h;
    E.rfChkCnt.textContent=ok+' / '+list.length;
    refreshHd();
    return ok===list.length;
  }
  function refreshHd(){
    var n=Object.keys(supSel).filter(function(k){return supSel[k];}).length;
    E.rfHdMeta.textContent=(E.rfType.value==='goods'?'货物类':'服务类')+' · 预算 '+money(num(E.rfBudget.value))+' · 邀请 '+n+' 家 · 报价截止 '+(E.rfDue.value||'').replace('T',' ');
  }
  function rfOpen(){
    items=[{name:'',spec:'',qty:'',unit:E.rfType.value==='goods'?'箱':'年',note:''}];
    supSel={};
    E.rfTitle.value='';
    E.rfBudget.value='';
    E.rfType.value='goods';
    E.rfDue.value='2026-12-19T18:00';
    E.rfErr.textContent='';
    renderItems();renderSupList();
    E.rfMask.hidden=false;document.body.classList.add('masked');
    rfCheck();
  }
  function rfClose(){E.rfMask.hidden=true;document.body.classList.remove('masked');}

  if(E.rfOpen) E.rfOpen.addEventListener('click',rfOpen);
  if(E.rfMask) E.rfMask.addEventListener('click',function(e){ if(e.target.closest('[data-rf-close]')) rfClose(); });
  if(E.rfAddItem) E.rfAddItem.addEventListener('click',function(){
    items.push({name:'',spec:'',qty:'',unit:E.rfType.value==='goods'?'箱':'年',note:''});
    renderItems();rfCheck();
  });
  if(E.rfItemBody) E.rfItemBody.addEventListener('input',function(e){
    var t=e.target,k=t.getAttribute('data-rf-name'),s=t.getAttribute('data-rf-spec'),
        q=t.getAttribute('data-rf-qty'),u=t.getAttribute('data-rf-unit'),n=t.getAttribute('data-rf-note');
    var i=parseInt(k||s||q||u||n,10);
    if(isNaN(i))return;
    if(k!==null)items[i].name=t.value;
    else if(s!==null)items[i].spec=t.value;
    else if(q!==null)items[i].qty=t.value;
    else if(u!==null)items[i].unit=t.value;
    else if(n!==null)items[i].note=t.value;
    rfCheck();
  });
  if(E.rfItemBody) E.rfItemBody.addEventListener('click',function(e){
    var b=e.target.closest('[data-rf-del]'); if(!b)return;
    if(items.length<=1){toast('至少保留一行明细');return;}
    items.splice(parseInt(b.getAttribute('data-rf-del'),10),1);
    renderItems();rfCheck();
  });
  if(E.rfType) E.rfType.addEventListener('change',function(){
    var t=E.rfType.value;
    items.forEach(function(it){ it.unit=(t==='goods'?'箱':'年'); });
    supSel={};
    renderItems();renderSupList();rfCheck();
  });
  if(E.rfSupList) E.rfSupList.addEventListener('change',function(e){
    var t=e.target, n=t.getAttribute('data-rf-sup');
    if(!n)return;
    supSel[n]=t.checked;
    t.parentNode.classList.toggle('on',t.checked);
    E.rfSupCnt.textContent='已选 '+Object.keys(supSel).filter(function(k){return supSel[k];}).length+' 家（比价需 ≥3 家）';
    rfCheck();
  });
  if(E.rfTitle) E.rfTitle.addEventListener('input',rfCheck);
  if(E.rfBudget) E.rfBudget.addEventListener('input',rfCheck);
  if(E.rfFiles) E.rfFiles.addEventListener('click',function(e){
    var b=e.target.closest('[data-rf-fdel]');
    if(!b)return;
    var row=b.parentNode;
    row.parentNode.removeChild(row);
    toast('已移除附件（原型演示，未实际删除文件）');
  });
  if(E.rfFileAdd) E.rfFileAdd.addEventListener('click',function(){
    toast('附件随询价单归档，发起后供应商可在报价页下载');
  });
  if(E.rfDue) E.rfDue.addEventListener('change',rfCheck);
  if(E.rfMode) E.rfMode.addEventListener('change',function(){ E.rfModeTag.textContent=E.rfMode.value+'法'; rfCheck(); });
  ['rwPrice','rwDeliver','rwBiz','rwGuard','rwServe'].forEach(function(id,i){
    var el=document.getElementById(id); if(!el)return;
    var k=['price','deliver','biz','guard','serve'][i];
    el.addEventListener('input',function(){ W[k]=Math.max(0,Math.min(100,num(el.value))); syncW(); rfCheck(); });
  });
  if(E.rfDraft) E.rfDraft.addEventListener('click',function(){ rfClose(); toast('已保存询价草稿，未生成单号'); });
  if(E.rfSubmit) E.rfSubmit.addEventListener('click',function(){
    if(!rfCheck()){ E.rfErr.textContent='提交校验未通过，请补齐红字项'; return; }
    var t=E.rfType.value, budget=num(E.rfBudget.value);
    var supN=Object.keys(supSel).filter(function(k){return supSel[k];}).length;
    var no='XJ-2026-0024';
    ledger.unshift({no:no, cat:t==='goods'?'货物类':'服务类', title:E.rfTitle.value.trim(), budget:budget,
      inv:supN, rep:0, due:E.rfDue.value.replace('T',' '), st:'报价中', key:null});
    renderLedger();
    var k=parseInt((E.rfKpiOpen.textContent||'3').replace(/[^\d.]/g,''),10)+1;
    E.rfKpiOpen.innerHTML=k+' <small>单</small>';
    rfClose();
    toast('已发起询价 <b>'+no+'</b> · '+E.rfTitle.value.trim()+' · 邀请 '+supN+' 家 · 报价截止 '+E.rfDue.value.replace('T',' ')+'（密封报价，截止后统一开启）');
  });

  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&E.rfMask&&!E.rfMask.hidden) rfClose(); });

  /* ── 初始化 ── */
  syncW();
  renderLedger();
  renderQuotes();
  renderBid();
})();

/* ===== v-12 登记到货（#grMask） ===== */
(function(){
  "use strict";
  var mask=document.getElementById('grMask'); if(!mask) return;
  var $=function(id){return document.getElementById(id);};
  var TODAY='2026-12-12', seq=43, cur='PO-2026-0125', rows=[], done={};
  var E={
    hdNo:$('grHdNo'), hdMeta:$('grHdMeta'), no:$('grNo'), order:$('grOrder'), sup:$('grSup'), title:$('grTitle'),
    due:$('grDue'), date:$('grDate'), batch:$('grBatch'), logi:$('grLogi'),
    body:$('grBody'), itemCnt:$('grItemCnt'), addItem:$('grAddItem'),
    docs:$('grDocs'), docCnt:$('grDocCnt'), resultRo:$('grResultRo'), deal:$('grDeal'), memo:$('grMemo'),
    rate:$('grRate'), sumQty:$('grSumQty'), sumArr:$('grSumArr'), sumGood:$('grSumGood'), sumBad:$('grSumBad'),
    sumAmt:$('grSumAmt'), left:$('grLeft'), rk:$('grRk'), store:$('grStore'), storeTag:$('grStoreTag'),
    storeQty:$('grStoreQty'), asset:$('grAsset'),
    chkCnt:$('grChkCnt'), chkList:$('grChkList'), err:$('grErr'), submit:$('grSubmit'), draft:$('grDraft'), toast:$('grToast')
  };
  var ORDERS={
    'PO-2026-0125':{sup:'精工设备服务部', title:'绘图仪维修配件', due:'2026-11-18', batch:'首次到货', logi:'顺丰速运 · SF7482910365',
      items:[{name:'进纸辊组件', spec:'IR-4500', ord:2, arr:0, unit:'套', price:1850, ok:false},
             {name:'定影组件',   spec:'FX-3300', ord:1, arr:0, unit:'套', price:3200, ok:true}]},
    'PO-2026-0121':{sup:'卓越云服', title:'图形工作站内存条', due:'2026-11-15', batch:'首次到货', logi:'京东物流 · JD5520188447',
      items:[{name:'内存条 32G DDR5', spec:'DDR5-5600', ord:8, arr:0, unit:'条', price:760, ok:true}]},
    'PO-2026-0131':{sup:'成都联创电子', title:'结构计算工作站', due:'2026-12-05', batch:'首次到货', logi:'德邦物流 · DB9013772506',
      items:[{name:'塔式工作站', spec:'32C/128G/2T', ord:2, arr:0, unit:'台', price:26800, ok:true}]},
    'PO-2026-0127':{sup:'成都文印耗材有限公司', title:'大幅面绘图纸', due:'2026-11-25', batch:'第 2 批', logi:'自送', hist:[{b:'第 1 批', d:'2026-11-24', q:3, g:3, bad:0, deal:'—', rk:'RK-2026-0090'}],
      items:[{name:'绘图纸 914mm', spec:'卷装 50m', ord:10, arr:3, unit:'卷', price:186, ok:true}]},
    'PO-2026-0134':{sup:'卓越云服', title:'审图软件年度授权', due:'2026-12-05', batch:'首次到货', logi:'电子交付',
      items:[{name:'软件授权 50 节点', spec:'年度', ord:1, arr:0, unit:'套', price:96000, ok:true}]}
  };

  function money(n){ return '￥'+Number(n).toLocaleString('en-US'); }
  function toast(msg){
    E.toast.innerHTML=msg; E.toast.classList.add('on');
    clearTimeout(toast._t); toast._t=setTimeout(function(){E.toast.classList.remove('on');},4600);
  }
  function orderKeys(){ return Object.keys(ORDERS); }

  function fillOrders(){
    E.order.innerHTML=orderKeys().map(function(k){
      return '<option value="'+k+'">'+k+' · '+ORDERS[k].title+'</option>';
    }).join('');
  }

  function loadOrder(k){
    cur=k;
    var o=ORDERS[k];
    rows=o.items.map(function(it){
      return {name:it.name, spec:it.spec, ord:it.ord, arr:it.arr,
              qty:Math.max(it.ord-it.arr,0), unit:it.unit, price:it.price, ok:it.ok};
    });
    E.order.value=k; E.sup.textContent=o.sup; E.title.textContent=o.title; E.due.textContent=o.due;
    E.batch.value=o.batch; E.logi.value=o.logi;
    E.hdNo.textContent='GR-2026-00'+seq;
    var late=Math.round((new Date(TODAY)-new Date(o.due))/86400000);
    E.hdMeta.textContent=k+' · '+o.sup+' · 约定到货 '+o.due+(late>0?' · 逾期 '+late+' 天':' · 正常');
    renderHist(o);
    render();
  }

function renderHist(o){
    var tb=document.getElementById('grHist'), c=document.getElementById('grHistCnt');
    var hist=o.hist||[];
    if(!hist.length){
      tb.innerHTML='<tr><td colspan="7" class="mini" style="text-align:center;color:var(--muted);padding:16px 0">该订单尚无历史到货记录，本次为首次到货</td></tr>';
      c.textContent='该订单尚无历史到货';
      return;
    }
    tb.innerHTML=hist.map(function(h){
      return '<tr><td>'+h.b+'</td><td class="num">'+h.d+'</td><td class="num">'+h.q+'</td><td class="num">'+h.g+'</td><td class="num">'+h.bad+'</td><td>'+h.deal+'</td><td class="num">'+h.rk+'</td></tr>';
    }).join('');
    var arrSum=hist.reduce(function(s,h){return s+h.q;},0);
    var ordSum=o.items.reduce(function(s,i){return s+i.ord;},0);
    c.textContent='累计已到 '+arrSum+' / '+ordSum;
  }

  function render(){
    E.body.innerHTML=rows.map(function(r,i){
      return '<tr data-i="'+i+'">'
        +'<td class="num">'+(i+1)+'</td>'
        +'<td><input type="text" data-gr-name="'+i+'" value="'+r.name+'"></td>'
        +'<td><input type="text" data-gr-spec="'+i+'" value="'+r.spec+'"></td>'
        +'<td class="num">'+r.ord+'</td>'
        +'<td class="num">'+r.arr+'</td>'
        +'<td><input type="text" data-gr-qty="'+i+'" value="'+r.qty+'" style="text-align:right"></td>'
        +'<td>'+r.unit+'</td>'
        +'<td class="num">'+money(r.price)+'</td>'
        +'<td><select data-gr-ok="'+i+'"><option value="1"'+(r.ok?' selected':'')+'>合格</option><option value="0"'+(!r.ok?' selected':'')+'>不合格</option></select></td>'
        +'<td><button class="lk" data-gr-del="'+i+'">×</button></td>'
        +'</tr>';
    }).join('');
    sum();
  }

  function sum(){
    var ordN=0, arrN=0, good=0, bad=0, amt=0;
    rows.forEach(function(r){
      ordN+=r.ord; arrN+=r.qty; amt+=r.qty*r.price;
      if(r.ok) good+=r.qty; else bad+=r.qty;
    });
    E.sumQty.textContent=ordN;
    E.sumArr.textContent=arrN;
    E.sumGood.textContent=good;
    E.sumBad.textContent=bad;
    E.sumAmt.textContent=money(amt);
    var leftTotal=0;
    rows.forEach(function(r){ leftTotal+=Math.max(r.ord-r.arr-r.qty,0); });
    E.left.textContent=leftTotal;
    var _prev=0; rows.forEach(function(r){ _prev+=r.arr; });
    E.rate.textContent='到货率 '+(ordN?Math.round((_prev+arrN)/ordN*100):0)+'%'+(rows.some(function(r){return r.arr>0;})?'（含前序到货）':'');
    E.storeQty.textContent=good;
    E.itemCnt.textContent=rows.length+' 行 · 本次 '+arrN+' 件';
    var res = bad===0 ? 'ok' : (good===0 ? 'no' : 'part');
    var map={ok:['合格','badge ok'], part:['部分合格','badge run'], no:['不合格','badge bad']};
    E.resultRo.innerHTML='<span class="'+map[res][1]+'">'+map[res][0]+'</span>';
    E.storeTag.textContent = (good>0 ? '生成入库单' : '不生成入库');
    chk(res);
    return {ordN:ordN, arrN:arrN, good:good, bad:bad, amt:amt, res:res, left:leftTotal};
  }

  function docCount(){
    var n=0, must=0;
    [].forEach.call(E.docs.querySelectorAll('input[type=checkbox]'),function(c){
      var name=c.getAttribute('data-gr-doc');
      if(c.checked) n++;
      if(name!=='发票' && c.checked) must++;
    });
    E.docCnt.textContent=n+' / 4 项';
    return {n:n, must:must};
  }

  function chk(res){
    var d=docCount(), s=sumSilent();
    var list=[
      {t:'已选关联订单', ok:!!cur},
      {t:'实际到货日 ≤ 今天（2026-12-12）', ok:!!E.date.value && E.date.value<=TODAY},
      {t:'至少 1 行本次到货 > 0', ok:rows.some(function(r){return r.qty>0;})},
      {t:'本次到货不超过订单剩余', ok:rows.every(function(r){return r.qty<=Math.max(r.ord-r.arr,0);})},
      {t:'送货单 / 装箱单 / 合格证齐全', ok:d.must===3},
      {t:'不合格须选处理方式且意见 ≥10 字', ok:(res==='ok')||(!!E.deal.value && (E.memo.value||'').trim().length>=10)},
      {t:'入库需选择存放地点', ok:s.good===0 || !!E.store.value}
    ];
    var ok=list.filter(function(x){return x.ok;}).length;
    E.chkList.innerHTML=list.map(function(x){
      return '<div class="ck'+(x.ok?' ok':'')+'">'+(x.ok?'✓':'·')+' '+x.t+'</div>';
    }).join('');
    E.chkCnt.textContent=ok+' / '+list.length;
    E.chkCnt.style.color = ok===list.length ? 'var(--ok)' : 'var(--bad)';
    return {ok:ok, total:list.length, pass:ok===list.length, res:res};
  }

  function sumSilent(){
    var good=0; rows.forEach(function(r){ if(r.ok) good+=r.qty; });
    return {good:good};
  }

  function refresh(){ render(); }

  /* 事件：明细编辑 */
  E.body.addEventListener('input',function(e){
    var t=e.target;
    if(t.hasAttribute('data-gr-name')){ rows[+t.getAttribute('data-gr-name')].name=t.value; sum(); }
    else if(t.hasAttribute('data-gr-spec')){ rows[+t.getAttribute('data-gr-spec')].spec=t.value; }
    else if(t.hasAttribute('data-gr-qty')){
      var i=+t.getAttribute('data-gr-qty'); var v=Math.max(0,parseInt(t.value.replace(/[^\d]/g,''),10)||0);
      rows[i].qty=v; sum();
    }
  });
  E.body.addEventListener('change',function(e){
    var t=e.target;
    if(t.hasAttribute('data-gr-ok')){
      rows[+t.getAttribute('data-gr-ok')].ok = t.value==='1';
      sum();
    }
  });
  E.body.addEventListener('click',function(e){
    var b=e.target.closest('[data-gr-del]');
    if(!b) return;
    if(rows.length<=1){ toast('至少保留一行到货明细'); return; }
    rows.splice(+b.getAttribute('data-gr-del'),1); render();
  });

  if(E.addItem) E.addItem.addEventListener('click',function(){
    rows.push({name:'', spec:'', ord:0, arr:0, qty:1, unit:'件', price:0, ok:true});
    render();
  });

  if(E.order) E.order.addEventListener('change',function(){ loadOrder(E.order.value); });
  if(E.date) E.date.addEventListener('change',function(){ chk(); });
  if(E.docs) E.docs.addEventListener('change',function(){ chk(); });
  if(E.deal) E.deal.addEventListener('change',function(){ chk(); });
  if(E.memo) E.memo.addEventListener('input',function(){ chk(); });
  if(E.store) E.store.addEventListener('change',function(){ chk(); });

  function open(k){
    mask.hidden=false; document.body.classList.add('masked');
    E.memo.value='';
    fillOrders();
    loadOrder(k && ORDERS[k] ? k : 'PO-2026-0125');
    E.err.textContent='';
    refresh();
  }
  function close(){
    mask.hidden=true; document.body.classList.remove('masked');
  }

  [].forEach.call(document.querySelectorAll('[data-gr-open]'),function(b){
    b.addEventListener('click',function(){ open(b.getAttribute('data-gr-open')); });
  });
  if(E.draft) E.draft.addEventListener('click',function(){
    close(); toast('到货单已存草稿 GR-2026-00'+seq+'，未生成入库');
  });
  [].forEach.call(document.querySelectorAll('[data-gr-close]'),function(b){ b.addEventListener('click',close); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && !mask.hidden) close(); });

  if(E.submit) E.submit.addEventListener('click',function(){
    var s=sum(); var c=chk(s.res);
    if(!c.pass){ E.err.textContent='提交校验未通过，请补齐红字项'; return; }
    if(done[cur]){ toast('该订单已登记到货 <b>'+done[cur]+'</b>，不能重复登记；如需更正请在「已验收」页签处理'); return; }
    var grNo='GR-2026-00'+seq, rkNo='RK-2026-00'+(94);
    var good=s.good, bad=s.bad, res=s.res;

    /* 1) 待到货台账 */
    var tr=document.querySelector('#v-12 [data-pane="arrive"] tbody tr');
    if(tr){
      var tds=tr.children;
      var arrTxt=(s.arrN>=s.ordN ? '已到货 '+s.arrN+'/'+s.ordN : '部分到货 '+s.arrN+'/'+s.ordN);
      tds[5].innerHTML='<span class="mini">'+arrTxt+'</span>';
      tds[6].innerHTML='<button class="lk" data-gr-done="1">查看到货</button>';
    }
    /* 2) 页头 meta */
    var meta=document.querySelector('#v-12 .vh-meta');
    if(meta){
      [].forEach.call(meta.querySelectorAll('span'),function(sp){
        if(/待收货\s*\d+\s*单/.test(sp.textContent) && s.arrN>=s.ordN){ sp.textContent='待收货 4 单'; }
      });
    }
    /* 3) 页签计数 */
    var tabArr=document.querySelector('#v-12 .tab[data-tab="arrive"] .cnt');
    var tabAcc=document.querySelector('#v-12 .tab[data-tab="accepted"] .cnt');
    var tabStk=document.querySelector('#v-12 .tab[data-tab="stock"] .cnt');
    if(tabArr && s.arrN>=s.ordN) tabArr.textContent='4';
    if(tabAcc) tabAcc.textContent=String((parseInt(tabAcc.textContent,10)||0)+1);
    if(tabStk && good>0) tabStk.textContent=String((parseInt(tabStk.textContent,10)||0)+1);

    /* 4) 已验收页签插行 */
    var accBody=document.querySelector('#v-12 [data-pane="accepted"] tbody');
    if(accBody){
      var resMap={ok:['合格','badge ok'], part:['部分合格','badge run'], no:['不合格','badge bad']};
      var dealTxt = res==='ok' ? '—' : E.deal.value;
      var stMap = good>0 ? ['待入库','badge run'] : ['退货中','badge bad'];
      var html='<tr><td class="num">'+cur+'</td>'
        +'<td>'+E.title.textContent+' · '+rows[0].name+'</td>'
        +'<td class="num">'+E.date.value+'</td>'
        +'<td><span class="'+resMap[res][1]+'">'+resMap[res][0]+'</span></td>'
        +'<td class="num">'+good+'</td><td class="num">'+bad+'</td>'
        +'<td>'+dealTxt+'</td>'
        +'<td><span class="'+stMap[1]+'">'+stMap[0]+'</span></td></tr>';
      accBody.insertAdjacentHTML('afterbegin',html);
    }
    /* 5) 入库页签插行 */
    var stkBody=document.querySelector('#v-12 [data-pane="stock"] tbody');
    if(stkBody && good>0){
      var html2='<tr><td class="num">'+rkNo+'</td><td class="num">'+cur+'</td><td class="num">PC-2026-0038</td>'
        +'<td>'+E.title.textContent+'</td><td class="num">'+good+'</td>'
        +'<td>'+E.store.value+'</td><td class="num">'+E.date.value+'</td><td>王敏</td>'
        +'<td><span class="badge wait">待确认</span></td></tr>';
      stkBody.insertAdjacentHTML('afterbegin',html2);
    }
    /* 6) 库存台账：按首个品名匹配入库 */
    var stkRows=document.querySelectorAll('#v-12 [data-pane="stock"] .aside tbody tr');
    [].forEach.call(stkRows,function(r){
      var nm=r.children[0].textContent;
      if(nm && (rows[0].name.indexOf(nm)>-1 || nm.indexOf(rows[0].name)>-1)){
        var inCell=r.children[2], balCell=r.children[4];
        inCell.textContent=String((parseInt(inCell.textContent,10)||0)+good);
        balCell.textContent=String((parseInt(balCell.textContent,10)||0)+good);
        balCell.classList.remove('red');
      }
    });

    done[cur]=grNo;
    close();
    toast('已登记到货 <b>'+grNo+'</b> · '+E.title.textContent+' · 本次 '+s.arrN+' 件（合格 '+good+' / 不合格 '+bad+'）'
      +(good>0?' · 入库单 '+rkNo+' 待确认':' · 全部不合格，不生成入库'));
  });

  /* 页头与卡片入口统一绑定 */
  [].forEach.call(document.querySelectorAll('#v-12 .vh-r .btn.pri'),function(b){
    b.addEventListener('click',function(){ open(cur); });
  });
  var _oc=document.getElementById('grOpenCard');
  if(_oc) _oc.addEventListener('click',function(){ open(cur); });

  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-gr-done]');
    if(!b) return;
    var tr=b.closest('tr'), no=tr?tr.children[0].textContent.trim():'';
    toast('订单 '+no+' 已登记到货 '+(done[no]||'')+' · 可在「已验收」页签查看');
  });

  open.__ready=true;
  window.__grOpen=open;
})();

/* ===== v-22 零星采购（#xcMask） ===== */
(function(){
  "use strict";
  var mask=document.getElementById('xcMask'); if(!mask) return;
  var $=function(id){return document.getElementById(id);};
  var CAP=5000, MONCAP=20000, BASE=252000, MONTH=6548, seq=39;
  var BAL={'办公费':21400,'设计外包费':8800,'业务招待费':12000,'项目直接费':46000,'投标费':6000,'招聘费':9400};
  var MONTH_SUP={
    '成都文印耗材有限公司（框架准入）':8340,
    '京东自营（电商平台）':1260,
    '成都快印图文有限公司（未准入）':21600,
    '伊藤洋华堂（未准入）':0,
    '恒达机电工程有限公司（准入）':600,
    '其他 · 手工录入':0
  };
  var rows=[], done=false;
  var E={
    hdNo:$('xcHdNo'), no:$('xcNo'), date:$('xcDate'), person:$('xcPerson'), dept:$('xcDept'), use:$('xcUse'),
    cat:$('xcCat'), subj:$('xcSubj'), sup:$('xcSup'), supTag:$('xcSupTag'), tel:$('xcTel'), recv:$('xcRecv'),
    due:$('xcDue'), pay:$('xcPay'), inv:$('xcInv'),
    body:$('xcBody'), itemCnt:$('xcItemCnt'), addItem:$('xcAddItem'), footAmt:$('xcFootAmt'),
    docs:$('xcDocs'), docCnt:$('xcDocCnt'), memo:$('xcMemo'),
    total:$('xcTotal'), capLeft:$('xcCapLeft'), bal:$('xcBal'), supMonth:$('xcSupMonth'), monthPct:$('xcMonthPct'),
    cap:$('xcCap'), capTag:$('xcCapTag'), convert:$('xcConvert'),
    chkCnt:$('xcChkCnt'), chkList:$('xcChkList'), err:$('xcErr'), submit:$('xcSubmit'), draft:$('xcDraft'),
    toast:$('xcToast'),
    listBody:$('xcListBody'), kpiCnt:$('xcKpiCnt'), kpiAmt:$('xcKpiAmt'), kpiApp:$('xcKpiApp'), kpiPool:$('xcKpiPool'),
    tabCnt:$('xcTabCnt'), meta:$('xcMeta'), pager:$('xcPager')
  };

  function num(v){var n=parseFloat(String(v==null?'':v).replace(/[^\d.]/g,''));return isNaN(n)?0:n;}
  function money(n){return '￥'+Number(Math.round(n)).toLocaleString('en-US');}
  function total(){return rows.reduce(function(s,r){return s+r.qty*r.price;},0);}

  function toast(msg){
    E.toast.innerHTML=msg; E.toast.classList.add('on');
    clearTimeout(toast._t); toast._t=setTimeout(function(){E.toast.classList.remove('on');},4600);
  }
  function go(v){
    var n=document.querySelector('.nav-item[data-view="'+v+'"]');
    if(n) n.click();
  }
  function supState(){
    var s=E.sup.value;
    if(s.indexOf('未准入')>=0) return {ok:false, label:'未准入 · 须说明', cls:'badge wait'};
    if(s.indexOf('框架')>=0) return {ok:true, label:'框架准入', cls:'badge ok'};
    if(s.indexOf('电商')>=0) return {ok:true, label:'电商平台', cls:'badge ok'};
    if(s.indexOf('手工')>=0) return {ok:false, label:'待补准入信息', cls:'badge wait'};
    return {ok:true, label:'已准入', cls:'badge ok'};
  }
  function docsSel(){
    return [].filter.call(E.docs.querySelectorAll('input[type=checkbox]'),function(c){return c.checked;})
             .map(function(c){return c.getAttribute('data-xc-doc');});
  }

  function render(){
    E.body.innerHTML=rows.map(function(r,i){
      return '<tr data-i="'+i+'">'
        +'<td class="num">'+(i+1)+'</td>'
        +'<td><input type="text" data-xc-name="'+i+'" value="'+r.name+'"></td>'
        +'<td><input type="text" data-xc-spec="'+i+'" value="'+r.spec+'"></td>'
        +'<td><input type="text" data-xc-qty="'+i+'" value="'+r.qty+'" style="text-align:right"></td>'
        +'<td><input type="text" data-xc-unit="'+i+'" value="'+r.unit+'"></td>'
        +'<td><input type="text" data-xc-price="'+i+'" value="'+r.price.toLocaleString('en-US')+'" style="text-align:right"></td>'
        +'<td class="num" data-xc-rowamt="'+i+'">'+money(r.qty*r.price)+'</td>'
        +'<td><button class="lk" data-xc-del="'+i+'">×</button></td>'
        +'</tr>';
    }).join('');
    sync();
  }

  function sync(){
    var t=total(), bal=BAL[E.subj.value]||0, st=supState();
    var mon=(MONTH_SUP[E.sup.value]||0)+t;
    E.total.textContent=money(t);
    E.footAmt.textContent=money(t);
    E.itemCnt.textContent=rows.length+' 行 · 合计 '+money(t);
    E.capLeft.textContent=money(Math.max(CAP-t,0));
    E.bal.textContent=money(bal);
    E.supMonth.textContent=money(mon)+' / 20,000';
    E.supMonth.className = mon>MONCAP ? 'red' : '';
    E.monthPct.textContent=(t>0?((t/(MONTH+t))*100).toFixed(1):'0.0')+'%';
    E.supTag.innerHTML='<span class="'+st.cls+'">'+st.label+'</span>';
    var over=t>CAP;
    E.cap.hidden=!over;
    E.convert.hidden=!over;
    E.capTag.textContent = over ? '已超上限 '+money(t-CAP) : '单笔上限 ￥5,000';
    E.capTag.style.color = over ? '#C0392B' : '';
    chk();
  }

  function chk(){
    var t=total(), bal=BAL[E.subj.value]||0, d=docsSel(), st=supState();
    var hasBill=d.filter(function(x){return x!=='支付凭证'&&x!=='比价截图';}).length>0;
    var paid=E.pay.value.indexOf('垫付')>=0;
    var mon=(MONTH_SUP[E.sup.value]||0)+t;
    var list=[
      {t:'申请人 / 部门 / 用途（≥6 字）已填', ok:!!E.person.value.trim() && !!E.dept.value && E.use.value.trim().length>=6},
      {t:'至少 1 行明细且合计 > 0', ok:rows.length>0 && rows.every(function(r){return r.name.trim()!=='' && r.qty>0;}) && t>0},
      {t:'单笔合计 ≤ ￥5,000', ok:t>0 && t<=CAP},
      {t:'预算科目余额充足（'+money(bal)+'）', ok:t<=bal},
      {t:'未准入供应商须填 ≥10 字说明', ok:st.ok || E.memo.value.trim().length>=10},
      {t:'票据齐全（垫付须勾支付凭证）', ok:hasBill && (!paid || d.indexOf('支付凭证')>=0)},
      {t:'同供应商月度累计 ≤ ￥20,000（'+money(mon)+'）', ok:mon<=MONCAP}
    ];
    var ok=list.filter(function(x){return x.ok;}).length;
    E.chkList.innerHTML=list.map(function(x){
      return '<div class="ck'+(x.ok?' ok':'')+'">'+(x.ok?'✓':'·')+' '+x.t+'</div>';
    }).join('');
    E.chkCnt.textContent=ok+' / '+list.length;
    E.chkCnt.style.color = ok===list.length ? 'var(--ok)' : 'var(--bad)';
    E.docCnt.textContent=d.length+' / 5 项';
    return {ok:ok, total:list.length, pass:ok===list.length};
  }

  /* 明细编辑 */
  E.body.addEventListener('input',function(e){
    var t=e.target, i;
    if(t.hasAttribute('data-xc-name')){ i=+t.getAttribute('data-xc-name'); rows[i].name=t.value; }
    else if(t.hasAttribute('data-xc-spec')){ i=+t.getAttribute('data-xc-spec'); rows[i].spec=t.value; }
    else if(t.hasAttribute('data-xc-unit')){ i=+t.getAttribute('data-xc-unit'); rows[i].unit=t.value; }
    else if(t.hasAttribute('data-xc-qty')){ i=+t.getAttribute('data-xc-qty'); rows[i].qty=Math.max(0,parseInt(t.value.replace(/[^\d]/g,''),10)||0); }
    else if(t.hasAttribute('data-xc-price')){ i=+t.getAttribute('data-xc-price'); rows[i].price=Math.max(0,num(t.value)); }
    else return;
    var cell=E.body.querySelector('[data-xc-rowamt="'+i+'"]');
    if(cell) cell.textContent=money(rows[i].qty*rows[i].price);
    sync();
  });
  E.body.addEventListener('click',function(e){
    var b=e.target.closest('[data-xc-del]'); if(!b) return;
    if(rows.length<=1){ toast('至少保留一行明细'); return; }
    rows.splice(+b.getAttribute('data-xc-del'),1); render();
  });
  if(E.addItem) E.addItem.addEventListener('click',function(){
    rows.push({name:'', spec:'', qty:1, unit:'件', price:0});
    render();
    var ins=E.body.querySelectorAll('input[data-xc-name]');
    if(ins.length) ins[ins.length-1].focus();
  });

  if(E.sup) E.sup.addEventListener('change',sync);
  if(E.subj) E.subj.addEventListener('change',sync);
  if(E.pay) E.pay.addEventListener('change',sync);
  if(E.docs) E.docs.addEventListener('change',sync);
  if(E.use) E.use.addEventListener('input',chk);
  if(E.person) E.person.addEventListener('input',chk);
  if(E.memo) E.memo.addEventListener('input',chk);
  if(E.dept) E.dept.addEventListener('change',chk);

  function reset(){
    rows=[{name:'A3 相纸', spec:'297×420 · 200g', qty:2, unit:'包', price:930},
          {name:'装订夹条', spec:'10mm · 100 支/盒', qty:1, unit:'盒', price:45}];
    E.date.value='2026-12-12';
    E.person.value='王敏';
    E.dept.selectedIndex=0;
    E.use.value='打印耗材补充（A3 相纸 2 包）';
    E.cat.selectedIndex=0;
    E.subj.selectedIndex=0;
    E.sup.selectedIndex=0;
    E.tel.value='028-8612 3345 · 李经理';
    E.recv.selectedIndex=0;
    E.due.value='2026-12-15';
    E.pay.selectedIndex=0;
    E.inv.selectedIndex=0;
    E.memo.value='';
    [].forEach.call(E.docs.querySelectorAll('input'),function(c){
      var n=c.getAttribute('data-xc-doc'); c.checked=(n==='发票'||n==='收据');
    });
    E.err.textContent='';
    done=false;
  }

  function open(){
    reset();
    var no='XC-2026-00'+seq;
    E.no.textContent=no; E.hdNo.textContent=no;
    mask.hidden=false; document.body.classList.add('masked');
    render();
  }
  function close(){ mask.hidden=true; document.body.classList.remove('masked'); }

  var trigger=$('xcOpen');
  if(trigger) trigger.addEventListener('click',open);
  [].forEach.call(document.querySelectorAll('[data-xc-close]'),function(b){ b.addEventListener('click',close); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && !mask.hidden) close(); });

  if(E.draft) E.draft.addEventListener('click',function(){
    close(); toast('零星采购单已存草稿 <b>XC-2026-00'+seq+'</b>，未占用单号、未进入台账');
  });
  if(E.convert) E.convert.addEventListener('click',function(){
    close();
    toast('已转普通采购：请按询价发起（单笔超 ￥5,000 不得走零星通道）');
    go('v-03');
  });

  if(E.submit) E.submit.addEventListener('click',function(){
    var c=chk();
    if(!c.pass){ E.err.textContent='提交校验未通过，请补齐红字项'; return; }
    if(done){ toast('本单已提交，不能重复提交'); return; }
    var t=total(), ono='XC-2026-00'+seq, st=supState();
    var supShort=E.sup.value.replace(/（.*?）/g,'');
    var tr=document.createElement('tr');
    var invTxt=E.inv.value.replace('增值税','').replace('发票','');
    tr.innerHTML='<td class="num">'+ono+'<div class="mini">'+E.date.value+'</div></td>'
      +'<td>'+E.dept.value+'</td>'
      +'<td>'+E.use.value.trim()+'</td><td>'+E.cat.value+'</td>'
      +'<td>'+supShort+(st.ok?'':'<div class="mini">未准入</div>')+'</td>'
      +'<td class="money b">'+money(t)+'</td><td>'+E.subj.value+'</td>'
      +'<td>'+E.pay.value.replace('报销','')+'<div class="mini">'+invTxt+'</div></td>'
      +'<td><span class="badge wait">审批中</span></td>'
      +'<td><button class="lk" data-xc-view="'+ono+'">查看</button></td>';
    E.listBody.insertBefore(tr,E.listBody.firstChild);

    var kc=(parseInt(E.kpiCnt.textContent,10)||8)+1;
    var ka=(parseInt(E.kpiAmt.textContent.replace(/[^\d]/g,''),10)||MONTH)+t;
    E.kpiCnt.textContent=kc;
    E.kpiAmt.textContent=money(ka);
    E.tabCnt.textContent=kc;
    var ap=parseInt(E.kpiApp.textContent,10)||1;
    E.kpiApp.innerHTML=(ap+1)+' <small>单</small>';
    E.meta.textContent='本月 '+kc+' 单 · '+money(ka)+' · 占采购额 '+(ka/BASE*100).toFixed(1)+'%';
    if(E.pager) E.pager.textContent='共 '+kc+' 张零星采购单 · 待归集 4 张 · 本月合计 '+money(ka);

    done=true;
    seq+=1;
    close();
    toast('已提交零星采购 <b>'+ono+'</b> · '+E.use.value.trim()+' · '+money(t)+' · 部门负责人一级审批（免合同，不占合同台账与订单号）');
  });

  /* 台账行查看 / 拆单监控操作 */
  document.addEventListener('click',function(e){
    var v=e.target.closest('[data-xc-view]');
    if(v){
      var no=v.getAttribute('data-xc-view');
      toast(no+' · 免合同单据：审批通过后进入月度归集，不经合同台账与采购订单');
      return;
    }
    var cv=e.target.closest('[data-xc-conv]');
    if(cv){ toast('已转普通采购：请在询价比价与定标（v-08）按 ≥3 家询价发起'); go('v-08'); }
  });
  var poolMake=$('xcPoolMake');
  if(poolMake) poolMake.addEventListener('click',function(){
    var td=poolMake.closest('tr'), cnt=td.children[2].textContent, amt=td.children[3].textContent;
    td.children[5].innerHTML='<span class="badge run">已生成</span>';
    td.children[6].textContent='GJ-2026-1209';
    poolMake.textContent='查看'; poolMake.removeAttribute('id');
    toast('已生成归集单 <b>HJ-2026-12</b> · '+cnt+' 单 · '+amt+' · 付款单 GJ-2026-1209 已推送付款管理（v-15），单据已锁定');
  });

  /* v-03 采购方式联动提示 */
  var md=document.getElementById('xcMode'), mh=document.getElementById('xcModeHint');
  if(md && mh){
    md.addEventListener('change',function(){
      var on=md.value.indexOf('零星')>=0;
      mh.hidden=!on;
      if(on) toast('零星采购免询价与合同，单笔 ≤￥5,000，提交后生成 XC-2026-00xx');
    });
  }
})();


/* 付款管理 · 发票页签（原 v-14 发票与结算匹配并入本模块第 2 个页签） */
(function(){
  var v15=document.getElementById('v-15'); if(!v15)return;
  var pay=document.getElementById('pmKpiPay'), invK=document.getElementById('pmKpiInv');
  var body=document.getElementById('invBody'), tst=document.getElementById('invToast'), tt;
  function toast(m){ if(!tst)return; tst.innerHTML=m; tst.classList.add('on'); clearTimeout(tt); tt=setTimeout(function(){tst.classList.remove('on');},3000); }
  function num(s){ return parseFloat(String(s||'').replace(/[￥,\s]/g,''))||0; }
  function money(n){ return '￥'+Math.round(n).toLocaleString('en-US'); }
  function syncKpi(){
    var a=v15.querySelector('.tabgroup > .tabs > .tab.active');
    var k=a?a.getAttribute('data-tab'):'t1';
    if(pay)pay.style.display=(k==='inv')?'none':'';
    if(invK)invK.style.display=(k==='inv')?'':'none';
  }
  function recalc(){
    if(!body)return;
    var w=0,wa=0,d=0,o=0,oa=0,n=0;
    [].forEach.call(body.querySelectorAll('tr'),function(tr){
      var st=tr.querySelector('td:nth-child(10) .badge');
      var amt=num(tr.querySelector('td:nth-child(5)').textContent);
      n++;
      if(!st)return;
      var s=st.textContent;
      if(s.indexOf('待匹配')>=0){w++;wa+=amt;}
      else if(s.indexOf('差异')>=0){d++;}
      else if(s.indexOf('已匹配')>=0){o++;oa+=amt;}
    });
    var set=function(id,v){var e=document.getElementById(id); if(e)e.textContent=v;};
    set('pmInvWait',w);
    set('invWaitCnt',w+' 张 · '+money(wa));
    set('invDiffNum',d);
    set('invOkCnt',o+' 张 · '+money(oa));
    set('invPager','共 '+n+' 张 · 待匹配 '+w+' · 差异 '+d);
    var k3=document.getElementById('pmInvWaitAmt');
    if(k3)k3.textContent='货物 / 服务 · '+money(wa);
  }
  var g=v15.querySelector('.tabgroup');
  if(g)g.addEventListener('click',function(e){ if(e.target.closest('.tab'))syncKpi(); });
  if(body)body.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b)return;
    var tr=b.closest('tr'); if(!tr)return;
    var no=tr.querySelector('td:nth-child(1)').textContent.trim();
    if(b.hasAttribute('data-inv-go')){
      var amt=num(tr.querySelector('td:nth-child(5)').textContent);
      var t1=v15.querySelector('.tabgroup > .tabs > .tab[data-tab="t1"]');
      if(t1)t1.click();
      syncKpi();
      toast('<b>'+no+'</b> 已转付款申请 '+money(amt)+' · 单号 FK-2026-0427 · 已进入「付款申请」页签，发票号自动带入');
      return;
    }
    if(b.hasAttribute('data-inv-match')){
      tr.querySelector('td:nth-child(7)').innerHTML='<span class="diff0">￥0</span>';
      tr.querySelector('td:nth-child(10)').innerHTML='<span class="badge ok">已匹配</span>';
      tr.querySelector('td:nth-child(11)').innerHTML='<button class="lk" data-inv-go="'+no+'">转付款</button>';
      tr.classList.remove('sel');
      recalc();
      toast('<b>'+no+'</b> 匹配通过 · 订单 / 验收 / 发票三方一致，差异 ￥0，可转付款');
      return;
    }
    if(b.hasAttribute('data-inv-diff')){
      toast('<b>'+no+'</b> 差异需人工处理：可要求供应商重开票，或按验收金额付款（部门负责人审批，差额在结算调整留痕）');
    }
  });
  syncKpi(); recalc();
})();

/* 采购工作台 v2.10：角色视角 / 待办中心 / 流程导航 / 单据筛选 */
(function(){
  var v=document.getElementById('v-01'); if(!v)return;
  var CATS=['审批','执行','异常','到期'];
  var ROLES={
    buyer:{who:'采购专员 王敏 · 行政管理部',name:'王敏',label:'采购专员',
      sc:[['v-03',null,null,'doc','新建采购需求','需求申请'],['v-08','rfOpen','quote','发起询价','询价单'],['v-09','ctOpen','contract','新建合同','合同起草'],
          ['v-11','poOpen','truck','订单 / 派工','货物 / 服务'],['v-22','xcOpen','bag','零星采购','单笔 ≤ ￥5,000'],['v-15','pmOpen','pay','付款申请','付款管理']]},
    manager:{who:'采购经理 赵磊 · 采购管理部',name:'赵磊',label:'采购经理',
      sc:[['v-09','ctOpen','contract','新建合同','合同起草'],['v-11','poOpen','truck','订单 / 派工','货物 / 服务'],['v-08','rfOpen','quote','发起询价','询价单'],
          ['v-15','pmOpen','pay','付款申请','付款管理'],['v-21','slOpen','settle','新建结算单','采购结算'],['v-22','xcOpen','bag','零星采购','部门审批']]},
    finance:{who:'会计 李静 · 财务部',name:'李静',label:'财务',
      sc:[['v-15','pmOpen','pay','付款申请','付款管理'],[ 'v-15',null,'peOpen','pay','付款登记','登记即记账'],['v-15','inv',null,'receipt','发票匹配','待匹配 3 张'],
          ['v-21','slOpen','settle','新建结算单','采购结算'],['v-22','t2',null,'settle','零星归集','月度归集 4 单'],['v-15','t3',null,'list','供应商对账','对账 5 家']]},
    dept:{who:'部门负责人 周航 · 建筑设计一所',name:'周航',label:'需求部门',
      sc:[['v-03',null,null,'doc','新建采购需求','需求申请'],['v-22','xcOpen','bag','零星采购','单笔 ≤ ￥5,000'],['v-12','grOpen','truck','登记到货','到货验收'],
          ['v-12',null,null,'check','到货验收','待验收 4 单'],['v-13',null,null,'check','服务确认','待确认 2 单'],['v-02',null,null,'list','采购台账','全流程单据']]}
  };
  /* 统一为 {v, tab, open, icon, t, s}：5 段 = 无页签；6 段 = 含页签 */
  function sc(a){ if(a.length===5){ return {v:a[0],tab:null,open:a[1],icon:a[2],t:a[3],s:a[4]}; } return {v:a[0],tab:a[1]||null,open:a[2]||null,icon:a[3],t:a[4],s:a[5]||''}; }
  var ICONS={
    doc:'M4 2.5h6l3 3v8H4zM10 2.5v3h3M6 8h5M6 10.5h4',
    quote:'M2.5 4h11M4 4v8.5h8V4M6 7h4M6 9.5h2.5',
    contract:'M3.5 2.5h9v11h-9zM6 5.5h4M6 8h4M6 10.5h2',
    truck:'M2 5h7v5H2zM9 7h3l2 2v1H9zM5 11.5a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6zM11.5 11.5a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6z',
    bag:'M5 5.5V4a3 3 0 0 1 6 0v1.5M3 5.5h10l-.8 8H3.8zM6.3 8.5v.5M9.7 8.5v.5',
    pay:'M2.5 4.5h11v7h-11zM2.5 7h11M5 9.8h2',
    receipt:'M3.5 2.5h9v11l-1.5-1-1.5 1-1.5-1-1.5 1-1.5-1-1.5 1zM6 5.5h4M6 8h4',
    settle:'M3 12.5h10M5 12.5V8M8 12.5V5M11 12.5V6.5M2.5 3.5h11',
    list:'M4 4h9M4 6.5h9M4 9h9M4 11.5h6',
    check:'M3 8.5l3 3 7-7'
  };
  var T=[
    {c:'审批',t:'待审批需求 3 单',d:'PR-2026-0091 结构计算工作站 ￥55,200 · 结构设计二所',due:'今日',view:'v-04',r:['buyer','manager']},
    {c:'审批',t:'待签署合同 2 份',d:'PC-2026-0042 审图软件年度授权 ￥81,500 · 待用印',due:'今日',view:'v-09',r:['buyer','manager']},
    {c:'审批',t:'待定标询价 1 单',d:'XJ-2026-0021 审图软件授权 · 已满足 ≥3 家报价',due:'2 天内',view:'v-08',r:['buyer','manager']},
    {c:'审批',t:'零星采购待部门审批 1 单',d:'XC-2026-0038 打印耗材补充 ￥1,860 · 行政管理部',due:'今日',view:'v-22',r:['manager','dept']},
    {c:'审批',t:'结算单审批中 2 单',d:'JS-2026-0009 ￥8,500 等 · 合计 ￥35,666',due:'3 天内',view:'v-21',r:['manager']},
    {c:'审批',t:'付款申请待审批 2 笔',d:'FK-2026-0422 ￥27,166 · FK-2026-0423 ￥88,334',due:'今日',view:'v-15',tab:'t1',r:['manager']},
    {c:'审批',t:'采购计划待批准 1 份',d:'2027 年度采购计划 ￥830,000 · 7 个预算科目',due:'本周',view:'v-05',r:['manager']},
    {c:'审批',t:'我的需求审批中 2 单',d:'PR-2026-0091 结构计算工作站 · PR-2026-0093 BIM 协同平台',due:'2 天内',view:'v-04',r:['dept']},
    {c:'执行',t:'发票待匹配 3 张',d:'合计 ￥41,386 · FP-2026-1203 / 1205 / 1209',due:'今日',view:'v-15',tab:'inv',r:['buyer','finance']},
    {c:'执行',t:'待服务确认 2 单',d:'QR-2026-0012 精工设备 Q4 ￥9,000 · QR-2026-0011',due:'今日',view:'v-13',r:['buyer','dept']},
    {c:'执行',t:'到货待登记 1 单',d:'PO-2026-0127 第 1 批 · 预约今天 10:00',due:'今日',view:'v-12',r:['buyer','dept']},
    {c:'执行',t:'可结算依据 3 条',d:'JS-2026-0012 等 · 合计 ￥50,650',due:'本周',view:'v-21',tab:'t2',r:['buyer','finance']},
    {c:'执行',t:'待验收 4 单',d:'PO-2026-0129 工作台 · 其中验收不合格 1',due:'3 天内',view:'v-12',r:['dept']},
    {c:'执行',t:'付款待执行 1 笔',d:'FK-2026-0421 ￥8,500 · 登记即记账',due:'今日',view:'v-15',tab:'t2',r:['finance']},
    {c:'执行',t:'零星采购待归集 4 单',d:'￥2,248 · 归集日 12-25 · 生成一张付款单',due:'12-25',view:'v-22',tabText:'归集',r:['finance']},
    {c:'异常',t:'逾期未到 2 单',d:'PO-2026-0125 进纸辊组件 2 套 ￥8,400 · 最长逾期 8 天',due:'逾期 8 天',red:1,view:'v-11',r:['buyer','manager']},
    {c:'异常',t:'发票差异 2 张',d:'FP-2026-1202 +￥200 超容差 · FP-2026-1204 －￥100',due:'待处理',red:1,view:'v-15',tab:'inv',r:['buyer','finance']},
    {c:'异常',t:'服务异常整改中 1 单',d:'YC-2026-0010 绿植养护 · 整改中',due:'待处理',red:1,view:'v-16',r:['buyer','manager']},
    {c:'异常',t:'退货处理中 2 单',d:'TH-2026-0012 待退款 ￥8,400 · TH-2026-0010 换货',due:'待处理',red:1,view:'v-16',r:['buyer']},
    {c:'到期',t:'逾期应付 1 笔',d:'FK-2026-0421 ￥8,500 · 精工设备服务部',due:'逾期 2 天',red:1,view:'v-15',tab:'t1',r:['buyer','finance','manager']},
    {c:'到期',t:'供应商待年审 5 家',d:'最近到期 2026-12-05 · 评级与年审页签',due:'已到期',red:1,view:'v-07',tabText:'年审',r:['buyer','manager']}
  ];
  T.forEach(function(x,i){x.id=i;});
  var later={buyer:{},manager:{},finance:{},dept:{}};
  var role='buyer',filter='all',kind='all',q='';
  var $=function(s){return v.querySelector(s);};
  var toastEl=document.getElementById('wbToast'),tt;
  if(!toastEl){toastEl=document.createElement('div');toastEl.className='pl-toast';toastEl.id='wbToast';document.body.appendChild(toastEl);}
  function toast(m){toastEl.innerHTML=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toastEl.classList.remove('on');},2600);}
  function pad(n){return n<10?'0'+n:''+n;}
  function stamp(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes());}
  function initClock(){
    var d=new Date(),w='日一二三四五六'.charAt(d.getDay());
    var set=function(id,x){var e=document.getElementById(id);if(e)e.textContent=x;};
    set('wbToday',d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' 星期'+w);
    set('wbStamp',stamp());
    var h=d.getHours();set('wbHello',(h<12?'早上好':h<18?'下午好':'晚上好')+'，'+ROLES[role].name);
  }
  function nav(o){
    if(typeof show==='function')show(o.view);
    else{var n=document.querySelector('.nav-item[data-view="'+o.view+'"]');if(n)n.click();}
    if(o.tab||o.tabText){
      var b=null;
      if(o.tab)b=document.querySelector('#'+o.view+' .tab[data-tab="'+o.tab+'"]');
      if(!b&&o.tabText){b=[].filter.call(document.querySelectorAll('#'+o.view+' .tab'),function(x){return x.textContent.indexOf(o.tabText)>=0;})[0];}
      if(b)b.click();
    }
    if(o.open){var e=document.getElementById(o.open);if(e)e.click();}
  }
  function list(){
    var a=T.filter(function(x){return x.r.indexOf(role)>=0&&!later[role][x.id];});
    if(filter!=='all')a=a.filter(function(x){return x.c===filter;});
    return a.slice().sort(function(p,q){return (q.red||0)-(p.red||0);});
  }
  function render(){
    var all=T.filter(function(x){return x.r.indexOf(role)>=0&&!later[role][x.id];});
    var cnt={},br=[];
    CATS.forEach(function(c){cnt[c]=all.filter(function(x){return x.c===c;}).length;if(cnt[c])br.push(c+' '+cnt[c]);});
    var set=function(id,x){var e=document.getElementById(id);if(e)e.textContent=x;};
    set('wbTodoCnt',all.length);set('wbTodoBreak',br.join(' · ')||'暂无待办');
    set('wbTodoSum','共 '+all.length+' 项 · 按紧急度排序 · 红色为逾期或异常');
    v.querySelectorAll('[data-fc]').forEach(function(e){e.textContent=e.getAttribute('data-fc')==='all'?all.length:cnt[e.getAttribute('data-fc')];});
    var a=list(),h='';
    a.forEach(function(x){
      h+='<div class="wb-tr'+(x.red?' red':'')+'" data-ti="'+x.id+'"><span class="wb-cat c-'+x.c+'">'+x.c+'</span><div class="wb-tt"><b>'+x.t+'</b><span>'+x.d+'</span></div><span class="wb-due">'+x.due+'</span><button class="btn sm" data-go>去处理</button><button class="wb-later" data-later title="本次稍后处理">稍后</button></div>';
    });
    $('#wbTodoBody').innerHTML=h||'<div class="wb-empty">该分类下暂无待办</div>';
    v.querySelectorAll('[data-ps]').forEach(function(b){
      var n=all.filter(function(x){return x.view===b.getAttribute('data-ps');}).length;
      b.textContent='待我 '+n;b.classList.toggle('on',n>0);
    });
  }
  function shortcuts(){
    var R=ROLES[role],h='';
    R.sc.forEach(function(a,i){
      var o=sc(a),s=o.s||'';
      h+='<button class="wb-sc-it" data-si="'+i+'"><span class="wb-sc-i"><svg viewBox="0 0 16 16"><path d="'+ICONS[o.icon]+'"/></svg></span><span class="wb-sc-t">'+o.t+'</span>'+(s?'<span class="wb-sc-s">'+s+'</span>':'')+'</button>';
    });
    $('#wbShortcuts').innerHTML=h;
    $('#wbShortcuts').onclick=function(e){var b=e.target.closest('[data-si]');if(!b)return;nav(function(o){return {view:o.v,tab:o.tab,open:o.open};}(sc(ROLES[role].sc[+b.getAttribute('data-si')])));};
    var scRole=document.getElementById('wbScRole');if(scRole)scRole.textContent=R.label;
  }
  function setRole(r){
    role=r;v.setAttribute('data-role',r);filter='all';
    var R=ROLES[r],who=document.getElementById('wbWho');if(who)who.textContent=R.who;
    v.querySelectorAll('#wbRoleSeg button').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-role')===r);});
    v.querySelectorAll('#wbFilter .chip').forEach(function(b){b.classList.toggle('on',b.getAttribute('data-f')==='all');});
    shortcuts();render();initClock();
  }
  function amt(tr){var m=tr.querySelectorAll('td')[5].textContent.match(/￥([\d,]+)/);return m?parseInt(m[1].replace(/,/g,''),10):0;}
  function money(n){return '￥'+n.toLocaleString('en-US');}
  function applyDocs(){
    var n=0,g=0,s=0,ga=0,sa=0;
    v.querySelectorAll('[data-wb-doc]').forEach(function(tr){
      var ok=(kind==='all'||tr.getAttribute('data-kind')===kind)&&(!q||tr.textContent.indexOf(q)>=0);
      tr.hidden=!ok;
      if(ok){n++;var a=amt(tr);if(tr.getAttribute('data-kind')==='goods'){g++;ga+=a;}else{s++;sa+=a;}}
    });
    var set=function(id,x){var e=document.getElementById(id);if(e)e.textContent=x;};
    set('wbDocSum','当前 '+n+' 单');set('wbDocAmt',money(ga+sa));
    set('wbDocMix',n?(g?'货物类 '+money(ga):'')+(g&&s?' · ':'')+(s?'服务类 '+money(sa):''):'无匹配单据，试试清空搜索或切换类型');
    set('wbDocPager','共 32 单 · 当前显示 '+n+' 单'+(q?' · 关键词「'+q+'」':''));
    var emp=document.getElementById('wbDocEmpty');if(emp)emp.hidden=n>0;
    var cx=document.getElementById('wbSearchClear');if(cx)cx.hidden=!q;
  }
  /* 事件 */
  v.querySelectorAll('#wbRoleSeg button').forEach(function(b){b.addEventListener('click',function(){if(role!==b.getAttribute('data-role')){setRole(b.getAttribute('data-role'));toast('已切换为「'+ROLES[role].label+'」视角 · 待我处理 '+T.filter(function(x){return x.r.indexOf(role)>=0&&!later[role][x.id];}).length+' 项');}});});
  v.querySelectorAll('#wbFilter .chip').forEach(function(b){b.addEventListener('click',function(){filter=b.getAttribute('data-f');v.querySelectorAll('#wbFilter .chip').forEach(function(x){x.classList.toggle('on',x===b);});render();});});
  $('#wbTodoBody').addEventListener('click',function(e){
    var tr=e.target.closest('[data-ti]');if(!tr)return;var x=T[+tr.getAttribute('data-ti')];
    if(e.target.hasAttribute('data-later')){later[role][x.id]=1;render();toast('「'+x.t+'」已稍后处理 · 刷新页面后恢复');return;}
    var b=e.target.closest('[data-go]');if(b)nav(x);
  });
  v.querySelectorAll('[data-go]').forEach(function(b){b.addEventListener('click',function(){nav({view:b.getAttribute('data-go'),tab:b.getAttribute('data-tab'),tabText:b.getAttribute('data-tabtext')});});});
  var kpi=document.getElementById('wbKpiTodo');if(kpi)kpi.addEventListener('click',function(){var c=$('#wbFilter');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});});
  var seg=$('#wbDocSeg');seg.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;kind=b.getAttribute('data-k');seg.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b);});applyDocs();});
  var inp=document.getElementById('wbSearch');inp.addEventListener('input',function(){q=inp.value.trim();applyDocs();});
  document.getElementById('wbSearchClear').addEventListener('click',function(){inp.value='';q='';applyDocs();inp.focus();});
  var bud=$('#wbBudSeg');bud.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var k=b.getAttribute('data-b');bud.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b);});$('#wbBudDept').hidden=(k!=='dept');$('#wbBudSubj').hidden=(k!=='subj');});
  document.getElementById('wbRefresh').addEventListener('click',function(){var s=document.getElementById('wbStamp');s.textContent=stamp();toast('已刷新 · 数据截至 '+s.textContent);});
  var tb=document.getElementById('wbDocBody'),er=document.createElement('tr');er.id='wbDocEmpty';er.hidden=true;er.innerHTML='<td colspan="10" class="wb-empty">无匹配单据</td>';tb.appendChild(er);
  shortcuts();render();applyDocs();initClock();
})();
