# Parket Terminal — Stock Order Management (Web)

A desktop **trading terminal** web application for the Dhaka Stock Exchange (DSE),
built with **React 18 + Vite**. It is the web adaptation of the mobile Stock Order
Management app: market discovery, quote/depth analysis, order entry, order tracking,
and portfolio monitoring.

> Sample market data is static and for demonstration only — not live quotes and not investment advice.

---

## Getting started

Requires **Node.js 18+**.

```bash
npm install
npm run dev      # start the dev server at http://localhost:5173
```

Other commands:

```bash
npm run build    # production build into /dist
npm run preview  # preview the production build
```

---

## Project structure

```
stock-order-react/
├── index.html              # HTML entry (loads IBM Plex fonts + /src/main.jsx)
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx            # React root render
    ├── App.jsx             # App shell: sidebar, header, ticker, routing, shared state
    ├── styles.css          # Design system (dark terminal theme, tokens, components)
    ├── data/
    │   └── marketData.js   # Mock DSE instruments, indices, depth/tick generators, FMT helpers
    ├── components/
    │   └── ui.jsx          # Icon set, Delta, Sparkline, AreaChart, RangeBar,
    │                       #   StatusBadge, SymTag, Select, ToastHost
    └── screens/
        ├── market.jsx      # Market Overview, Watch List, Top Stocks, Indices
        ├── quote.jsx       # Quote terminal (Quote + Market Depth + Time & Sales)
        ├── trade.jsx       # Order-entry terminal + Confirm modal + validation
        ├── orders.jsx      # Order List + Order Detail drawer
        ├── portfolio.jsx   # Portfolio + Account Summary
        └── misc.jsx        # Settings, Change Password, About
```

---

## Architecture notes

- **No router dependency.** `App.jsx` holds a small `route` state (`{ id, params }`) and a
  `nav(id, params)` function passed to every screen. Swap in `react-router` if you need URLs.
- **Shared state lives in `App.jsx`.** Orders, toasts and theme are held there. `placeOrder`
  and `cancelOrder` are passed down so a placed order immediately appears in the Order List.
- **Components use `React.createElement`** rather than JSX syntax (the project was generated
  from a prototype). It compiles and runs identically; convert to JSX freely if preferred.
- **Charts are hand-built SVG** (`Sparkline`, `AreaChart`, depth ladders) — no chart library.

## Implemented from the spec

- Real-time-style market data (indices, breadth, movers, sector performance, news ticker)
- Watchlists with favorites; Top Gainers / Losers / Most Active
- Quote detail, Market Depth ladder, Time & Sales — combined in one web view
- Order entry: Buy/Sell · Market / Limit / Market-at-Best · TIF (DAY/FAK/FOK/Session) ·
  quantity steppers · disclosed (iceberg) qty · All-or-None · live cost breakdown
- Validation: disclosed qty > 10% rule, buying-power rejection, sell-vs-holdings
- Order lifecycle & status badges (Queued / Partially Filled / Filled / Replaced / Cancelled / Rejected)
- Portfolio valuation with allocation donut; Account Summary
- Change Password with the spec's live composition rules; Settings; About

## Going to production

This is a UI implementation with mock data. To make it live you would:
- Replace `src/data/marketData.js` with API calls / a WebSocket feed for quotes, depth, ticks.
- Add real auth + session (last-login tracking) and route guards.
- Submit orders to your OMS gateway (idempotent), and reconcile status from the order stream.
