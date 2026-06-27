import React, { useState, ReactNode } from "react";

interface TabsProps {
  children: ReactNode;
  defaultTab?: number;
}

interface TabProps {
  title: string;
  children: ReactNode;
}

const Tabs: React.FC<TabsProps> = ({ children, defaultTab = 0 }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const tabs = React.Children.toArray(children) as React.ReactElement<TabProps>[];

  return (
    <div style={{ width: "100%" }}>
      {/* Tab bar */}
      <div
        style={{
          display: "flex",
          gap: 3,
          background: "var(--bg-input)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 10,
          padding: 3,
          marginBottom: 16,
        }}
      >
        {tabs.map((tab, index) => {
          const active = activeTab === index;
          return (
            <button
              key={tab.props.title}
              onClick={() => setActiveTab(index)}
              style={{
                flex: 1,
                padding: "7px 12px",
                borderRadius: 7,
                border: active
                  ? "1px solid var(--border-accent)"
                  : "1px solid transparent",
                background: active ? "var(--accent-dim)" : "transparent",
                color: active ? "var(--accent)" : "var(--text-muted)",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "0.78rem",
                fontFamily: "inherit",
                transition: "all 0.2s ease",
                letterSpacing: "0.01em",
              }}
            >
              {tab.props.title}
            </button>
          );
        })}
      </div>

      {/* Active tab content */}
      <div>{tabs[activeTab]}</div>
    </div>
  );
};

const Tab: React.FC<TabProps> = ({ children }) => <>{children}</>;

export { Tabs, Tab };