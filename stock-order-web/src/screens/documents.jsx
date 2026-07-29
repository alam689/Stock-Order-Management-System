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
   REPORTS — Documents hub + Portfolio Statement + Tax Certificate
   Faithful, print-ready papers. "Download PDF" → print-to-PDF.
   ============================================================ */

// accounting format: negatives in parentheses
function acc(v){ return v<0 ? '('+FMT.n(Math.abs(v))+')' : FMT.n(v); }

function triggerDownload(toast){
  // isolate the .doc-paper via @media print rules, then open the print dialog
  document.body.classList.add('printing-doc');
  setTimeout(()=>{
    window.print();
    document.body.classList.remove('printing-doc');
    toast && toast({ kind:'ok', title:'Export ready', desc:'Choose "Save as PDF" in the print dialog.' });
  }, 60);
}

function DocToolbar({ title, sub, onBack, toast, controls }) {
  return React.createElement('div', { className:'doc-toolbar doc-print-hide' },
    React.createElement('button',{className:'icon-btn',onClick:onBack,title:'Back'},React.createElement(Icon,{name:'chevright',size:18,style:{transform:'rotate(180deg)'}})),
    React.createElement('div',{style:{flex:1}},
      React.createElement('div',{style:{fontSize:14,fontWeight:600}},title),
      sub && React.createElement('div',{className:'dim',style:{fontSize:12}},sub)),
    controls,
    React.createElement('button',{className:'btn btn-ghost',onClick:()=>triggerDownload(toast)},React.createElement(Icon,{name:'print',size:16}),'Print'),
    React.createElement('button',{className:'btn btn-primary',onClick:()=>triggerDownload(toast)},React.createElement(Icon,{name:'download',size:16}),'Download PDF')
  );
}

// 'YYYY-MM-DD' (native date input) -> 'DD-Mon-YYYY'
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function isoToDisp(iso){ if(!iso) return ''; const [y,m,d]=iso.split('-'); return `${d}-${MON[(+m)-1]}-${y}`; }
function dispToIso(disp){ const [d,mon,y]=disp.split('-'); const m=String(MON.indexOf(mon)+1).padStart(2,'0'); return `${y}-${m}-${d}`; }

/* ---------- Documents hub ---------- */
function Documents({ nav }) {
  const docs = [
    { id:'doc-portfolio', icon:'file', title:'Portfolio Statement', desc:'Holdings, balances & sector allocation as on '+STATEMENT.asOf, tag:'Statement', when:'Select date' },
    { id:'doc-tax', icon:'award', title:'Tax Certificate', desc:'Investment certificate · Section 78 rebate', tag:'Certificate', when:'Select fiscal year' },
  ];
  return React.createElement('div', { className:'page', style:{ maxWidth:920 } },
    React.createElement('div', { className:'page-head' },
      React.createElement('div', null,
        React.createElement('div',{className:'page-title'},'Documents'),
        React.createElement('div',{className:'page-sub'},'Statements & certificates for account ',React.createElement('span',{className:'mono'},USER.id)))
    ),
    React.createElement('div', { className:'grid', style:{ gridTemplateColumns:'1fr 1fr' } },
      docs.map(d=>React.createElement('button', { key:d.id, className:'doccard', onClick:()=>nav(d.id) },
        React.createElement('div',{className:'doccard-ic'},React.createElement(Icon,{name:d.icon,size:24})),
        React.createElement('div',{style:{flex:1,textAlign:'left'}},
          React.createElement('div',{style:{display:'flex',alignItems:'center',gap:8}},
            React.createElement('span',{style:{fontSize:15,fontWeight:600}},d.title),
            React.createElement('span',{className:'badge grey',style:{fontSize:10}},d.tag)),
          React.createElement('div',{className:'dim',style:{fontSize:12.5,marginTop:4,lineHeight:1.5}},d.desc),
          React.createElement('div',{className:'faint',style:{fontSize:11,marginTop:8,fontFamily:'var(--mono)'}},d.when)),
        React.createElement('div',{className:'doccard-dl'},React.createElement(Icon,{name:'download',size:18}))
      ))
    )
  );
}

/* ---------- shared paper letterhead ---------- */
function Letterhead({ right }) {
  return React.createElement('div', { className:'doc-head' },
    React.createElement('div', { className:'doc-brand' },
      React.createElement('div',{className:'doc-logo'},React.createElement(Icon,{name:'trade',size:20,style:{color:'#fff'}})),
      React.createElement('div',null,
        React.createElement('div',{className:'doc-firm'},FIRM.name),
        React.createElement('div',{className:'doc-addr'},FIRM.addr),
        React.createElement('div',{className:'doc-addr'},FIRM.parent))
    ),
    right && React.createElement('div',{className:'doc-head-right'}, right)
  );
}

