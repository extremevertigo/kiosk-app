import type { DefaultTheme } from "styled-components";

export const theme: DefaultTheme = {
  colors: {
    bg: "#0f172a",
    surface: "#1f2937",
    surface2: "#111827",
    text: "#f8fafc",
    muted: "#cbd5e1",
    accent: "#38bdf8",
    accentDark: "#0284c7",
    border: "#334155",
    danger: "#fecaca",
    success: "#22c55e",
    focus: "#ffffff",
  },
  radius: {
    sm: "8px",
    md: "14px",
    lg: "22px",
  },
  spacing: {
    xs: "0.25rem",
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
    xl: "2rem",
    xxl: "3rem",
  },
  shadows: {
    card: "0 10px 30px rgba(0,0,0,0.22)",
  },
  breakpoints: {
    sm: "640px",
    md: "768px",
    lg: "1024px",
  },
};
