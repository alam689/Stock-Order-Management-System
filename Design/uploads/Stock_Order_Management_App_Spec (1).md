# Stock Order Management App — Functional Specification

> Reverse-engineered from the **BRAC EPL TRADE** mobile trading application screenshots.
> Reference build: `Version DFNUAMOB_XX_BRAC_X_1.004.03.3`
> Exchange: **DSE** (Dhaka Stock Exchange) | Currency: **BDT**

---

## 1. Overview

The Stock Order Management App is a mobile trading client that connects retail investors to a stock exchange Order Management System (OMS). It covers the full trade lifecycle: market discovery, quote/depth analysis, order placement (buy/sell), order tracking, and portfolio monitoring.

**Primary actor:** Authenticated retail trader (e.g., user `G5569`, *MD. KHORSHED ALAM*).

**Core capabilities**
- Real-time market data (indices, top movers, depth, time & sales)
- Watchlists and favorites
- Order entry with multiple order types and time-in-force options
- Order list / status tracking with detailed rejection reasons
- Portfolio valuation with realized/unrealized P&L
- Account security (login, change password) and app settings

---

## 2. Navigation Architecture

### 2.1 Side Drawer (Main Menu)

| Group | Items |
|-------|-------|
| **Market** | Market, Top Stocks, Indices, Watch List |
| **Quote** | Quote, Market Depth, Time and Sales |
| **Trade** | Portfolio, Order List, Account Summary, Trade |
| **Help** | Settings, Change Password, About Us |

Header shows: brand logo, share, settings (gear), logout (power), `Logged in as <Name>`, and `Last Login <timestamp>`.

### 2.2 Bottom Tab Bar (persistent)

`Market` · `Watch List` · `Quote` · `Portfolio` · `Trade`

A global header strip displays **Un. Gain** (unrealized gain) with percentage and absolute value, plus a search icon and a scrolling **News & Announcements** ticker (e.g., *Daily NAV*, *Board Meeting schedule under LR 19(1)*).

---

## 3. Functional Modules

### 3.1 Authentication & Security

**Login**
- Header indicates logged-in user and last login date/time.
- Logout via power icon in the drawer header.

**Change Password**
- Fields: `Username` (read-only, e.g., `G5569`), `Current Password*`, `New Password*`, `Confirm New Password*`.
- **Password rules (validation):**
  - Must contain 6–16 characters in length.
  - Should only contain 2 adjacent characters in a row.
  - Must not be the same as the username.
  - Should only contain 3 identical characters in a row.
- `Save` action (disabled until rules satisfied).

### 3.2 Settings
- **Themes:** Light (default) / Dark.
- **Languages:** English.

### 3.3 About Us
- Brand logo and version string.
- Contact info: address (Symphony, Gulshan-1, Dhaka-1212), email, telephone, fax, website.

---

### 3.4 Market

Tabs: **Market** | **Top Stocks** | **Indices**. Exchange selector (`DSE`) and a live timestamp.

**Market (summary) tab**
- Selected index header (e.g., `DSEX – DSE Broad Index`) with last value, % change, absolute change.
- Intraday line chart with **Days Range** and **52 Wk Range** sliders.
- Breadth bar: `Total`, `Up`, `Down`, `Unchanged` counts (e.g., 420 total / 292 up / 67 down / 61 unchanged).
- Aggregates: `Volume`, `Trades`, `Turnover`, `YTD %`, `Cash Map %`, `Net Cash %`.
- **News & Announcements** feed with symbol tags and relative time (e.g., *in 6 hours*).

**Indices tab**
- Table of indices: symbol, description, last traded, volume, % change, change.
- Examples: CDSET, DS30, DSES, DSEX, DSMEX.

**Top Stocks tab**
- Market + board selectors (`DSE`, `Main`).
- **Top Gainers**, **Top Losers**, **Most Active By Trades** sections.
- Each row: description, last traded, change, % change.

