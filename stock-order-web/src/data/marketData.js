/* ============================================================
   DATA LAYER — mock DSE market data (BDT)
   Educational sample data; not live quotes.
   ============================================================ */

// deterministic pseudo-random series generator for intraday charts
function genSeries(seed, n, base, vol, drift) {
  const out = []; let x = base; let s = seed;
  for (let i = 0; i < n; i++) {
    s = (s * 9301 + 49297) % 233280;
    const r = s / 233280 - 0.5;
    x = x + r * vol + drift;
    out.push(+x.toFixed(2));
  }
  return out;
}

const INSTRUMENTS = [
  { sym:'SQURPHARMA', desc:'SQUARE PHARMACEUTICALS LTD.', board:'Main', sector:'Pharma & Chemicals',
    last:212.40, prev:208.10, open:209.00, high:214.80, low:208.40, dayMin:191.45, dayMax:228.91,
    bid:212.30, ask:212.50, bidQty:1250, askQty:880, vol:1842300, trades:3120, turnover:391.2e6,
    w52lo:178.20, w52hi:241.50, mcap:188.4e9, netCash:2.1, cashMap:18.4, seed:11 },
  { sym:'GP', desc:'GRAMEENPHONE LTD.', board:'Main', sector:'Telecommunication',
    last:301.50, prev:305.90, open:305.00, high:306.20, low:299.80, dayMin:275.31, dayMax:336.49,
    bid:301.40, ask:301.70, bidQty:640, askQty:1430, vol:962400, trades:2210, turnover:290.5e6,
    w52lo:268.00, w52hi:358.90, mcap:407.2e9, netCash:-1.4, cashMap:9.2, seed:23 },
  { sym:'BEXIMCO', desc:'BANGLADESH EXPORT IMPORT CO.', board:'Main', sector:'Miscellaneous',
    last:108.70, prev:104.30, open:104.50, high:110.20, low:104.10, dayMin:93.87, dayMax:114.73,
    bid:108.60, ask:108.80, bidQty:5400, askQty:3120, vol:7421900, trades:8640, turnover:798.6e6,
    w52lo:82.40, w52hi:138.60, mcap:94.1e9, netCash:4.7, cashMap:34.1, seed:37 },
  { sym:'BRACBANK', desc:'BRAC BANK PLC.', board:'Main', sector:'Bank',
    last:46.80, prev:46.10, open:46.20, high:47.30, low:46.00, dayMin:41.49, dayMax:50.71,
    bid:46.70, ask:46.90, bidQty:9800, askQty:7600, vol:3120800, trades:4180, turnover:145.9e6,
    w52lo:38.90, w52hi:58.30, mcap:82.6e9, netCash:0.9, cashMap:12.0, seed:43 },
  { sym:'WALTONHIL', desc:'WALTON HI-TECH INDUSTRIES', board:'Main', sector:'Engineering',
    last:584.20, prev:590.40, open:589.00, high:592.10, low:581.50, dayMin:531.36, dayMax:649.44,
    bid:583.90, ask:584.50, bidQty:120, askQty:340, vol:84200, trades:610, turnover:49.2e6,
    w52lo:498.00, w52hi:712.80, mcap:176.8e9, netCash:-0.6, cashMap:5.1, seed:51 },
  { sym:'ROBI', desc:'ROBI AXIATA LIMITED', board:'Main', sector:'Telecommunication',
    last:28.40, prev:28.40, open:28.40, high:28.70, low:28.20, dayMin:25.56, dayMax:31.24,
    bid:28.30, ask:28.50, bidQty:14200, askQty:11800, vol:2841000, trades:3060, turnover:80.7e6,
    w52lo:24.10, w52hi:34.80, mcap:148.6e9, netCash:0.2, cashMap:7.8, seed:67 },
  { sym:'RENATA', desc:'RENATA LIMITED', board:'Main', sector:'Pharma & Chemicals',
    last:712.90, prev:705.60, open:706.00, high:718.40, low:705.10, dayMin:635.04, dayMax:776.16,
    bid:712.40, ask:713.20, bidQty:90, askQty:210, vol:42100, trades:480, turnover:30.0e6,
    w52lo:602.00, w52hi:842.50, mcap:81.9e9, netCash:1.8, cashMap:6.4, seed:73 },
  { sym:'BSRMLTD', desc:'BSRM LIMITED', board:'Main', sector:'Engineering',
    last:118.60, prev:120.10, open:120.00, high:120.50, low:117.90, dayMin:108.09, dayMax:132.11,
    bid:118.50, ask:118.80, bidQty:2100, askQty:1640, vol:418600, trades:920, turnover:49.7e6,
    w52lo:101.40, w52hi:148.20, mcap:35.2e9, netCash:-2.1, cashMap:8.9, seed:83 },
  { sym:'BATBC', desc:'BRITISH AMERICAN TOBACCO BD', board:'Main', sector:'Food & Allied',
    last:512.70, prev:509.20, open:510.00, high:516.30, low:508.90, dayMin:458.28, dayMax:560.12,
    bid:512.40, ask:512.90, bidQty:180, askQty:260, vol:128400, trades:1040, turnover:65.8e6,
    w52lo:441.00, w52hi:598.70, mcap:276.9e9, netCash:1.1, cashMap:7.2, seed:89 },
  { sym:'MARICO', desc:'MARICO BANGLADESH LIMITED', board:'Main', sector:'Food & Allied',
    last:2289.40, prev:2301.80, open:2300.00, high:2308.90, low:2280.10, dayMin:2071.0, dayMax:2531.0,
    bid:2288.0, ask:2291.0, bidQty:40, askQty:75, vol:18400, trades:310, turnover:42.1e6,
    w52lo:1980.0, w52hi:2640.0, mcap:72.1e9, netCash:0.4, cashMap:4.0, seed:97 },
  { sym:'BEACONPHAR', desc:'BEACON PHARMACEUTICALS PLC.', board:'Main', sector:'Pharma & Chemicals',
    last:388.60, prev:372.10, open:373.00, high:391.20, low:372.50, dayMin:335.0, dayMax:409.2,
    bid:388.30, ask:388.90, bidQty:760, askQty:540, vol:1284000, trades:2640, turnover:498.7e6,
    w52lo:254.0, w52hi:412.0, mcap:91.8e9, netCash:6.2, cashMap:41.8, seed:101 },
  { sym:'LHBL', desc:'LAFARGEHOLCIM BANGLADESH', board:'Main', sector:'Cement',
    last:62.30, prev:61.50, open:61.60, high:63.10, low:61.40, dayMin:55.35, dayMax:67.65,
    bid:62.20, ask:62.40, bidQty:3400, askQty:2900, vol:684200, trades:1180, turnover:42.6e6,
    w52lo:52.10, w52hi:78.40, mcap:72.3e9, netCash:0.7, cashMap:9.6, seed:103 },
  { sym:'OLYMPIC', desc:'OLYMPIC INDUSTRIES LIMITED', board:'Main', sector:'Food & Allied',
    last:178.90, prev:177.20, open:177.50, high:180.10, low:176.80, dayMin:160.0, dayMax:195.4,
    bid:178.70, ask:179.10, bidQty:520, askQty:680, vol:241800, trades:740, turnover:43.3e6,
    w52lo:148.0, w52hi:208.0, mcap:35.8e9, netCash:-0.3, cashMap:5.5, seed:107 },
  { sym:'SAIHAMCOT', desc:'SAIHAM COTTON MILLS LTD.', board:'Main', sector:'Textile',
    last:19.50, prev:19.30, open:19.30, high:19.80, low:19.20, dayMin:17.37, dayMax:21.23,
    bid:19.40, ask:19.50, bidQty:18600, askQty:14200, vol:1942000, trades:1860, turnover:37.9e6,
    w52lo:15.80, w52hi:24.60, mcap:3.1e9, netCash:2.9, cashMap:22.4, seed:5 },
  { sym:'IFADAUTOS', desc:'IFAD AUTOS LIMITED', board:'Main', sector:'Engineering',
    last:42.10, prev:43.60, open:43.50, high:43.70, low:41.80, dayMin:39.24, dayMax:47.96,
    bid:42.00, ask:42.20, bidQty:6200, askQty:8100, vol:1024000, trades:1420, turnover:43.1e6,
    w52lo:36.50, w52hi:54.20, mcap:9.8e9, netCash:-3.4, cashMap:14.2, seed:13 },
  { sym:'BERGERPBL', desc:'BERGER PAINTS BANGLADESH', board:'Main', sector:'Miscellaneous',
    last:1684.0, prev:1668.0, open:1670.0, high:1698.0, low:1666.0, dayMin:1504.0, dayMax:1838.0,
    bid:1682.0, ask:1686.0, bidQty:30, askQty:55, vol:9400, trades:240, turnover:15.8e6,
    w52lo:1420.0, w52hi:1920.0, mcap:78.1e9, netCash:0.6, cashMap:3.8, seed:17 },
];

