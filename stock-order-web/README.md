# Parket Terminal — Stock Order Management (React frontend)

React + Vite implementation of the UI in [`../Design`](../Design). The design prototype ran on
in-browser Babel with globals (`Object.assign(window, …)`); this project is the same UI as a real
React app — ES modules, explicit imports/exports, a Vite dev server and a production build.

## Run

```bash
npm install --prefix stock-order-web
```

```bash
npm run dev --prefix stock-order-web
```

Then open the printed URL (default http://localhost:5173). `npm run build` emits `dist/`.

Sign in with any user ID + password, or use the **use demo credentials** link on the login screen.

## Structure

```
src/
  main.jsx                 React root
  App.jsx                  app shell — sidebar nav, ticker, header, routing, app state
  styles.css               design system (light/dark themes via [data-theme])
  data/marketData.js       mock DSE market data, formatters, depth/tick generators
  components/ui.jsx        Icon, Delta, Sparkline, AreaChart, RangeBar, StatusBadge, Select, ToastHost
  screens/
    login.jsx              Login + AuthShell (marketing panel)
    register.jsx           path choice, demo signup, 3-step BO account wizard
    market.jsx             Market Overview, Top Stocks, Indices, Watch List
    quote.jsx              Quote terminal — depth, time & sales, intraday chart
    trade.jsx              Order entry + confirm sheet
    orders.jsx             Order list + order detail
    portfolio.jsx          Portfolio + Account Summary
    funds.jsx              Deposit / Withdraw / Transactions
    documents.jsx          Documents, Portfolio Statement, Tax Certificate
    ipo.jsx                IPO list, detail, application, confirmation
    misc.jsx               Settings, Change Password, About
```

## Routing & state

Routing is a `route = { id, params }` state value in `App.jsx` — no router dependency. All
application state (orders, cash balance, fund transactions, IPO applications, theme, auth) lives in
`App.jsx` and is passed to screens as props. `placeOrder`, `cancelOrder`, `deposit`, `withdraw` and
`submitIpo` are the mutation entry points; swapping them for API calls is where a backend would
attach.

Theme is `data-theme="light|dark"` on the root `.app` element, switched from **Settings**.

## Note

Market data is deterministic mock data for the Dhaka Stock Exchange (BDT). Not live quotes, and not
investment advice.
