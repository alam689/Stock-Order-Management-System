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
   ORDER LIST + ORDER DETAIL DRAWER
   ============================================================ */

const STATUS_FILTERS = ['All','Queued','Partially Filled','Filled','Replaced','Cancelled','Rejected','OMS Accepted'];

function OrderList({ nav, orders, cancelOrder }) {
  const [status, setStatus] = useState('All');
  const [portfolio, setPortfolio] = useState('All');
  const [open, setOpen] = useState(null);

  const filtered = orders.filter(o =>
    (status==='All' || o.status===status) &&
    (portfolio==='All' || o.portfolio===portfolio)
  );
  const counts = STATUS_FILTERS.reduce((a,s)=>{ a[s]= s==='All'?orders.length:orders.filter(o=>o.status===s).length; return a; },{});

  return React.createElement('div', { className:'page' },
    React.createElement('div', { className:'page-head' },
      React.createElement('div', null,
        React.createElement('div',{className:'page-title'},'Order List'),
        React.createElement('div',{className:'page-sub'},filtered.length+' orders · today')),
      React.createElement('div',{className:'spacer'}),
      React.createElement(Select,{label:'Portfolio',value:portfolio==='All'?'All':portfolio,options:['All','G5569','G5569-CSE'],onChange:setPortfolio}),
      React.createElement('button',{className:'btn btn-primary',onClick:()=>nav('trade')},React.createElement(Icon,{name:'trade',size:16}),'New Order')
    ),
    // status filter chips
    React.createElement('div', { style:{ display:'flex', gap:7, flexWrap:'wrap', marginBottom:14 } },
      STATUS_FILTERS.map(st=>React.createElement('button',{key:st,className:'chip',onClick:()=>setStatus(st),
        style:{ cursor:'pointer', background: st===status?'var(--accent-soft)':'var(--panel-2)', borderColor: st===status?'var(--accent-dim)':'var(--border)', color: st===status?'var(--accent-2)':'var(--text-dim)' }},
        st, React.createElement('span',{className:'mono',style:{opacity:0.7}}, counts[st])))
    ),
    React.createElement('div',{className:'panel'},
      React.createElement('table',{className:'dt'},
        React.createElement('thead',null,React.createElement('tr',null,
          React.createElement('th',null,'Symbol / Side'),
          React.createElement('th',null,'Order ID'),
          React.createElement('th',null,'Qty (Filled)'),
          React.createElement('th',null,'Price'),
          React.createElement('th',null,'Net Value'),
          React.createElement('th',null,'TIF'),
          React.createElement('th',null,'Time'),
          React.createElement('th',null,'Status'))),
        React.createElement('tbody',null,
          filtered.length===0 ? React.createElement('tr',null,React.createElement('td',{colSpan:8,className:'empty'},'No orders match this filter.')) :
          filtered.map(o=>React.createElement('tr',{key:o.id,onClick:()=>setOpen(o)},
            React.createElement('td',null,React.createElement('div',{className:'sym-cell'},
              React.createElement('span',{className:'badge '+(o.side==='Buy'?'green':'red'),style:{padding:'1px 7px',fontSize:10,minWidth:38,justifyContent:'center'}},o.side),
              React.createElement('div',null,React.createElement('div',{className:'tk'},o.sym),React.createElement('div',{className:'ds'},o.type)))),
            React.createElement('td',{className:'mono faint',style:{fontSize:11}},o.id),
            React.createElement('td',{className:'num'},FMT.int(o.qty),React.createElement('span',{className:'faint'},' ('+FMT.int(o.filledQty)+')')),
            React.createElement('td',{className:'num'},FMT.n(o.price)),
            React.createElement('td',{className:'num'},FMT.bdt(o.netValue)),
            React.createElement('td',{className:'faint mono',style:{fontSize:11.5}},o.tif),
            React.createElement('td',{className:'mono faint',style:{fontSize:11.5}},o.time),
            React.createElement('td',null,React.createElement(StatusBadge,{status:o.status}))
          )))
      )
    ),
    open && React.createElement(OrderDetail,{ order:open, onClose:()=>setOpen(null), onCancel:()=>{cancelOrder(open.id); setOpen(null);}, nav })
  );
}