// derived fields
INSTRUMENTS.forEach(s => {
  s.chg = +(s.last - s.prev).toFixed(2);
  s.pct = +((s.chg / s.prev) * 100).toFixed(2);
  s.series = genSeries(s.seed, 48, s.open, s.last * 0.012, (s.last - s.open) / 48);
  // force last point near last price
  s.series[s.series.length - 1] = s.last;
  s.spark = genSeries(s.seed + 3, 20, s.prev, Math.abs(s.chg) * 0.6 + s.last*0.004, s.chg / 20);
});

const BY_SYM = Object.fromEntries(INSTRUMENTS.map(s => [s.sym, s]));

const INDICES = [
  { code:'DSEX',  desc:'DSE Broad Index',        last:5284.61, chg:18.42,  vol:521.4e6, seed:201 },
  { code:'DS30',  desc:'DSE 30 Index',           last:1962.08, chg:6.71,   vol:188.2e6, seed:202 },
  { code:'DSES',  desc:'DSE Shariah Index',      last:1148.33, chg:-2.14,  vol:142.7e6, seed:203 },
  { code:'CDSET', desc:'CSE Selective Index',    last:1006.92, chg:3.55,   vol:31.6e6,  seed:204 },
  { code:'DSMEX', desc:'DSE SME Index',          last:1421.77, chg:-7.83,  vol:9.4e6,   seed:205 },
];
INDICES.forEach(ix => {
  ix.prev = +(ix.last - ix.chg).toFixed(2);
  ix.pct = +((ix.chg / ix.prev) * 100).toFixed(2);
  ix.series = genSeries(ix.seed, 64, ix.prev, ix.last*0.0015, ix.chg/64);
  ix.series[ix.series.length-1] = ix.last;
});

