import React, { useState, useEffect, useRef, useMemo } from 'react';
import { FMT } from '../data/marketData.js';

/* ============================================================
   UI PRIMITIVES — icons, charts, badges, shared bits
   ============================================================ */
/* ---------- Icon set (stroke, inherits color) ---------- */
const IconPaths = {
  market:    'M3 3v18h18 M7 14l3-4 3 3 4-6',
  topstocks: 'M3 17l6-6 4 4 8-8 M17 7h4v4',
  indices:   'M4 19V5 M4 19h16 M8 16l3-5 3 2 4-7',
  watchlist: 'M12 4l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.7l5.4-.8z',
  quote:     'M21 12a9 9 0 1 1-9-9 M12 7v5l3 2',
  depth:     'M4 6h10 M4 12h16 M4 18h7 M18 15v6 M21 18h-6',
  ticks:     'M4 4v16h16 M8 16l2-3 3 1 2-5 3 2',
  portfolio: 'M3 7h18v12H3z M3 7l2-3h14l2 3 M9 12h6',
  orders:    'M8 4h9a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2V6a2 2 0 0 1 2-2z M9 9h6 M9 13h4',
  summary:   'M4 4h16v16H4z M9 4v16 M4 10h5 M4 15h5',
  trade:     'M7 16V9 M7 9l-3 3 M7 9l3 3 M17 8v7 M17 15l3-3 M17 15l-3-3',
  settings:  'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M19.4 13.5a7.9 7.9 0 0 0 0-3l2-1.6-2-3.4-2.4 1a8 8 0 0 0-2.6-1.5L14 .9h-4l-.4 3.1a8 8 0 0 0-2.6 1.5l-2.4-1-2 3.4 2 1.6a7.9 7.9 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a8 8 0 0 0 2.6 1.5L10 23h4l.4-3.1a8 8 0 0 0 2.6-1.5l2.4 1 2-3.4z',
  lock:      'M6 10V8a6 6 0 0 1 12 0v2 M5 10h14v11H5z M12 15v3',
  info:      'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8h.01 M11 12h1v5h1',
  search:    'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-4.3-4.3',
  bell:      'M6 9a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8 M10 21a2 2 0 0 0 4 0',
  power:     'M12 4v8 M7.5 7a8 8 0 1 0 9 0',
  share:     'M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7 M12 3v13 M8 7l4-4 4 4',
  star:      'M12 4l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.7l5.4-.8z',
  chevdown:  'M6 9l6 6 6-6',
  chevright: 'M9 6l6 6-6 6',
  plus:      'M12 5v14 M5 12h14',
  minus:     'M5 12h14',
  check:     'M5 12l5 5L20 6',
  x:         'M6 6l12 12 M18 6L6 18',
  arrowup:   'M12 19V5 M5 12l7-7 7 7',
  arrowdown: 'M12 5v14 M5 12l7 7 7-7',
  alert:     'M12 3l9 16H3z M12 10v4 M12 17h.01',
  filter:    'M3 5h18 M6 12h12 M10 19h4',
  collapse:  'M9 4v16 M4 4h16v16H4z',
  refresh:   'M21 12a9 9 0 1 1-3-6.7 M21 4v4h-4',
  external:  'M14 4h6v6 M20 4l-8 8 M19 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6',
  edit:      'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
  copy:      'M9 9h11v11H9z M5 15H4V4h11v1',
  dot:       'M12 12h.01',
  book:      'M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z M9 7h6 M9 11h6',
  wallet:    'M2 8a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z M2 8l3-4h11l3 4 M16 13h.01',
  bank:      'M3 9l9-5 9 5 M4 9v8 M9 9v8 M15 9v8 M20 9v8 M3 19h18',
  card:      'M3 6h18v12H3z M3 10h18 M7 15h4',
  deposit:   'M12 19V7 M6 13l6-6 6 6 M5 21h14',
  withdraw:  'M12 5v12 M6 11l6 6 6-6 M5 21h14',
  transactions: 'M4 8h13 M4 8l4-4 M4 8l4 4 M20 16H7 M20 16l-4-4 M20 16l-4 4',
  file:      'M6 2h8l4 4v16H6z M14 2v4h4 M9 13h6 M9 17h4',
  download:  'M12 3v12 M7 10l5 5 5-5 M5 21h14',
  print:     'M6 9V3h12v6 M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2 M8 14h8v7H8z',
  award:     'M12 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10z M8.5 12.5L7 21l5-2.6L17 21l-1.5-8.5',
};

