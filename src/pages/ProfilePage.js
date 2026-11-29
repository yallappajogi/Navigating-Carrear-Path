import React, { useEffect, useState } from "react";
import api, { errMsg } from "../api";
import { ALL_FIELDS, PROFILE_GROUPS } from "../profileFields";
import { ui } from "../theme";

const empty = () => ({
  fullName: "",
  ...Object.fromEntries(ALL_FIELDS.map((f) => [f.key, ""])),
});

export default function ProfilePage({ onNavigate }) {
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api
      .get("/profile")
      .then(({ data }) => {
        const next = empty();
        Object.keys(next).forEach((k) => {
          if (data[k] !== undefined && data[k] !== null) next[k] = String(data[k]);
        });
        setForm(next);
      })
      .catch((err) => {
        // 404 just means "no profile yet"
        if (err.response?.status !== 404) setError(errMsg(err, "Could not load your profile."));
      })
      .finally(() => setLoading(false));
  }, []);

  const change = (key, value) => {
    setSaved(false);
    setForm((f) => ({ ...f, [key]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaved(false);

    const payload = { fullName: form.fullName.trim() };
    for (const f of ALL_FIELDS) {
      const raw = form[f.key];
      if (raw === "") {
        setError(`Please fill in "${f.label}".`);
        return;
      }
      const num = Number(raw);
      if (Number.isNaN(num) || num < f.min || num > f.max) {
        setError(`"${f.label}" must be between ${f.min} and ${f.max}.`);
        return;
      }
      payload[f.key] = num;
    }

    setSaving(true);
    try {
      await api.put("/profile", payload);
      setSaved(true);
    } catch (err) {
      setError(errMsg(err, "Could not save your profile."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={ui.pageWrap}>Loading…</div>;

  return (
    <div style={ui.pageWrap}>
      <p style={ui.eyebrow}>Student profile</p>
      <h1 style={ui.title}>Your details</h1>
      <p style={ui.subtitle}>
        These are the 13 inputs the models use. Save them once, then generate
        recommendations whenever you like. Update them as you gain experience.
      </p>

      <form onSubmit={submit}>
        <div style={ui.card}>
          <label style={ui.label} htmlFor="fullName">Full name (optional)</label>
          <input
            id="fullName"
            style={{ ...ui.input, maxWidth: "360px" }}
            value={form.fullName}
            onChange={(e) => change("fullName", e.target.value)}
          />
        </div>

        {PROFILE_GROUPS.map((group) => (
          <div key={group.title} style={{ ...ui.card, marginTop: "20px" }}>
            <p style={{ ...ui.eyebrow, marginBottom: "18px" }}>{group.title}</p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "20px",
              }}
            >
              {group.fields.map((f) => (
                <div key={f.key}>
                  <label style={ui.label} htmlFor={f.key}>{f.label}</label>
                  <input
                    id={f.key}
                    type="number"
                    style={ui.input}
                    min={f.min}
                    max={f.max}
                    step={f.step || 1}
                    value={form[f.key]}
                    onChange={(e) => change(f.key, e.target.value)}
                  />
                  <p style={ui.hint}>{f.hint}</p>
                </div>
              ))}
            </div>
          </div>
        ))}

        {error && <p style={ui.error}>{error}</p>}
        {saved && <p style={ui.success}>Profile saved.</p>}

        <div style={{ marginTop: "24px", display: "flex", gap: "16px", alignItems: "center" }}>
          <button type="submit" disabled={saving} style={ui.button(saving)}>
            {saving ? "Saving…" : "Save profile"}
          </button>
          {saved && (
            <button type="button" style={ui.ghostButton} onClick={() => onNavigate("recommendations")}>
              Get my recommendation →
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