const MARKET_BREADTH = { total: 420, up: 292, down: 67, unchanged: 61 };
const MARKET_AGG = {
  volume: '521.4M', trades: '188,402', turnover: '৳ 9,284 Cr',
  ytd: 7.84, cashMap: 16.2, netCash: 1.9,
};

// portfolio holdings for user G5569
const HOLDINGS = [
  { sym:'SQURPHARMA', qty:120, avgCost:198.40 },
  { sym:'BEXIMCO',    qty:500, avgCost:101.20 },
  { sym:'BRACBANK',   qty:800, avgCost:44.30 },
  { sym:'SAIHAMCOT',  qty:30,  avgCost:19.30 },
  { sym:'BEACONPHAR', qty:150, avgCost:341.00 },
  { sym:'ROBI',       qty:1000,avgCost:29.10 },
].map(h => {
  const s = BY_SYM[h.sym];
  const mktVal = +(s.last * h.qty).toFixed(2);
  const cost = +(h.avgCost * h.qty).toFixed(2);
  const gain = +(mktVal - cost).toFixed(2);
  const pct = +((gain / cost) * 100).toFixed(2);
  return { ...h, price:s.last, desc:s.desc, marketValue:mktVal, gain, pct };
});

const PORTFOLIO_SUMMARY = (() => {
  const mv = HOLDINGS.reduce((a,h)=>a+h.marketValue,0);
  const cost = HOLDINGS.reduce((a,h)=>a+h.avgCost*h.qty,0);
  const gain = mv - cost;
  return {
    value: mv, cost, unrealized: gain, unrealizedPct: (gain/cost)*100,
    buyingPower: 101051.13, availableBalance: 101051.13, cashBalance: 64820.55,
  };
})();

