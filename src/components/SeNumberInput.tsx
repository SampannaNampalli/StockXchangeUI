import React, { useState } from "react";

interface SeInputProps {
  label: string;
  value: number | string;
  onChange?: (value: number | string) => void;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
}

const SeNumberInput: React.FC<SeInputProps> = ({
  label,
  value,
  onChange = () => {},
  placeholder,
  disabled = false,
  readOnly = false,
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "0.75rem",
        border: `1px solid ${
          focused
            ? "var(--border-accent-hover)"
            : "var(--border-accent)"
        }`,
        borderRadius: 10,
        padding: "10px 14px",
        background: "var(--bg-input)",
        transition: "border-color 0.2s ease, box-shadow 0.2s ease",
        boxShadow: focused ? "var(--accent-glow)" : "none",
        opacity: disabled ? 0.45 : 1,
        cursor: disabled ? "not-allowed" : "default",
      }}
    >
      <label
        style={{
          color: "var(--text-secondary)",
          fontSize: "0.78rem",
          fontWeight: 500,
          whiteSpace: "nowrap",
          userSelect: "none",
          cursor: disabled ? "not-allowed" : "default",
          flexShrink: 0,
        }}
      >
        {label}
      </label>
      <input
        type="number"
        value={value}
        onFocus={(e) => {
          setFocused(true);
          if (e.target.value === "0") onChange("");
        }}
        onBlur={(e) => {
          setFocused(false);
          if (e.target.value === "") onChange(0);
        }}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        style={{
          background: "transparent",
          border: "none",
          outline: "none",
          textAlign: "right",
          color: "var(--text-primary)",
          fontSize: "0.88rem",
          fontWeight: 600,
          fontFamily: "inherit",
          fontVariantNumeric: "tabular-nums",
          minWidth: 0,
          width: "7rem",
          cursor: disabled || readOnly ? "not-allowed" : "text",
        }}
      />
    </div>
  );
};

export default SeNumberInput;
