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