// seed order book (recent orders)
let ORDER_SEQ = 57951;
function makeOrder(o) {
  ORDER_SEQ += Math.floor(Math.random()*7)+1;
  const s = BY_SYM[o.sym];
  const orderValue = +(o.price * o.qty).toFixed(2);
  const commission = +(orderValue * (o.commission ?? 0.004)).toFixed(2);
  const vat = +(commission * 0.15).toFixed(2);
  const net = o.side === 'Buy' ? orderValue + commission + vat : orderValue - commission - vat;
  return {
    id: '2606020000' + ORDER_SEQ,
    sym: o.sym, desc: s.desc, side: o.side, type: o.type || 'Limit',
    tif: o.tif || 'DAY', qty: o.qty, filledQty: o.filledQty ?? 0,
    price: o.price, disclosedQty: o.disclosedQty ?? 0, minFill: o.minFill ?? 0,
    orderValue, commission, vat, netValue: +net.toFixed(2),
    avgPrice: o.avgPrice ?? (o.filledQty ? o.price : 0),
    status: o.status, reason: o.reason || '',
    time: o.time, portfolio: o.portfolio || 'G5569',
  };
}

const SEED_ORDERS = [
  makeOrder({ sym:'BEACONPHAR', side:'Buy', type:'Limit', qty:150, filledQty:150, price:341.00, avgPrice:341.00, status:'Filled', time:'10:14:02' }),
  makeOrder({ sym:'BEXIMCO', side:'Buy', type:'Limit', qty:1000, filledQty:500, price:108.50, avgPrice:108.40, status:'Partially Filled', time:'10:41:55' }),
  makeOrder({ sym:'GP', side:'Sell', type:'Limit', qty:200, price:302.00, status:'Queued', time:'11:02:30' }),
  makeOrder({ sym:'SQURPHARMA', side:'Buy', type:'Market at Best', qty:50, filledQty:50, price:212.40, avgPrice:212.35, status:'Filled', time:'11:18:44' }),
  makeOrder({ sym:'WALTONHIL', side:'Buy', type:'Limit', qty:300, price:610.00, status:'Rejected', reason:'You are not authorized to exceed the buying power by more than ৳ 81,948.87.', time:'11:26:09' }),
  makeOrder({ sym:'BRACBANK', side:'Sell', type:'Limit', qty:400, price:47.20, status:'Replaced', time:'11:33:51' }),
  makeOrder({ sym:'ROBI', side:'Buy', type:'Limit', qty:2000, price:28.20, status:'Cancelled', time:'11:40:18' }),
  makeOrder({ sym:'IFADAUTOS', side:'Sell', type:'Limit', qty:600, price:42.50, status:'Queued', time:'11:52:07' }),
];

const NEWS = [
  { tag:'BEXIMCO',  rel:'in 32 min', txt:'Board meeting to consider Q3 financials under LR 19(1)' },
  { tag:'GP',       rel:'in 2 hours', txt:'Declares interim cash dividend; record date set' },
  { tag:'DSE',      rel:'in 4 hours', txt:'Daily NAV of selected mutual funds published' },
  { tag:'SQURPHARMA', rel:'in 6 hours', txt:'Credit rating reaffirmed at AAA by ECRL' },
  { tag:'WALTONHIL', rel:'in 8 hours', txt:'Board meeting schedule under LR 19(1) announced' },
  { tag:'RENATA',   rel:'in 9 hours', txt:'Subsidiary commences commercial operation' },
];

const TICKER = [
  'DSEX 5,284.61 +0.35%', 'DS30 1,962.08 +0.34%', 'Turnover ৳9,284 Cr',
  'Advancers 292', 'Decliners 67', 'BEXIMCO ▲4.22%', 'BEACONPHAR ▲4.43%',
  'IFADAUTOS ▼3.44%', 'GP ▼1.44%', 'USD/BDT 119.85',
];

// time & sales tick generator
function genTicks(sym, n=24) {
  const s = BY_SYM[sym]; const out = []; let t = 11*3600 + 58*60; let seed = s.seed*7;
  for (let i=0;i<n;i++){
    seed = (seed*9301+49297)%233280; const r = seed/233280;
    const px = +(s.last + (r-0.5)*s.last*0.006).toFixed(2);
    const qty = Math.floor(r*900+10)*10;
    const side = r > 0.5 ? 'Buy' : 'Sell';
    const hh = Math.floor(t/3600), mm = Math.floor((t%3600)/60), ss = t%60;
    out.push({ time:`${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`,
      price:px, qty, splits:Math.floor(r*5)+1, side });
    t -= Math.floor(r*40)+5;
  }
  return out;
}

