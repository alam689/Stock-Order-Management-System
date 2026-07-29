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
import { AuthShell } from './login.jsx';

/* ============================================================
   REGISTER — two paths:
   (1) Demo trading  → instant, no approval, auto-login
   (2) BO Account Opening (live) → full KYC wizard → submitted for review
   ============================================================ */

function Register({ theme, onBackToLogin, onDemoStart }) {
  const [path, setPath] = useState(null);   // null | 'demo' | 'live'
  // BO opening is a large form → render full-width (login + demo keep the split shell)
  if (path === 'live') {
    return React.createElement(BOWizard, { theme, back:()=>setPath(null), onBackToLogin });
  }
  return React.createElement(AuthShell, { theme },
    !path ? React.createElement(PathChoice, { onBackToLogin, choose:setPath }) :
    React.createElement(DemoSignup, { back:()=>setPath(null), onDemoStart })
  );
}

function BackLink({ onClick, label }) {
  return React.createElement('button',{className:'reg-back',onClick},React.createElement(Icon,{name:'chevright',size:15}),label||'Back');
}

/* ---------- 1. choose a path ---------- */
function PathChoice({ onBackToLogin, choose }) {
  return React.createElement('div', { className:'reg-card' },
    React.createElement(BackLink, { onClick:onBackToLogin, label:'Back to sign in' }),
    React.createElement('h2', null, 'Create your account'),
    React.createElement('div', { className:'sub' }, 'Choose how you want to get started.'),

    React.createElement('button', { className:'path-card', onClick:()=>choose('demo') },
      React.createElement('div',{className:'path-ic demo'},React.createElement(Icon,{name:'trade',size:23})),
      React.createElement('div',{style:{flex:1}},
        React.createElement('div',{className:'path-title'},'Demo Trading',
          React.createElement('span',{className:'badge green',style:{fontSize:10}},'INSTANT')),
        React.createElement('div',{className:'path-desc'},'Practice with ৳ 10,00,000 virtual cash and live-style market data. No documents, no approval — start in seconds.'),
        React.createElement('div',{className:'path-meta'},
          React.createElement('span',null,React.createElement(Icon,{name:'check'}),'No approval'),
          React.createElement('span',null,React.createElement(Icon,{name:'check'}),'Virtual funds'),
          React.createElement('span',null,React.createElement(Icon,{name:'check'}),'Risk-free'))),
      React.createElement(Icon,{name:'chevright',size:20,className:'path-arrow'})
    ),

    React.createElement('button', { className:'path-card', onClick:()=>choose('live') },
      React.createElement('div',{className:'path-ic live'},React.createElement(Icon,{name:'bank',size:23})),
      React.createElement('div',{style:{flex:1}},
        React.createElement('div',{className:'path-title'},'BO Account Opening',
          React.createElement('span',{className:'badge blue',style:{fontSize:10}},'LIVE TRADING')),
        React.createElement('div',{className:'path-desc'},'Open a Beneficiary Owner (BO) account to trade real securities on DSE & CSE. Requires KYC — NID, bank, and nominee details for verification.'),
        React.createElement('div',{className:'path-meta'},
          React.createElement('span',null,React.createElement(Icon,{name:'check'}),'NID / KYC'),
          React.createElement('span',null,React.createElement(Icon,{name:'check'}),'Bank linked'),
          React.createElement('span',null,React.createElement(Icon,{name:'check'}),'1–2 day approval'))),
      React.createElement(Icon,{name:'chevright',size:20,className:'path-arrow'})
    ),

    React.createElement('div',{className:'login-hint',style:{marginTop:20}},'Already have an account? ',
      React.createElement('a',{href:'#',onClick:e=>{e.preventDefault();onBackToLogin();},style:{color:'var(--accent-2)'}},'Sign in'))
  );
}

