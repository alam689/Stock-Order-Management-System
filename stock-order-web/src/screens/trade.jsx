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
   TRADE TERMINAL — order entry, validation, confirm modal
   ============================================================ */

function TradeTerminal({ nav, params, placeOrder, toast }) {
  const sym = params.sym || 'SQURPHARMA';
  const s = BY_SYM[sym];
  const [side, setSide] = useState(params.side || 'Buy');
  const [orderType, setOrderType] = useState('Limit');
  const [tif, setTif] = useState('DAY');
  const [qty, setQty] = useState(100);
  const [disclosed, setDisclosed] = useState(0);
  const [price, setPrice] = useState(s.last);
  const [allOrNone, setAllOrNone] = useState(false);
  const [picker, setPicker] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [err, setErr] = useState(null);

  useEffect(()=>{ setPrice(BY_SYM[sym].last); setSide(params.side || side); }, [sym]);

  const isMarket = orderType !== 'Limit';
  const effPrice = isMarket ? s.last : price;
  const orderValue = +(effPrice * qty).toFixed(2);
  const commission = +(orderValue * 0.004).toFixed(2);
  const vat = +(commission * 0.15).toFixed(2);
  const netValue = side==='Buy' ? orderValue + commission + vat : orderValue - commission - vat;

  const holding = HOLDINGS.find(h=>h.sym===sym);
  const availQty = holding ? holding.qty : 0;
  const bp = PORTFOLIO_SUMMARY.buyingPower;

  const depth = useMemo(()=>genDepth(sym, 6), [sym]);
  const tick = Math.max(0.1, +(s.last*0.001).toFixed(1));

  function bump(d){ setPrice(p=>Math.max(0,+(p + d*tick).toFixed(2))); }
  function bumpQty(d){ setQty(q=>Math.max(0, q + d)); }

  function validate(){
    if (qty <= 0) return { msg:'Quantity must be greater than zero.' };
    if (disclosed > 0 && disclosed <= qty*0.10)
      return { msg:'Disclosed quantity should be greater than 10 percentage of the order quantity.' };
    if (disclosed > qty)
      return { msg:'Disclosed quantity cannot exceed the order quantity.' };
    if (side==='Sell' && qty > availQty)
      return { msg:`Sell quantity exceeds available holdings (${FMT.int(availQty)} ${sym}).` };
    return null;
  }

  function onReview(){
    const v = validate();
    if (v){ setErr(v.msg); return; }
    setConfirm(true);
  }

  function onConfirm(){
    // buying power check → reject path
    const exceedsBP = side==='Buy' && netValue > bp;
    const order = makeOrder({
      sym, side, type:orderType, tif, qty,
      price: +effPrice.toFixed(2), disclosedQty: disclosed,
      status: exceedsBP ? 'Rejected' : 'Queued',
      reason: exceedsBP ? `You are not authorized to exceed the buying power by more than ${FMT.bdt(netValue-bp)}.` : '',
      time: new Date().toLocaleTimeString('en-GB'),
    });
    placeOrder(order);
    setConfirm(false);
    if (exceedsBP) {
      toast({ kind:'err', title:'Order Rejected', desc:'Exceeds available buying power.' });
    } else {
      toast({ kind:'ok', title:`${side} order placed`, desc:`${FMT.int(qty)} ${sym} @ ${FMT.n(effPrice)} · Queued` });
    }
  }

  const valid = !validate();

  return React.createElement('div', { className:'page', style:{ maxWidth:1280 } },
    React.createElement('div', { className:'page-head' },
      React.createElement('div', null,
        React.createElement('div', { className:'page-title' }, 'Trade'),
        React.createElement('div', { className:'page-sub' }, 'Account ', React.createElement('span',{className:'mono'},USER.id),' · Order entry')
      ),
      React.createElement('div', { className:'spacer' }),
      React.createElement('div', { className:'chip' }, 'Buying Power ',
        React.createElement('b',{className:'num',style:{color:'var(--text)',marginLeft:5}}, FMT.bdt(bp))),
      React.createElement('button', { className:'btn btn-ghost', onClick:()=>nav('orders') }, React.createElement(Icon,{name:'orders',size:16}),'Order List')
    ),

    React.createElement('div', { className:'grid', style:{ gridTemplateColumns:'1.35fr 1fr', alignItems:'start' } },

      // LEFT: market context (symbol + chart + ladder)
      React.createElement('div', { className:'grid' },
        React.createElement('div', { className:'panel', style:{position:'relative'} },
          React.createElement('div', { style:{ display:'flex', alignItems:'center', gap:12, padding:'12px 16px' } },
            React.createElement(SymTag, { sym:s.sym }),
            React.createElement('div', { style:{flex:1} },
              React.createElement('div', { style:{display:'flex',alignItems:'center',gap:8} },
                React.createElement('span',{style:{fontSize:16,fontWeight:700}},s.sym),
                React.createElement('button',{className:'icon-btn',style:{width:24,height:24},onClick:()=>setPicker(p=>!p)},React.createElement(Icon,{name:'chevdown',size:14}))
              ),
              React.createElement('div',{className:'dim',style:{fontSize:11.5}},s.desc)
            ),
            React.createElement('div',{style:{textAlign:'right'}},
              React.createElement('div',{className:'num '+(s.chg>=0?'up':'down'),style:{fontSize:22,fontWeight:600}},FMT.n(s.last)),
              React.createElement(Delta,{pct:s.pct,abs:s.chg,showAbs:true,size:12})
            )
          ),
          React.createElement('div', { className:'kv-grid', style:{gridTemplateColumns:'repeat(4,1fr)', borderTop:'1px solid var(--border-soft)'} },
            [['Bid',FMT.n(s.bid),'up'],['Ask',FMT.n(s.ask),'down'],['Low',FMT.n(s.low)],['High',FMT.n(s.high)],
             ['Min',FMT.n(s.dayMin)],['Max',FMT.n(s.dayMax)],['Volume',FMT.big(s.vol)],['Avail. Qty',side==='Sell'?FMT.int(availQty):'—']]
             .map(([k,v,c],i)=>React.createElement('div',{key:i,style:{padding:'8px 12px',textAlign:'center',borderRight:(i%4!==3)?'1px solid var(--border-soft)':'none',borderBottom:i<4?'1px solid var(--border-soft)':'none'}},
               React.createElement('div',{className:'faint',style:{fontSize:10}},k),
               React.createElement('div',{className:'num '+(c||''),style:{fontSize:13,fontWeight:600, color: k==='Avail. Qty'&&side==='Sell'?'var(--warn)':undefined}},v)))
          ),
          picker && React.createElement('div', { style:{ position:'absolute', top:64, left:16, width:320, maxHeight:320, overflowY:'auto', background:'var(--panel-2)', border:'1px solid var(--border)', borderRadius:10, zIndex:30, boxShadow:'var(--shadow-pop)', padding:6 } },
            INSTRUMENTS.map(i=>React.createElement('button',{key:i.sym,onClick:()=>{nav('trade',{sym:i.sym,side});setPicker(false);},style:{display:'flex',width:'100%',alignItems:'center',gap:10,padding:'7px 10px',borderRadius:7,background:i.sym===sym?'var(--accent-soft)':'transparent'}},
              React.createElement(SymTag,{sym:i.sym}),
              React.createElement('div',{style:{textAlign:'left',flex:1}},React.createElement('div',{className:'tk',style:{fontSize:13}},i.sym),React.createElement('div',{className:'ds'},i.desc.slice(0,26))),
              React.createElement('span',{className:'num '+(i.pct>=0?'up':'down'),style:{fontSize:12}},FMT.n(i.last))))
          )
        ),
        React.createElement('div', { className:'panel' },
          React.createElement('div',{className:'panel-head'},React.createElement('h3',null,'Order Book'),
            React.createElement('div',{className:'spacer'}),
            React.createElement('span',{className:'faint',style:{fontSize:11}},'Click a price to set limit')),
          React.createElement('div', { style:{padding:'8px 0'} },
            depth.offers.slice().reverse().map((of,i)=>React.createElement('div',{key:'o'+i,className:'depth-row',style:{cursor:'pointer'},onClick:()=>{setOrderType('Limit');setPrice(of.price);}},
              React.createElement('div',{className:'fillbar',style:{left:0,width:(of.qty/depth.maxOff*100)+'%',background:'var(--down-bar)'}}),
              React.createElement('span',{className:'down',style:{fontWeight:600,textAlign:'left'}},FMT.n(of.price)),
              React.createElement('span',{className:'dim'},FMT.int(of.qty)),
              React.createElement('span',{className:'faint'},of.splits))),
            React.createElement('div',{style:{textAlign:'center',padding:'6px',fontSize:11,color:'var(--text-faint)',borderTop:'1px solid var(--border-soft)',borderBottom:'1px solid var(--border-soft)',margin:'2px 0'}},
              'Spread ', React.createElement('span',{className:'num',style:{color:'var(--text-dim)'}}, FMT.n(s.ask-s.bid))),
            depth.bids.map((bd,i)=>React.createElement('div',{key:'b'+i,className:'depth-row',style:{cursor:'pointer'},onClick:()=>{setOrderType('Limit');setPrice(bd.price);}},
              React.createElement('div',{className:'fillbar',style:{right:0,width:(bd.qty/depth.maxBid*100)+'%',background:'var(--up-bar)'}}),
              React.createElement('span',{className:'faint'},bd.splits),
              React.createElement('span',{className:'dim'},FMT.int(bd.qty)),
              React.createElement('span',{className:'up',style:{fontWeight:600}},FMT.n(bd.price))))
          )
        )
      ),

      // RIGHT: order ticket
      React.createElement('div', { className:'panel', style:{ position:'sticky', top:0 } },
        React.createElement('div', { className:'panel-body' },
          // side toggle
          React.createElement('div', { className:'ticket-side', style:{marginBottom:16} },
            React.createElement('button',{className:side==='Buy'?'buy-on':'',onClick:()=>setSide('Buy')},'BUY'),
            React.createElement('button',{className:side==='Sell'?'sell-on':'',onClick:()=>setSide('Sell')},'SELL')
          ),
          // order type
          React.createElement('div',{className:'field'},
            React.createElement('label',null,'Order Type'),
            React.createElement('div',{className:'pill-row'},
              ['Market','Limit','Market at Best'].map(t=>React.createElement('button',{key:t,className:'pill-opt'+(t===orderType?' on':''),onClick:()=>setOrderType(t)},t)))
          ),
          // price
          React.createElement('div',{className:'field'},
            React.createElement('label',null,'Price ', isMarket && React.createElement('span',{className:'faint'},'(at market)')),
            React.createElement('div',{className:'input-wrap'},
              React.createElement('button',{className:'stepper-btn',onClick:()=>bump(-1),disabled:isMarket},React.createElement(Icon,{name:'minus',size:16})),
              React.createElement('input',{type:'number',value:isMarket?'':price,placeholder:isMarket?FMT.n(s.last):'',disabled:isMarket,onChange:e=>setPrice(+e.target.value)}),
              React.createElement('button',{className:'stepper-btn plus',onClick:()=>bump(1),disabled:isMarket},React.createElement(Icon,{name:'plus',size:16})))
          ),
          // quantity
          React.createElement('div',{className:'field'},
            React.createElement('label',null,'Quantity ', React.createElement('span',{className:'req'},'*')),
            React.createElement('div',{className:'input-wrap'},
              React.createElement('input',{type:'number',value:qty,onChange:e=>setQty(Math.max(0,+e.target.value))}),
              React.createElement('span',{className:'unit'},'shares')),
            React.createElement('div',{className:'quick-qty'},
              [['+1K',1000],['+100',100],['+10',10],['+1',1]].map(([l,v])=>React.createElement('button',{key:l,onClick:()=>bumpQty(v)},l))),
            React.createElement('div',{className:'quick-qty',style:{marginTop:6}},
              [['−1K',-1000],['−100',-100],['−10',-10],['Clr',null]].map(([l,v])=>React.createElement('button',{key:l,onClick:()=> v===null?setQty(0):bumpQty(v)},l)))
          ),
          // disclosed qty + min fill row
          React.createElement('div',{className:'field'},
            React.createElement('label',null,'Disclosed Qty. ', React.createElement('span',{className:'faint'},'(iceberg, optional)')),
            React.createElement('div',{className:'input-wrap'},
              React.createElement('input',{type:'number',value:disclosed,onChange:e=>setDisclosed(Math.max(0,+e.target.value))}),
              React.createElement('span',{className:'unit'},'≥10% of qty'))
          ),
          // TIF
          React.createElement('div',{className:'field'},
            React.createElement('label',null,'Time in Force'),
            React.createElement('div',{className:'pill-row'},
              ['DAY','FAK','Fill or Kill','Session'].map(t=>React.createElement('button',{key:t,className:'pill-opt'+(t===tif?' on':''),onClick:()=>setTif(t)},t)))
          ),
          // all or none
          React.createElement('div',{className:'check-row',onClick:()=>setAllOrNone(a=>!a),style:{marginBottom:14}},
            React.createElement('div',{className:'check-box'+(allOrNone?' on':'')}, allOrNone && React.createElement(Icon,{name:'check',size:12})),
            React.createElement('span',{style:{fontSize:13}},'All or None')
          ),
          // order value
          React.createElement('div',{className:'order-value-box'},
            React.createElement('div',{className:'ov-row'},React.createElement('span',{className:'k'},'Order Value'),React.createElement('span',{className:'v'},FMT.bdt(orderValue))),
            React.createElement('div',{className:'ov-row'},React.createElement('span',{className:'k'},'Commission'),React.createElement('span',{className:'v'},FMT.bdt(commission))),
            React.createElement('div',{className:'ov-row'},React.createElement('span',{className:'k'},'VAT (15%)'),React.createElement('span',{className:'v'},FMT.bdt(vat))),
            React.createElement('div',{className:'ov-row total'},React.createElement('span',{className:'k'},'Net Value'),React.createElement('span',{className:'v '+(side==='Buy'?'':'up')},FMT.bdt(netValue)))
          ),
          // CTA
          React.createElement('button',{className:'btn btn-lg btn-block '+(side==='Buy'?'btn-buy':'btn-sell'),onClick:onReview},
            side+' @ '+(isMarket?'Market':FMT.n(price))
          )
        )
      )
    ),

    // confirm modal
    confirm && React.createElement(ConfirmOrder, { sym, s, side, orderType, tif, qty, price:effPrice, disclosed, orderValue, commission, vat, netValue, isMarket, onCancel:()=>setConfirm(false), onConfirm }),
    // validation error modal
    err && React.createElement('div',{className:'modal-overlay',onClick:()=>setErr(null)},
      React.createElement('div',{className:'modal',style:{width:400},onClick:e=>e.stopPropagation()},
        React.createElement('div',{className:'modal-body',style:{display:'flex',gap:14}},
          React.createElement('div',{className:'err-icon'},React.createElement(Icon,{name:'alert',size:24})),
          React.createElement('div',null,
            React.createElement('div',{style:{fontWeight:600,fontSize:15,marginBottom:4}},'Order cannot be placed'),
            React.createElement('div',{className:'dim',style:{fontSize:13}},err))),
        React.createElement('div',{className:'modal-foot',style:{justifyContent:'flex-end'}},
          React.createElement('button',{className:'btn btn-primary',onClick:()=>setErr(null)},'Got it'))
      ))
  );
}