// market depth generator
function genDepth(sym, levels=8) {
  const s = BY_SYM[sym]; const bids=[]; const offers=[]; let seed=s.seed*11;
  let bp = s.bid, op = s.ask;
  for (let i=0;i<levels;i++){
    seed=(seed*9301+49297)%233280; const r=seed/233280;
    const tick = Math.max(0.1, +(s.last*0.0008).toFixed(2));
    bids.push({ price:+(bp).toFixed(2), qty:Math.floor(r*9000+200)*10, splits:Math.floor(r*8)+1 });
    offers.push({ price:+(op).toFixed(2), qty:Math.floor((1-r)*9000+200)*10, splits:Math.floor((1-r)*8)+1 });
    bp -= tick; op += tick;
  }
  const maxBid = Math.max(...bids.map(b=>b.qty));
  const maxOff = Math.max(...offers.map(o=>o.qty));
  return { bids, offers, maxBid, maxOff,
    totalBid: bids.reduce((a,b)=>a+b.qty,0), totalOff: offers.reduce((a,o)=>a+o.qty,0) };
}

// ---- Documents: Portfolio Statement + Tax Certificate (investor's own records) ----
const FIRM = {
  name: 'Parket Securities Limited',
  addr: 'Symphony, Plot No. SE(F)-9, Road 142, Gulshan Avenue, Dhaka-1212',
  email: 'info@parket.example', web: 'www.parket.example', csc: '09606 23 75 01',
  parent: 'A Parket Group company',
};

const STATEMENT = {
  asOf: '03-Jun-2026',
  investor: { code:'G5569', name:'MD. KHORSHED ALAM', boId:'1201820067482803',
    accType:'IDA-Cash', branch:'Gulshan', opType:'JOINT' },
  holdings: [
    { name:'LHB', mg:'A', sector:'CEMENT',  qty:1900, salable:0, avg:51.61, cost:98050.64, mp:51.80, mv:98420.00, gain:369.36, gpct:0.38, cpct:49.27, pe:12.77 },
    { name:'SAIHAMCOT', mg:'B', sector:'TEXTILE', qty:5130, salable:0, avg:19.68, cost:100941.16, mp:19.70, mv:101061.00, gain:119.84, gpct:0.12, cpct:50.73, pe:18.75 },
  ],
  totalCost: 198991.80, totalMv: 199481.00, totalGain: 489.20,
  left: [
    ['Available Balance / (Loan)', 1758.33],
    ['Receivable Sales', 0.00],
    ['Unclear Cheque', 0.00],
    ['Ledger Balance / (Liabilities)', 1758.33],
    ['Pending Withdraw Request', 0.00],
    ['Purchase Power', 1758.33],
    ['Accrued Interest', 0.00],
    ['Cash Dividend Receivable', 0.00],
    ['Total Deposit', 2745000.00],
    ['Total Withdraw', 2115853.02],
    ['Net Deposit / Withdraw', 629146.98],
  ],
  right: [
    ['Market Value of Securities', 199481.00],
    ['Blocked for IPO Application', 0.00],
    ['Net Asset Value', 198991.80],
    ['Marginable Equity', 200750.13],
    ['Equity', 201239.33],
    ['Debt to Equity Ratio', 0.00],
    ['Dividend Income', 0.00],
    ['Realized Gain / (Loss)', -415154.16],
    ['Unrealized Gain / (Loss)', 489.20],
    ['Net Gain / (Loss)', -414664.96],
  ],
  sectors: [
    ['TEXTILE', 100941.16, 50.73],
    ['CEMENT', 98050.64, 49.27],
  ],
};

