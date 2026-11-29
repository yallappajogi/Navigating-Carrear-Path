import React from "react";
import { colors, mono } from "../theme";
import { useAuth } from "../context/AuthContext";

const TABS = [
  { id: "homepage", label: "HomePage" },
  { id: "profile", label: "My profile" },
  { id: "roadmaps", label: "Roadmaps" },
];

const s = {
  bar: {
    position: "sticky",
    top: 0,
    zIndex: 10,
    background: "rgba(11,17,32,0.92)",
    backdropFilter: "blur(8px)",
    borderBottom: `1px solid ${colors.panelBorder}`,
  },
  inner: {
    maxWidth: "1240px",
    margin: "0 auto",
    padding: "12px 24px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "12px",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    fontWeight: 600,
    color: colors.textPrimary,
    letterSpacing: "0.02em",
  },
  dot: { width: "8px", height: "8px", borderRadius: "50%", background: colors.accent },
  tabs: { display: "flex", gap: "4px", flexWrap: "wrap" },
  tab: (active) => ({
    fontSize: "13px",
    fontWeight: 500,
    color: active ? colors.accentText : colors.textSecondary,
    background: active ? colors.accentSoft : "none",
    border: "none",
    borderRadius: "8px",
    padding: "8px 14px",
    cursor: "pointer",
  }),
  right: { display: "flex", alignItems: "center", gap: "12px" },
  mobile: { fontSize: "12px", color: colors.textMuted, fontFamily: mono },
  action: {
    fontSize: "13px",
    fontWeight: 500,
    color: colors.textPrimary,
    background: "none",
    border: `1px solid ${colors.panelBorderStrong}`,
    borderRadius: "8px",
    padding: "7px 14px",
    cursor: "pointer",
  },
};

export default function NavBar({ page, onNavigate }) {
  const { user, logout } = useAuth();

  return (
    <header style={s.bar}>
      <div style={s.inner}>
        <div style={s.brand}>
          <span style={s.dot} />
          Career outcome model
        </div>

        <nav style={s.tabs}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              style={s.tab(page === t.id)}
              onClick={() => onNavigate(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div style={s.right}>
          {user ? (
            <>
              <span style={s.mobile}>+91 {user.mobile}</span>
              <button type="button" style={s.action} onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <button type="button" style={s.action} onClick={() => onNavigate("login")}>
              Log in
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
