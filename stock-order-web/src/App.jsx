import React, { useState, useRef } from 'react';
import { Icon, ToastHost } from './components/ui.jsx';
import {
  SEED_ORDERS, PORTFOLIO_SUMMARY, INSTRUMENTS, TICKER, USER, FMT,
  SETTLEMENT, FUND_TXNS, LINKED_BANK, IPO_APPLICATIONS,
} from './data/marketData.js';
import { Login } from './screens/login.jsx';
import { Register } from './screens/register.jsx';
import { MarketOverview, WatchList, TopStocks, IndicesScreen } from './screens/market.jsx';
import { QuoteTerminal } from './screens/quote.jsx';
import { TradeTerminal } from './screens/trade.jsx';
import { OrderList } from './screens/orders.jsx';
import { Portfolio, AccountSummary } from './screens/portfolio.jsx';
import { Funds, Transactions } from './screens/funds.jsx';
import { Documents, PortfolioStatement, TaxCertificate } from './screens/documents.jsx';
import { IpoScreen, IpoDetail, IpoApply, IpoSuccess } from './screens/ipo.jsx';
import { Settings, ChangePassword, About } from './screens/misc.jsx';

/* ============================================================
   APP SHELL — sidebar nav, header, ticker, routing, state
   ============================================================ */

const NAV = [
  { group:'Market', items:[
    { id:'market', label:'Market', icon:'market' },
    { id:'topstocks', label:'Top Stocks', icon:'topstocks' },
    { id:'indices', label:'Indices', icon:'indices' },
    { id:'watchlist', label:'Watch List', icon:'watchlist' },
  ]},
  { group:'Quote', items:[
    { id:'quote', label:'Quote', icon:'quote' },
  ]},
  { group:'Trade', items:[
    { id:'trade', label:'Trade', icon:'trade' },
    { id:'orders', label:'Order List', icon:'orders' },
    { id:'portfolio', label:'Portfolio', icon:'portfolio' },
    { id:'summary', label:'Account Summary', icon:'summary' },
  ]},
  { group:'Funds', items:[
    { id:'deposit', label:'Deposit', icon:'deposit' },
    { id:'withdraw', label:'Withdraw', icon:'withdraw' },
    { id:'transactions', label:'Transactions', icon:'transactions' },
  ]},
  { group:'Reports', items:[
    { id:'documents', label:'Documents', icon:'file' },
  ]},
  { group:'IPO', items:[
    { id:'ipo', label:'IPO Subscription', icon:'award' },
  ]},
  { group:'Help', items:[
    { id:'settings', label:'Settings', icon:'settings' },
    { id:'password', label:'Change Password', icon:'lock' },
    { id:'about', label:'About', icon:'info' },
  ]},
];

