import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Icon,
  Delta,
  Sparkline,
  AreaChart,
  RangeBar,
  StatusBadge,
  SymTag,
  Select,
  ToastHost,
} from '../components/ui.jsx';
import {
  INSTRUMENTS,
  BY_SYM,
  INDICES,
  MARKET_BREADTH,
  MARKET_AGG,
  HOLDINGS,
  PORTFOLIO_SUMMARY,
  SEED_ORDERS,
  NEWS,
  TICKER,
  USER,
  FMT,
  genTicks,
  genDepth,
  makeOrder,
  SETTLEMENT,
  FUND_METHODS,
  LINKED_BANK,
  FUND_TXNS,
  FIRM,
  STATEMENT,
  TAX_CERT,
  IPOS,
  IPO_APPLICATIONS,
} from '../data/marketData.js';

/* ============================================================
   IPO SUBSCRIPTION — list · detail · apply · my applications
   Ported from the mobile app, laid out for web.
   ============================================================ */

function ipoBadge(status){
  if (status==='Open') return 'green';
  if (status==='Upcoming') return 'blue';
  return 'grey';
}
function IpoLogo({ ipo, size=44 }) {
  return React.createElement('div', { style:{ width:size, height:size, borderRadius:11, flex:'none', display:'grid', placeItems:'center',
    background:ipo.logoColor, color:'#fff', fontWeight:700, fontSize:size*0.36, letterSpacing:'0.02em' } }, ipo.tag);
}

/* ---------- IPO hub: Open IPOs + My Applications ---------- */
function IpoScreen({ nav, params, ipoApps }) {
  const [tab, setTab] = useState(params.tab === 'apps' ? 'apps' : 'open');
  const ipos = IPOS;
  const open = ipos.filter(i=>i.status==='Open');
  const upcoming = ipos.filter(i=>i.status==='Upcoming');
  const closed = ipos.filter(i=>i.status==='Closed');

  return React.createElement('div', { className:'page', style:{ maxWidth:1180 } },
    React.createElement('div', { className:'page-head' },
      React.createElement('div', null,
        React.createElement('div',{className:'page-title'},'IPO Subscription'),
        React.createElement('div',{className:'page-sub'},'New share offerings on DSE · account ',React.createElement('span',{className:'mono'},USER.id))),
      React.createElement('div',{className:'spacer'}),
      React.createElement('div',{className:'tabs'},
        React.createElement('button',{className:'tab'+(tab==='open'?' active':''),onClick:()=>setTab('open')},'Open IPOs'),
        React.createElement('button',{className:'tab'+(tab==='apps'?' active':''),onClick:()=>setTab('apps')},'My Applications'+(ipoApps.length?' ('+ipoApps.length+')':'')))
    ),

    tab==='open' ? React.createElement('div',null,
      React.createElement('div',{className:'panel',style:{display:'flex',gap:12,alignItems:'center',padding:'13px 16px',marginBottom:16,background:'var(--panel-2)'}},
        React.createElement(Icon,{name:'info',size:18,style:{color:'var(--accent-2)',flex:'none'}}),
        React.createElement('div',{style:{fontSize:12.5,color:'var(--text-dim)',lineHeight:1.45}},
          'Apply for new share offerings on DSE. The application amount is blocked from your cash balance until allotment by lottery.')),
      ipoSection('Open for Subscription', open, nav),
      ipoSection('Upcoming', upcoming, nav),
      ipoSection('Recently Closed', closed, nav)
    ) : React.createElement(MyApplications, { apps:ipoApps })
  );
}

function ipoSection(title, rows, nav){
  if (!rows.length) return null;
  return React.createElement('div', { key:title, style:{ marginBottom:22 } },
    React.createElement('div',{style:{fontSize:11,fontWeight:600,letterSpacing:'1px',textTransform:'uppercase',color:'var(--text-faint)',margin:'0 0 11px'}},title),
    React.createElement('div',{className:'grid',style:{gridTemplateColumns:'repeat(auto-fill, minmax(340px, 1fr))'}},
      rows.map(ipo=>React.createElement(IpoCard,{key:ipo.id, ipo, nav})))
  );
}