const TAX_CERT = {
  printedOn: '03-Jun-2026',
  investor: { code:'G5569', name:'MD. KHORSHED ALAM', boId:'1201820067482803',
    address:'H-27/B, R-4/A, Block-D, Banasree, Rampura, Dhaka',
    father:'MD. MOSTAK AHMED', mother:'MRS. RAHIMA AHMED', mobile:'01911612696' },
  // selectable fiscal years (Bangladesh FY runs Jul–Jun)
  years: [
    { fy:'2024–2025', from:'01-Jul-2024', to:'30-Jun-2025', rows: [
      ['Opening Equity', '427,432.01', 'Closing Equity', '336,597.11'],
      ['Deposit during this period', '0.00', 'Withdrawal', '0.00'],
      ['Fees & Charges', '700.00', 'Balance as on Cr / (Dr)', '17,873.01'],
      ['Cost Value of Securities', '668,767.42', 'Dividend Entitled', 'N/A *'],
      ['Market Value of Securities', '318,724.10', 'Income Tax on Dividend at source', 'N/A *'],
      ['Share Transfer In', '0.00', 'Dividend Income (Net)', 'N/A *'],
      ['Share Transfer Out', '0.00', 'Realized Gain / (Loss)', '(90,834.90)'],
    ]},
    { fy:'2023–2024', from:'01-Jul-2023', to:'30-Jun-2024', rows: [
      ['Opening Equity', '512,090.55', 'Closing Equity', '427,432.01'],
      ['Deposit during this period', '150,000.00', 'Withdrawal', '120,000.00'],
      ['Fees & Charges', '1,240.00', 'Balance as on Cr / (Dr)', '9,318.74'],
      ['Cost Value of Securities', '702,118.90', 'Dividend Entitled', '12,400.00'],
      ['Market Value of Securities', '418,113.27', 'Income Tax on Dividend at source', '1,240.00'],
      ['Share Transfer In', '0.00', 'Dividend Income (Net)', '11,160.00'],
      ['Share Transfer Out', '0.00', 'Realized Gain / (Loss)', '(64,318.42)'],
    ]},
    { fy:'2022–2023', from:'01-Jul-2022', to:'30-Jun-2023', rows: [
      ['Opening Equity', '486,210.00', 'Closing Equity', '512,090.55'],
      ['Deposit during this period', '200,000.00', 'Withdrawal', '90,000.00'],
      ['Fees & Charges', '1,985.00', 'Balance as on Cr / (Dr)', '14,602.18'],
      ['Cost Value of Securities', '640,553.10', 'Dividend Entitled', '18,900.00'],
      ['Market Value of Securities', '498,210.66', 'Income Tax on Dividend at source', '1,890.00'],
      ['Share Transfer In', '25,000.00', 'Dividend Income (Net)', '17,010.00'],
      ['Share Transfer Out', '0.00', 'Realized Gain / (Loss)', '38,442.55'],
    ]},
  ],
};

const USER = { id:'G5569', name:'MD. KHORSHED ALAM', lastLogin:'02 Jun 2026, 09:42:18', portfolios:['G5569','G5569-CSE'] };