function Icon({ name, size, style, className }) {
  const d = IconPaths[name] || IconPaths.dot;
  const fill = name === 'star' || name === 'watchlist' ? 'none' : 'none';
  return (
    React.createElement('svg', { width:size||18, height:size||18, viewBox:'0 0 24 24', fill:'none',
      stroke:'currentColor', strokeWidth:1.7, strokeLinecap:'round', strokeLinejoin:'round',
      style, className },
      d.split(' M').map((seg,i)=>React.createElement('path',{ key:i, d:(i?'M':'')+seg, fill: name==='star'?'currentColor':fill }))
    )
  );
}

/* ---------- delta (pct change) ---------- */
function Delta({ pct, abs, showAbs, size }) {
  const cls = pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat';
  return React.createElement('span', { className:'delta '+cls, style:{ fontSize:size||13 } },
    pct!==0 && React.createElement(Icon, { name: pct>0?'arrowup':'arrowdown', size:(size||13)-1 }),
    React.createElement('span', null, FMT.pct(pct)),
    showAbs && abs!=null && React.createElement('span', { className:'faint', style:{marginLeft:4} }, '('+FMT.sign(abs)+')')
  );
}

/* ---------- Sparkline ---------- */
function Sparkline({ data, w=76, h=26, up }) {
  const path = useMemo(()=>{
    if(!data||!data.length) return '';
    const min=Math.min(...data), max=Math.max(...data), rng=(max-min)||1;
    return data.map((v,i)=>`${i?'L':'M'}${(i/(data.length-1)*w).toFixed(1)},${(h-((v-min)/rng)*h).toFixed(1)}`).join(' ');
  },[data,w,h]);
  const color = up ? 'var(--up)' : 'var(--down)';
  return React.createElement('svg', { className:'spark', width:w, height:h, viewBox:`0 0 ${w} ${h}`, preserveAspectRatio:'none' },
    React.createElement('path', { d:path, fill:'none', stroke:color, strokeWidth:1.4 })
  );
}

/* ---------- Area chart (intraday) ---------- */
function AreaChart({ data, prev, h=220, up, showAxis=true }) {
  const wrapRef = useRef(null);
  const [w, setW] = useState(600);
  const [hover, setHover] = useState(null);
  useEffect(()=>{
    if(!wrapRef.current) return;
    const ro = new ResizeObserver(es=>{ for(const e of es) setW(e.contentRect.width); });
    ro.observe(wrapRef.current); return ()=>ro.disconnect();
  },[]);
  const pad = { l: showAxis?44:6, r:6, t:10, b: showAxis?20:6 };
  const min = Math.min(...data, prev??Infinity), max = Math.max(...data, prev??-Infinity);
  const rng = (max-min)||1;
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const X = i => pad.l + (i/(data.length-1))*iw;
  const Y = v => pad.t + ih - ((v-min)/rng)*ih;
  const line = data.map((v,i)=>`${i?'L':'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const area = line + ` L${X(data.length-1).toFixed(1)},${(pad.t+ih).toFixed(1)} L${X(0).toFixed(1)},${(pad.t+ih).toFixed(1)} Z`;
  const color = up ? 'var(--up)' : 'var(--down)';
  const gid = 'g'+(up?'u':'d');
  const ticks = [max, (max+min)/2, min];

  function move(e){
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    let idx = Math.round(((x-pad.l)/iw)*(data.length-1));
    idx = Math.max(0, Math.min(data.length-1, idx));
    setHover(idx);
  }
  return React.createElement('div', { ref:wrapRef, style:{ width:'100%' } },
    React.createElement('svg', { width:w, height:h, onMouseMove:move, onMouseLeave:()=>setHover(null), style:{display:'block'} },
      React.createElement('defs', null,
        React.createElement('linearGradient', { id:gid, x1:0,y1:0,x2:0,y2:1 },
          React.createElement('stop', { offset:'0%', stopColor:color, stopOpacity:0.28 }),
          React.createElement('stop', { offset:'100%', stopColor:color, stopOpacity:0 })
        )
      ),
      showAxis && ticks.map((t,i)=>React.createElement('g',{key:i},
        React.createElement('line',{ x1:pad.l, x2:w-pad.r, y1:Y(t), y2:Y(t), stroke:'var(--border-soft)', strokeWidth:1 }),
        React.createElement('text',{ x:pad.l-8, y:Y(t)+3, textAnchor:'end', fontSize:10, fill:'var(--text-faint)', fontFamily:'var(--mono)' }, FMT.n(t, t>1000?0:2))
      )),
      prev!=null && React.createElement('line',{ x1:pad.l, x2:w-pad.r, y1:Y(prev), y2:Y(prev), stroke:'var(--text-faint)', strokeWidth:1, strokeDasharray:'3 3', opacity:0.6 }),
      React.createElement('path', { d:area, fill:`url(#${gid})` }),
      React.createElement('path', { d:line, fill:'none', stroke:color, strokeWidth:1.8 }),
      hover!=null && React.createElement('g', null,
        React.createElement('line',{ x1:X(hover), x2:X(hover), y1:pad.t, y2:pad.t+ih, stroke:'var(--text-dim)', strokeWidth:1, strokeDasharray:'3 3' }),
        React.createElement('circle',{ cx:X(hover), cy:Y(data[hover]), r:3.5, fill:color, stroke:'var(--panel)', strokeWidth:2 }),
        React.createElement('rect',{ x:Math.min(Math.max(X(hover)-30,pad.l), w-pad.r-60), y:pad.t-2, width:60, height:18, rx:4, fill:'var(--panel-3)', stroke:'var(--border)' }),
        React.createElement('text',{ x:Math.min(Math.max(X(hover),pad.l+30), w-pad.r-30), y:pad.t+11, textAnchor:'middle', fontSize:10.5, fill:'var(--text)', fontFamily:'var(--mono)' }, FMT.n(data[hover], data[hover]>1000?0:2))
      )
    )
  );
}

