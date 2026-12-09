/* 交互真相：由 采购管理-高保真原型.html 唯一 <script> 原样抽出（v1.4 口径），禁止修改 */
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

  /* 付款确认 → 回填记账凭证（只读引用） */
  var payBtn=document.getElementById('payConfirm');
  if(payBtn){
    payBtn.addEventListener('click',function(){
      var v=document.getElementById('payVoucher'),d=document.getElementById('payDone');
      if(v)v.hidden=false;
      if(d)d.hidden=false;
      payBtn.disabled=true;
      payBtn.textContent='已登记';
    });
  }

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
  /* 新增目录条目：弹窗 + 三级分类联动 + 编码预览 + 提交进「新增与变更申请」 */
  var niMask=document.getElementById('niMask');
  if(niMask){
    var CAT={
      WL:[['01','办公设备',[['02','计算机设备'],['03','机房设施'],['04','设备配件']]],
          ['02','办公耗材',[['01','纸张耗材'],['02','打印耗材'],['03','文具用品']]],
          ['03','办公家具',[]],
          ['04','劳保用品',[]]],
      FW:[['01','设备维保',[['01','办公设备维保'],['02','机电空调维保']]],
          ['02','软件与信息服务',[]],
          ['03','后勤服务',[]],
          ['04','专业咨询',[]]]
    };
    var SUM={ 'WL-01-02':'022','WL-01-03':'013','WL-01-04':'017','WL-02-01':'015','WL-02-02':'018','WL-02-03':'008','WL-03':'017','WL-04':'013',
              'FW-01-01':'009','FW-01-02':'007','FW-02':'013','FW-03':'011','FW-04':'009' };
    var niKind=document.getElementById('niKind'), niL1=document.getElementById('niL1'), niL2=document.getElementById('niL2'),
        niName=document.getElementById('niName'), niSpec=document.getElementById('niSpec'), niUnit=document.getElementById('niUnit'),
        niPrice=document.getElementById('niPrice'), niBudget=document.getElementById('niBudget'), niAsset=document.getElementById('niAsset'),
        niCode=document.getElementById('niCode'), niMemo=document.getElementById('niMemo'), niErr=document.getElementById('niErr'),
        niSeq=0, clSeq=22;

    function fillL1(){
      var g=CAT[niKind.value]; niL1.innerHTML='';
      g.forEach(function(it){ niL1.innerHTML+='<option value="'+it[0]+'">'+it[0]+' '+it[1]+'</option>'; });
      /* 默认预算科目随大类：货物类=设备购置费，服务类=服务类科目 */
      var kd=niKind.value, bopts=niBudget.querySelectorAll('option'), shown=0;
      for(var i=0;i<bopts.length;i++){
        var ok=bopts[i].getAttribute('data-k')===kd;
        bopts[i].hidden=!ok; bopts[i].disabled=!ok;
        if(ok&&!shown){ shown=1; niBudget.value=bopts[i].value; }
      }
      fillL2();
    }
    function fillL2(){
      var g=CAT[niKind.value], l1=null;
      g.forEach(function(it){ if(it[0]===niL1.value) l1=it; });
      niL2.innerHTML='';
      if(!l1||!l1[2].length){ niL2.innerHTML+='<option value="--">（该一级分类下不再分级）</option>'; }
      else { l1[2].forEach(function(it){ niL2.innerHTML+='<option value="'+it[0]+'">'+it[0]+' '+it[1]+'</option>'; }); }
      updateCode();

      /* 资产登记默认随分类：计算机设备 / 机房设施 / 设备配件 / 办公家具 需登记 */
      var akey=niKind.value+'-'+niL1.value+(niL2.value==='--'?'':'-'+niL2.value);
      niAsset.classList.toggle('on',['WL-01-02','WL-01-03','WL-01-04','WL-03'].indexOf(akey)>=0);
    }
   function updateCode(){
      var key=niKind.value+'-'+niL1.value+(niL2.value==='--'?'':'-'+niL2.value);
      var base=SUM[key]||'001';
      var n=parseInt(base,10)+niSeq;
      niCode.textContent=key+'-'+String(n).padStart(3,'0');
    }
    niKind.addEventListener('change',function(){ niSeq=0; fillL1(); });
    niL1.addEventListener('change',fillL2);
    niL2.addEventListener('change',updateCode);
    niAsset.addEventListener('click',function(){ niAsset.classList.toggle('on'); });

    /* 年用量单位随计量单位（一次性绑定） */
    niUnit.addEventListener('change',function(){
      var qu=document.getElementById('niQtyU');
      if(qu) qu.textContent=(niUnit.value||'件')+' / 年';
    });

    var niOpenBtn=document.getElementById('niOpen');
    if(niOpenBtn) niOpenBtn.addEventListener('click',function(){ niOpen(); });

    function niOpen(){
      niErr.textContent='';
      if(niMask.hidden){
        niMask.hidden=false; document.body.classList.add('masked');
        fillL1();
      }
    }
    function niClose(){ niMask.hidden=true; document.body.classList.remove('masked'); }

    [].forEach.call(document.querySelectorAll('[data-ni-close]'),function(b){ b.addEventListener('click',niClose); });
    niMask.addEventListener('click',function(e){ if(e.target===niMask) niClose(); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!niMask.hidden) niClose(); });

    var niTbl=document.querySelector('#v-19 .pane[data-pane="c2"] table tbody');
    document.getElementById('niSubmit').addEventListener('click',function(){
      var name=niName.value.trim(), spec=niSpec.value.trim(), price=parseFloat(niPrice.value);
      if(!name){ niErr.textContent='请填写条目名称'; niName.focus(); return; }
      if(!spec){ niErr.textContent='请填写规格型号'; niSpec.focus(); return; }
      if(!(price>0)){ niErr.textContent='请填写大于 0 的参考单价'; niPrice.focus(); return; }
      var no='CL-2026-'+String(clSeq++).padStart(4,'0');
      var money='￥'+price.toLocaleString('en-US');
      var tr=document.createElement('tr');
      tr.className='rownew';
      tr.innerHTML='<td class="td-code">'+no+'</td><td><span class="tag">新增</span></td><td>'+name+'</td>'+
        '<td class="voc mini">'+spec+' / '+money+'</td><td class="voc">行政管理部</td><td>王敏</td>'+
        '<td><span class="badge wait">待审批</span></td><td><button class="lk">处理</button></td>';
      if(niTbl) niTbl.insertBefore(tr,niTbl.firstElementChild);
      var hd=document.querySelector('#v-19 .pane[data-pane="c2"] .card-hd .hd-r');
      if(hd){ var m=hd.textContent.match(/\d+/); if(m){ hd.textContent='待审 '+(parseInt(m[0],10)+1); } }
      niSeq++;
      niName.value=''; niSpec.value=''; niPrice.value=''; niMemo.value=''; niErr.textContent='';
      /* 右侧面板切到新单：对比表转为「新增」口径，审批流回到采购主管审核 */
      var paneC2=document.querySelector('#v-19 .pane[data-pane="c2"]');
      var cmpT=paneC2.querySelector('table.tbl.cmp tbody');
      if(cmpT){
        var memo=niMemo.value.trim()||'新增目录条目，用于日常采购选用';
        var rows=[['条目名称','—（新增）',name],['规格型号','—（新增）',spec],['参考单价','—（新增）',money],
                  ['默认预算科目','—（新增）',niBudget.value],['生效方式','',memo+'；发布后新单据生效，历史单据按原快照保留']];
        cmpT.innerHTML=rows.map(function(r,i){
          return i===4 ? '<tr><td>'+r[0]+'</td><td colspan="2" class="diff0">'+r[2]+'</td></tr>'
                       : '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td class="diff">'+r[2]+'</td></tr>';
        }).join('');
        var cmpR=cmpT.closest('.card').querySelector('.card-hd .hd-r');
        if(cmpR) cmpR.textContent=no+' · '+name+' · 新增';
      }
      var tl=paneC2.querySelector('.aside .tl');
      if(tl){
        tl.innerHTML='<div class="tl-it done"><span class="tl-dot"></span><div class="tl-t">提交申请</div><div class="tl-m">王敏 · 2026-12-09 10:20</div></div>'+
          '<div class="tl-it cur"><span class="tl-dot"></span><div class="tl-t">采购主管审核</div><div class="tl-m">待处理 · 赵敏</div></div>'+
          '<div class="tl-it wait"><span class="tl-dot"></span><div class="tl-t">系统管理员发布</div><div class="tl-m">审核通过后发布入目录</div></div>'+
          '<div class="tl-it wait"><span class="tl-dot"></span><div class="tl-t">生效</div><div class="tl-m">新单据可选，历史单据不变</div></div>';
        var tlR=paneC2.querySelector('.aside .card-hd .hd-r');
        if(tlR) tlR.textContent=no;
      }
      niClose();
      var tab=document.querySelector('#v-19 .tab[data-tab="c2"]');
      if(tab) tab.click();
    });
  }

})();