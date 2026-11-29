import React, { useEffect, useState } from "react";
import api, { errMsg } from "../api";
import { ALL_FIELDS } from "../profileFields";
import { colors, mono, ui } from "../theme";

const CHANCE = Math.round(100 / 6); // 6 possible careers

const fmtDate = (d) =>
  new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

function ResultCard({ rec }) {
  const agree = rec.gbtPrediction && rec.gbtPrediction === rec.rfPrediction;
  const top = rec.predictions?.[0]?.confidence || 1;

  return (
    <div style={ui.card}>
      <p style={ui.eyebrow}>Top recommendation · {fmtDate(rec.createdAt)}</p>
      <h2 style={{ ...ui.title, fontSize: "30px", color: colors.accentText }}>{rec.topCareer}</h2>

      <div style={{ margin: "22px 0" }}>
        {rec.predictions.map((p) => (
          <div key={p.career} style={{ marginBottom: "14px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "6px" }}>
              <span>{p.career}</span>
              <span style={{ fontFamily: mono, color: colors.textSecondary }}>
                {(p.confidence * 100).toFixed(1)}%
              </span>
            </div>
            <div style={{ height: "6px", borderRadius: "3px", background: colors.panelBorder }}>
              <div
                style={{
                  height: "100%",
                  width: `${Math.max(4, (p.confidence / top) * 100)}%`,
                  borderRadius: "3px",
                  background: colors.accent,
                }}
              />
            </div>
          </div>
        ))}
        <p style={ui.hint}>
          Scores are the two models' averaged probabilities across 6 careers
          (random guessing would be about {CHANCE}%). Treat them as guidance.
        </p>
      </div>

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center", fontSize: "13px", color: colors.textSecondary }}>
        <span>Gradient boosted trees: <strong style={{ color: colors.textPrimary }}>{rec.gbtPrediction}</strong></span>
        <span>·</span>
        <span>Random forest: <strong style={{ color: colors.textPrimary }}>{rec.rfPrediction}</strong></span>
        <span style={ui.badge(agree)}>{agree ? "Models agree" : "Models differ"}</span>
      </div>

      {rec.profileSnapshot && (
        <details style={{ marginTop: "22px" }}>
          <summary style={{ cursor: "pointer", fontSize: "13px", color: colors.textSecondary }}>
            Inputs used for this result
          </summary>
          <div
            style={{
              marginTop: "12px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "8px 20px",
              fontSize: "13px",
            }}
          >
            {ALL_FIELDS.map((f) => (
              <div key={f.key} style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: colors.textMuted }}>{f.label}</span>
                <span style={{ fontFamily: mono }}>{rec.profileSnapshot[f.key]}</span>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

export default function RecommendationsPage({ onNavigate }) {
  const [history, setHistory] = useState([]);
  const [current, setCurrent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [needsProfile, setNeedsProfile] = useState(false);

  useEffect(() => {
    api
      .get("/recommendations")
      .then(({ data }) => setHistory(data))
      .catch((err) => setError(errMsg(err, "Could not load your history.")))
      .finally(() => setLoading(false));
  }, []);

  const generate = async () => {
    setGenerating(true);
    setError("");
    setNeedsProfile(false);
    try {
      const { data } = await api.post("/recommendations");
      setCurrent(data);
      setHistory((h) => [data, ...h]);
    } catch (err) {
      setNeedsProfile(err.response?.status === 400);
      setError(errMsg(err, "Could not generate a recommendation."));
    } finally {
      setGenerating(false);
    }
  };

  const open = async (id) => {
    setError("");
    try {
      const { data } = await api.get(`/recommendations/${id}`);
      setCurrent(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(errMsg(err, "Could not open that recommendation."));
    }
  };

  return (
    <div style={ui.pageWrap}>
      <p style={ui.eyebrow}>Recommendations</p>
      <h1 style={ui.title}>Your career recommendations</h1>
      <p style={ui.subtitle}>
        Generate a recommendation from your saved profile. Every result is
        stored, so you can compare how it changes as your profile grows.
      </p>

      <div style={{ display: "flex", gap: "14px", alignItems: "center", marginBottom: "24px", flexWrap: "wrap" }}>
        <button type="button" disabled={generating} style={ui.button(generating)} onClick={generate}>
          {generating ? "Generating…" : "Generate new recommendation"}
        </button>
        <button type="button" style={ui.ghostButton} onClick={() => onNavigate("profile")}>
          Edit profile
        </button>
      </div>

      {error && (
        <p style={{ ...ui.error, marginTop: 0, marginBottom: "20px" }}>
          {error}{" "}
          {needsProfile && (
            <button type="button" style={ui.linkButton} onClick={() => onNavigate("profile")}>
              Go to profile →
            </button>
          )}
        </p>
      )}

      {current && <ResultCard rec={current} />}

      <div style={{ ...ui.card, marginTop: "24px", padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "18px 28px", borderBottom: `1px solid ${colors.panelBorder}`, display: "flex", justifyContent: "space-between" }}>
          <h2 style={{ fontSize: "14px", fontWeight: 600 }}>History</h2>
          <span style={{ fontSize: "12px", color: colors.textMuted, fontFamily: mono }}>
            {history.length} result{history.length === 1 ? "" : "s"}
          </span>
        </div>

        {loading ? (
          <p style={{ padding: "20px 28px", fontSize: "13px", color: colors.textMuted }}>Loading…</p>
        ) : history.length === 0 ? (
          <p style={{ padding: "20px 28px", fontSize: "13px", color: colors.textMuted }}>
            No recommendations yet. Generate your first one above.
          </p>
        ) : (
          history.map((h) => (
            <button
              key={h._id}
              type="button"
              onClick={() => open(h._id)}
              style={{
                display: "flex",
                width: "100%",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 28px",
                background: current?._id === h._id ? colors.accentSoft : "none",
                border: "none",
                borderTop: `1px solid ${colors.panelBorder}`,
                color: colors.textPrimary,
                cursor: "pointer",
                fontSize: "14px",
                textAlign: "left",
              }}
            >
              <span style={{ fontWeight: 500 }}>{h.topCareer}</span>
              <span style={{ fontSize: "12px", color: colors.textMuted, fontFamily: mono }}>
                {fmtDate(h.createdAt)}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