function ConfirmOrder({ sym, s, side, orderType, tif, qty, price, disclosed, orderValue, commission, vat, netValue, isMarket, onCancel, onConfirm }) {
  return React.createElement('div', { className:'modal-overlay', onClick:onCancel },
    React.createElement('div', { className:'modal', onClick:e=>e.stopPropagation() },
      React.createElement('div', { className:'modal-head' },
        React.createElement('span',{className:'badge '+(side==='Buy'?'green':'red')}, side.toUpperCase()),
        React.createElement('h3', null, 'Confirm Order'),
        React.createElement('div',{className:'spacer',style:{flex:1}}),
        React.createElement('button',{className:'icon-btn',onClick:onCancel},React.createElement(Icon,{name:'x',size:18}))
      ),
      React.createElement('div', { className:'modal-body' },
        React.createElement('div',{style:{display:'flex',alignItems:'center',gap:12,marginBottom:14}},
          React.createElement(SymTag,{sym}),
          React.createElement('div',null,
            React.createElement('div',{style:{fontWeight:600}},sym),
            React.createElement('div',{className:'dim',style:{fontSize:12}},s.desc))),
        React.createElement('div',{className:'kv-grid',style:{gridTemplateColumns:'1fr 1fr',border:'1px solid var(--border-soft)',borderRadius:8,overflow:'hidden',marginBottom:14}},
          [['Side',side],['Exchange','DSE'],['Price',isMarket?'Market':FMT.n(price)],['Quantity',FMT.int(qty)],
           ['Order Type',orderType],['TIF',tif],['Disclosed',disclosed||'—'],['All or None','No']]
           .map(([k,v],i)=>React.createElement('div',{key:i,className:'kv'},React.createElement('span',{className:'k'},k),React.createElement('span',{className:'v'},v)))
        ),
        React.createElement('div',{className:'order-value-box',style:{margin:0}},
          React.createElement('div',{className:'ov-row'},React.createElement('span',{className:'k'},'Order Value'),React.createElement('span',{className:'v'},FMT.bdt(orderValue))),
          React.createElement('div',{className:'ov-row'},React.createElement('span',{className:'k'},'Commission'),React.createElement('span',{className:'v'},FMT.bdt(commission))),
          React.createElement('div',{className:'ov-row'},React.createElement('span',{className:'k'},'VAT'),React.createElement('span',{className:'v'},FMT.bdt(vat))),
          React.createElement('div',{className:'ov-row total'},React.createElement('span',{className:'k'},'Net Value'),React.createElement('span',{className:'v'},FMT.bdt(netValue)))
        )
      ),
      React.createElement('div', { className:'modal-foot' },
        React.createElement('button',{className:'btn btn-block btn-ghost',onClick:onCancel},'Cancel'),
        React.createElement('button',{className:'btn btn-block '+(side==='Buy'?'btn-buy':'btn-sell'),onClick:onConfirm},'Confirm Order')
      )
    )
  );
}

export {
  TradeTerminal,
};
