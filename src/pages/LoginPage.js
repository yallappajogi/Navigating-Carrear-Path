// React hooks manage component state, memoized functions, lifecycle effects, and DOM references.
import React, { useCallback, useEffect, useRef, useState } from "react";

// Firebase Phone Authentication uses reCAPTCHA and SMS-based OTP verification.
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from "../firebase";

// App branding displayed on the left side of the login screen.
// Change these two to your own app name and tagline.
const APP_NAME = "CareerIQ";
const TAGLINE = "Log in with your mobile number to continue.";

// Minimum wait time before the user can request another OTP.
const RESEND_SECONDS = 30;

// Convert common Firebase authentication errors into user-friendly messages.
const ERRORS = {
  "auth/invalid-phone-number": "That mobile number doesn’t look right. Check it and try again.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes, then try again.",
  "auth/quota-exceeded": "We can’t send more codes right now. Try again later.",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
  "auth/invalid-verification-code": "That code is incorrect. Check the SMS and try again.",
  "auth/code-expired": "That code has expired. Request a new one.",
};

// Return a mapped Firebase error message, or use the supplied fallback message.
const friendly = (error, fallback) => ERRORS[error?.code] || fallback;

// Add a visual space after the first five digits for easier phone-number reading.
const formatPhone = (digits) =>
  digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;

