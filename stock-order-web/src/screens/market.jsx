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
   MARKET SCREENS — Overview, Watch List, Top Stocks, Indices
   ============================================================ */

/* ---------- Market Overview (dashboard) ---------- */
function MarketOverview({ nav }) {
  const [ixCode, setIxCode] = useState('DSEX');
  const ix = INDICES.find(i=>i.code===ixCode);
  const up = ix.chg >= 0;
  const b = MARKET_BREADTH;
  const upPct = (b.up/b.total*100), dnPct=(b.down/b.total*100), flPct=(b.unchanged/b.total*100);

  const gainers = [...INSTRUMENTS].sort((a,b)=>b.pct-a.pct).slice(0,5);
  const losers  = [...INSTRUMENTS].sort((a,b)=>a.pct-b.pct).slice(0,5);
  const active  = [...INSTRUMENTS].sort((a,b)=>b.trades-a.trades).slice(0,5);

  return React.createElement('div', { className:'page' },
    React.createElement('div', { className:'page-head' },
      React.createElement('div', null,
        React.createElement('div', { className:'page-title' }, 'Market Overview'),
        React.createElement('div', { className:'page-sub' }, 'Dhaka Stock Exchange · Live · ',
          React.createElement('span',{className:'mono'},'12:01:47'))
      ),
      React.createElement('div', { className:'spacer' }),
      React.createElement(Select, { label:'Exchange', value:'DSE', options:['DSE','CSE'], onChange:()=>{} }),
      React.createElement('button', { className:'icon-btn', title:'Refresh' }, React.createElement(Icon,{name:'refresh'}))
    ),

    // top: index hero + breadth/aggregates
    React.createElement('div', { className:'grid', style:{ gridTemplateColumns:'1.6fr 1fr', marginBottom:14 } },
      // index hero
      React.createElement('div', { className:'panel' },
        React.createElement('div', { className:'panel-head' },
          React.createElement('div', { style:{display:'flex', gap:8} },
            INDICES.map(i=>React.createElement('button',{ key:i.code, className:'tab'+(i.code===ixCode?' active':''), onClick:()=>setIxCode(i.code) }, i.code))
          )
        ),
        React.createElement('div', { className:'panel-body' },
          React.createElement('div', { style:{ display:'flex', alignItems:'flex-end', gap:16, marginBottom:6 } },
            React.createElement('div', null,
              React.createElement('div', { className:'dim', style:{fontSize:12} }, ix.code+' — '+ix.desc),
              React.createElement('div', { className:'q-last '+(up?'up':'down') }, FMT.n(ix.last))
            ),
            React.createElement('div', { style:{paddingBottom:4} }, React.createElement(Delta, { pct:ix.pct, abs:ix.chg, showAbs:true, size:15 }))
          ),
          React.createElement(AreaChart, { data:ix.series, prev:ix.prev, up, h:210 }),
          React.createElement('div', { style:{ display:'flex', justifyContent:'space-between', marginTop:10, fontSize:11 } },
            React.createElement(RangeBar, { lo:ix.prev*0.99, hi:ix.prev*1.012, cur:ix.last })
          )
        )
      ),
      // breadth + aggregates + sectors
      React.createElement('div', { className:'grid', style:{ gridTemplateRows:'auto auto 1fr' } },
        React.createElement('div', { className:'panel', style:{padding:'14px 16px'} },
          React.createElement('div', { style:{display:'flex', justifyContent:'space-between', marginBottom:10} },
            React.createElement('span', { style:{fontSize:13, fontWeight:600} }, 'Market Breadth'),
            React.createElement('span', { className:'dim', style:{fontSize:12} }, b.total+' traded')
          ),
          React.createElement('div', { className:'breadth' },
            React.createElement('div', { className:'seg-up', style:{width:upPct+'%'} }),
            React.createElement('div', { className:'seg-fl', style:{width:flPct+'%'} }),
            React.createElement('div', { className:'seg-dn', style:{width:dnPct+'%'} })
          ),
          React.createElement('div', { style:{display:'flex', justifyContent:'space-between', marginTop:10} },
            React.createElement('span', { className:'up', style:{fontSize:12.5,fontWeight:600} }, '▲ '+b.up+' Up'),
            React.createElement('span', { className:'flat', style:{fontSize:12.5} }, b.unchanged+' Unch.'),
            React.createElement('span', { className:'down', style:{fontSize:12.5,fontWeight:600} }, b.down+' Down ▼')
          )
        ),
        React.createElement('div', { className:'panel' },
          React.createElement('div', { className:'kv-grid', style:{gridTemplateColumns:'1fr 1fr'} },
            [['Volume',MARKET_AGG.volume],['Trades',MARKET_AGG.trades],['Turnover',MARKET_AGG.turnover],
             ['YTD %',FMT.pct(MARKET_AGG.ytd)],['Cash Map %',MARKET_AGG.cashMap+'%'],['Net Cash %',FMT.pct(MARKET_AGG.netCash)]]
             .map(([k,v],i)=>React.createElement('div',{key:i,className:'kv'},
               React.createElement('span',{className:'k'},k),
               React.createElement('span',{className:'v '+(k.includes('%')&&v.startsWith&&v.startsWith('-')?'down':k.includes('%')&&v.startsWith&&v.startsWith('+')?'up':'')},v)))
          )
        ),
        React.createElement('div', { className:'panel' },
          React.createElement('div', { className:'panel-head' }, React.createElement('h3', null, 'Sector Performance')),
          React.createElement('div', { style:{ padding:'10px 16px 12px' } },
            sectorPerf().map((sp,i)=>{
              const up = sp.pct>=0; const mag = Math.min(100, Math.abs(sp.pct)/4*100);
              return React.createElement('div',{key:i,style:{display:'flex',alignItems:'center',gap:10,padding:'5px 0'}},
                React.createElement('span',{style:{width:118,fontSize:12,color:'var(--text-dim)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}},sp.name),
                React.createElement('div',{style:{flex:1,height:6,borderRadius:4,background:'var(--panel-3)',position:'relative'}},
                  React.createElement('div',{style:{position:'absolute',left:up?'50%':(50-mag/2)+'%',width:(mag/2)+'%',top:0,bottom:0,borderRadius:4,background:up?'var(--up)':'var(--down)'}})),
                React.createElement('span',{className:'num '+(up?'up':'down'),style:{width:52,textAlign:'right',fontSize:12}},FMT.pct(sp.pct)))
            })
          )
        )
      )
    ),

    // movers row
    React.createElement('div', { className:'grid', style:{ gridTemplateColumns:'repeat(3,1fr)', marginBottom:14 } },
      moverPanel('Top Gainers', gainers, nav, 'up'),
      moverPanel('Top Losers', losers, nav, 'down'),
      moverPanel('Most Active by Trades', active, nav, 'active')
    ),

    // news feed
    React.createElement('div', { className:'panel' },
      React.createElement('div', { className:'panel-head' },
        React.createElement(Icon,{name:'bell', size:16, style:{color:'var(--warn)'}}),
        React.createElement('h3', null, 'News & Announcements')
      ),
      React.createElement('div', null,
        NEWS.map((n,i)=>React.createElement('div', { key:i, style:{ display:'flex', alignItems:'center', gap:12, padding:'11px 16px', borderBottom: i<NEWS.length-1?'1px solid var(--border-soft)':'none' } },
          React.createElement('span', { className:'badge blue', onClick:()=>BY_SYM[n.tag]&&nav('quote',{sym:n.tag}), style:{cursor:'pointer', minWidth:90, justifyContent:'center'} }, n.tag),
          React.createElement('span', { style:{flex:1, fontSize:13} }, n.txt),
          React.createElement('span', { className:'faint', style:{fontSize:11.5, whiteSpace:'nowrap'} }, n.rel)
        ))
      )
    )
  );
}

function moverPanel(title, rows, nav, kind) {
  return React.createElement('div', { className:'panel', key:title },
    React.createElement('div', { className:'panel-head' },
      React.createElement('span', { className:'badge-dot', style:{ width:7,height:7,borderRadius:'50%', background: kind==='up'?'var(--up)':kind==='down'?'var(--down)':'var(--accent)' } }),
      React.createElement('h3', null, title)
    ),
    React.createElement('table', { className:'dt' },
      React.createElement('tbody', null,
        rows.map(s => React.createElement('tr', { key:s.sym, onClick:()=>nav('quote',{sym:s.sym}) },
          React.createElement('td', null,
            React.createElement('div', { className:'sym-cell' },
              React.createElement('div', null,
                React.createElement('div', { className:'tk' }, s.sym),
                React.createElement('div', { className:'ds' }, s.sector)
              )
            )
          ),
          React.createElement('td', { className:'num' }, FMT.n(s.last)),
          React.createElement('td', null, React.createElement(Delta, { pct:s.pct }))
        ))
      )
    )
  );
}

/* ---------- Watch List ---------- */
function WatchList({ nav }) {
  const [tab, setTab] = useState('Public');
  const [favs, setFavs] = useState(()=>new Set(['SQURPHARMA','BEXIMCO','GP','BEACONPHAR','BRACBANK']));
  const rows = tab==='Favorites' ? INSTRUMENTS.filter(s=>favs.has(s.sym)) : INSTRUMENTS;
  function toggleFav(e, sym){ e.stopPropagation(); setFavs(p=>{const n=new Set(p); n.has(sym)?n.delete(sym):n.add(sym); return n;}); }

  return React.createElement('div', { className:'page' },
    React.createElement('div', { className:'page-head' },
      React.createElement('div', null,
        React.createElement('div', { className:'page-title' }, 'Watch List'),
        React.createElement('div', { className:'page-sub' }, rows.length+' instruments · '+favs.size+' favorites')
      ),
      React.createElement('div', { className:'spacer' }),
      React.createElement(Select, { label:'List', value:'Public — DSE Top', options:['Public — DSE Top','Public — Pharma','My List 1'], onChange:()=>{} }),
      React.createElement('div', { className:'tabs' },
        ['Public','Favorites'].map(t=>React.createElement('button',{key:t,className:'tab'+(t===tab?' active':''),onClick:()=>setTab(t)},t))
      ),
      React.createElement('button', { className:'btn btn-ghost' }, React.createElement(Icon,{name:'plus'}), 'Add')
    ),
    React.createElement('div', { className:'panel' },
      React.createElement('table', { className:'dt' },
        React.createElement('thead', null, React.createElement('tr', null,
          React.createElement('th', null, 'Symbol / Description'),
          React.createElement('th', null, ''),
          React.createElement('th', null, 'Last Traded'),
          React.createElement('th', null, 'Volume'),
          React.createElement('th', null, 'Trend'),
          React.createElement('th', null, '% Chg'),
          React.createElement('th', null, 'Chg'),
          React.createElement('th', null, '')
        )),
        React.createElement('tbody', null,
          rows.map(s=>React.createElement('tr', { key:s.sym, onClick:()=>nav('quote',{sym:s.sym}) },
            React.createElement('td', null, React.createElement('div',{className:'sym-cell'},
              React.createElement(SymTag,{sym:s.sym}),
              React.createElement('div',null,
                React.createElement('div',{className:'tk'},s.sym),
                React.createElement('div',{className:'ds'},s.desc)
              )
            )),
            React.createElement('td', { onClick:e=>toggleFav(e,s.sym), style:{cursor:'pointer'} },
              React.createElement(Icon,{name:'star', size:15, style:{ color: favs.has(s.sym)?'var(--warn)':'var(--text-faint)', fill: favs.has(s.sym)?'var(--warn)':'none' }})),
            React.createElement('td', { className:'num', style:{fontWeight:600, color: s.pct>0?'var(--up)':s.pct<0?'var(--down)':'var(--text)'} }, FMT.n(s.last)),
            React.createElement('td', { className:'num dim' }, FMT.big(s.vol)),
            React.createElement('td', null, React.createElement('div',{style:{display:'inline-block'}},React.createElement(Sparkline,{data:s.spark, up:s.pct>=0}))),
            React.createElement('td', null, React.createElement(Delta,{pct:s.pct})),
            React.createElement('td', { className:'num '+(s.chg>0?'up':s.chg<0?'down':'flat') }, FMT.sign(s.chg)),
            React.createElement('td', null, React.createElement('button',{className:'btn btn-buy', style:{padding:'5px 12px', fontSize:12}, onClick:e=>{e.stopPropagation(); nav('trade',{sym:s.sym, side:'Buy'});}}, 'Trade'))
          ))
        )
      )
    )
  );
}

/* ---------- Top Stocks ---------- */
function TopStocks({ nav }) {
  const gainers = [...INSTRUMENTS].sort((a,b)=>b.pct-a.pct).slice(0,8);
  const losers  = [...INSTRUMENTS].sort((a,b)=>a.pct-b.pct).slice(0,8);
  const active  = [...INSTRUMENTS].sort((a,b)=>b.trades-a.trades).slice(0,8);
  return React.createElement('div', { className:'page' },
    React.createElement('div', { className:'page-head' },
      React.createElement('div', null, React.createElement('div',{className:'page-title'},'Top Stocks')),
      React.createElement('div', { className:'spacer' }),
      React.createElement(Select, { label:'Market', value:'DSE', options:['DSE','CSE'], onChange:()=>{} }),
      React.createElement(Select, { label:'Board', value:'Main', options:['Main','SME','ATB'], onChange:()=>{} })
    ),
    React.createElement('div', { className:'grid', style:{gridTemplateColumns:'repeat(3,1fr)'} },
      bigMoverPanel('Top Gainers','up',gainers,nav),
      bigMoverPanel('Top Losers','down',losers,nav),
      bigMoverPanel('Most Active by Trades','active',active,nav)
    )
  );
}
function bigMoverPanel(title,kind,rows,nav){
  return React.createElement('div',{className:'panel',key:title},
    React.createElement('div',{className:'panel-head'},
      React.createElement('span',{className:'badge-dot',style:{width:7,height:7,borderRadius:'50%',background:kind==='up'?'var(--up)':kind==='down'?'var(--down)':'var(--accent)'}}),
      React.createElement('h3',null,title)),
    React.createElement('table',{className:'dt'},
      React.createElement('thead',null,React.createElement('tr',null,
        React.createElement('th',null,'Symbol'),React.createElement('th',null,'LTP'),
        React.createElement('th',null,kind==='active'?'Trades':'Chg'),React.createElement('th',null,'%'))),
      React.createElement('tbody',null,
        rows.map(s=>React.createElement('tr',{key:s.sym,onClick:()=>nav('quote',{sym:s.sym})},
          React.createElement('td',null,React.createElement('div',{className:'sym-cell'},
            React.createElement('div',null,React.createElement('div',{className:'tk'},s.sym),React.createElement('div',{className:'ds'},s.desc.slice(0,22))))),
          React.createElement('td',{className:'num'},FMT.n(s.last)),
          React.createElement('td',{className:'num '+(kind==='active'?'dim':s.chg>0?'up':'down')}, kind==='active'?FMT.int(s.trades):FMT.sign(s.chg)),
          React.createElement('td',null,React.createElement(Delta,{pct:s.pct}))
        )))
    )
  );
}

/* ---------- Indices ---------- */
function IndicesScreen({ nav }) {
  return React.createElement('div',{className:'page'},
    React.createElement('div',{className:'page-head'},
      React.createElement('div',null,React.createElement('div',{className:'page-title'},'Indices')),
      React.createElement('div',{className:'spacer'}),
      React.createElement(Select,{label:'Exchange',value:'DSE',options:['DSE','CSE'],onChange:()=>{}})),
    React.createElement('div',{className:'panel'},
      React.createElement('table',{className:'dt'},
        React.createElement('thead',null,React.createElement('tr',null,
          React.createElement('th',null,'Index'),React.createElement('th',null,'Description'),
          React.createElement('th',null,'Last'),React.createElement('th',null,'Trend'),
          React.createElement('th',null,'Volume'),React.createElement('th',null,'% Chg'),React.createElement('th',null,'Chg'))),
        React.createElement('tbody',null,
          INDICES.map(ix=>React.createElement('tr',{key:ix.code},
            React.createElement('td',null,React.createElement('span',{className:'tk',style:{fontWeight:600}},ix.code)),
            React.createElement('td',{className:'dim',style:{textAlign:'left'}},ix.desc),
            React.createElement('td',{className:'num',style:{fontWeight:600}},FMT.n(ix.last)),
            React.createElement('td',null,React.createElement('div',{style:{display:'inline-block'}},React.createElement(Sparkline,{data:ix.series.slice(-20),up:ix.chg>=0}))),
            React.createElement('td',{className:'num dim'},FMT.big(ix.vol)),
            React.createElement('td',null,React.createElement(Delta,{pct:ix.pct})),
            React.createElement('td',{className:'num '+(ix.chg>0?'up':'down')},FMT.sign(ix.chg))
          )))
      )
    )
  );
}

function sectorPerf(){
  const map = {};
  INSTRUMENTS.forEach(s=>{ (map[s.sector] = map[s.sector]||[]).push(s.pct); });
  return Object.entries(map).map(([name,arr])=>({ name, pct:+(arr.reduce((a,x)=>a+x,0)/arr.length).toFixed(2) }))
    .sort((a,b)=>b.pct-a.pct);
}

export {
  MarketOverview,
  WatchList,
  TopStocks,
  IndicesScreen,
};