/* ---------- Portfolio Statement ---------- */
function PortfolioStatement({ nav, toast }) {
  const s = STATEMENT; const iv = s.investor;
  const [asOfIso, setAsOfIso] = useState(dispToIso(s.asOf));
  const asOf = isoToDisp(asOfIso);
  const dateCtl = React.createElement('label', { className:'doc-param' },
    React.createElement('span',{className:'doc-param-k'},'As on'),
    React.createElement('input',{ type:'date', value:asOfIso, max:dispToIso(s.asOf),
      onChange:e=>setAsOfIso(e.target.value || dispToIso(s.asOf)) }));
  return React.createElement('div', { className:'page', style:{ maxWidth:900 } },
    React.createElement(DocToolbar, { title:'Portfolio Statement', sub:'As on '+asOf, onBack:()=>nav('documents'), toast, controls:dateCtl }),
    React.createElement('div', { className:'doc-paper' },
      React.createElement(Letterhead, { right: React.createElement('div',null,
        React.createElement('div',{className:'doc-doctype'},'Portfolio Statement'),
        React.createElement('div',{className:'doc-asof'},'As on: ',React.createElement('b',null,asOf))) }),

      // investor block
      React.createElement('div', { className:'doc-investor' },
        kv2('Investor Code', iv.code, 'Account Type', iv.accType),
        kv2('Investor Name', iv.name, 'Branch', iv.branch),
        kv2('BO ID', iv.boId, 'Operation Type', iv.opType)
      ),

      // holdings table
      React.createElement('table', { className:'doc-table' },
        React.createElement('thead',null,React.createElement('tr',null,
          ['Company','MG','Total Qty','Salable','Avg. Cost','Total Cost','Mkt. Price','Market Value','Unreal. G/(L)','% Gain','% Cost'].map((h,i)=>
            React.createElement('th',{key:i,style:{textAlign:i===0?'left':i===1?'center':'right'}},h)))),
        React.createElement('tbody',null,
          s.holdings.map(h=>React.createElement('tr',{key:h.name},
            React.createElement('td',{style:{textAlign:'left',fontWeight:600}},h.name,React.createElement('span',{className:'doc-mg'},'*')),
            React.createElement('td',{style:{textAlign:'center'}},h.mg),
            React.createElement('td',{className:'num'},FMT.int(h.qty)),
            React.createElement('td',{className:'num'},FMT.int(h.salable)),
            React.createElement('td',{className:'num'},FMT.n(h.avg)),
            React.createElement('td',{className:'num'},FMT.n(h.cost)),
            React.createElement('td',{className:'num'},FMT.n(h.mp)),
            React.createElement('td',{className:'num'},FMT.n(h.mv)),
            React.createElement('td',{className:'num',style:{color:h.gain>=0?'var(--up)':'var(--down)'}},acc(h.gain)),
            React.createElement('td',{className:'num'},FMT.n(h.gpct)),
            React.createElement('td',{className:'num'},FMT.n(h.cpct))
          ))),
        React.createElement('tfoot',null,React.createElement('tr',null,
          React.createElement('td',{style:{textAlign:'left'}},'Total'),
          React.createElement('td',null,''),React.createElement('td',null,''),React.createElement('td',null,''),React.createElement('td',null,''),
          React.createElement('td',{className:'num'},FMT.n(s.totalCost)),
          React.createElement('td',null,''),
          React.createElement('td',{className:'num'},FMT.n(s.totalMv)),
          React.createElement('td',{className:'num'},FMT.n(s.totalGain)),
          React.createElement('td',null,''),
          React.createElement('td',{className:'num'},'100.00')
        ))
      ),

      // balances two-column
      React.createElement('div', { className:'doc-balances' },
        React.createElement('div', { className:'doc-bal-col' }, s.left.map((r,i)=>balRow(r[0],r[1],i))),
        React.createElement('div', { className:'doc-bal-col' }, s.right.map((r,i)=>balRow(r[0],r[1],i)))
      ),

      // sector wise
      React.createElement('div', { className:'doc-section-title' }, 'Sector-wise Investment'),
      React.createElement('table', { className:'doc-table compact' },
        React.createElement('thead',null,React.createElement('tr',null,
          React.createElement('th',{style:{textAlign:'left'}},'Sector'),
          React.createElement('th',{style:{textAlign:'right'}},'Investment Amount'),
          React.createElement('th',{style:{textAlign:'right'}},'Investment (%)'))),
        React.createElement('tbody',null,
          s.sectors.map(([n,amt,pct])=>React.createElement('tr',{key:n},
            React.createElement('td',{style:{textAlign:'left'}},n),
            React.createElement('td',{className:'num'},FMT.n(amt)),
            React.createElement('td',{className:'num'},FMT.n(pct))))),
        React.createElement('tfoot',null,React.createElement('tr',null,
          React.createElement('td',{style:{textAlign:'left'}},'Total'),
          React.createElement('td',{className:'num'},FMT.n(s.totalCost)),
          React.createElement('td',{className:'num'},'100.00')))
      ),

      React.createElement('div', { className:'doc-note' },
        '* Marginable Securities. Discrepancy in the statement must be notified in writing within 7 days; otherwise this statement is considered correct. ',
        'Customer Service Center — ',FIRM.csc,' · ',FIRM.email),
      React.createElement('div', { className:'doc-foot' },
        React.createElement('span',null,'This is a system-generated statement and does not require a signature.'),
        React.createElement('span',null,'Page 1 of 1'))
    )
  );
}

