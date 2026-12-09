/* 原型交互脚本（参考实现，转框架时改造为状态与事件）；含 v-19 分类树逐级展开/收起、目录下拉带出、金额合计联动 */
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
})();