/* ---------- read-only range slider ---------- */
function RangeBar({ lo, hi, cur, label }) {
  const pos = Math.max(0, Math.min(100, ((cur-lo)/((hi-lo)||1))*100));
  return React.createElement('div', { className:'range', style:{margin:'2px 0'} },
    React.createElement('span', { style:{minWidth:46} }, FMT.n(lo, lo>1000?0:2)),
    React.createElement('div', { className:'bar' },
      React.createElement('div', { className:'fill', style:{ width:'100%' } }),
      React.createElement('div', { className:'dot', style:{ left:pos+'%' } })
    ),
    React.createElement('span', { style:{minWidth:46, textAlign:'right'} }, FMT.n(hi, hi>1000?0:2))
  );
}

/* ---------- status badge ---------- */
const STATUS_STYLE = {
  'Filled':{c:'green'}, 'Queued':{c:'green'}, 'OMS Accepted':{c:'blue'},
  'Partially Filled':{c:'amber'}, 'Replaced':{c:'blue'}, 'Cancelled':{c:'grey'}, 'Rejected':{c:'red'},
};
function StatusBadge({ status }) {
  const st = STATUS_STYLE[status] || {c:'grey'};
  return React.createElement('span', { className:'badge '+st.c },
    React.createElement('span', { className:'badge-dot', style:{ background:'currentColor' } }),
    status
  );
}

/* ---------- symbol avatar tag ---------- */
function SymTag({ sym }) {
  const colors = ['#3a4a6b','#4b5d3a','#5d3a4b','#3a5d5b','#5d553a','#473a5d'];
  let h=0; for(const ch of sym) h=(h*31+ch.charCodeAt(0))%colors.length;
  return React.createElement('div', { className:'sym-tag', style:{ background:colors[h]+'55', color:'#cfd6e6' } }, sym.slice(0,2));
}

/* ---------- select dropdown ---------- */
function Select({ label, value, options, onChange, width }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(()=>{
    const h = e => { if(ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h); return ()=>document.removeEventListener('mousedown', h);
  },[]);
  return React.createElement('div', { ref:ref, style:{ position:'relative' } },
    React.createElement('button', { className:'sel', style:{ width }, onClick:()=>setOpen(o=>!o) },
      label && React.createElement('span', { className:'k' }, label),
      React.createElement('span', null, value),
      React.createElement(Icon, { name:'chevdown', size:14 })
    ),
    open && React.createElement('div', { style:{ position:'absolute', top:'calc(100% + 4px)', left:0, minWidth:'100%', background:'var(--panel-2)', border:'1px solid var(--border)', borderRadius:8, padding:4, zIndex:20, boxShadow:'var(--shadow)' } },
      options.map(o => React.createElement('button', { key:o, onClick:()=>{ onChange&&onChange(o); setOpen(false); },
        style:{ display:'block', width:'100%', textAlign:'left', padding:'7px 12px', borderRadius:6, fontSize:13, whiteSpace:'nowrap',
          background: o===value?'var(--accent-soft)':'transparent', color:o===value?'var(--accent-2)':'var(--text)' } }, o))
    )
  );
}

/* ---------- toast host ---------- */
function ToastHost({ toasts }) {
  return React.createElement('div', { className:'toast-wrap' },
    toasts.map(t => React.createElement('div', { key:t.id, className:'toast'+(t.kind==='err'?' err':'') },
      React.createElement('div', { className:'t-ic '+(t.kind==='err'?'no':'ok') },
        React.createElement(Icon, { name:t.kind==='err'?'alert':'check', size:16 })),
      React.createElement('div', null,
        React.createElement('div', { className:'t-tt' }, t.title),
        t.desc && React.createElement('div', { className:'t-ds' }, t.desc)
      )
    ))
  );
}

export {
  Icon,
  Delta,
  Sparkline,
  AreaChart,
  RangeBar,
  StatusBadge,
  SymTag,
  Select,
  ToastHost,
};