### 3.5 Watch List
- Selectors: exchange (`DSE`), list type (`Public…`), and a `Favorites` tab.
- Add (`+`) and configure (gear) actions.
- Columns: `Symbol / Description`, `Last Traded / Volume`, `% Chg / Chg`.
- Color coding: green for gainers, grey/neutral for flat, red for losers.

### 3.6 Quote

Tabs: **Quote** | **Market Depth** | **Time and Sales**, with a symbol header offering inline `BUY` / `SELL`, share, and favorite (star) actions.

**Quote tab** — single-symbol detail (e.g., *SAIHAM COTTON MILLS LTD.*):
- Last price, % change, absolute change, Cash Map %, Days Range / 52 Wk Range sliders.
- Intraday line chart.
- Data grid: `Best Bid / Best Offer`, `Bid Qty / Offer Qty`, `Prev. Closed / Open`, `Low / High`, `Volume / Trades`, `Turnover / Net Cash`, `52wk Low / 52wk High`, `Min / Max`, `TOP / TOV`, `Market Cap / L.T. Time`.

**Market Depth tab** — order book ("Depth By Price"):
- Bid side and Offer side `Total Qty` headers.
- Columns: `Splits | Quantity | Bid` vs `Offer | Quantity | Splits`.
- Up to many price levels with color-graded bars (green bids, red offers).

**Time and Sales tab** — tick-by-tick trades:
- Header stats: `Open`, `High`, `Low`, `Close`, `Volume`.
- Rows: `Time`, `Price`, `Quantity`, `Splits`, direction arrow, `Buy`/`Sell` tag.

### 3.7 Trade (Order Entry)

The central order-placement screen. Header shows portfolio account (`G5569`), buying power / available balance (e.g., `101,051.13`), and the symbol with live bid/ask, Min/Max, Low/High.

**Order form fields**
| Field | Description | Values |
|-------|-------------|--------|
| Side | Buy / Sell toggle | Buy (green), Sell (red/pink) |
| Order Type | Pricing method | `Market`, `Limit`, `Market at Best` |
| TIF (Time in Force) | Order validity | `DAY`, `FAK`, `Fill or Kill`, `Session` |
| Quantity | Order size | integer |
| Disclosed Qty. | Iceberg disclosed amount | integer |
| Price | Limit price | stepper `-` / `+` and direct input |
| All or None | Fill condition | checkbox |

**Helpers**
- Quick quantity stepper overlay: `+1K +100 +10 +1` / `-1K -100 -10 -1`.
- Live **Order Value** calculation (price × quantity).
- Primary CTA: `Buy @ <price>` / `Sell @ <price>`.
- `Order List` shortcut button.

**Confirm Order screen**
- Read-only summary: Symbol, exchange, Side, Price, Quantity, Order Type, TIF.
- Cost breakdown: `Order Value`, `Commission`, `VAT`, `Net Value`.
- Actions: `Cancel` / `Confirm Order`.

**Sell-specific behavior**
- Header shows `Available Quantity` (holdings constraint).

### 3.8 Order Validation Rules

Captured from in-app error/rejection messages:

1. **Disclosed quantity rule** — *"Disclosed quantity should be greater than 10 percentage of the order quantity."* (blocking modal error before submission).
2. **Buying power rule** — orders that exceed available buying power are **Rejected** by OMS: *"You are not authorized to exceed the buying power by more than &lt;amount&gt;."*
3. **Holdings rule (sell)** — sell quantity constrained by `Available Quantity`.

### 3.9 Order List / Recent Orders

- Filters: `Portfolio` (e.g., All, `G5569-CSE`) and `Status`.
- **Status filter options:** All, Queued, Partially Filled, Filled, Replaced, Cancelled, Rejected, OMS Accepted.
- Row layout: `Symbol / Description / Side`, `Quantity / Price / Net Value`, `Status / TIF`.
- Status badges color-coded: Queued (green), Replaced (blue), Rejected (red), Filled (green).