// Main login component: handles phone entry, OTP sending, verification, and feedback.
export default function LoginPage() {
  // Store the mobile number entered by the user.
  const [phone, setPhone] = useState("");
  // Store the six-digit OTP entered by the user.
  const [otp, setOtp] = useState("");
  // Firebase confirmation result; non-null means the OTP has been sent and verification is next.
  const [confirmation, setConfirmation] = useState(null);
  // Display informational, success, or error messages below the form.
  const [status, setStatus] = useState({ type: "", text: "" });
  // Disable buttons and show a spinner while an authentication request is running.
  const [busy, setBusy] = useState(false);
  // Countdown that prevents repeated OTP requests until the resend delay ends.
  const [cooldown, setCooldown] = useState(0);

  // Reference to the DOM element where Firebase invisible reCAPTCHA is mounted.
  const recaptchaRef = useRef(null);
  // Keep the reCAPTCHA verifier instance without causing a component re-render.
  const verifierRef = useRef(null);

  // Remove spaces and non-numeric characters before validating or sending the number.
  const digits = phone.replace(/\D/g, "");

  // Clear an existing reCAPTCHA verifier before creating a new one.
  const clearVerifier = () => {
    try {
      verifierRef.current?.clear();
    } catch {
      /* already cleared */
    }
    verifierRef.current = null;
  };

  // Clean up the reCAPTCHA verifier when the LoginPage component unmounts.
  useEffect(() => clearVerifier, []);

  // Decrease the resend countdown once per second while it is above zero.
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  // Validate the phone number, initialize reCAPTCHA, and ask Firebase to send an SMS OTP.
  const sendOTP = useCallback(
    async (e) => {
      e?.preventDefault();
      setStatus({ type: "", text: "" });

      // Accept only valid-looking 10-digit Indian mobile numbers beginning with 6–9.
      if (!/^[6-9]\d{9}$/.test(digits)) {
        setStatus({
          type: "error",
          text: "Enter a 10-digit mobile number starting with 6, 7, 8 or 9.",
        });
        return;
      }

      setBusy(true);
      try {
        clearVerifier();
        // Create Firebase invisible reCAPTCHA to help prevent automated OTP abuse.
        verifierRef.current = new RecaptchaVerifier(auth, recaptchaRef.current, {
          size: "invisible",
        });

        // Send the OTP to the number in international format (+91 for India).
        const result = await signInWithPhoneNumber(
          auth,
          `+91${digits}`,
          verifierRef.current
        );

        // Save Firebase confirmation data so the entered OTP can be verified later.
        setConfirmation(result);
        setOtp("");
        setCooldown(RESEND_SECONDS);
        setStatus({ type: "info", text: "We sent a 6-digit code by SMS." });
      } catch (error) {
        clearVerifier();
        setStatus({
          type: "error",
          text: friendly(error, "We couldn’t send the code. Try again."),
        });
      } finally {
        setBusy(false);
      }
    },
    [digits]
  );

  // Verify the OTP entered by the user using the Firebase confirmation result.
  const verifyOTP = async (e) => {
    e.preventDefault();
    setStatus({ type: "", text: "" });

    // Ensure the user has entered exactly six numeric digits before verification.
    if (!/^\d{6}$/.test(otp)) {
      setStatus({ type: "error", text: "Enter the 6-digit code from the SMS." });
      return;
    }

    setBusy(true);
    try {
      // Firebase verifies the code and signs the user in if it is correct.
      await confirmation.confirm(otp);
      // AuthContext detects the signed-in user automatically.
      setStatus({ type: "success", text: "You’re logged in." });
    } catch (error) {
      setStatus({
        type: "error",
        text: friendly(error, "We couldn’t verify that code. Try again."),
      });
    } finally {
      setBusy(false);
    }
  };

  // Return to the phone-number step so the user can correct the mobile number.
  const changeNumber = () => {
    setConfirmation(null);
    setOtp("");
    setCooldown(0);
    setStatus({ type: "", text: "" });
  };

  return (
    <main className="lp">
      <style>{css}</style>

      {/* Left: brand */}
      <aside className="lp-brand">
        <h1 className="lp-name">{APP_NAME}</h1>
        <p className="lp-tagline">{TAGLINE}</p>
      </aside>

      {/* Right: login */}
      <section className="lp-panel" aria-labelledby="lp-title">
        <div className="lp-box">
          <h2 id="lp-title" className="lp-title">
            {confirmation ? "Enter the code" : "Log in"}
          </h2>
          <p className="lp-sub">
            {confirmation
              ? `Sent to +91 ${formatPhone(digits)}`
              : "Enter your mobile number and we’ll text you a 6-digit code."}
          </p>

          {/* Before an OTP is sent, show the mobile-number form. */}
          {!confirmation ? (
            <form onSubmit={sendOTP} noValidate>
              <label htmlFor="phone" className="lp-label">
                Mobile number
              </label>
              <div className="lp-phone">
                <span className="lp-prefix" aria-hidden="true">
                  +91
                </span>
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  autoFocus
                  value={formatPhone(digits)}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  placeholder="98765 43210"
                  aria-describedby="lp-status"
                  aria-invalid={status.type === "error"}
                />
              </div>

              <button type="submit" className="lp-btn" disabled={busy || digits.length < 10}>
                {busy && <span className="lp-spinner" aria-hidden="true" />}
                {busy ? "Sending code" : "Send code"}
              </button>
            </form>
          ) : (
            <form onSubmit={verifyOTP} noValidate>
              <label htmlFor="otp" className="lp-label">
                6-digit code
              </label>
              <input
                id="otp"
                className="lp-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="······"
                aria-describedby="lp-status"
                aria-invalid={status.type === "error"}
              />

              <button type="submit" className="lp-btn" disabled={busy || otp.length < 6}>
                {busy && <span className="lp-spinner" aria-hidden="true" />}
                {busy ? "Verifying" : "Verify and log in"}
              </button>

              <div className="lp-row">
                <button type="button" className="lp-link" onClick={changeNumber}>
                  Change number
                </button>
                <button
                  type="button"
                  className="lp-link"
                  onClick={sendOTP}
                  disabled={busy || cooldown > 0}
                >
                  {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
                </button>
              </div>
            </form>
          )}

          <p
            id="lp-status"
            className={`lp-status ${status.type}`}
            role={status.type === "error" ? "alert" : "status"}
          >
            {status.text}
          </p>

          {/* Invisible reCAPTCHA mounts here; keep it outside the step forms. */}
          <div ref={recaptchaRef} />

          <p className="lp-foot">Standard SMS rates may apply.</p>
        </div>
      </section>
    </main>
  );
}

const css = `
.lp {
  --panel: #ffffff;
  --ink: #141a2b;
  --muted: #5b6478;
  --line: #d3d9e5;
  --accent: #2748d8;
  --accent-ink: #ffffff;
  --accent-hover: #1d38b0;
  --err-bg: #fdecec;
  --err: #a61b1b;
  --ok-bg: #e7f6ee;
  --ok: #17633a;
  --info-bg: #e9eefc;
  --info: #1d38b0;
  --brand-bg: #172a8f;
  --brand-ink: #ffffff;
  --brand-muted: rgba(255, 255, 255, 0.78);

  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  background: var(--panel);
  color: var(--ink);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif;
}
@media (prefers-color-scheme: dark) {
  .lp {
    --panel: #0f1422;
    --ink: #eef1f8;
    --muted: #a0a9bf;
    --line: #2c3550;
    --accent: #7b93ff;
    --accent-ink: #0d111c;
    --accent-hover: #98aaff;
    --err-bg: #3a1a1e;
    --err: #ff9c9c;
    --ok-bg: #12301f;
    --ok: #7fdca3;
    --info-bg: #1b2447;
    --info: #a9b9ff;
    --brand-bg: #1a2766;
  }
}
.lp *, .lp *::before, .lp *::after { box-sizing: border-box; }

/* ---------- Left: brand ---------- */
.lp-brand {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 20px;
  padding: clamp(32px, 6vw, 96px);
  background: var(--brand-bg);
  color: var(--brand-ink);
}
.lp-name {
  margin: 0;
  font-size: clamp(3rem, 9vw, 8rem);
  line-height: 0.95;
  font-weight: 850;
  letter-spacing: -0.04em;
  overflow-wrap: anywhere;
}
.lp-tagline {
  margin: 0;
  max-width: 28ch;
  color: var(--brand-muted);
  font-size: clamp(1rem, 1.6vw, 1.35rem);
  line-height: 1.45;
}

/* ---------- Right: login ---------- */
.lp-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32px 24px;
}
.lp-box {
  width: 100%;
  max-width: 380px;
}
.lp-title {
  margin: 0 0 6px;
  font-size: 1.75rem;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.015em;
}
.lp-sub {
  margin: 0 0 28px;
  color: var(--muted);
  font-size: 0.95rem;
  line-height: 1.5;
}
.lp-label {
  display: block;
  margin-bottom: 8px;
  font-size: 0.875rem;
  font-weight: 600;
}

.lp-phone {
  display: flex;
  align-items: stretch;
  border: 1.5px solid var(--line);
  border-radius: 10px;
  background: var(--panel);
  transition: border-color 0.15s, box-shadow 0.15s;
}
.lp-phone:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 25%, transparent);
}
.lp-prefix {
  display: flex;
  align-items: center;
  padding: 0 14px;
  border-right: 1.5px solid var(--line);
  color: var(--muted);
  font-weight: 600;
}
.lp-phone input {
  flex: 1;
  min-width: 0;
  padding: 14px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--ink);
  font: inherit;
  font-size: 1.125rem; /* 16px+ stops iOS zoom on focus */
  letter-spacing: 0.04em;
}

.lp-otp {
  width: 100%;
  padding: 14px;
  border: 1.5px solid var(--line);
  border-radius: 10px;
  background: var(--panel);
  color: var(--ink);
  font: inherit;
  font-size: 1.75rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.5em;
  text-align: center;
  outline: 0;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.lp-otp:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 25%, transparent);
}
.lp-otp::placeholder { color: var(--line); }
.lp-phone input::placeholder { color: var(--muted); opacity: 0.6; }
.lp [aria-invalid="true"].lp-otp,
.lp-phone:has(input[aria-invalid="true"]) { border-color: var(--err); }

.lp-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  margin-top: 16px;
  padding: 14px 16px;
  border: 0;
  border-radius: 10px;
  background: var(--accent);
  color: var(--accent-ink);
  font: inherit;
  font-size: 1rem;
  font-weight: 650;
  cursor: pointer;
  transition: background 0.15s, opacity 0.15s;
}
.lp-btn:hover:not(:disabled) { background: var(--accent-hover); }
.lp-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.lp-btn:focus-visible,
.lp-link:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--accent) 45%, transparent);
  outline-offset: 2px;
}

.lp-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid color-mix(in srgb, currentColor 35%, transparent);
  border-top-color: currentColor;
  border-radius: 50%;
  animation: lp-spin 0.7s linear infinite;
}
@keyframes lp-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .lp-spinner { animation-duration: 2s; }
}

.lp-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 16px;
}
.lp-link {
  padding: 6px 2px;
  border: 0;
  background: none;
  color: var(--accent);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  border-radius: 6px;
  cursor: pointer;
}
.lp-link:hover:not(:disabled) { text-decoration: underline; }
.lp-link:disabled { color: var(--muted); font-weight: 500; cursor: default; }

.lp-status {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.45;
}
.lp-status:not(:empty) {
  margin-top: 16px;
  padding: 10px 12px;
  border-radius: 8px;
}
.lp-status.error { background: var(--err-bg); color: var(--err); }
.lp-status.success { background: var(--ok-bg); color: var(--ok); }
.lp-status.info { background: var(--info-bg); color: var(--info); }

.lp-foot {
  margin: 28px 0 0;
  color: var(--muted);
  font-size: 0.8rem;
}

/* ---------- Mobile: stack, brand becomes a header ---------- */
@media (max-width: 860px) {
  .lp { grid-template-columns: 1fr; grid-template-rows: auto 1fr; }
  .lp-brand {
    justify-content: flex-end;
    gap: 10px;
    padding: 40px 24px 32px;
  }
  .lp-name { font-size: clamp(2.75rem, 16vw, 4.5rem); }
  .lp-tagline { max-width: none; font-size: 1rem; }
  .lp-panel { align-items: flex-start; padding-top: 32px; }
  .lp-otp { letter-spacing: 0.35em; }
}
`;