function OrderDetail({ order:o, onClose, onCancel, nav }) {
  const nonTerminal = !['Filled','Cancelled','Rejected'].includes(o.status);
  return React.createElement(React.Fragment, null,
    React.createElement('div',{className:'drawer-overlay',onClick:onClose}),
    React.createElement('div',{className:'drawer'},
      React.createElement('div',{className:'drawer-head'},
        React.createElement(SymTag,{sym:o.sym}),
        React.createElement('div',{style:{flex:1}},
          React.createElement('div',{style:{fontWeight:600,fontSize:15}},o.sym,' ',
            React.createElement('span',{className:'badge '+(o.side==='Buy'?'green':'red'),style:{marginLeft:6,padding:'1px 8px',fontSize:11}},o.side)),
          React.createElement('div',{className:'dim',style:{fontSize:12}},o.desc)),
        React.createElement('button',{className:'icon-btn',onClick:onClose},React.createElement(Icon,{name:'x',size:18}))
      ),
      React.createElement('div',{className:'drawer-body'},
        React.createElement('div',{style:{display:'flex',alignItems:'center',gap:10,marginBottom:16}},
          React.createElement(StatusBadge,{status:o.status}),
          React.createElement('span',{className:'mono faint',style:{fontSize:11.5}},'ID '+o.id)),
        o.reason && React.createElement('div',{style:{display:'flex',gap:10,padding:'12px 14px',background:'var(--down-bg)',border:'1px solid rgba(246,70,93,0.25)',borderRadius:9,marginBottom:16}},
          React.createElement(Icon,{name:'alert',size:18,style:{color:'var(--down)',flex:'none',marginTop:1}}),
          React.createElement('div',{style:{fontSize:12.5,color:'var(--down)'}},o.reason)),
        React.createElement('div',{className:'kv-grid',style:{gridTemplateColumns:'1fr 1fr',border:'1px solid var(--border-soft)',borderRadius:9,overflow:'hidden'}},
          [['Order Type',o.type],['TIF',o.tif],['Date','02 Jun 2026'],['Time',o.time],
           ['Quantity',FMT.int(o.qty)],['Filled Qty',FMT.int(o.filledQty)],
           ['Price',FMT.n(o.price)],['Avg. Price',o.avgPrice?FMT.n(o.avgPrice):'—'],
           ['Disclosed Qty.',o.disclosedQty||'—'],['Min Fill',o.minFill||'—'],
           ['Order Value',FMT.bdt(o.orderValue)],['Exec. Net Value',o.filledQty?FMT.bdt(o.price*o.filledQty):'—'],
           ['Commission',FMT.bdt(o.commission)],['VAT',FMT.bdt(o.vat)]]
           .map(([k,v],i)=>React.createElement('div',{key:i,className:'kv'},React.createElement('span',{className:'k'},k),React.createElement('span',{className:'v'},v)))
        ),
        React.createElement('div',{className:'order-value-box',style:{marginTop:16}},
          React.createElement('div',{className:'ov-row total',style:{borderTop:'none',marginTop:0,paddingTop:0}},
            React.createElement('span',{className:'k'},'Net Value'),React.createElement('span',{className:'v'},FMT.bdt(o.netValue))))
      ),
      React.createElement('div',{className:'drawer-foot'},
        React.createElement('button',{className:'btn btn-ghost',onClick:()=>nav('quote',{sym:o.sym})},React.createElement(Icon,{name:'quote',size:15}),'Quote'),
        React.createElement('div',{style:{flex:1}}),
        nonTerminal && React.createElement('button',{className:'btn',onClick:()=>nav('trade',{sym:o.sym,side:o.side})},React.createElement(Icon,{name:'edit',size:15}),'Replace'),
        nonTerminal && React.createElement('button',{className:'btn btn-sell',onClick:onCancel},'Cancel Order')
      )
    )
  );
}

export {
  OrderList,
};
