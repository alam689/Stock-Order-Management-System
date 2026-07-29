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
   PORTFOLIO + ACCOUNT SUMMARY
   ============================================================ */

function Portfolio({ nav }) {
  const p = PORTFOLIO_SUMMARY;
  const upTotal = p.unrealized >= 0;
  const totalCost = HOLDINGS.reduce((a,h)=>a+h.avgCost*h.qty,0);

  // allocation donut
  const alloc = HOLDINGS.map(h=>({ sym:h.sym, val:h.marketValue })).sort((a,b)=>b.val-a.val);
  const total = alloc.reduce((a,x)=>a+x.val,0);
  const donutColors = ['#5B8DEF','#1FC78B','#F0B90B','#F6465D','#8a6bff','#3aa0c2'];
  let acc = 0;
  const segs = alloc.map((a,i)=>{ const frac=a.val/total; const o={ ...a, from:acc, to:acc+frac, color:donutColors[i%donutColors.length] }; acc+=frac; return o; });
  const C = 2*Math.PI*52;

  return React.createElement('div', { className:'page' },
    React.createElement('div', { className:'page-head' },
      React.createElement('div', null,
        React.createElement('div',{className:'page-title'},'Portfolio'),
        React.createElement('div',{className:'page-sub'},'Cash Account ',React.createElement('span',{className:'mono'},USER.id),' · BDT · Avg. Cost basis')),
      React.createElement('div',{className:'spacer'}),
      React.createElement(Select,{label:'Cash Acc.',value:'G5569',options:USER.portfolios,onChange:()=>{}}),
      React.createElement(Select,{label:'Cost Basis',value:'Avg. Cost',options:['Avg. Cost','FIFO'],onChange:()=>{}})
    ),

    // summary cards
    React.createElement('div', { className:'grid', style:{ gridTemplateColumns:'repeat(4,1fr)', marginBottom:14 } },
      React.createElement('div',{className:'stat-card'},
        React.createElement('div',{className:'lbl'},'Portfolio Value'),
        React.createElement('div',{className:'big'},FMT.bdt(p.value)),
        React.createElement('div',{className:'sub dim'},'Cost ',FMT.bdt(totalCost))),
      React.createElement('div',{className:'stat-card'},
        React.createElement('div',{className:'lbl'},'Unrealized P&L'),
        React.createElement('div',{className:'big '+(upTotal?'up':'down')},FMT.sign(p.unrealized)),
        React.createElement('div',{className:'sub'},React.createElement(Delta,{pct:p.unrealizedPct,size:12}))),
      React.createElement('div',{className:'stat-card'},
        React.createElement('div',{className:'lbl'},'Buying Power'),
        React.createElement('div',{className:'big'},FMT.bdt(p.buyingPower)),
        React.createElement('div',{className:'sub dim'},'Cash ',FMT.bdt(p.cashBalance))),
      React.createElement('div',{className:'stat-card'},
        React.createElement('div',{className:'lbl'},'Holdings'),
        React.createElement('div',{className:'big'},HOLDINGS.length),
        React.createElement('div',{className:'sub dim'},'positions · 1 account'))
    ),

    React.createElement('div', { className:'grid', style:{ gridTemplateColumns:'1fr 320px', alignItems:'start' } },
      // holdings table
      React.createElement('div',{className:'panel'},
        React.createElement('div',{className:'panel-head'},React.createElement('h3',null,'Holdings')),
        React.createElement('table',{className:'dt'},
          React.createElement('thead',null,React.createElement('tr',null,
            React.createElement('th',null,'Symbol'),React.createElement('th',null,'Qty'),
            React.createElement('th',null,'Avg. Cost'),React.createElement('th',null,'LTP'),
            React.createElement('th',null,'Market Value'),React.createElement('th',null,'Gain / Loss'),
            React.createElement('th',null,'%'),React.createElement('th',null,''))),
          React.createElement('tbody',null,
            HOLDINGS.map(h=>React.createElement('tr',{key:h.sym,onClick:()=>nav('quote',{sym:h.sym})},
              React.createElement('td',null,React.createElement('div',{className:'sym-cell'},React.createElement(SymTag,{sym:h.sym}),
                React.createElement('div',null,React.createElement('div',{className:'tk'},h.sym),React.createElement('div',{className:'ds'},h.desc.slice(0,20))))),
              React.createElement('td',{className:'num'},FMT.int(h.qty)),
              React.createElement('td',{className:'num dim'},FMT.n(h.avgCost)),
              React.createElement('td',{className:'num'},FMT.n(h.price)),
              React.createElement('td',{className:'num'},FMT.bdt(h.marketValue)),
              React.createElement('td',{className:'num '+(h.gain>=0?'up':'down')},FMT.sign(h.gain)),
              React.createElement('td',null,React.createElement(Delta,{pct:h.pct})),
              React.createElement('td',null,React.createElement('button',{className:'btn btn-sell',style:{padding:'5px 12px',fontSize:12},onClick:e=>{e.stopPropagation();nav('trade',{sym:h.sym,side:'Sell'});}},'Sell'))
            )))
        )
      ),
      // allocation donut
      React.createElement('div',{className:'panel'},
        React.createElement('div',{className:'panel-head'},React.createElement('h3',null,'Allocation')),
        React.createElement('div',{className:'panel-body',style:{display:'flex',flexDirection:'column',alignItems:'center'}},
          React.createElement('svg',{width:160,height:160,viewBox:'0 0 120 120'},
            React.createElement('circle',{cx:60,cy:60,r:52,fill:'none',stroke:'var(--panel-3)',strokeWidth:14}),
            segs.map((sg,i)=>React.createElement('circle',{key:i,cx:60,cy:60,r:52,fill:'none',stroke:sg.color,strokeWidth:14,
              strokeDasharray:`${(sg.to-sg.from)*C} ${C}`, strokeDashoffset:`${-sg.from*C}`, transform:'rotate(-90 60 60)', strokeLinecap:'butt'})),
            React.createElement('text',{x:60,y:56,textAnchor:'middle',fontSize:9,fill:'var(--text-faint)'},'TOTAL'),
            React.createElement('text',{x:60,y:70,textAnchor:'middle',fontSize:13,fill:'var(--text)',fontFamily:'var(--mono)',fontWeight:600},FMT.big(total))
          ),
          React.createElement('div',{style:{width:'100%',marginTop:10}},
            segs.map((sg,i)=>React.createElement('div',{key:i,style:{display:'flex',alignItems:'center',gap:8,padding:'5px 0',fontSize:12.5}},
              React.createElement('span',{style:{width:9,height:9,borderRadius:3,background:sg.color,flex:'none'}}),
              React.createElement('span',{style:{flex:1}},sg.sym),
              React.createElement('span',{className:'num dim'},(sg.val/total*100).toFixed(1)+'%'))))
        )
      )
    )
  );
}

