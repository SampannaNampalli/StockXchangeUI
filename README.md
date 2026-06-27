# StockExchange UI

A real-time stock exchange trading interface built with React, TypeScript, and Vite. Connects to a backend exchange engine via SSE streams to display live order book data and price history, and allows users to place market or limit orders.

## Features

- 📈 **Live Price History Chart** — real-time line chart of trade prices via SSE
- 📊 **Order Book Depth Chart** — visualises cumulative bid/ask depth in real time
- 🟢 **Live / Offline connection status** indicator in the navbar
- 💹 **Bid / Ask / Spread ticker** strip in the navbar
- 🔐 **User authentication** — sign in with an existing User ID or create a new account
- 📥 **Order placement** — supports both Market and Limit orders (Buy & Sell)
- 🌗 **Dark / Light theme** toggle
- 🎨 Glassmorphism UI with smooth micro-animations

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | React 18 + TypeScript |
| Build tool | Vite 5 |
| Styling | Vanilla CSS + Tailwind CSS v3 |
| Charts | Chart.js 4 via `react-chartjs-2` |
| Date handling | `date-fns` + `chartjs-adapter-date-fns` |
| Data transport | Server-Sent Events (SSE) |

## Project Structure

```
src/
├── App.tsx                  # Root component — layout, state, SSE setup
├── components/
│   ├── OrderBookChart.tsx   # Cumulative depth chart (Chart.js)
│   ├── PriceLineChart.tsx   # Price history line chart (Chart.js)
│   ├── SeNumberInput.tsx    # Styled numeric input with stepper
│   └── Tabs.tsx             # Generic tab component
├── interfaces/
│   └── dto/                 # TypeScript data-transfer types (OrderBook, Price)
├── index.css                # Global CSS variables, design tokens, utilities
└── main.tsx                 # React entry point
```

## Getting Started

### Prerequisites

- Node.js ≥ 18
- A running instance of the exchange backend (see `VITE_API_URL` below)

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root (one is already included):

```env
VITE_API_URL=http://localhost:8082/api
```

Change the URL to point to your backend server if it runs on a different host/port.

### Running Locally

```bash
npm run dev
```

The app will be available at `http://localhost:5173` by default.

### Building for Production

```bash
npm run build
```

Output is placed in the `dist/` folder.

### Preview Production Build

```bash
npm run preview
```

## API Endpoints Expected

The frontend expects the following endpoints on `VITE_API_URL`:

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/order-book/stream` | SSE stream of live order book snapshots |
| `GET` | `/order-book/price-history` | SSE stream of trade price history |
| `GET` | `/user-verify/:userId` | Check if a user ID exists |
| `GET` | `/register` | Create a new user account |
| `POST` | `/limit-order` | Place a limit order |
| `POST` | `/market-order` | Place a market order |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
