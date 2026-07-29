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
   FUNDS — Deposit / Withdraw + Transactions ledger
   ============================================================ */

function MethodLogo({ m, size }) {
  return React.createElement('div', { className:'method-logo', style:{ background:m.color, width:size, height:size } },
    m.icon ? React.createElement(Icon,{name:m.icon,size:20}) :
    m.symbol ? React.createElement('span',{style:{fontSize:20}},m.symbol) :
    m.letter
  );
}

function Funds({ nav, params, balance, deposit, withdraw, txns, toast }) {
  const [mode, setMode] = useState(params.mode === 'withdraw' ? 'withdraw' : 'deposit');
  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState('bkash');
  const [confirm, setConfirm] = useState(false);

  useEffect(()=>{ setMode(params.mode === 'withdraw' ? 'withdraw' : 'deposit'); setAmount(0); setConfirm(false); }, [params.mode]);

  const isDep = mode === 'deposit';
  const quick = [1000, 5000, 25000, 50000];
  const overLimit = !isDep && amount > balance;
  const valid = amount > 0 && (isDep || !overLimit);
  const selMethod = FUND_METHODS.find(x=>x.id===method);
  const balanceAfter = isDep ? balance + amount : balance - amount;

  function doConfirm(){
    if (!valid) return;
    if (isDep){
      deposit(amount, selMethod.name);
      toast({ kind:'ok', title:'Deposit initiated', desc:`${FMT.bdt(amount)} via ${selMethod.name}` });
    } else {
      withdraw(amount);
      toast({ kind:'ok', title:'Withdrawal requested', desc:`${FMT.bdt(amount)} to ${LINKED_BANK.bank} ${LINKED_BANK.acc}` });
    }
    setConfirm(false);
    setAmount(0);
  }

  const recent = txns.slice(0,4);

  return React.createElement('div', { className:'page', style:{ maxWidth:1180 } },
    React.createElement('div', { className:'page-head' },
      React.createElement('div', null,
        React.createElement('div',{className:'page-title'},'Funds'),
        React.createElement('div',{className:'page-sub'},'Deposit & withdraw · Settlement account ',React.createElement('span',{className:'mono'},SETTLEMENT.ac))),
      React.createElement('div',{className:'spacer'}),
      React.createElement('button',{className:'btn btn-ghost',onClick:()=>nav('transactions')},React.createElement(Icon,{name:'transactions',size:16}),'Transactions')
    ),

    React.createElement('div', { className:'grid', style:{ gridTemplateColumns:'minmax(0,1fr) 360px', alignItems:'start' } },

      // LEFT — form
      React.createElement('div', { className:'panel', style:{ padding:'20px 22px' } },
        React.createElement('div', { className:'fund-toggle', style:{ marginBottom:20 } },
          React.createElement('button',{className:'dep'+(isDep?' on':''),onClick:()=>setMode('deposit')},React.createElement(Icon,{name:'deposit',size:17}),'Deposit'),
          React.createElement('button',{className:'wd'+(!isDep?' on':''),onClick:()=>setMode('withdraw')},React.createElement(Icon,{name:'withdraw',size:17}),'Withdraw')
        ),

        React.createElement('label',{style:{fontSize:11,letterSpacing:'0.8px',textTransform:'uppercase',color:'var(--text-dim)',fontWeight:600,display:'block',marginBottom:8}},'Amount (BDT)'),
        React.createElement('div',{className:'amount-field'},
          React.createElement('span',{className:'pre'},'৳'),
          React.createElement('input',{type:'number',value:amount||'',placeholder:'0',onChange:e=>setAmount(Math.max(0,+e.target.value))}),
          React.createElement('span',{className:'ccy'},'BDT')
        ),
        React.createElement('div',{className:'quick-amt'},
          quick.map(q=>React.createElement('button',{key:q,onClick:()=>setAmount(a=>a+q)},'+'+ (q/1000).toFixed(1) +'K'))),
        overLimit && React.createElement('div',{style:{color:'var(--down)',fontSize:12,marginTop:10,display:'flex',alignItems:'center',gap:6}},
          React.createElement(Icon,{name:'alert',size:14}),'Amount exceeds available cash ('+FMT.bdt(balance)+').'),

        React.createElement('div',{style:{height:1,background:'var(--border-soft)',margin:'20px 0'}}),

        isDep ?
          // deposit methods
          React.createElement('div',null,
            React.createElement('label',{style:{fontSize:11,letterSpacing:'0.8px',textTransform:'uppercase',color:'var(--text-dim)',fontWeight:600,display:'block',marginBottom:10}},'Deposit Method'),
            FUND_METHODS.map(m=>React.createElement('button',{key:m.id,className:'method-card'+(m.id===method?' on':''),onClick:()=>setMethod(m.id)},
              React.createElement(MethodLogo,{m}),
              React.createElement('div',{style:{flex:1}},
                React.createElement('div',{className:'method-name'},m.name,
                  m.instant && React.createElement('span',{className:'badge green',style:{padding:'1px 7px',fontSize:9.5}},'INSTANT')),
                React.createElement('div',{className:'method-detail'},m.detail)),
              React.createElement('div',{className:'method-radio'})
            ))
          )
        :
          // withdraw destination
          React.createElement('div',null,
            React.createElement('label',{style:{fontSize:11,letterSpacing:'0.8px',textTransform:'uppercase',color:'var(--text-dim)',fontWeight:600,display:'block',marginBottom:10}},'Withdraw To'),
            React.createElement('div',{className:'method-card on',style:{cursor:'default'}},
              React.createElement('div',{className:'method-logo',style:{background:'#1F5FBF'}},React.createElement(Icon,{name:'bank',size:20})),
              React.createElement('div',{style:{flex:1}},
                React.createElement('div',{className:'method-name'},LINKED_BANK.name),
                React.createElement('div',{className:'method-detail'},LINKED_BANK.acc+' · '+LINKED_BANK.branch)),
              LINKED_BANK.verified && React.createElement('span',{className:'badge green'},React.createElement('span',{className:'badge-dot',style:{background:'currentColor'}}),'Verified')
            ),
            React.createElement('div',{className:'fund-note',style:{marginTop:12}},
              'Withdrawals settle to your linked bank account via BEFTN within 1 business day. Max available: ',React.createElement('b',null,FMT.bdt(balance)),'.')
          ),

        React.createElement('div',{className:'fund-summary'},
          React.createElement('span',{className:'k'},isDep?'You Deposit':'You Withdraw'),
          React.createElement('span',{className:'v '+(isDep?'up':'')},FMT.bdt(amount))),

        React.createElement('button',{className:'btn btn-lg btn-block '+(isDep?'btn-buy':'btn-primary'),disabled:!valid,onClick:()=>setConfirm(true),style:{marginTop:6}},
          isDep?'Deposit':'Withdraw',' ',amount>0?FMT.bdt(amount):'')
      ),

      // RIGHT — account rail
      React.createElement('div', { className:'grid' },
        React.createElement('div', { className:'cash-card' },
          React.createElement('button',{className:'cc-list',onClick:()=>nav('transactions')},React.createElement(Icon,{name:'transactions',size:18})),
          React.createElement('div',{className:'cc-label'},'Available Cash'),
          React.createElement('div',{className:'cc-amt'},FMT.n(balance),React.createElement('span',{className:'ccy'},'BDT')),
          React.createElement('div',{className:'cc-ac'},SETTLEMENT.ac+' · '+SETTLEMENT.label)
        ),
        React.createElement('div', { className:'panel' },
          React.createElement('div',{className:'panel-head'},React.createElement('h3',null,'Recent Activity'),
            React.createElement('div',{className:'spacer'}),
            React.createElement('button',{className:'tab',style:{padding:'3px 10px'},onClick:()=>nav('transactions')},'View all')),
          recent.map((t,i)=>{
            const inc = t.amount>=0;
            return React.createElement('div',{key:i,style:{display:'flex',alignItems:'center',gap:11,padding:'11px 16px',borderBottom:i<recent.length-1?'1px solid var(--border-soft)':'none'}},
              React.createElement('div',{className:'txn-ic '+(inc?'in':'out'),style:{width:32,height:32,borderRadius:8}},React.createElement(Icon,{name:inc?'deposit':'withdraw',size:16})),
              React.createElement('div',{style:{flex:1,minWidth:0}},
                React.createElement('div',{style:{fontSize:13,fontWeight:500}},t.type),
                React.createElement('div',{className:'faint',style:{fontSize:11,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}},t.method)),
              React.createElement('div',{className:'num '+(inc?'up':'down'),style:{fontSize:13,fontWeight:600}},(inc?'+':'−')+FMT.int(Math.abs(t.amount))))
          })
        )
      )
    ),

    confirm && React.createElement('div',{className:'modal-overlay',onClick:()=>setConfirm(false)},
      React.createElement('div',{className:'modal',style:{width:400},onClick:e=>e.stopPropagation()},
        React.createElement('div',{className:'modal-head'},
          React.createElement('div',{className:'method-logo',style:{width:34,height:34,borderRadius:9,background:isDep?selMethod.color:'#1F5FBF',fontSize:15}},
            isDep ? (selMethod.icon?React.createElement(Icon,{name:selMethod.icon,size:17}):selMethod.symbol?React.createElement('span',null,selMethod.symbol):selMethod.letter)
                  : React.createElement(Icon,{name:'bank',size:17})),
          React.createElement('h3',null,isDep?'Confirm Deposit':'Confirm Withdrawal')),
        React.createElement('div',{className:'modal-body'},
          React.createElement('div',{style:{border:'1px solid var(--border-soft)',borderRadius:10,overflow:'hidden'}},
            confRow(isDep?'From':'To', isDep?selMethod.name:(LINKED_BANK.name+' '+LINKED_BANK.acc)),
            confRow('Amount', FMT.int(amount)+' BDT'),
            confRow('Fee', '0.00'),
            React.createElement('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'baseline',padding:'12px 14px',background:'var(--panel-2)'}},
              React.createElement('span',{style:{fontSize:13,fontWeight:600}},'Balance after'),
              React.createElement('span',{className:'num',style:{fontSize:14,fontWeight:700}},FMT.n(balanceAfter)+' BDT'))
          )),
        React.createElement('div',{className:'modal-foot'},
          React.createElement('button',{className:'btn btn-block btn-ghost',onClick:()=>setConfirm(false)},'Cancel'),
          React.createElement('button',{className:'btn btn-block '+(isDep?'btn-buy':'btn-primary'),onClick:doConfirm},'Confirm'))
      ))
  );
}