/* ---------- Account Summary ---------- */
function AccountSummary() {
  const p = PORTFOLIO_SUMMARY;
  const rows = [
    ['Account Holder', USER.name],
    ['Account ID', USER.id],
    ['Base Currency', 'BDT'],
    ['Linked Portfolios', USER.portfolios.join(', ')],
  ];
  const fin = [
    ['Portfolio Market Value', FMT.bdt(p.value)],
    ['Cost Basis', FMT.bdt(p.cost)],
    ['Unrealized P&L', FMT.sign(p.unrealized)],
    ['Cash Balance', FMT.bdt(p.cashBalance)],
    ['Buying Power', FMT.bdt(p.buyingPower)],
    ['Available Balance', FMT.bdt(p.availableBalance)],
  ];
  return React.createElement('div',{className:'page',style:{maxWidth:980}},
    React.createElement('div',{className:'page-head'},
      React.createElement('div',null,React.createElement('div',{className:'page-title'},'Account Summary'))),
    React.createElement('div',{className:'grid',style:{gridTemplateColumns:'1fr 1fr',alignItems:'start'}},
      React.createElement('div',{className:'panel'},
        React.createElement('div',{className:'panel-head'},React.createElement('h3',null,'Account')),
        React.createElement('div',null, rows.map(([k,v],i)=>React.createElement('div',{key:i,className:'kv',style:{borderRight:'none'}},
          React.createElement('span',{className:'k'},k),React.createElement('span',{className:'v',style:{fontFamily:'var(--font)'}},v))))
      ),
      React.createElement('div',{className:'panel'},
        React.createElement('div',{className:'panel-head'},React.createElement('h3',null,'Balances')),
        React.createElement('div',null, fin.map(([k,v],i)=>React.createElement('div',{key:i,className:'kv',style:{borderRight:'none'}},
          React.createElement('span',{className:'k'},k),
          React.createElement('span',{className:'v '+(k==='Unrealized P&L'?(p.unrealized>=0?'up':'down'):'')},v))))
      )
    )
  );
}

export {
  Portfolio,
  AccountSummary,
};
