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
   SETTINGS · CHANGE PASSWORD · ABOUT
   ============================================================ */

function Settings({ theme, setTheme }) {
  const [lang, setLang] = useState('English');
  const [dens, setDens] = useState('Comfortable');
  return React.createElement('div',{className:'page',style:{maxWidth:760}},
    React.createElement('div',{className:'page-head'},React.createElement('div',null,React.createElement('div',{className:'page-title'},'Settings'))),
    React.createElement('div',{className:'panel'},
      settingRow('Theme','Choose how the terminal looks',
        React.createElement('div',{className:'seg'},
          ['Light','Dark'].map(t=>React.createElement('button',{key:t,className:t===theme?'on':'',onClick:()=>setTheme(t)},t)))),
      settingRow('Language','Interface language',
        React.createElement(Select,{value:lang,options:['English','বাংলা'],onChange:setLang})),
      settingRow('Table Density','Row spacing in data tables',
        React.createElement('div',{className:'seg'},
          ['Compact','Comfortable'].map(t=>React.createElement('button',{key:t,className:t===dens?'on':'',onClick:()=>setDens(t)},t))), true)
    )
  );
}
function settingRow(title, sub, control, last){
  return React.createElement('div',{style:{display:'flex',alignItems:'center',gap:16,padding:'16px 18px',borderBottom:last?'none':'1px solid var(--border-soft)'}},
    React.createElement('div',{style:{flex:1}},
      React.createElement('div',{style:{fontSize:14,fontWeight:500}},title),
      React.createElement('div',{className:'dim',style:{fontSize:12.5,marginTop:2}},sub)),
    control);
}

function ChangePassword({ toast }) {
  const [cur, setCur] = useState('');
  const [nw, setNw] = useState('');
  const [cf, setCf] = useState('');

  // rules from spec
  const rules = [
    { label:'6–16 characters in length', ok: nw.length>=6 && nw.length<=16 },
    { label:'Not the same as the username', ok: nw.length>0 && nw.toLowerCase()!==USER.id.toLowerCase() },
    { label:'No more than 2 identical characters in a row', ok: nw.length>0 && !/(.)\1\1/.test(nw) },
    { label:'Mix of letters and numbers', ok: /[a-z]/i.test(nw) && /\d/.test(nw) },
    { label:'New password and confirmation match', ok: nw.length>0 && nw===cf },
  ];
  const allOk = cur.length>0 && rules.every(r=>r.ok);

  return React.createElement('div',{className:'page',style:{maxWidth:520}},
    React.createElement('div',{className:'page-head'},React.createElement('div',null,React.createElement('div',{className:'page-title'},'Change Password'))),
    React.createElement('div',{className:'panel'},React.createElement('div',{className:'panel-body'},
      React.createElement('div',{className:'field'},
        React.createElement('label',null,'Username'),
        React.createElement('div',{className:'input-wrap',style:{opacity:0.7}},
          React.createElement('input',{value:USER.id,readOnly:true,style:{textAlign:'left'}}))),
      pwField('Current Password', cur, setCur),
      pwField('New Password', nw, setNw),
      pwField('Confirm New Password', cf, setCf),
      React.createElement('div',{style:{background:'var(--panel-2)',border:'1px solid var(--border-soft)',borderRadius:9,padding:'12px 14px',margin:'4px 0 16px'}},
        React.createElement('div',{className:'dim',style:{fontSize:11,textTransform:'uppercase',letterSpacing:'0.5px',marginBottom:8}},'Password Requirements'),
        rules.map((r,i)=>React.createElement('div',{key:i,style:{display:'flex',alignItems:'center',gap:8,padding:'3px 0',fontSize:12.5,color:r.ok?'var(--up)':'var(--text-dim)'}},
          React.createElement('div',{style:{width:16,height:16,borderRadius:5,display:'grid',placeItems:'center',background:r.ok?'var(--up-bg)':'var(--panel-3)',flex:'none'}},
            r.ok?React.createElement(Icon,{name:'check',size:11}):React.createElement('span',{style:{width:4,height:4,borderRadius:'50%',background:'var(--text-faint)'}})),
          r.label))),
      React.createElement('button',{className:'btn btn-primary btn-block',disabled:!allOk,onClick:()=>{toast({kind:'ok',title:'Password updated',desc:'Use your new password at next login.'});setCur('');setNw('');setCf('');}},'Save')
    ))
  );
}
function pwField(label, val, set){
  return React.createElement('div',{className:'field'},
    React.createElement('label',null,label,' ',React.createElement('span',{className:'req'},'*')),
    React.createElement('div',{className:'input-wrap'},
      React.createElement('input',{type:'password',value:val,onChange:e=>set(e.target.value),style:{textAlign:'left'},placeholder:'••••••••'})));
}

function About() {
  const info = [
    ['Address','Symphony, Plot No. SE(F) — 9, Road 142, Gulshan-1, Dhaka-1212'],
    ['Email','support@parket.example'],
    ['Telephone','+880 2 222 22 222'],
    ['Fax','+880 2 222 22 223'],
    ['Website','www.parket.example'],
  ];
  return React.createElement('div',{className:'page',style:{maxWidth:620}},
    React.createElement('div',{className:'page-head'},React.createElement('div',null,React.createElement('div',{className:'page-title'},'About'))),
    React.createElement('div',{className:'panel'},React.createElement('div',{className:'panel-body',style:{textAlign:'center',padding:'32px'}},
      React.createElement('div',{className:'brand-mark',style:{width:54,height:54,margin:'0 auto 14px',borderRadius:14}},
        React.createElement(Icon,{name:'trade',size:28,style:{color:'#fff'}})),
      React.createElement('div',{style:{fontSize:22,fontWeight:700,letterSpacing:'-0.4px'}},'Parket ',React.createElement('span',{style:{color:'var(--accent-2)'}},'Terminal')),
      React.createElement('div',{className:'dim',style:{fontSize:13,marginTop:2}},'Stock Order Management for Web'),
      React.createElement('div',{className:'mono faint',style:{fontSize:11,marginTop:8}},'Version PRKT_WEB_1.004.03.3 · DSE'),
      React.createElement('div',{className:'divider'}),
      React.createElement('div',{style:{textAlign:'left'}},
        info.map(([k,v],i)=>React.createElement('div',{key:i,style:{display:'flex',gap:14,padding:'8px 0',fontSize:13,borderBottom:i<info.length-1?'1px solid var(--border-soft)':'none'}},
          React.createElement('span',{className:'dim',style:{width:90,flex:'none'}},k),
          React.createElement('span',null,v))))
    ))
  );
}

export {
  Settings,
  ChangePassword,
  About,
};