/* ---------- 2. demo signup (instant, no approval) ---------- */
function DemoSignup({ back, onDemoStart }) {
  const [f, setF] = useState({ name:'', email:'', mobile:'', pwd:'' });
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = k => e => setF(v=>({ ...v, [k]:e.target.value }));
  const valid = f.name.trim() && f.email.trim() && f.mobile.trim() && f.pwd.length>=6 && agree;

  function submit(e){
    e.preventDefault(); if(!valid) return; setBusy(true);
    const demoId = 'D' + Math.floor(10000 + Math.random()*89999);
    setTimeout(()=>onDemoStart(demoId, f.name.trim()), 800);
  }

  return React.createElement('form', { className:'reg-card', onSubmit:submit },
    React.createElement(BackLink, { onClick:back, label:'Other options' }),
    React.createElement('h2', null, 'Demo trading account'),
    React.createElement('div', { className:'sub' }, 'Instant access — no approval required. Funded with ৳ 10,00,000 virtual cash.'),

    React.createElement('div', { className:'reg-grid' },
      regField('Full Name', true, React.createElement('input',{value:f.name,onChange:set('name'),placeholder:'Your name',autoFocus:true}), true),
      regField('Email', true, React.createElement('input',{type:'email',value:f.email,onChange:set('email'),placeholder:'you@example.com'})),
      regField('Mobile', true, React.createElement('input',{value:f.mobile,onChange:set('mobile'),placeholder:'01XXXXXXXXX'})),
      regField('Password', true, React.createElement('input',{type:'password',value:f.pwd,onChange:set('pwd'),placeholder:'Min. 6 characters'}), true)
    ),
    f.pwd.length>0 && f.pwd.length<6 && React.createElement('div',{style:{fontSize:11.5,color:'var(--down)',marginTop:8}},'Password must be at least 6 characters.'),

    React.createElement('label',{className:'check-row',onClick:()=>setAgree(a=>!a),style:{marginTop:16}},
      React.createElement('div',{className:'check-box'+(agree?' on':'')}, agree && React.createElement(Icon,{name:'check',size:12})),
      React.createElement('span',{style:{fontSize:12.5,color:'var(--text-dim)'}},'I understand this is a simulated account for practice only.')),

    React.createElement('div',{className:'reg-actions'},
      React.createElement('button',{type:'button',className:'btn btn-block btn-ghost',onClick:back},'Cancel'),
      React.createElement('button',{type:'submit',className:'btn btn-block btn-buy',disabled:!valid||busy},
        busy?'Creating…':'Create & Start Trading'))
  );
}

/* ---------- 3. BO account opening wizard (live trading) ---------- */
const BO_STEPS = ['Account Details', 'Bank Details', 'Nominee Details'];
const CITY_OPTS = ['', 'Dhaka', 'Chattogram', 'Khulna', 'Rajshahi', 'Sylhet', 'Barishal', 'Rangpur', 'Mymensingh', 'Gazipur', 'Narayanganj'];
const DIV_OPTS  = ['', 'Dhaka', 'Chattogram', 'Khulna', 'Rajshahi', 'Sylhet', 'Barishal', 'Rangpur', 'Mymensingh'];
const COUNTRY_OPTS = ['Bangladesh', 'India', 'United States', 'United Kingdom', 'United Arab Emirates', 'Other'];
const BANK_OPTS = ['', 'BRAC Bank PLC.', 'City Bank PLC.', 'Dutch-Bangla Bank', 'Eastern Bank PLC.', 'Islami Bank Bangladesh', 'Prime Bank', 'Pubali Bank', 'Standard Chartered'];