**Order Details screen**
- Status badge + rejection reason text (if any).
- Fields: `Order Id`, `Side / Order Type`, `Date`, `Quantity`, `Price`, `Exec. Net Order Value`, `Order Value`, `Commission`, `VAT`, `Net Value`, `Average Price`, `TIF`, `Disclosed Qty.`, `Min Fill`.
- Footer actions: replace/modify, annotate, share.

### 3.10 Portfolio

Tabs: **Portfolio** | **Order List** | **Account Summary**.

- Selectors: `Cash Acc.` (e.g., `G5569`), `Currency code` (`BDT`), `Cost Basis` (`Avg. Cost`), and a `Watch List` toggle.
- Summary cards: `Portfolio Value` (e.g., 585.00) and `Unrealized Profit` (e.g., 6.00 / 1.04%).
- Holdings table columns:
  - `Symbol / Price`
  - `Gain / Loss / Market Value`
  - `Quantity / Avg. Cost`
- Example holding: `SAIHAMCOT'PB`, price 19.50, gain 6.00, market value 585.00, qty 30, avg cost 19.30.

---

## 4. Order Lifecycle (State Machine)

```
[Draft] → submit → [OMS Accepted] → [Queued]
   │                                   │
   │                                   ├─ partial match → [Partially Filled] → [Filled]
   │                                   ├─ full match    → [Filled]
   │                                   ├─ user modify   → [Replaced]
   │                                   ├─ user cancel   → [Cancelled]
   └─ validation fail / OMS reject ──→ [Rejected]
```

**Terminal states:** Filled, Cancelled, Rejected.
**Non-terminal states:** Queued, Partially Filled, Replaced, OMS Accepted.

---

## 5. Data Entities (Domain Model)

### User / Account
- `userId` (e.g., G5569), `displayName`, `lastLogin`
- Linked portfolios: `G5569` (DSE), `G5569-CSE`
- `buyingPower`, `availableBalance`, base `currency` (BDT)