function App() {
  const [route, setRoute] = useState({ id:'market', params:{} });
  const [collapsed, setCollapsed] = useState(false);
  const [orders, setOrders] = useState(SEED_ORDERS);
  const [toasts, setToasts] = useState([]);
  const [theme, setTheme] = useState('Light');
  const [authed, setAuthed] = useState(false);
  const [authView, setAuthView] = useState('login');  // 'login' | 'register'
  const [balance, setBalance] = useState(SETTLEMENT.cash);
  const [fundTxns, setFundTxns] = useState(FUND_TXNS);
  const [ipoApps, setIpoApps] = useState(IPO_APPLICATIONS);
  const fundSeq = useRef(602);
  const ipoSeq = useRef(772);

  function nav(id, params={}) { setRoute({ id, params }); document.querySelector('.main')?.scrollTo(0,0); }
  function toast(t) {
    const id = Date.now()+Math.random();
    setToasts(ts=>[...ts, { ...t, id }]);
    setTimeout(()=>setToasts(ts=>ts.filter(x=>x.id!==id)), 4200);
  }
  function placeOrder(o){ setOrders(os=>[o, ...os]); }
  function cancelOrder(id){ setOrders(os=>os.map(o=>o.id===id?{...o,status:'Cancelled'}:o)); toast({kind:'ok',title:'Order cancelled'}); }

  function fundRef(p){ fundSeq.current += 1; return p+'2606'+String(fundSeq.current).padStart(3,'0'); }
  function deposit(amount, methodName){
    setBalance(b=>+(b+amount).toFixed(2));
    setFundTxns(ts=>[{ type:'Deposit', method:methodName, date:'02 Jun 2026 12:0'+(ts.length%6), ref:fundRef('DP'), amount, status:'Completed' }, ...ts]);
  }
  function withdraw(amount){
    setBalance(b=>+(b-amount).toFixed(2));
    setFundTxns(ts=>[{ type:'Withdrawal', method:LINKED_BANK.bank+' '+LINKED_BANK.acc, date:'02 Jun 2026 12:0'+(ts.length%6), ref:fundRef('WD'), amount:-amount, status:'Completed' }, ...ts]);
  }

  function submitIpo({ ipo, lots, shares, amount, bo }){
    ipoSeq.current += Math.floor(Math.random()*7)+1;
    const app = { id:'AP2606'+String(ipoSeq.current).padStart(5,'0'), ipoId:ipo.id, company:ipo.company, symbol:ipo.symbol,
      lots, shares, amount, date:'05 Jun 2026 12:0'+(ipoApps.length%6), status:'Allotment Pending', bo };
    setIpoApps(a=>[app, ...a]);
    setBalance(b=>+(b-amount).toFixed(2));  // block from cash
    return app;
  }

  const liveOrders = orders.filter(o=>['Queued','Partially Filled','Replaced','OMS Accepted'].includes(o.status)).length;
  const unGain = PORTFOLIO_SUMMARY.unrealized;

  if (!authed) {
    if (authView === 'register') {
      return React.createElement(Register, {
        theme,
        onBackToLogin: ()=>setAuthView('login'),
        onDemoStart: (id, name)=>{ setAuthed(true); setRoute({ id:'market', params:{} }); toast({ kind:'ok', title:'Demo account ready', desc:(name?name+' · ':'')+'Funded with virtual cash' }); },
      });
    }
    return React.createElement(Login, {
      theme,
      onRegister: ()=>setAuthView('register'),
      onLogin: ()=>{ setAuthed(true); setRoute({ id:'market', params:{} }); toast({ kind:'ok', title:'Welcome back', desc:USER.name }); },
    });
  }

  let Screen;
  switch(route.id){
    case 'market': Screen = React.createElement(MarketOverview,{nav}); break;
    case 'topstocks': Screen = React.createElement(TopStocks,{nav}); break;
    case 'indices': Screen = React.createElement(IndicesScreen,{nav}); break;
    case 'watchlist': Screen = React.createElement(WatchList,{nav}); break;
    case 'quote': Screen = React.createElement(QuoteTerminal,{nav,params:route.params}); break;
    case 'trade': Screen = React.createElement(TradeTerminal,{nav,params:route.params,placeOrder,toast}); break;
    case 'orders': Screen = React.createElement(OrderList,{nav,orders,cancelOrder}); break;
    case 'portfolio': Screen = React.createElement(Portfolio,{nav}); break;
    case 'summary': Screen = React.createElement(AccountSummary,{}); break;
    case 'deposit': Screen = React.createElement(Funds,{nav,params:{...route.params,mode:'deposit'},balance,deposit,withdraw,txns:fundTxns,toast}); break;
    case 'withdraw': Screen = React.createElement(Funds,{nav,params:{...route.params,mode:'withdraw'},balance,deposit,withdraw,txns:fundTxns,toast}); break;
    case 'transactions': Screen = React.createElement(Transactions,{nav,txns:fundTxns}); break;
    case 'documents': Screen = React.createElement(Documents,{nav}); break;
    case 'doc-portfolio': Screen = React.createElement(PortfolioStatement,{nav,toast}); break;
    case 'doc-tax': Screen = React.createElement(TaxCertificate,{nav,toast}); break;
    case 'ipo': Screen = React.createElement(IpoScreen,{nav,params:route.params,ipoApps}); break;
    case 'ipo-detail': Screen = React.createElement(IpoDetail,{nav,params:route.params}); break;
    case 'ipo-apply': Screen = React.createElement(IpoApply,{nav,params:route.params,cash:balance,submitIpo,toast}); break;
    case 'ipo-success': Screen = React.createElement(IpoSuccess,{nav,params:route.params,ipoApps}); break;
    case 'settings': Screen = React.createElement(Settings,{theme,setTheme}); break;
    case 'password': Screen = React.createElement(ChangePassword,{toast}); break;
    case 'about': Screen = React.createElement(About,{}); break;
    default: Screen = React.createElement(MarketOverview,{nav});
  }

  return React.createElement('div', { className:'app'+(collapsed?' collapsed':''), 'data-theme': theme.toLowerCase() },
    // brand
    React.createElement('div', { className:'brand' },
      React.createElement('div', { className:'brand-mark' }, React.createElement(Icon,{name:'trade',size:17,style:{color:'#fff'}})),
      React.createElement('div', { className:'brand-text' },
        React.createElement('div', { className:'brand-name' }, 'Parket ',React.createElement('b',null,'Terminal')),
        React.createElement('div', { className:'brand-sub' }, 'DSE · BDT')
      )
    ),

    // ticker
    React.createElement('div', { className:'ticker' },
      React.createElement('div', { className:'ticker-label' }, React.createElement(Icon,{name:'bell',size:13}),'NEWS'),
      React.createElement('div', { className:'ticker-track' },
        [...TICKER,...TICKER].map((t,i)=>{
          const upm = t.includes('▲')||t.includes('+');
          const dnm = t.includes('▼')||(t.includes('-')&&!t.includes('USD'));
          return React.createElement('span',{key:i,className:'ticker-item'},
            React.createElement('b',{className: upm?'up':dnm?'down':''},t));
        })
      )
    ),

    // header
    React.createElement('div', { className:'header' },
      React.createElement('button', { className:'icon-btn', onClick:()=>setCollapsed(c=>!c), title:'Toggle sidebar' }, React.createElement(Icon,{name:'collapse',size:18})),
      React.createElement('div', { className:'search' },
        React.createElement(Icon,{name:'search',size:16}),
        React.createElement('input',{placeholder:'Search symbol, e.g. SQURPHARMA',onKeyDown:e=>{
          if(e.key==='Enter'){ const v=e.target.value.trim().toUpperCase(); const m=INSTRUMENTS.find(s=>s.sym.startsWith(v)); if(m){nav('quote',{sym:m.sym});e.target.value='';} }
        }}),
        React.createElement('kbd',null,'↵')
      ),
      React.createElement('div', { className:'header-spacer' }),
      React.createElement('div', { className:'stat-pill' },
        React.createElement('span',{className:'k'},'Un. Gain'),
        React.createElement('span',{className:'v '+(unGain>=0?'up':'down')},
          React.createElement('span',{style:{fontSize:11,marginRight:5}},FMT.pct(PORTFOLIO_SUMMARY.unrealizedPct)),
          FMT.sign(unGain))
      ),
      React.createElement('button', { className:'icon-btn', onClick:()=>nav('orders'), style:{position:'relative'} },
        React.createElement(Icon,{name:'bell',size:18}),
        liveOrders>0 && React.createElement('span',{style:{position:'absolute',top:5,right:6,width:7,height:7,borderRadius:'50%',background:'var(--accent)',boxShadow:'0 0 0 2px var(--bg-grid)'}})),
      React.createElement('button', { className:'icon-btn', onClick:()=>nav('settings') }, React.createElement(Icon,{name:'settings',size:18})),
      React.createElement('div', { className:'user-chip' },
        React.createElement('div',{className:'avatar'},'KA'),
        React.createElement('div',{className:'user-meta'},
          React.createElement('div',{className:'nm'},'MD. K. ALAM'),
          React.createElement('div',{className:'id'},USER.id))),
      React.createElement('button', { className:'icon-btn', title:'Logout', onClick:()=>{ setAuthed(false); setAuthView('login'); } }, React.createElement(Icon,{name:'power',size:18}))
    ),

    // sidebar
    React.createElement('div', { className:'sidebar' },
      NAV.map(g=>React.createElement('div',{key:g.group,className:'nav-group'},
        React.createElement('div',{className:'nav-group-label'},g.group),
        g.items.map(it=>React.createElement('button',{key:it.id,className:'nav-item'+(route.id===it.id || (it.id==='documents'&&route.id.startsWith('doc-')) || (it.id==='ipo'&&route.id.startsWith('ipo'))?' active':''),onClick:()=>nav(it.id)},
          React.createElement(Icon,{name:it.icon,size:18}),
          React.createElement('span',{className:'lbl'},it.label),
          it.id==='orders'&&liveOrders>0&&React.createElement('span',{className:'badge-count'},liveOrders)
        ))
      )),
      React.createElement('div',{className:'sidebar-foot'},
        React.createElement('div',{style:{fontSize:11,color:'var(--rail-faint)',padding:'4px 10px'},className:'lbl'},
          React.createElement('div',null,'Logged in as'),
          React.createElement('div',{style:{color:'var(--rail-text)',fontWeight:500,marginTop:2}},USER.name),
          React.createElement('div',{style:{marginTop:6}},'Last login'),
          React.createElement('div',{className:'mono',style:{color:'var(--rail-dim)',marginTop:2}},USER.lastLogin)
        ))
    ),

    // main
    React.createElement('div', { className:'main' }, Screen),

    // toasts
    React.createElement(ToastHost, { toasts })
  );
}

export default App;