/* ---------- Tax Certificate ---------- */
function TaxCertificate({ nav, toast }) {
  const t = TAX_CERT; const iv = t.investor;
  const [fy, setFy] = useState(t.years[0].fy);
  const yr = t.years.find(y=>y.fy===fy) || t.years[0];
  const fyCtl = React.createElement(Select, { label:'Fiscal Year', value:fy,
    options:t.years.map(y=>y.fy), onChange:setFy });
  return React.createElement('div', { className:'page', style:{ maxWidth:820 } },
    React.createElement(DocToolbar, { title:'Tax Certificate', sub:'FY '+yr.fy, onBack:()=>nav('documents'), toast, controls:fyCtl }),
    React.createElement('div', { className:'doc-paper' },
      React.createElement(Letterhead, { right: React.createElement('div',null,
        React.createElement('div',{className:'doc-doctype'},'Tax Certificate'),
        React.createElement('div',{className:'doc-asof'},'FY ',React.createElement('b',null,yr.fy),' · Printed: ',React.createElement('b',null,t.printedOn))) }),

      React.createElement('div', { className:'doc-cert-title' }, 'To Whom It May Concern'),
      React.createElement('p', { className:'doc-para' },
        'This is to certify that Mr./Mrs. ',React.createElement('b',null,iv.name),
        ' has been maintaining an investor account with ',FIRM.name,'. The account holder\u2019s details and investment summary for the period are given below:'),

      React.createElement('div', { className:'doc-investor cert' },
        kv2('Investment Period', yr.from+'  to  '+yr.to, 'Investor Code', iv.code),
        kv2('Investor Name', iv.name, 'BO ID', iv.boId),
        kv2("Father's / Husband's Name", iv.father, 'Mobile No.', iv.mobile),
        kv2("Mother's Name", iv.mother, 'Address', iv.address)
      ),

      React.createElement('table', { className:'doc-table cert-table' },
        React.createElement('tbody',null,
          yr.rows.map((r,i)=>React.createElement('tr',{key:i},
            React.createElement('td',{className:'ck'},r[0]),
            React.createElement('td',{className:'cv num'},r[1]),
            React.createElement('td',{className:'ck'},r[2]),
            React.createElement('td',{className:'cv num'},r[3])))
        )
      ),
      React.createElement('div',{className:'doc-currency-note'},'(All figures are in Bangladeshi Taka)'),

      React.createElement('p', { className:'doc-para' },
        'The account holder\u2019s deposit as well as capital gain income is invested in companies publicly traded and listed on the Stock Exchanges of Bangladesh, and the company performs all functions on behalf of the account holder.'),
      React.createElement('div', { className:'doc-rebate' },
        React.createElement(Icon,{name:'info',size:16,style:{flex:'none',marginTop:1}}),
        React.createElement('span',null,'Income tax rebate for the above investment under ',React.createElement('b',null,'Section 78 and 6th Schedule, Part 3, Para 8 of the Income Tax Act 2023'),' is applicable.')),

      React.createElement('div', { className:'doc-foot' },
        React.createElement('span',null,'* ',FIRM.name,' is not involved in the cash dividend collection process. System-generated; no signature required.'),
        React.createElement('span',null,'Page 1 of 1'))
    )
  );
}

/* ---------- helpers ---------- */
function kv2(k1,v1,k2,v2){
  return React.createElement('div',{className:'doc-iv-row',key:k1},
    React.createElement('div',{className:'doc-iv'},React.createElement('span',{className:'ik'},k1),React.createElement('span',{className:'iv'},v1)),
    React.createElement('div',{className:'doc-iv'},React.createElement('span',{className:'ik'},k2),React.createElement('span',{className:'iv'},v2)));
}
function balRow(k,v,i){
  const neg = typeof v==='number' && v<0;
  return React.createElement('div',{className:'doc-bal-row',key:i},
    React.createElement('span',{className:'bk'},k),
    React.createElement('span',{className:'bv num',style:{color:neg?'var(--down)':undefined}}, typeof v==='number'?acc(v):v));
}

export {
  Documents,
  PortfolioStatement,
  TaxCertificate,
};