### Instrument / Symbol
- `symbol` (e.g., SAIHAMCOT`PB), `description`, `exchange` (DSE), `board` (Main)
- Live: `lastPrice`, `change`, `pctChange`, `bid`, `ask`, `bidQty`, `askQty`
- Session: `open`, `high`, `low`, `prevClose`, `volume`, `trades`, `turnover`
- Ranges: `dayMin`, `dayMax`, `52wkLow`, `52wkHigh`
- `marketCap`, `netCash`, `cashMap`

### Order
- `orderId` (e.g., 260602000057951), `symbol`, `exchange`, `side` (Buy/Sell)
- `orderType` (Market / Limit / Market at Best)
- `tif` (DAY / FAK / Fill or Kill / Session)
- `quantity`, `disclosedQty`, `minFill`, `price`, `allOrNone`
- `orderValue`, `commission`, `vat`, `netValue`, `execNetOrderValue`, `averagePrice`
- `status`, `rejectionReason`, `timestamp`

### Holding (Portfolio line)
- `symbol`, `quantity`, `avgCost`, `marketPrice`, `marketValue`, `gainLoss`, `pctGainLoss`

### Index
- `code` (DSEX, DS30, …), `description`, `lastValue`, `change`, `pctChange`, `volume`

### Trade Tick (Time & Sales)
- `time`, `price`, `quantity`, `splits`, `direction`, `side` (Buy/Sell)

### Market Depth Level
- `side` (Bid/Offer), `price`, `quantity`, `splits`

---

## 6. Enumerations

| Enum | Values |
|------|--------|
| **Side** | Buy, Sell |
| **OrderType** | Market, Limit, Market at Best |
| **TIF** | DAY, FAK, Fill or Kill, Session |
| **OrderStatus** | Queued, Partially Filled, Filled, Replaced, Cancelled, Rejected, OMS Accepted |
| **Theme** | Light, Dark |
| **Language** | English |
| **CostBasis** | Avg. Cost |
| **Exchange** | DSE (and CSE per `G5569-CSE` portfolio) |

---

## 7. Key Business Rules Summary

1. Disclosed quantity must be **> 10%** of order quantity (iceberg orders).
2. Order net value must **not exceed buying power** beyond an allowed tolerance, else **Rejected**.
3. Sell quantity must **not exceed available holdings** for the symbol.
4. Commission and VAT are computed and shown at confirm; in samples both were 0.00 (commission/VAT-free product or pre-settlement display).
5. `Net Value = Order Value + Commission + VAT` (buy); fees reduce proceeds on sell.
6. Password must satisfy all four composition rules before `Save` is enabled.

---

## 8. Suggested Tech Mapping (Implementation Note)

| Layer | Suggested Stack |
|-------|-----------------|
| Mobile client | React Native / native Android (screens are Android per nav bar) |
| Real-time feed | WebSocket for quotes, depth, ticks, index updates |
| Order API | REST/gRPC to OMS with idempotent order submission |
| Backend | Django REST or NodeJS (Express/Nest) gateway in front of OMS |
| Persistence | Orders, holdings, audit log in PostgreSQL |
| Auth | Token-based session with last-login tracking |

---

*This specification is derived solely from the provided UI screenshots and documents observed app behavior; actual API contracts, fee schedules, and OMS rules should be confirmed against the broker's backend documentation.*

---

# Part B — Stock Market Fundamentals (Learning Session)

> A learning supplement for users of this app. This is educational material, **not investment advice**. Markets carry risk; you can lose money. Always do your own research or consult a licensed advisor.

## B.1 Core Concepts First

| Term | Meaning |
|------|---------|
| **Share / Stock** | A unit of ownership in a company. |
| **Last Traded Price (LTP)** | Price at which the most recent trade executed (the app's big number, e.g., 19.50). |
| **Bid / Offer (Ask)** | Highest price buyers will pay / lowest price sellers will accept. The gap is the **spread**. |
| **Volume** | Number of shares traded in the session — a proxy for liquidity and interest. |
| **Turnover** | Total cash value traded (price × volume). |
| **Market Cap** | Share price × total shares — the company's market size. |
| **Index (DSEX, DS30…)** | A basket measuring overall market direction. |
| **Circuit / Min–Max** | Daily allowed price band (the app's `Min` / `Max` fields). |
| **52-Week High / Low** | Price range over the past year — context for "cheap" vs "expensive". |

How the app maps to this: the **Quote** screen gives you LTP, bid/ask, volume, turnover, ranges; **Market Depth** shows real demand/supply; **Time & Sales** shows who is actually trading and at what price.

---

## B.2 The Two Analysis Styles

**Fundamental Analysis** — *Is this a good business at a fair price?* You study the company itself.
**Technical Analysis** — *What is the price doing and when to act?* You study price, volume, and patterns.

Most disciplined investors use fundamentals to decide **what** to buy and technicals to decide **when**.

---

## B.3 What to Consider BEFORE BUYING

### B.3.1 Company fundamentals (the business)
1. **Earnings & EPS** — Is the company profitable? Are earnings growing year over year?
2. **P/E ratio** — Price ÷ EPS. Tells you how much you pay per unit of earnings; compare against peers and the sector, not in isolation.
3. **Revenue & profit trend** — Consistent growth is healthier than a one-off spike.
4. **Debt level** — High debt is risky, especially when interest rates rise.
5. **Dividend history** — Regular dividends signal stable cash flow (relevant for income investors).
6. **Management & governance** — Track record, transparency, board-meeting disclosures (the app's *Board Meeting* announcements matter here).
7. **Sector outlook** — A strong company in a declining industry still faces headwinds.

### B.3.2 Market & price context (use the app)
8. **Liquidity** — Check **Volume** and **Market Depth**. Thinly traded stocks are hard to exit.
9. **Spread** — A wide Bid/Offer gap means higher hidden cost.
10. **52-week range & Day range** — Where is the price relative to its history?
11. **Trend & momentum** — Is the market (DSEX) and the stock trending up or down?
12. **News & announcements** — NAV, board meetings, earnings dates can move price sharply.

### B.3.3 Your own plan (most important)
13. **Entry price target** — Decide your buy price; prefer **Limit** orders over **Market** to control cost.
14. **Position sizing** — Never put too much capital in one stock (diversify).
15. **Buying power check** — The app rejects orders exceeding buying power; plan within budget.
16. **Time horizon** — Short-term trade vs long-term hold changes everything.
17. **Exit plan defined in advance** — Know your target profit AND your stop-loss *before* you buy.

> **Buy checklist (quick):** Healthy financials? Reasonable valuation? Enough liquidity? Clear entry price? Position sized? Exit plan set? → only then place the order.

---

## B.4 What to Consider BEFORE SELLING

Selling well is harder than buying — emotion (fear and greed) peaks here.

### B.4.1 Reasons to sell (rational triggers)
1. **Target reached** — Price hit your pre-set profit goal. Lock gains, don't get greedy.
2. **Stop-loss hit** — Price fell to your pre-set maximum acceptable loss. Cut losses without hesitation.
3. **Fundamentals deteriorated** — Falling earnings, rising debt, scandal, sector decline → the original reason to own is gone.
4. **Overvaluation** — P/E stretched far above peers with no growth to justify it.
5. **Better opportunity** — Capital is better deployed elsewhere.
6. **Rebalancing** — One position grew too large a share of your portfolio.
7. **Personal need** — You need the cash for life goals.

### B.4.2 Mechanics to check in the app
8. **Available Quantity** — You can only sell what you hold (the Sell screen shows this; can't oversell).
9. **Current Bid & Depth** — Look at buy-side depth to gauge how easily you can exit at a good price.
10. **Limit vs Market sell** — Use **Limit** to set a minimum acceptable price; **Market** sells immediately at best available (risk of slippage in thin markets).
11. **Average Cost vs Market Price** — The Portfolio screen shows `Avg. Cost` and `Gain/Loss`; this is your real profit/loss before fees.
12. **Costs on exit** — Account for Commission and VAT — they reduce your net proceeds (`Net Value`).
13. **Tax implications** — Capital gains rules vary by jurisdiction; factor them in.

### B.4.3 Behavioral traps to avoid
- **Holding losers hoping they "come back"** (loss aversion).
- **Selling winners too early** out of fear, while letting losers run.
- **Panic selling** on a single bad news day without checking fundamentals.
- **Revenge trading** after a loss.

> **Sell checklist (quick):** Did a rule trigger (target / stop / thesis broken)? Enough buy-side liquidity? Limit price set? Fees & tax considered? → execute calmly, not emotionally.

---

## B.5 Risk Management Principles

| Principle | Practical rule of thumb |
|-----------|------------------------|
| **Stop-loss** | Decide max loss per trade (e.g., 5–10%) *before* entry. |
| **Position sizing** | Limit any single stock to a small % of the portfolio. |
| **Diversification** | Spread across sectors to reduce single-stock risk. |
| **Risk/Reward ratio** | Aim for potential reward ≥ 2× the risk taken. |
| **Avoid leverage early** | Margin/borrowed money magnifies losses, not just gains. |
| **Emotional discipline** | Follow your written plan; the market rewards patience. |

---

## B.6 A Simple Decision Flow

```
BUY decision:
  Strong business?  ──no──► don't buy
        │yes
  Fair valuation?   ──no──► wait for better price
        │yes
  Liquid enough?    ──no──► skip
        │yes
  Set entry (Limit), size, target & stop ──► PLACE BUY

SELL decision:
  Did target/stop/thesis-break trigger? ──no──► HOLD
        │yes
  Check available qty + buy-side depth
        │
  Set Limit (or Market if urgent), account for fees/tax ──► PLACE SELL
```

---

*Educational content only. Past performance does not guarantee future results. Trading stocks involves the risk of loss.*