// ---- IPO Subscription ----
const IPOS = [
  { id:'ipo-nrbc', company:'NRBC Capital Management Ltd.', symbol:'NRBCCAP', sector:'Financial Services',
    method:'Fixed Price', price:10, lot:500, minLots:1, maxLots:10,
    open:'08 Jun 2026', close:'18 Jun 2026', listing:'02 Jul 2026',
    size:'BDT 1,500,000,000', shares:'150,000,000', status:'Open', logoColor:'#0e7c66', tag:'NC',
    summary:'Asset management subsidiary raising capital to expand its mutual-fund and portfolio-management operations.',
    use:'Investment in marketable securities, IT infrastructure & working capital.', eps:'1.84', nav:'16.42', subscribed:2.4 },
  { id:'ipo-techno', company:'Technovista Solutions PLC.', symbol:'TECHNOVS', sector:'IT — Software',
    method:'Book Building', price:38, cutoff:38, lot:200, minLots:1, maxLots:20,
    open:'11 Jun 2026', close:'21 Jun 2026', listing:'06 Jul 2026',
    size:'BDT 2,280,000,000', shares:'60,000,000', status:'Open', logoColor:'#2a6fdb', tag:'TV',
    summary:'Enterprise SaaS provider for the BFSI sector, applying under the book-building method at the cut-off price.',
    use:'Product R&D, data-centre expansion, and IPO expenses.', eps:'3.12', nav:'29.80', subscribed:1.1 },
  { id:'ipo-agro', company:'Padma Agro Industries Ltd.', symbol:'PADMAAGRO', sector:'Food & Allied',
    method:'Fixed Price', price:10, lot:500, minLots:1, maxLots:10,
    open:'22 Jun 2026', close:'02 Jul 2026', listing:'16 Jul 2026',
    size:'BDT 800,000,000', shares:'80,000,000', status:'Upcoming', logoColor:'#c2410c', tag:'PA',
    summary:'Integrated agro-processing company expanding cold-chain and export capacity.',
    use:'Plant & machinery, cold storage, and loan repayment.', eps:'1.27', nav:'13.95', subscribed:0 },
  { id:'ipo-renew', company:'Renewable Power BD PLC.', symbol:'RENEWPWR', sector:'Power & Energy',
    method:'Fixed Price', price:10, lot:500, minLots:1, maxLots:10,
    open:'01 Jun 2026', close:'04 Jun 2026', listing:'19 Jun 2026',
    size:'BDT 1,000,000,000', shares:'100,000,000', status:'Closed', logoColor:'#7c3aed', tag:'RP',
    summary:'Solar & wind IPP. Subscription closed — allotment by lottery in progress.',
    use:'Construction of 50MW solar park and grid interconnection.', eps:'0.98', nav:'12.10', subscribed:6.8 },
];
const IPO_APPLICATIONS = [
  { id:'AP260601771', ipoId:'ipo-renew', company:'Renewable Power BD PLC.', symbol:'RENEWPWR', lots:2, shares:1000, amount:10000, date:'01 Jun 2026 10:22', status:'Allotment Pending', bo:'1201820067482803' },
];

// ---- Funds: settlement account, payment methods, linked bank, transactions ----
const SETTLEMENT = { ac:'G5569', label:'Settlement A/C', cash: 101051.13 };

const FUND_METHODS = [
  { id:'bkash', name:'bKash',                 detail:'Wallet · 01712-•••• 558', instant:true,  color:'#E2136E', letter:'b' },
  { id:'nagad', name:'Nagad',                 detail:'Wallet · 01712-•••• 558', instant:true,  color:'#EE6123', letter:'N' },
  { id:'beftn', name:'Bank Transfer (BEFTN)', detail:'BRAC Bank · A/C ••••4471', instant:false, color:'#1F5FBF', symbol:'৳' },
  { id:'card',  name:'Debit / Credit Card',   detail:'VISA ••••9032',           instant:true,  color:'#0F9D6B', icon:'card' },
];

const LINKED_BANK = { name:'BRAC Bank PLC.', acc:'A/C ••••4471', branch:'Gulshan Branch', verified:true, bank:'BRAC Bank' };

const FUND_TXNS = [
  { type:'Deposit',    method:'bKash',                  date:'01 Jun 2026 16:22', ref:'DP260601A', amount: 25000,  status:'Completed' },
  { type:'Withdrawal', method:'BRAC Bank ••••4471',     date:'30 May 2026 11:08', ref:'WD260530B', amount:-40000,  status:'Completed' },
  { type:'Deposit',    method:'Bank Transfer (BEFTN)',  date:'28 May 2026 10:41', ref:'DP260528C', amount: 100000, status:'Completed' },
  { type:'Deposit',    method:'Nagad',                  date:'24 May 2026 19:55', ref:'DP260524D', amount: 15000,  status:'Completed' },
];

const FMT = {
  n: (v, d=2) => v==null ? '—' : Number(v).toLocaleString('en-US',{minimumFractionDigits:d, maximumFractionDigits:d}),
  int: (v) => v==null ? '—' : Number(v).toLocaleString('en-US'),
  pct: (v) => (v>0?'+':'') + Number(v).toFixed(2) + '%',
  sign: (v, d=2) => (v>0?'+':'') + Number(v).toFixed(d),
  bdt: (v) => '৳ ' + Number(v).toLocaleString('en-US',{minimumFractionDigits:2, maximumFractionDigits:2}),
  big: (v) => {
    if (v>=1e9) return (v/1e9).toFixed(2)+'B';
    if (v>=1e6) return (v/1e6).toFixed(2)+'M';
    if (v>=1e3) return (v/1e3).toFixed(2)+'K';
    return String(v);
  },
};

export {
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
};
