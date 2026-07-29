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
   QUOTE TERMINAL — Quote + Market Depth + Time & Sales
   On web, all three mobile tabs live together as panels.
   ============================================================ */

function QuoteTerminal({ nav, params }) {
  const sym = params.sym || 'SAIHAMCOT';
  const s = BY_SYM[sym];
  const up = s.chg >= 0;
  const [picker, setPicker] = useState(false);
  const depth = useMemo(()=>genDepth(sym, 9), [sym]);
  const ticks = useMemo(()=>genTicks(sym, 26), [sym]);

  return React.createElement('div', { className:'page page-wide', style:{ padding:'14px 16px 30px' } },
    // symbol header bar
    React.createElement('div', { className:'panel', style:{ marginBottom:12, position:'relative' } },
      React.createElement('div', { style:{ display:'flex', alignItems:'center', gap:18, padding:'12px 16px', flexWrap:'wrap' } },
        React.createElement('div', { style:{ display:'flex', alignItems:'center', gap:12 } },
          React.createElement(SymTag, { sym:s.sym }),
          React.createElement('div', null,
            React.createElement('div', { style:{ display:'flex', alignItems:'center', gap:8 } },
              React.createElement('span', { style:{ fontSize:17, fontWeight:700 } }, s.sym),
              React.createElement('button', { className:'icon-btn', style:{width:26,height:26}, onClick:()=>setPicker(p=>!p) }, React.createElement(Icon,{name:'chevdown',size:15}))
            ),
            React.createElement('div', { className:'dim', style:{fontSize:12} }, s.desc)
          )
        ),
        React.createElement('div', { style:{ display:'flex', alignItems:'baseline', gap:12 } },
          React.createElement('span', { className:'q-last '+(up?'up':'down'), style:{fontSize:30} }, FMT.n(s.last)),
          React.createElement(Delta, { pct:s.pct, abs:s.chg, showAbs:true, size:15 })
        ),
        React.createElement('div', { className:'spacer', style:{flex:1} }),
        miniStat('Bid', FMT.n(s.bid), 'up'),
        miniStat('Ask', FMT.n(s.ask), 'down'),
        miniStat('Min', FMT.n(s.dayMin)),
        miniStat('Max', FMT.n(s.dayMax)),
        React.createElement('div', { style:{ display:'flex', gap:8, marginLeft:8 } },
          React.createElement('button', { className:'icon-btn' }, React.createElement(Icon,{name:'star',size:17})),
          React.createElement('button', { className:'icon-btn' }, React.createElement(Icon,{name:'share',size:17})),
          React.createElement('button', { className:'btn btn-buy', onClick:()=>nav('trade',{sym, side:'Buy'}) }, 'Buy'),
          React.createElement('button', { className:'btn btn-sell', onClick:()=>nav('trade',{sym, side:'Sell'}) }, 'Sell')
        )
      ),
      picker && React.createElement('div', { style:{ position:'absolute', top:'calc(100% - 4px)', left:16, width:340, maxHeight:360, overflowY:'auto', background:'var(--panel-2)', border:'1px solid var(--border)', borderRadius:10, zIndex:30, boxShadow:'var(--shadow-pop)', padding:6 } },
        INSTRUMENTS.map(i=>React.createElement('button', { key:i.sym, onClick:()=>{ nav('quote',{sym:i.sym}); setPicker(false); },
          style:{ display:'flex', width:'100%', alignItems:'center', gap:10, padding:'8px 10px', borderRadius:7, background: i.sym===sym?'var(--accent-soft)':'transparent' } },
          React.createElement(SymTag,{sym:i.sym}),
          React.createElement('div',{style:{textAlign:'left',flex:1}},
            React.createElement('div',{className:'tk',style:{fontSize:13}},i.sym),
            React.createElement('div',{className:'ds'},i.desc.slice(0,28))),
          React.createElement('span',{className:'num '+(i.pct>=0?'up':'down'),style:{fontSize:12}},FMT.n(i.last))
        ))
      )
    ),

    // 3-column terminal layout
    React.createElement('div', { className:'grid', style:{ gridTemplateColumns:'minmax(0,1.5fr) minmax(0,1fr) minmax(0,1fr)', alignItems:'start' } },
      // LEFT: chart + quote grid
      React.createElement('div', { className:'grid' },
        React.createElement('div', { className:'panel' },
          React.createElement('div', { className:'panel-head' },
            React.createElement('h3', null, 'Intraday'),
            React.createElement('div', { className:'spacer' }),
            React.createElement('div', { className:'seg' },
              ['1D','1W','1M','1Y'].map((t,i)=>React.createElement('button',{key:t,className:i===0?'on':'',},t)))
          ),
          React.createElement('div', { className:'panel-body' },
            React.createElement(AreaChart, { data:s.series, prev:s.prev, up, h:230 }),
            React.createElement('div', { style:{marginTop:14} },
              React.createElement('div',{className:'dim',style:{fontSize:11,marginBottom:3}},'Day Range'),
              React.createElement(RangeBar,{lo:s.low,hi:s.high,cur:s.last}),
              React.createElement('div',{className:'dim',style:{fontSize:11,margin:'10px 0 3px'}},'52 Week Range'),
              React.createElement(RangeBar,{lo:s.w52lo,hi:s.w52hi,cur:s.last})
            )
          )
        ),
        React.createElement('div', { className:'panel' },
          React.createElement('div',{className:'panel-head'},React.createElement('h3',null,'Quote Detail')),
          React.createElement('div', { className:'kv-grid', style:{gridTemplateColumns:'1fr 1fr'} },
            [['Best Bid',FMT.n(s.bid),'up'],['Best Offer',FMT.n(s.ask),'down'],
             ['Bid Qty',FMT.int(s.bidQty)],['Offer Qty',FMT.int(s.askQty)],
             ['Prev. Close',FMT.n(s.prev)],['Open',FMT.n(s.open)],
             ['Low',FMT.n(s.low)],['High',FMT.n(s.high)],
             ['Volume',FMT.big(s.vol)],['Trades',FMT.int(s.trades)],
             ['Turnover',FMT.big(s.turnover)],['Net Cash %',FMT.pct(s.netCash)],
             ['52wk Low',FMT.n(s.w52lo)],['52wk High',FMT.n(s.w52hi)],
             ['Cash Map %',s.cashMap+'%'],['Market Cap',FMT.big(s.mcap)]]
             .map(([k,v,c],i)=>React.createElement('div',{key:i,className:'kv'},
               React.createElement('span',{className:'k'},k),
               React.createElement('span',{className:'v '+(c||'')},v)))
          )
        )
      ),

      // MIDDLE: Market Depth
      React.createElement('div', { className:'panel' },
        React.createElement('div', { className:'panel-head' },
          React.createElement(Icon,{name:'depth',size:16}),
          React.createElement('h3', null, 'Market Depth'),
          React.createElement('div',{className:'spacer'}),
          React.createElement('span',{className:'faint',style:{fontSize:11}},'Depth By Price')
        ),
        React.createElement('div', { style:{ padding:'8px 0' } },
          React.createElement('div', { style:{ display:'flex', justifyContent:'space-between', padding:'2px 14px 8px', fontSize:10.5, color:'var(--text-faint)', textTransform:'uppercase', letterSpacing:'0.5px' } },
            React.createElement('span', null, 'Bid · Total '+FMT.big(depth.totalBid)),
            React.createElement('span', null, 'Total '+FMT.big(depth.totalOff)+' · Offer')
          ),
          React.createElement('div', { style:{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:1 } },
            // bids
            React.createElement('div', null, depth.bids.map((bd,i)=>React.createElement('div',{key:i,className:'depth-row'},
              React.createElement('div',{className:'fillbar',style:{ right:0, width:(bd.qty/depth.maxBid*100)+'%', background:'var(--up-bar)' }}),
              React.createElement('span',{className:'faint'},bd.splits),
              React.createElement('span',null,FMT.int(bd.qty)),
              React.createElement('span',{className:'up',style:{fontWeight:600}},FMT.n(bd.price))
            ))),
            // offers
            React.createElement('div', null, depth.offers.map((of,i)=>React.createElement('div',{key:i,className:'depth-row'},
              React.createElement('div',{className:'fillbar',style:{ left:0, width:(of.qty/depth.maxOff*100)+'%', background:'var(--down-bar)' }}),
              React.createElement('span',{className:'down',style:{fontWeight:600,textAlign:'left'}},FMT.n(of.price)),
              React.createElement('span',null,FMT.int(of.qty)),
              React.createElement('span',{className:'faint'},of.splits)
            )))
          )
        )
      ),

      // RIGHT: Time & Sales
      React.createElement('div', { className:'panel' },
        React.createElement('div', { className:'panel-head' },
          React.createElement(Icon,{name:'ticks',size:16}),
          React.createElement('h3', null, 'Time & Sales')
        ),
        React.createElement('div', { className:'kv-grid', style:{gridTemplateColumns:'repeat(5,1fr)', borderBottom:'1px solid var(--border-soft)'} },
          [['O',s.open],['H',s.high],['L',s.low],['C',s.last],['Vol',FMT.big(s.vol)]].map(([k,v],i)=>
            React.createElement('div',{key:i,style:{padding:'8px 6px', textAlign:'center', borderRight: i<4?'1px solid var(--border-soft)':'none'}},
              React.createElement('div',{className:'faint',style:{fontSize:10}},k),
              React.createElement('div',{className:'num',style:{fontSize:12}},typeof v==='number'?FMT.n(v):v)))
        ),
        React.createElement('div', { style:{ maxHeight:430, overflowY:'auto' } },
          React.createElement('table', { className:'dt dense' },
            React.createElement('thead',null,React.createElement('tr',null,
              React.createElement('th',null,'Time'),React.createElement('th',null,'Price'),
              React.createElement('th',null,'Qty'),React.createElement('th',null,'Splits'),React.createElement('th',null,'Side'))),
            React.createElement('tbody',null,
              ticks.map((t,i)=>React.createElement('tr',{key:i, style:{cursor:'default'}},
                React.createElement('td',{className:'mono faint',style:{fontSize:11}},t.time),
                React.createElement('td',{className:'num '+(t.side==='Buy'?'up':'down'),style:{fontWeight:600}},FMT.n(t.price)),
                React.createElement('td',{className:'num dim'},FMT.int(t.qty)),
                React.createElement('td',{className:'num faint'},t.splits),
                React.createElement('td',null,React.createElement('span',{className:'badge '+(t.side==='Buy'?'green':'red'),style:{padding:'1px 6px',fontSize:9.5}},t.side))
              )))
          )
        )
      )
    )
  );
}

function miniStat(k,v,c){
  return React.createElement('div', { style:{ display:'flex', flexDirection:'column', gap:1 }, key:k },
    React.createElement('span',{className:'faint',style:{fontSize:10,textTransform:'uppercase',letterSpacing:'0.5px'}},k),
    React.createElement('span',{className:'num '+(c||''),style:{fontSize:14,fontWeight:600}},v)
  );
}

export {
  QuoteTerminal,
};