function IpoCard({ ipo, nav }) {
  return React.createElement('div', { className:'panel ipo-card' },
    React.createElement('div', { style:{ display:'flex', gap:12, padding:'14px 16px', cursor:'pointer', alignItems:'center' }, onClick:()=>nav('ipo-detail',{id:ipo.id}) },
      React.createElement(IpoLogo,{ipo}),
      React.createElement('div',{style:{flex:1,minWidth:0}},
        React.createElement('div',{style:{display:'flex',alignItems:'center',gap:7}},
          React.createElement('span',{style:{fontWeight:600,fontSize:14}},ipo.symbol),
          React.createElement('span',{className:'badge '+ipoBadge(ipo.status)},ipo.status)),
        React.createElement('div',{className:'dim',style:{fontSize:12,marginTop:1,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}},ipo.company),
        React.createElement('div',{className:'faint',style:{fontSize:10.5,marginTop:3}},ipo.method+' · '+ipo.sector)),
      React.createElement(Icon,{name:'chevright',size:18,style:{color:'var(--text-faint)',flex:'none'}})),
    React.createElement('div',{style:{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',borderTop:'1px solid var(--border-soft)'}},
      ipoMini('Price','৳'+ipo.price, true),
      ipoMini('Market Lot',FMT.int(ipo.lot), true),
      ipoMini('Closes',ipo.close.replace(/ \d{4}$/,''), false)),
    ipo.status==='Open' && React.createElement('div',{style:{padding:'11px 16px',borderTop:'1px solid var(--border-soft)'}},
      React.createElement('button',{className:'btn btn-primary btn-block',onClick:()=>nav('ipo-apply',{id:ipo.id})},'Apply Now'))
  );
}
function ipoMini(k,v,border){
  return React.createElement('div',{style:{padding:'9px 16px',borderRight:border?'1px solid var(--border-soft)':'none'}},
    React.createElement('div',{className:'faint',style:{fontSize:9,letterSpacing:'0.06em',textTransform:'uppercase'}},k),
    React.createElement('div',{className:'num',style:{fontSize:13,fontWeight:700}},v));
}

/* ---------- My Applications ---------- */
function MyApplications({ apps }) {
  if (!apps.length) return React.createElement('div',{className:'panel'},
    React.createElement('div',{className:'empty'},
      React.createElement(Icon,{name:'orders',size:26,style:{color:'var(--text-faint)'}}),
      React.createElement('div',{style:{marginTop:8}},'No IPO applications yet.'),
      React.createElement('div',{className:'faint',style:{fontSize:11.5,marginTop:3}},'Open IPOs appear in the Open IPOs tab.')));
  return React.createElement('div',{className:'panel'},
    React.createElement('table',{className:'dt'},
      React.createElement('thead',null,React.createElement('tr',null,
        React.createElement('th',null,'IPO / Application'),React.createElement('th',null,'Lots'),
        React.createElement('th',null,'Shares'),React.createElement('th',null,'Amount Blocked'),
        React.createElement('th',null,'BO ID'),React.createElement('th',null,'Status'))),
      React.createElement('tbody',null,
        apps.map(a=>{
          const cls = a.status==='Allotted'?'green':(a.status==='Not Allotted'||a.status==='Refunded')?'red':'blue';
          return React.createElement('tr',{key:a.id,style:{cursor:'default'}},
            React.createElement('td',null,React.createElement('div',{className:'sym-cell'},
              React.createElement('div',null,React.createElement('div',{className:'tk'},a.symbol),
                React.createElement('div',{className:'ds'},a.company),
                React.createElement('div',{className:'faint mono',style:{fontSize:10,marginTop:2}},a.id+' · '+a.date)))),
            React.createElement('td',{className:'num'},FMT.int(a.lots)),
            React.createElement('td',{className:'num'},FMT.int(a.shares)),
            React.createElement('td',{className:'num'},FMT.bdt(a.amount)),
            React.createElement('td',{className:'num faint',style:{fontSize:11}},a.bo.slice(-6)),
            React.createElement('td',null,React.createElement('span',{className:'badge '+cls},React.createElement('span',{className:'badge-dot',style:{background:'currentColor'}}),a.status)));
        }))
    ));
}

/* ---------- IPO Detail ---------- */
function IpoDetail({ nav, params }) {
  const ipo = IPOS.find(i=>i.id===params.id) || IPOS[0];
  const info = [
    ['Method', ipo.method], ['Cut-off / Price', '৳'+ipo.price],
    ['Market Lot', FMT.int(ipo.lot)+' shares'], ['Issue Size', ipo.size],
    ['Total Shares', ipo.shares], ['EPS', '৳'+ipo.eps],
    ['NAV per Share', '৳'+ipo.nav], ['Subscription', ipo.subscribed?ipo.subscribed+'×':'—'],
  ];
  const dates = [['Subscription Opens', ipo.open], ['Subscription Closes', ipo.close], ['Expected Listing', ipo.listing]];

  return React.createElement('div', { className:'page', style:{ maxWidth:1040 } },
    React.createElement('div', { className:'page-head' },
      React.createElement('button',{className:'icon-btn',onClick:()=>nav('ipo'),title:'Back'},React.createElement(Icon,{name:'chevright',size:18,style:{transform:'rotate(180deg)'}})),
      React.createElement('div', null,
        React.createElement('div',{className:'page-title'},'IPO Detail'),
        React.createElement('div',{className:'page-sub'},ipo.symbol+' · '+ipo.sector)),
      React.createElement('div',{className:'spacer'}),
      ipo.status==='Open' && React.createElement('button',{className:'btn btn-primary',onClick:()=>nav('ipo-apply',{id:ipo.id})},'Apply for this IPO')
    ),
    React.createElement('div',{className:'grid',style:{gridTemplateColumns:'1.3fr 1fr',alignItems:'start'}},
      React.createElement('div',{className:'grid'},
        React.createElement('div',{className:'panel',style:{padding:'16px'}},
          React.createElement('div',{style:{display:'flex',gap:14,alignItems:'center'}},
            React.createElement(IpoLogo,{ipo,size:52}),
            React.createElement('div',{style:{flex:1,minWidth:0}},
              React.createElement('div',{style:{display:'flex',alignItems:'center',gap:8}},
                React.createElement('span',{style:{fontWeight:700,fontSize:18}},ipo.symbol),
                React.createElement('span',{className:'badge '+ipoBadge(ipo.status)},ipo.status)),
              React.createElement('div',{className:'dim',style:{fontSize:12.5,marginTop:2}},ipo.company))),
          React.createElement('div',{style:{fontSize:13,lineHeight:1.55,marginTop:14}},ipo.summary),
          React.createElement('div',{style:{fontSize:12,lineHeight:1.5,color:'var(--text-dim)',marginTop:10}},
            React.createElement('b',{style:{color:'var(--text)'}},'Use of proceeds: '),ipo.use)),
        ipo.subscribed>0 && React.createElement('div',{className:'panel',style:{padding:'14px 16px'}},
          React.createElement('div',{style:{display:'flex',justifyContent:'space-between',fontSize:12,marginBottom:8}},
            React.createElement('span',{className:'dim'},'Subscription progress'),
            React.createElement('span',{className:'num',style:{fontWeight:700,color:ipo.subscribed>=1?'var(--up)':'var(--accent-2)'}},ipo.subscribed+'× subscribed')),
          React.createElement('div',{style:{height:8,borderRadius:5,background:'var(--panel-3)',overflow:'hidden'}},
            React.createElement('div',{style:{width:Math.min(100,ipo.subscribed/7*100)+'%',height:'100%',background:ipo.subscribed>=1?'var(--up)':'var(--accent)',borderRadius:5}})))
      ),
      React.createElement('div',{className:'grid'},
        React.createElement('div',{className:'panel'},
          React.createElement('div',{className:'panel-head'},React.createElement('h3',null,'Offer Details')),
          React.createElement('div',{className:'kv-grid',style:{gridTemplateColumns:'1fr 1fr'}},
            info.map(([k,v],i)=>React.createElement('div',{key:i,className:'kv'},
              React.createElement('span',{className:'k'},k),React.createElement('span',{className:'v'},v))))),
        React.createElement('div',{className:'panel'},
          React.createElement('div',{className:'panel-head'},React.createElement('h3',null,'Timeline')),
          React.createElement('div',null,dates.map(([k,v],i)=>React.createElement('div',{key:i,className:'kv',style:{borderRight:'none'}},
            React.createElement('span',{className:'k'},k),React.createElement('span',{className:'v'},v)))))
      )
    )
  );
}

/* ---------- IPO Apply ---------- */
function IpoApply({ nav, params, cash, submitIpo, toast }) {
  const ipo = IPOS.find(i=>i.id===params.id) || IPOS[0];
  const bo = '1201820067482803';
  const [lots, setLots] = useState(ipo.minLots);
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState(null);

  const shares = lots * ipo.lot;
  const amount = shares * ipo.price;
  const overCash = amount > cash;
  const setL = v => setLots(Math.max(ipo.minLots, Math.min(ipo.maxLots, v)));

  function proceed(){
    if (lots < ipo.minLots) return setErr(`Minimum application is ${ipo.minLots} lot.`);
    if (lots > ipo.maxLots) return setErr(`Maximum application is ${ipo.maxLots} lots.`);
    if (overCash) return setErr(`Application amount (${FMT.bdt(amount)}) exceeds your available cash balance of ${FMT.bdt(cash)}. Please deposit funds first.`);
    setConfirm(true);
  }
  function finish(){
    setConfirm(false);
    const app = submitIpo({ ipo, lots, shares, amount, bo });
    toast({ kind:'ok', title:'Application submitted', desc:`${ipo.symbol} · ${FMT.bdt(amount)} blocked` });
    nav('ipo-success', { ref:app.id });
  }
  const quick = [ipo.minLots, 2, 5, ipo.maxLots].filter((v,i,a)=>a.indexOf(v)===i && v<=ipo.maxLots);

  return React.createElement('div', { className:'page', style:{ maxWidth:820 } },
    React.createElement('div', { className:'page-head' },
      React.createElement('button',{className:'icon-btn',onClick:()=>nav('ipo-detail',{id:ipo.id}),title:'Back'},React.createElement(Icon,{name:'chevright',size:18,style:{transform:'rotate(180deg)'}})),
      React.createElement('div', null,
        React.createElement('div',{className:'page-title'},'Apply for IPO'),
        React.createElement('div',{className:'page-sub'},ipo.symbol+' · '+ipo.method))
    ),
    React.createElement('div',{className:'grid',style:{gridTemplateColumns:'1.2fr 1fr',alignItems:'start'}},
      // left: form
      React.createElement('div',{className:'grid'},
        React.createElement('div',{className:'panel',style:{padding:'14px 16px',display:'flex',gap:12,alignItems:'center'}},
          React.createElement(IpoLogo,{ipo}),
          React.createElement('div',{style:{flex:1,minWidth:0}},
            React.createElement('div',{style:{fontWeight:700,fontSize:14}},ipo.symbol),
            React.createElement('div',{className:'dim',style:{fontSize:12}},ipo.company)),
          React.createElement('div',{style:{textAlign:'right'}},
            React.createElement('div',{className:'faint',style:{fontSize:9,textTransform:'uppercase',letterSpacing:'0.06em'}},'Price'),
            React.createElement('div',{className:'num',style:{fontSize:15,fontWeight:700}},'৳'+ipo.price))),
        // BO account
        React.createElement('div',{className:'field',style:{margin:0}},
          React.createElement('label',null,'BO Account'),
          React.createElement('div',{className:'panel',style:{padding:'12px 14px',display:'flex',alignItems:'center',gap:12}},
            React.createElement('div',{style:{width:36,height:36,borderRadius:9,background:'var(--accent)',color:'#fff',display:'grid',placeItems:'center',flex:'none'}},React.createElement(Icon,{name:'portfolio',size:18})),
            React.createElement('div',{style:{flex:1}},
              React.createElement('div',{style:{fontWeight:600,fontSize:13}},USER.id+' · '+USER.name),
              React.createElement('div',{className:'dim mono',style:{fontSize:11}},'BO '+bo)),
            React.createElement('span',{className:'badge green'},'Eligible'))),
        // lots
        React.createElement('div',{className:'field',style:{margin:0}},
          React.createElement('label',null,'Application Quantity (Lots)'),
          React.createElement('div',{className:'input-wrap'},
            React.createElement('button',{className:'stepper-btn',onClick:()=>setL(lots-1)},React.createElement(Icon,{name:'minus',size:16})),
            React.createElement('input',{type:'number',value:lots,onChange:e=>setL(+e.target.value||ipo.minLots)}),
            React.createElement('button',{className:'stepper-btn plus',onClick:()=>setL(lots+1)},React.createElement(Icon,{name:'plus',size:16}))),
          React.createElement('div',{className:'quick-qty'},
            quick.map(v=>React.createElement('button',{key:v,onClick:()=>setL(v),style:lots===v?{borderColor:'var(--accent)',color:'var(--accent-2)',background:'var(--accent-soft)'}:null},v===ipo.maxLots?'Max':v+' lot'))),
          React.createElement('div',{style:{fontSize:11,color:'var(--text-faint)',marginTop:8}},'Min '+ipo.minLots+' · Max '+ipo.maxLots+' lots · 1 lot = '+FMT.int(ipo.lot)+' shares'))
      ),
      // right: breakdown
      React.createElement('div',{className:'panel',style:{position:'sticky',top:0}},
        React.createElement('div',{className:'panel-head'},React.createElement('h3',null,'Application Summary')),
        React.createElement('div',{className:'panel-body'},
          React.createElement('div',{className:'order-value-box',style:{marginTop:0}},
            ovRow('Shares Applied',FMT.int(shares)),
            ovRow('Price per Share','৳'+FMT.n(ipo.price)),
            ovRow('Available Cash',FMT.bdt(cash)),
            React.createElement('div',{className:'ov-row total'},React.createElement('span',{className:'k'},'Application Amount'),React.createElement('span',{className:'v'},FMT.bdt(amount)))),
          overCash && React.createElement('div',{style:{display:'flex',gap:8,alignItems:'center',color:'var(--down)',fontSize:12,margin:'0 0 12px'}},
            React.createElement(Icon,{name:'alert',size:15}),'Insufficient cash — deposit funds to apply.'),
          React.createElement('button',{className:'btn btn-lg btn-block btn-primary',onClick:proceed,disabled:overCash},'Review Application'),
          React.createElement('div',{style:{fontSize:11,color:'var(--text-faint)',lineHeight:1.5,marginTop:12,textAlign:'center'}},
            'The amount is blocked from your cash balance. Unallotted amounts are refunded after the lottery.'))
      )
    ),

    err && React.createElement('div',{className:'modal-overlay',onClick:()=>setErr(null)},
      React.createElement('div',{className:'modal',style:{width:400},onClick:e=>e.stopPropagation()},
        React.createElement('div',{className:'modal-body',style:{display:'flex',gap:14}},
          React.createElement('div',{className:'err-icon'},React.createElement(Icon,{name:'alert',size:24})),
          React.createElement('div',null,
            React.createElement('div',{style:{fontWeight:600,fontSize:15,marginBottom:4}},'Can\u2019t apply'),
            React.createElement('div',{className:'dim',style:{fontSize:13}},err))),
        React.createElement('div',{className:'modal-foot',style:{justifyContent:'flex-end'}},
          React.createElement('button',{className:'btn btn-primary',onClick:()=>setErr(null)},'Got it')))),

    confirm && React.createElement('div',{className:'modal-overlay',onClick:()=>setConfirm(false)},
      React.createElement('div',{className:'modal',onClick:e=>e.stopPropagation()},
        React.createElement('div',{className:'modal-head'},React.createElement('h3',null,'Confirm IPO Application')),
        React.createElement('div',{className:'modal-body'},
          React.createElement('div',{className:'kv-grid',style:{gridTemplateColumns:'1fr 1fr',border:'1px solid var(--border-soft)',borderRadius:8,overflow:'hidden',marginBottom:14}},
            [['IPO',ipo.symbol],['Lots',FMT.int(lots)],['Shares',FMT.int(shares)],['Price','৳'+FMT.n(ipo.price)]]
              .map(([k,v],i)=>React.createElement('div',{key:i,className:'kv'},React.createElement('span',{className:'k'},k),React.createElement('span',{className:'v'},v)))),
          React.createElement('div',{className:'order-value-box',style:{margin:0}},
            ovRow('BO Account',bo),
            React.createElement('div',{className:'ov-row total'},React.createElement('span',{className:'k'},'Amount Blocked'),React.createElement('span',{className:'v'},FMT.bdt(amount)))),
          React.createElement('div',{style:{fontSize:11,color:'var(--text-dim)',lineHeight:1.45,marginTop:12}},
            'The application amount will be blocked from your cash balance. Unallotted amounts are refunded after the lottery.')),
        React.createElement('div',{className:'modal-foot'},
          React.createElement('button',{className:'btn btn-block btn-ghost',onClick:()=>setConfirm(false)},'Back'),
          React.createElement('button',{className:'btn btn-block btn-primary',onClick:finish},'Submit Application')))
    )
  );
}
function ovRow(k,v){ return React.createElement('div',{className:'ov-row'},React.createElement('span',{className:'k'},k),React.createElement('span',{className:'v'},v)); }

/* ---------- IPO Success ---------- */
function IpoSuccess({ nav, params, ipoApps }) {
  const a = ipoApps.find(x=>x.id===params.ref) || ipoApps[0];
  if (!a) return React.createElement('div',{className:'page'},React.createElement('div',{className:'empty'},'No application.'));
  return React.createElement('div', { className:'page', style:{ maxWidth:520 } },
    React.createElement('div',{className:'reg-success',style:{margin:'10px auto 0'}},
      React.createElement('div',{className:'success-badge ok'},React.createElement(Icon,{name:'check',size:34})),
      React.createElement('h2',null,'Application submitted'),
      React.createElement('p',null,'Your application for ',React.createElement('b',null,a.symbol),' has been received. ',FMT.bdt(a.amount),' is blocked from your cash balance. Allotment is by lottery after subscription closes.'),
      React.createElement('div',{className:'ref-box'},
        React.createElement('div',{className:'k'},'Application Reference'),
        React.createElement('div',{className:'v'},a.id))),
    React.createElement('div',{className:'panel',style:{marginTop:18}},
      [['IPO',a.company],['Lots / Shares',FMT.int(a.lots)+' / '+FMT.int(a.shares)],['Amount Blocked',FMT.bdt(a.amount)],['BO Account',a.bo],['Status',a.status]]
        .map(([k,v],i)=>React.createElement('div',{key:i,className:'kv',style:{borderRight:'none'}},
          React.createElement('span',{className:'k'},k),
          k==='Status'?React.createElement('span',{className:'v'},React.createElement('span',{className:'badge blue'},v)):React.createElement('span',{className:'v'},v)))),
    React.createElement('div',{style:{display:'flex',gap:10,marginTop:16}},
      React.createElement('button',{className:'btn btn-block',onClick:()=>nav('ipo',{tab:'apps'})},'My Applications'),
      React.createElement('button',{className:'btn btn-block btn-primary',onClick:()=>nav('ipo')},'Done'))
  );
}

export {
  IpoScreen,
  IpoDetail,
  IpoApply,
  IpoSuccess,
};