function genCap(){ const ch='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s=''; for(let i=0;i<5;i++) s+=ch[Math.floor(Math.random()*ch.length)]; return s; }

function BOWizard({ theme, back, onBackToLogin }) {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(null);
  const [cap, setCap] = useState(genCap);
  const [capIn, setCapIn] = useState('');
  const [f, setF] = useState({
    accountStatus:'Individual Account',
    // principal (prefilled to match the applicant's example)
    first:'Khorshed', last:'Alam', dob:'1985-03-12', gender:'Male', occupation:'Service',
    father:'Mostak Ahmed', mother:'Rahima Ahmed',
    paddr:'House 13, Road 2, Block A, Banasree', pcity:'Dhaka', pdiv:'Dhaka', pcountry:'Bangladesh', ppost:'1219',
    permSame:true, permaddr:'', permcity:'', permdiv:'', permcountry:'Bangladesh', permpost:'',
    tel:'', mobile:'01911612696', email:'alam689@gmail.com', nationality:'Bangladeshi', nid:'',
    fileNid:'', filePhoto:'', fileSign:'',
    // joint (blank)
    j_first:'', j_last:'', j_dob:'', j_gender:'', j_occupation:'', j_father:'', j_mother:'',
    j_paddr:'', j_pcity:'', j_pdiv:'', j_pcountry:'Bangladesh', j_ppost:'',
    j_permSame:true, j_permaddr:'', j_permcity:'', j_permdiv:'', j_permcountry:'Bangladesh', j_permpost:'',
    j_tel:'', j_mobile:'', j_email:'', j_nationality:'Bangladeshi', j_nid:'',
    j_fileNid:'', j_filePhoto:'', j_fileSign:'',
    // bank
    routing:'', bankName:'', acc:'', branch:'', tin:'',
    // nominee
    nomFirst:'', nomLast:'', nomRel:'', nomPct:'', nomAddr:'', nomPhoto:'', nomSign:'',
  });
  const set = k => e => setF(v=>({ ...v, [k]:e.target.value }));
  const setVal = (k,val) => setF(v=>({ ...v, [k]:val }));

  const joint = f.accountStatus === 'Joint Account';
  const need = ['first','last','dob','father','mother','paddr','mobile','email'];
  const step0ok = need.every(k=>String(f[k]||'').trim()) && (!joint || (f.j_first && f.j_last && f.j_mobile));
  const step1ok = f.routing && f.bankName && f.acc && f.branch;
  const step2ok = capIn.trim().toUpperCase() === cap;

  function goStep(n){ setStep(n); setTimeout(()=>document.querySelector('.reg-full') && document.querySelector('.reg-full').scrollTo(0,0), 0); }
  function submit(){
    const appRef = 'BO-' + new Date().getFullYear() + '-' + Math.floor(100000+Math.random()*899999);
    setSubmitted(appRef);
  }

  if (submitted) return React.createElement('div',{className:'reg-full','data-theme':theme.toLowerCase()},
    React.createElement('div',{className:'reg-full-inner',style:{maxWidth:560,paddingTop:48}},
      React.createElement(BOSubmitted, { appRef:submitted, name:(f.first+' '+f.last).trim(), onBackToLogin })));

  return React.createElement('div', { className:'reg-full', 'data-theme':theme.toLowerCase() },
    // top bar
    React.createElement('div', { className:'reg-topbar' },
      React.createElement('div',{className:'rb-mark'},React.createElement(Icon,{name:'trade',size:18,style:{color:'#fff'}})),
      React.createElement('div',null,
        React.createElement('div',{className:'rb-title'},'Open BO Account'),
        React.createElement('div',{className:'rb-sub'},'Live Trading · DSE & CSE')),
      React.createElement('button',{className:'rb-back',onClick:onBackToLogin},React.createElement(Icon,{name:'chevright',size:15}),'Back to sign in')
    ),

    React.createElement('div', { className:'reg-full-inner' },
      // stepper
      React.createElement('div', { className:'stepper' },
        BO_STEPS.map((s,i)=>React.createElement(React.Fragment,{key:s},
          React.createElement('div',{className:'step'+(i===step?' on':'')+(i<step?' done':''),style:{cursor:i<step?'pointer':'default'},onClick:()=>{ if(i<step) goStep(i); }},
            React.createElement('div',{className:'step-num'}, i<step?React.createElement(Icon,{name:'check',size:14}):(i+1)),
            React.createElement('span',{className:'step-label'},s)),
          i<BO_STEPS.length-1 && React.createElement('div',{className:'step-line'+(i<step?' done':'')})
        ))
      ),

      // STEP 0 — Account Details
      step===0 && React.createElement('div',null,
        React.createElement('div',{className:'reg-sec-card'},
          React.createElement('div',{className:'reg-sec-head'},'Provide Your Account Details'),
          React.createElement('div',{className:'reg-sec-sub'},'Select your account holding type to begin.'),
          React.createElement('div',{style:{maxWidth:340}},
            regField('Account Status', true, React.createElement('select',{value:f.accountStatus,onChange:set('accountStatus')},
              ['Individual Account','Joint Account'].map(o=>React.createElement('option',{key:o},o)))))
        ),
        React.createElement('div',{className: joint?'reg-applicants':''},
          React.createElement(Applicant, { p:'', label:'Principal Applicant', sub:'Primary account holder information.', f, set, setVal, required:true }),
          joint && React.createElement(Applicant, { p:'j_', label:'Joint Applicant', sub:'Second account holder information.', f, set, setVal, required:true })
        )
      ),

      // STEP 1 — Bank Details
      step===1 && React.createElement('div',{className:'reg-sec-card'},
        React.createElement('div',{className:'reg-sec-head'},'Your Bank Details'),
        React.createElement('div',{className:'reg-sec-sub'},'Dividends and sale proceeds are settled to this account.'),
        React.createElement('div',{className:'reg-grid'},
          regField('Bank Routing Number', true, React.createElement('input',{value:f.routing,onChange:set('routing'),placeholder:'9-digit routing no.'})),
          regField('Name of Your Bank', true, React.createElement('select',{value:f.bankName,onChange:set('bankName')},
            BANK_OPTS.map(o=>React.createElement('option',{key:o,value:o},o||'Select a bank')))),
          regField('Bank Account Number', true, React.createElement('input',{value:f.acc,onChange:set('acc'),placeholder:'Account number'})),
          regField('Branch Name', true, React.createElement('input',{value:f.branch,onChange:set('branch'),placeholder:'Branch'})),
          regField('TIN Number', false, React.createElement('input',{value:f.tin,onChange:set('tin'),placeholder:'Optional'}))
        )
      ),

      // STEP 2 — Nominee Details
      step===2 && React.createElement('div',{className:'reg-sec-card'},
        React.createElement('div',{className:'reg-sec-head'},'Nominee Details'),
        React.createElement('div',{className:'reg-sec-sub'},'The nominee receives the account holdings in the event of the holder\u2019s death.'),
        React.createElement('div',{className:'reg-grid'},
          regField('Name of the Nominee', false, React.createElement('div',{className:'subrow'},
            React.createElement('input',{value:f.nomFirst,onChange:set('nomFirst'),placeholder:'First'}),
            React.createElement('input',{value:f.nomLast,onChange:set('nomLast'),placeholder:'Last'})), true),
          regField('Relationship with Account Holder', false, React.createElement('input',{value:f.nomRel,onChange:set('nomRel'),placeholder:'e.g. Spouse'})),
          regField('Percentage of Account Holding', false, React.createElement('input',{value:f.nomPct,onChange:set('nomPct'),placeholder:'e.g. 100',type:'number'})),
          regField('Address', false, React.createElement('input',{value:f.nomAddr,onChange:set('nomAddr'),placeholder:'Nominee address'}), true)),
        React.createElement('div',{className:'reg-stack',style:{marginTop:13}},
          React.createElement(FileField,{key:'np',label:'Passport Size Photo of Nominee', full:true, fileName:f.nomPhoto, onPick:n=>setVal('nomPhoto',n)}),
          React.createElement(FileField,{key:'ns',label:'Signature of Nominee', full:true, fileName:f.nomSign, onPick:n=>setVal('nomSign',n)})),
        React.createElement('div',{style:{height:1,background:'var(--border-soft)',margin:'18px 0'}}),
        // captcha
        React.createElement('div',{style:{display:'flex',alignItems:'center',gap:10,marginBottom:10}},
          React.createElement('span',{className:'captcha-box'},cap),
          React.createElement('button',{className:'captcha-refresh',type:'button',onClick:()=>{setCap(genCap());setCapIn('');},title:'New code'},React.createElement(Icon,{name:'refresh',size:17}))),
        React.createElement('div',{style:{maxWidth:340}},
          regField('Enter characters above', true, React.createElement('input',{value:capIn,onChange:e=>setCapIn(e.target.value),placeholder:'Type the characters'}))),
        capIn && !step2ok && React.createElement('div',{style:{fontSize:11.5,color:'var(--down)',marginTop:8}},'Characters do not match. Please try again.'),
        React.createElement('div',{className:'fund-note',style:{marginTop:16}},'By clicking Finish you confirm the information provided is accurate. Your BO account will be activated after KYC verification — typically within 1\u20132 business days.')
      ),

      // actions
      React.createElement('div',{className:'reg-actions',style:{justifyContent:'space-between'}},
        step>0
          ? React.createElement('button',{className:'btn btn-ghost',onClick:()=>goStep(step-1)},React.createElement(Icon,{name:'chevright',size:16,style:{transform:'rotate(180deg)'}}),'Prev')
          : React.createElement('button',{className:'btn btn-ghost',onClick:back},'Other options'),
        step<2
          ? React.createElement('button',{className:'btn btn-primary btn-lg',disabled:(step===0&&!step0ok)||(step===1&&!step1ok),onClick:()=>goStep(step+1)},'Next',React.createElement(Icon,{name:'chevright',size:16}))
          : React.createElement('button',{className:'btn btn-primary btn-lg',disabled:!step2ok,onClick:submit},'Finish',React.createElement(Icon,{name:'check',size:16}))
      )
    )
  );
}

/* ---------- applicant block (principal / joint) ---------- */
function Applicant({ p, label, sub, f, set, setVal, required }) {
  const inp = (key, ph, type) => React.createElement('input',{value:f[p+key]||'',onChange:set(p+key),placeholder:ph,type:type||'text'});
  const sel = (key, opts) => React.createElement('select',{value:f[p+key]||'',onChange:set(p+key)},
    opts.map(o=>React.createElement('option',{key:o,value:o},o||'Select')));
  const permSame = f[p+'permSame'];

  return React.createElement('div', { className:'reg-sec-card' },
    React.createElement('div',{className:'reg-sec-head'},label),
    sub && React.createElement('div',{className:'reg-sec-sub'},sub),

    regField('Applicant Name', required, React.createElement('div',{className:'subrow'},
      inp('first','First'), inp('last','Last')), true),

    React.createElement('div',{className:'reg-grid'},
      regField('Date of Birth', required, inp('dob',null,'date')),
      regField('Gender', required, sel('gender',['','Male','Female','Other']))),

    regField('Occupation', false, inp('occupation','e.g. Service, Business'), true),
    regField("Father's / Husband's Name", required, inp('father'), true),
    regField("Mother's Name", required, inp('mother'), true),

    regField('Present Address', required, inp('paddr','House, road, area'), true),
    React.createElement('div',{className:'reg-grid'},
      regField('City', false, sel('pcity',CITY_OPTS)),
      regField('Division', false, sel('pdiv',DIV_OPTS)),
      regField('Country', false, sel('pcountry',COUNTRY_OPTS)),
      regField('Postal Code', false, inp('ppost','ZIP'))),

    React.createElement('label',{className:'check-row',onClick:()=>setVal(p+'permSame',!permSame),style:{margin:'4px 0 12px'}},
      React.createElement('div',{className:'check-box'+(permSame?' on':'')}, permSame && React.createElement(Icon,{name:'check',size:12})),
      React.createElement('span',{style:{fontSize:12.5,color:'var(--text-dim)'}},'Permanent address is same as present address')),
    !permSame && React.createElement('div',null,
      regField('Permanent Address', false, inp('permaddr','House, road, area'), true),
      React.createElement('div',{className:'reg-grid'},
        regField('City', false, sel('permcity',CITY_OPTS)),
        regField('Division', false, sel('permdiv',DIV_OPTS)),
        regField('Country', false, sel('permcountry',COUNTRY_OPTS)),
        regField('Postal Code', false, inp('permpost','ZIP')))),

    React.createElement('div',{className:'reg-grid'},
      regField('Telephone Number', false, inp('tel','0XXXXXXXXXX')),
      regField('Mobile Number', required, inp('mobile','01XXXXXXXXX'))),
    regField('Email', required, inp('email','you@example.com','email'), true),
    React.createElement('div',{className:'reg-grid'},
      regField('Nationality', false, inp('nationality','Bangladeshi')),
      regField('National ID Number', false, inp('nid','NID number'))),

    React.createElement('div',{className:'reg-stack'},
      React.createElement(FileField,{label:'Photocopy of National ID', req:required, full:true, fileName:f[p+'fileNid'], onPick:n=>setVal(p+'fileNid',n)}),
      React.createElement(FileField,{label:'Passport Size Photograph', req:required, full:true, fileName:f[p+'filePhoto'], onPick:n=>setVal(p+'filePhoto',n)}),
      React.createElement(FileField,{label:'Signature', req:required, full:true, fileName:f[p+'fileSign'], onPick:n=>setVal(p+'fileSign',n)}))
  );
}

/* ---------- submitted (under review) ---------- */
function BOSubmitted({ appRef, name, onBackToLogin }) {
  const tl = [
    { t:'Application received', s:'Just now', state:'done' },
    { t:'KYC & NID verification', s:'In progress · 1–2 business days', state:'active' },
    { t:'BO account activated', s:'Login credentials sent by SMS & email', state:'' },
  ];
  return React.createElement('div', { className:'reg-success' },
    React.createElement('div',{className:'success-badge pending'},React.createElement(Icon,{name:'check',size:34})),
    React.createElement('h2', null, 'Application submitted'),
    React.createElement('p', null, 'Thank you', name?(', '+name.split(' ')[0]):'', '. Your BO account application is now under review.'),
    React.createElement('div',{className:'ref-box'},
      React.createElement('div',{className:'k'},'Application Reference'),
      React.createElement('div',{className:'v'},appRef)),
    React.createElement('div',{className:'timeline'},
      tl.map((r,i)=>React.createElement('div',{key:i,className:'tl-row '+r.state},
        React.createElement('div',{className:'tl-dot'},React.createElement('div',{className:'d'}),React.createElement('div',{className:'ln'})),
        React.createElement('div',{className:'tl-body'},
          React.createElement('div',{className:'t'},r.t),
          React.createElement('div',{className:'s'},r.s))))),
    React.createElement('button',{className:'btn btn-primary btn-block btn-lg',onClick:onBackToLogin},'Back to sign in')
  );
}

/* ---------- field helpers ---------- */
function regField(label, req, control, full) {
  return React.createElement('div',{className:'rf'+(full?' full':''),key:label},
    React.createElement('label',null,label,' ',req&&React.createElement('span',{className:'req'},'*')),
    React.createElement('div',{className:'rf-input'},control));
}
function FileField({ label, req, fileName, onPick, full }) {
  return React.createElement('div',{className:'rf'+(full?' full':'')},
    React.createElement('label',null,label,' ',req&&React.createElement('span',{className:'req'},'*')),
    React.createElement('label',{className:'file-pick'+(fileName?' has':'')},
      React.createElement('input',{type:'file',style:{display:'none'},onChange:e=>onPick(e.target.files&&e.target.files[0]?e.target.files[0].name:'')}),
      React.createElement('span',{className:'fp-btn'},'Choose File'),
      React.createElement('span',{className:'fp-name'},fileName||'No file chosen')));
}

export {
  Register,
};
