import { useEffect, useState } from "react";
import "./App.css";
import { OrderBook } from "./interfaces/dto/OrderBook";
import OrderBookChart from "./components/OrderBookChart";
import SeNumberInput from "./components/SeNumberInput";
import PriceLineChart from "./components/PriceLineChart";
import { Price } from "./interfaces/dto/Price";

const API_URL = import.meta.env.VITE_API_URL;

type Theme = "dark" | "light";

/* ── Small inline helpers ─────────────────────────────────── */

const Divider = () => (
  <div style={{ height: 1, background: "var(--border-subtle)", margin: "2px 0" }} />
);

const SectionLabel = ({ children }: { children: string }) => (
  <p className="section-label" style={{ margin: 0 }}>{children}</p>
);

/* ────────────────────────────────────────────────────────────
   App
   ──────────────────────────────────────────────────────────── */
function App() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [connected, setConnected] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userId, setUserId] = useState("");
  const [error, setError] = useState("");
  const [orderBook, setOrderBook] = useState<OrderBook | null>(null);
  const [prices, setPrices] = useState<Price[]>([]);
  const [isBuy, setIsBuy] = useState(true);
  const [marketOrder, setMarketOrder] = useState(false);
  const [limit, setLimit] = useState<number | string>(0);
  const [unit, setUnit] = useState<number | string>(0);

  const isDark = theme === "dark";

  /* Apply data-theme to <html> so CSS vars switch globally */
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  /* SSE streams */
  useEffect(() => {
    const orderBookStream = new EventSource(`${API_URL}/order-book/stream`);
    const priceStream = new EventSource(`${API_URL}/order-book/price-history`);

    orderBookStream.onmessage = (e) => {
      setConnected(true);
      setOrderBook(JSON.parse(e.data) as OrderBook);
    };
    priceStream.onmessage = (e) => {
      setPrices(JSON.parse(e.data) as Price[]);
    };
    orderBookStream.onerror = () => {
      setConnected(false);
      setOrderBook(null);
      orderBookStream.close();
    };
    priceStream.onerror = () => {
      setPrices([]);
      priceStream.close();
    };

    return () => {
      orderBookStream.close();
      priceStream.close();
    };
  }, []);

  /* Derived market prices */
  const bidMarket = () => orderBook?.bidOrders[0]?.price ?? 0;
  const askMarket = () => orderBook?.askOrders[0]?.price ?? 0;
  const spread = askMarket() - bidMarket();

  /* Handlers */
  const handleLogin = async () => {
    setError("");
    try {
      const res = await fetch(`${API_URL}/user-verify/${userId}`);
      if (!res.ok) { setError("Server error"); return; }
      const data = await res.json();
      if (data.userExists) setLoggedIn(true);
      else setError("User not found");
    } catch {
      setError("Connection failed");
    }
  };

  const handleCreateAccount = async () => {
    setError("");
    try {
      const res = await fetch(`${API_URL}/register`);
      if (!res.ok) { setError("Server error"); return; }
      const data = await res.json();
      setUserId(data.userId);
      setLoggedIn(true);
    } catch {
      setError("Connection failed");
    }
  };

  const placeOrder = async () => {
    setError("");
    try {
      const res = await fetch(
        `${API_URL}/${marketOrder ? "market-order" : "limit-order"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            isBuy,
            unit,
            limit: marketOrder ? 0 : limit,
            userId,
          }),
        }
      );
      if (!res.ok) { setError("Order failed — check inputs"); return; }
      setLimit(0);
      setUnit(0);
    } catch {
      setError("Connection failed");
    }
  };

  /* ── Render ─────────────────────────────────────────────── */
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>

      {/* ━━━━ Navbar ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <nav
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 24px",
          height: 56,
          background: "var(--bg-card)",
          borderBottom: "1px solid var(--border-subtle)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          gap: 16,
        }}
      >
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <svg
            width="24" height="24" viewBox="0 0 24 24"
            fill="none" stroke="var(--accent)" strokeWidth="2.2"
            strokeLinecap="round" strokeLinejoin="round"
          >
            <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
            <polyline points="16 7 22 7 22 13" />
          </svg>
          <span style={{ fontWeight: 800, fontSize: "1rem", letterSpacing: "-0.03em", color: "var(--text-primary)" }}>
            Stock<span style={{ color: "var(--accent)" }}>Exchange</span>
          </span>
        </div>

        {/* Center — live badge + ticker */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
          <div
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "4px 10px", borderRadius: 999,
              background: connected ? "var(--green-dim)" : "var(--red-dim)",
              border: `1px solid ${connected ? "var(--green-border)" : "var(--red-border)"}`,
            }}
          >
            <span
              style={{
                width: 6, height: 6, borderRadius: "50%",
                background: connected ? "var(--green)" : "var(--red)",
                flexShrink: 0,
                boxShadow: connected ? "var(--green-glow)" : "none",
                animation: connected ? "pulse-live 2s ease-in-out infinite" : "none",
              }}
            />
            <span style={{
              color: connected ? "var(--green)" : "var(--red)",
              fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.06em",
            }}>
              {connected ? "LIVE" : "OFFLINE"}
            </span>
          </div>

          {/* Bid/Ask ticker strip */}
          {orderBook && (
            <div
              style={{
                display: "flex", alignItems: "center", gap: 10,
                fontSize: "0.75rem", fontVariantNumeric: "tabular-nums",
              }}
            >
              <span style={{ color: "var(--green)", fontWeight: 600 }}>
                B&nbsp;${bidMarket().toFixed(2)}
              </span>
              <span style={{ color: "var(--text-muted)" }}>·</span>
              <span style={{ color: "var(--red)", fontWeight: 600 }}>
                A&nbsp;${askMarket().toFixed(2)}
              </span>
              <span style={{ color: "var(--text-muted)" }}>·</span>
              <span style={{ color: "var(--text-secondary)" }}>
                Sprd&nbsp;${spread.toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {/* Theme toggle */}
        <button
          id="btn-theme-toggle"
          onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          style={{
            display: "flex", alignItems: "center", gap: 6,
            background: "var(--accent-dim)",
            color: "var(--accent)",
            border: "1px solid var(--border-accent)",
            borderRadius: 9,
            padding: "6px 14px",
            cursor: "pointer",
            fontSize: "0.75rem",
            fontWeight: 600,
            fontFamily: "inherit",
            letterSpacing: "0.02em",
            transition: "all 0.2s ease",
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "var(--border-accent-hover)";
            e.currentTarget.style.boxShadow = "var(--accent-glow)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "var(--border-accent)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          {isDark ? "☀️ Light" : "🌙 Dark"}
        </button>
      </nav>

      {/* ━━━━ Main ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexWrap: "wrap",
          gap: 16,
          padding: 20,
          maxWidth: 1600,
          margin: "0 auto",
          width: "100%",
          alignItems: "flex-start",
        }}
      >
        {/* ── Left: Charts ──────────────────────────────────── */}
        <div
          className="animate-fade-in-up"
          style={{
            flex: "1 1 480px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            minWidth: 0,
          }}
        >
          {/* Price History */}
          <div className="glass-card" style={{ padding: 20 }}>
            <SectionLabel>Price History</SectionLabel>
            {prices.length > 0 ? (
              <div style={{ height: 240 }}>
                <PriceLineChart prices={prices} isDark={isDark} />
              </div>
            ) : (
              <div style={{ height: 240, display: "flex", flexDirection: "column", gap: 8 }}>
                <div className="skeleton" style={{ flex: 1 }} />
                <div className="skeleton" style={{ height: 28, width: "70%" }} />
              </div>
            )}
          </div>

          {/* Order Book Depth */}
          <div className="glass-card" style={{ padding: 20 }}>
            <SectionLabel>Order Book Depth</SectionLabel>
            {orderBook ? (
              <div style={{ height: 240 }}>
                <OrderBookChart orderBook={orderBook} isDark={isDark} />
              </div>
            ) : (
              <div style={{ height: 240, display: "flex", flexDirection: "column", gap: 8 }}>
                <div className="skeleton" style={{ flex: 1 }} />
                <div className="skeleton" style={{ height: 28, width: "55%" }} />
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Trading Panel ───────────────────────────── */}
        <div
          className="animate-fade-in-up"
          style={{
            flex: "0 0 320px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            animationDelay: "0.08s",
          }}
        >
          {/* Market strip — only when connected */}
          {orderBook && (
            <div className="glass-card animate-fade-in" style={{ padding: 16 }}>
              <SectionLabel>Market</SectionLabel>
              <div style={{ display: "flex", gap: 10 }}>
                {/* Bid */}
                <div
                  style={{
                    flex: 1, textAlign: "center", padding: "10px 0",
                    borderRadius: 10,
                    background: "var(--green-dim)",
                    border: "1px solid var(--green-border)",
                  }}
                >
                  <div style={{ color: "var(--text-muted)", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Best Bid</div>
                  <div style={{ color: "var(--green)", fontWeight: 700, fontSize: "1.05rem", fontVariantNumeric: "tabular-nums" }}>
                    ${bidMarket().toFixed(2)}
                  </div>
                </div>

                {/* Spread */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 4px" }}>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 3 }}>Spread</div>
                  <div style={{ color: "var(--text-secondary)", fontWeight: 600, fontSize: "0.78rem", fontVariantNumeric: "tabular-nums" }}>
                    ${spread.toFixed(2)}
                  </div>
                </div>

                {/* Ask */}
                <div
                  style={{
                    flex: 1, textAlign: "center", padding: "10px 0",
                    borderRadius: 10,
                    background: "var(--red-dim)",
                    border: "1px solid var(--red-border)",
                  }}
                >
                  <div style={{ color: "var(--text-muted)", fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Best Ask</div>
                  <div style={{ color: "var(--red)", fontWeight: 700, fontSize: "1.05rem", fontVariantNumeric: "tabular-nums" }}>
                    ${askMarket().toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Auth / Trading card */}
          <div
            className="glass-card animate-fade-in-up"
            style={{ padding: 20, display: "flex", flexDirection: "column", gap: 14, animationDelay: "0.14s" }}
          >
            {!loggedIn ? (
              /* ── Auth ──────────────────────────────────────── */
              <>
                <div>
                  <h1 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>
                    Connect to Market
                  </h1>
                  <p style={{ margin: "4px 0 0", fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                    Enter your User ID or create a new account
                  </p>
                </div>

                {/* User ID input */}
                <div
                  style={{
                    borderRadius: 10, border: "1px solid var(--border-accent)",
                    background: "var(--bg-input)", padding: "10px 14px",
                    display: "flex", flexDirection: "column", gap: 4,
                  }}
                >
                  <label style={{ color: "var(--text-muted)", fontSize: "0.62rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                    User ID
                  </label>
                  <input
                    id="input-user-id"
                    type="text"
                    value={userId}
                    placeholder="e.g. user-abc123"
                    onChange={(e) => setUserId(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    style={{
                      background: "transparent", border: "none", outline: "none",
                      color: "var(--text-primary)", fontSize: "0.9rem",
                      fontFamily: "inherit", width: "100%",
                    }}
                  />
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <button
                    id="btn-login"
                    onClick={handleLogin}
                    style={{
                      background: "var(--accent)", color: "#fff",
                      border: "none", borderRadius: 10, padding: "11px 0",
                      fontWeight: 700, fontSize: "0.88rem",
                      cursor: "pointer", width: "100%",
                      fontFamily: "inherit",
                      boxShadow: "var(--accent-glow)",
                      transition: "opacity 0.2s, transform 0.15s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.88"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
                    onMouseDown={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
                  >
                    Sign In
                  </button>
                  <button
                    id="btn-create-account"
                    onClick={handleCreateAccount}
                    style={{
                      background: "var(--accent-dim)", color: "var(--accent)",
                      border: "1px solid var(--border-accent)", borderRadius: 10,
                      padding: "11px 0", fontWeight: 600, fontSize: "0.88rem",
                      cursor: "pointer", width: "100%",
                      fontFamily: "inherit",
                      transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--border-accent-hover)"; e.currentTarget.style.boxShadow = "var(--accent-glow)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-accent)"; e.currentTarget.style.boxShadow = "none"; }}
                  >
                    Create Account
                  </button>
                </div>
              </>
            ) : (
              /* ── Trading ────────────────────────────────────── */
              <>
                {/* User info row */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ color: "var(--text-muted)", fontSize: "0.6rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 3 }}>
                      Logged in as
                    </div>
                    <div style={{ color: "var(--text-primary)", fontWeight: 600, fontSize: "0.82rem", fontFamily: "monospace" }}>
                      {userId}
                    </div>
                  </div>
                  <button
                    id="btn-logout"
                    onClick={() => { setLoggedIn(false); setUserId(""); setError(""); }}
                    style={{
                      background: "var(--red-dim)", color: "var(--red)",
                      border: "1px solid var(--red-border)", borderRadius: 8,
                      padding: "5px 13px", fontSize: "0.72rem", fontWeight: 600,
                      cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "var(--red-glow)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "none"; }}
                  >
                    Logout
                  </button>
                </div>

                <Divider />
                <SectionLabel>Place Order</SectionLabel>

                {/* Buy / Sell toggle */}
                <div
                  style={{
                    display: "flex", borderRadius: 10, overflow: "hidden",
                    border: "1px solid var(--border-subtle)",
                    background: "var(--bg-input)",
                  }}
                >
                  {[
                    { label: "BUY",  active: isBuy,  onClick: () => { setIsBuy(true);  if (marketOrder) setLimit(askMarket()); } },
                    { label: "SELL", active: !isBuy, onClick: () => { setIsBuy(false); if (marketOrder) setLimit(bidMarket()); } },
                  ].map(({ label, active, onClick }) => (
                    <button
                      key={label}
                      id={`btn-${label.toLowerCase()}`}
                      onClick={onClick}
                      style={{
                        flex: 1, padding: "10px 0",
                        background: active
                          ? (label === "BUY" ? "var(--green)" : "var(--red)")
                          : "transparent",
                        color: active ? "#fff" : "var(--text-muted)",
                        border: "none", cursor: "pointer",
                        fontWeight: 700, fontSize: "0.82rem",
                        fontFamily: "inherit", letterSpacing: "0.06em",
                        transition: "all 0.2s",
                        boxShadow: active
                          ? (label === "BUY" ? "var(--green-glow)" : "var(--red-glow)")
                          : "none",
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Market / Limit toggle */}
                <div
                  style={{
                    display: "flex", gap: 3,
                    background: "var(--bg-input)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: 10, padding: 3,
                  }}
                >
                  {["Market", "Limit"].map((type) => {
                    const active = (type === "Market") === marketOrder;
                    return (
                      <button
                        key={type}
                        id={`btn-order-${type.toLowerCase()}`}
                        onClick={() => {
                          const isMarket = type === "Market";
                          setMarketOrder(isMarket);
                          setLimit(isMarket ? (isBuy ? askMarket() : bidMarket()) : 0);
                        }}
                        style={{
                          flex: 1, padding: "7px 0",
                          background: active ? "var(--accent-dim)" : "transparent",
                          color: active ? "var(--accent)" : "var(--text-muted)",
                          border: active ? "1px solid var(--border-accent)" : "1px solid transparent",
                          borderRadius: 7, cursor: "pointer",
                          fontWeight: 600, fontSize: "0.78rem",
                          fontFamily: "inherit", transition: "all 0.2s",
                        }}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>

                {/* Inputs */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <SeNumberInput
                    label="Price ($)"
                    value={limit}
                    onChange={setLimit}
                    disabled={marketOrder}
                  />
                  <SeNumberInput
                    label="Units (#)"
                    value={unit}
                    onChange={setUnit}
                  />
                  <Divider />
                  <SeNumberInput
                    label="Total ($)"
                    value={Number((Number(limit) * Number(unit)).toFixed(2))}
                    readOnly
                  />
                </div>

                {/* Place Order button */}
                <button
                  id="btn-place-order"
                  onClick={placeOrder}
                  style={{
                    background: isBuy ? "var(--green)" : "var(--red)",
                    color: "#fff",
                    border: "none", borderRadius: 10, padding: "13px 0",
                    fontWeight: 700, fontSize: "0.92rem", letterSpacing: "0.04em",
                    cursor: "pointer", width: "100%",
                    fontFamily: "inherit",
                    boxShadow: isBuy ? "var(--green-glow)" : "var(--red-glow)",
                    transition: "opacity 0.2s, transform 0.15s, box-shadow 0.2s",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.88"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
                  onMouseDown={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
                >
                  Place {isBuy ? "Buy" : "Sell"} Order
                </button>
              </>
            )}

            {/* Error message */}
            {error && (
              <div
                style={{
                  background: "var(--red-dim)",
                  border: "1px solid var(--red-border)",
                  borderRadius: 8, padding: "8px 12px",
                  color: "var(--red)", fontSize: "0.78rem", fontWeight: 500,
                }}
              >
                ⚠ {error}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