function confRow(k, v){
  return React.createElement('div',{style:{display:'flex',justifyContent:'space-between',alignItems:'baseline',padding:'12px 14px',borderBottom:'1px solid var(--border-soft)'}},
    React.createElement('span',{className:'dim',style:{fontSize:13}},k),
    React.createElement('span',{className:'num',style:{fontSize:13.5,fontWeight:600}},v));
}

/* ---------- Transactions ledger ---------- */
function Transactions({ nav, txns }) {
  const [filter, setFilter] = useState('All');
  const rows = txns.filter(t => filter==='All' || (filter==='Deposit'&&t.amount>=0) || (filter==='Withdrawal'&&t.amount<0));
  const totalIn = txns.filter(t=>t.amount>=0).reduce((a,t)=>a+t.amount,0);
  const totalOut = txns.filter(t=>t.amount<0).reduce((a,t)=>a+t.amount,0);

  return React.createElement('div',{className:'page',style:{maxWidth:1040}},
    React.createElement('div',{className:'page-head'},
      React.createElement('div',null,
        React.createElement('div',{className:'page-title'},'Transactions'),
        React.createElement('div',{className:'page-sub'},rows.length+' records · settlement account ledger')),
      React.createElement('div',{className:'spacer'}),
      React.createElement('button',{className:'btn btn-primary',onClick:()=>nav('deposit')},React.createElement(Icon,{name:'plus',size:16}),'New Transfer')
    ),

    React.createElement('div',{className:'grid',style:{gridTemplateColumns:'repeat(3,1fr)',marginBottom:14}},
      React.createElement('div',{className:'stat-card'},React.createElement('div',{className:'lbl'},'Total Deposits'),React.createElement('div',{className:'big up'},'+'+FMT.int(totalIn))),
      React.createElement('div',{className:'stat-card'},React.createElement('div',{className:'lbl'},'Total Withdrawals'),React.createElement('div',{className:'big down'},FMT.int(totalOut))),
      React.createElement('div',{className:'stat-card'},React.createElement('div',{className:'lbl'},'Net Flow'),React.createElement('div',{className:'big'},(totalIn+totalOut>=0?'+':'')+FMT.int(totalIn+totalOut)))
    ),

    React.createElement('div',{style:{display:'flex',gap:8,marginBottom:14}},
      ['All','Deposit','Withdrawal'].map(f=>React.createElement('button',{key:f,className:'chip',onClick:()=>setFilter(f),
        style:{cursor:'pointer',background:f===filter?'var(--accent-soft)':'var(--panel-2)',borderColor:f===filter?'var(--accent-dim)':'var(--border)',color:f===filter?'var(--accent-2)':'var(--text-dim)'}},f))
    ),

    React.createElement('div',{className:'panel'},
      rows.length===0 ? React.createElement('div',{className:'empty'},'No transactions match this filter.') :
      rows.map((t,i)=>{
        const inc = t.amount>=0;
        return React.createElement('div',{key:i,className:'txn-row'},
          React.createElement('div',{className:'txn-ic '+(inc?'in':'out')},React.createElement(Icon,{name:inc?'deposit':'withdraw',size:19})),
          React.createElement('div',{style:{flex:1,minWidth:0}},
            React.createElement('div',{style:{fontSize:14,fontWeight:600}},t.type),
            React.createElement('div',{className:'faint',style:{fontSize:12,marginTop:1}},t.method)),
          React.createElement('div',{style:{textAlign:'right',minWidth:120}},
            React.createElement('div',{className:'mono faint',style:{fontSize:11}},t.date),
            React.createElement('div',{className:'mono faint',style:{fontSize:11}},t.ref)),
          React.createElement('div',{style:{textAlign:'right',minWidth:120}},
            React.createElement('div',{className:'txn-amt '+(inc?'up':'down')},(inc?'+':'−')+FMT.int(Math.abs(t.amount))),
            React.createElement('div',{style:{marginTop:3}},React.createElement('span',{className:'badge green',style:{padding:'1px 8px',fontSize:10}},
              React.createElement('span',{className:'badge-dot',style:{background:'currentColor'}}),t.status)))
        )
      })
    )
  );
}

export {
  Funds,
  Transactions,
};
