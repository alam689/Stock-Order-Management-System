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
   LOGIN — split brand panel + credentials
   Demo auth: any non-empty user/pass works, or use the prefill.
   ============================================================ */

// Shared split shell: dark brand panel (left) + content slot (right)
function AuthShell({ theme, children }) {
  const movers = [...INSTRUMENTS].sort((a,b)=>b.pct-a.pct).slice(0,2)
    .concat([...INSTRUMENTS].sort((a,b)=>a.pct-b.pct).slice(0,1));
  return React.createElement('div', { className:'login-wrap', 'data-theme':theme.toLowerCase() },
    React.createElement('div', { className:'login-brand' },
      React.createElement('div', { className:'lb-top' },
        React.createElement('div',{className:'brand-mark',style:{width:38,height:38,borderRadius:10}},React.createElement(Icon,{name:'trade',size:21,style:{color:'#fff'}})),
        React.createElement('div',null,
          React.createElement('div',{className:'lb-name'},'Parket ',React.createElement('b',null,'Terminal')),
          React.createElement('div',{className:'lb-sub'},'DSE · BDT'))
      ),
      React.createElement('div', { className:'login-hero' },
        React.createElement('h1', null, 'Trade the Dhaka Stock Exchange with clarity.'),
        React.createElement('p', null, 'Live market depth, fast order entry, and your full portfolio — in one elegant terminal built for the web.'),
        React.createElement('div', { className:'login-mini' },
          React.createElement('div',{className:'mi'},React.createElement('div',{className:'k'},'DSEX'),React.createElement('div',{className:'v up'},FMT.n(INDICES[0].last))),
          React.createElement('div',{className:'mi'},React.createElement('div',{className:'k'},'Turnover'),React.createElement('div',{className:'v'},MARKET_AGG.turnover)),
          React.createElement('div',{className:'mi'},React.createElement('div',{className:'k'},'Advancers'),React.createElement('div',{className:'v up'},MARKET_BREADTH.up))
        )
      ),
      React.createElement('div', { className:'login-ticker' },
        movers.map(s=>React.createElement('div',{key:s.sym,className:'row'},
          React.createElement('span',{className:'sym'},s.sym),
          React.createElement('span',{className:'num',style:{color:'#fff'}},FMT.n(s.last)),
          React.createElement(Delta,{pct:s.pct,size:12})
        ))
      ),
      React.createElement('div', { className:'login-foot' }, '© 2026 Parket Terminal · Demonstration build. Not investment advice.')
    ),
    React.createElement('div', { className:'login-panel' }, children)
  );
}

function Login({ onLogin, onRegister, theme }) {
  const [uid, setUid] = useState('');
  const [pwd, setPwd] = useState('');
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  function submit(e){
    e && e.preventDefault();
    if (!uid.trim() || !pwd){ setErr('Please enter both your User ID and password.'); return; }
    setErr(''); setBusy(true);
    setTimeout(()=>{ setBusy(false); onLogin(uid.trim().toUpperCase()); }, 650);
  }
  function fillDemo(){ setUid(USER.id); setPwd('demo1234'); setErr(''); }

  return React.createElement(AuthShell, { theme },
      React.createElement('form', { className:'login-card', onSubmit:submit },
        React.createElement('h2', null, 'Sign in'),
        React.createElement('div', { className:'sub' }, 'Access your trading account'),

        err && React.createElement('div',{className:'login-error'},React.createElement(Icon,{name:'alert',size:15}),err),

        React.createElement('div', { className:'login-field' },
          React.createElement('label', null, 'User ID'),
          React.createElement('div',{className:'login-input'},
            React.createElement(Icon,{name:'summary',size:17}),
            React.createElement('input',{value:uid,onChange:e=>setUid(e.target.value),placeholder:'e.g. G5569',autoComplete:'username',autoFocus:true}))
        ),
        React.createElement('div', { className:'login-field' },
          React.createElement('label', null, 'Password', React.createElement('a',{href:'#',onClick:e=>e.preventDefault()},'Forgot?')),
          React.createElement('div',{className:'login-input'},
            React.createElement(Icon,{name:'lock',size:17}),
            React.createElement('input',{type:show?'text':'password',value:pwd,onChange:e=>setPwd(e.target.value),placeholder:'••••••••',autoComplete:'current-password'}),
            React.createElement('span',{className:'eye',onClick:()=>setShow(s=>!s)},React.createElement(Icon,{name:show?'quote':'info',size:16})))
        ),

        React.createElement('div',{style:{display:'flex',alignItems:'center',justifyContent:'space-between',margin:'4px 0 20px'}},
          React.createElement('label',{className:'check-row',onClick:()=>setRemember(r=>!r),style:{margin:0}},
            React.createElement('div',{className:'check-box'+(remember?' on':'')}, remember && React.createElement(Icon,{name:'check',size:12})),
            React.createElement('span',{style:{fontSize:13,color:'var(--text-dim)'}},'Remember this device')),
          React.createElement('span',{className:'badge green',style:{fontSize:10.5}},React.createElement(Icon,{name:'lock',size:11}),'Secured')
        ),

        React.createElement('button',{type:'submit',className:'btn btn-primary btn-lg btn-block',disabled:busy},
          busy ? 'Signing in…' : 'Sign In'),

        React.createElement('div',{className:'login-sep'},'NEW TO PARKET?'),
        React.createElement('button',{type:'button',className:'btn btn-block',onClick:onRegister},React.createElement(Icon,{name:'plus',size:16}),'Create an account'),
        React.createElement('div',{className:'login-hint'},'Demo account ',React.createElement('b',null,USER.id),' · ',
          React.createElement('a',{href:'#',onClick:e=>{e.preventDefault();fillDemo();},style:{color:'var(--accent-2)'}},'use demo credentials'))
      )
  );
}

export {
  Login,
  AuthShell,
};
