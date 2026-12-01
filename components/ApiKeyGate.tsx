"use client";
import { useState, useEffect } from "react";
import { Key, Zap, ArrowRight } from "lucide-react";

export default function ApiKeyGate({ children }: { children: React.ReactNode }) {
  const [ready,    setReady]    = useState(false);
  const [hasKey,   setHasKey]   = useState(false);
  const [input,    setInput]    = useState("");
  const [error,    setError]    = useState("");
  const [saving,   setSaving]   = useState(false);

  useEffect(() => {
    // Check if ANY provider key is saved (legacy gemini key counts too)
    const hasAny = !!localStorage.getItem("sf_api_key") ||
      ["gemini","openai","anthropic","perplexity"].some(p => !!localStorage.getItem(`sf_key_${p}`));
    setHasKey(hasAny);
    setReady(true);
  }, []);

  const handleSave = () => {
    if (!input.trim()) { setError("Please enter your API key"); return; }
    setSaving(true);
    setTimeout(() => {
      localStorage.setItem("sf_api_key", input.trim());
      localStorage.setItem("sf_key_gemini", input.trim()); // also save as provider key
      setHasKey(true);
      setSaving(false);
    }, 400);
  };

  // Not mounted yet
  if (!ready) return null;

  // Key already saved — show the app
  if (hasKey) return <>{children}</>;

  // First time — show modal
  return (
    <div style={{
      position: "fixed", inset: 0, background: "#0a0a0f",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 9999,
    }}>
      {/* Glow background */}
      <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(124,58,237,.12) 0%, transparent 70%)", top: "50%", left: "50%", transform: "translate(-50%,-50%)", pointerEvents: "none" }} />

      <div className="fade-up" style={{
        background: "#111118", border: "1px solid #2a2a3d", borderRadius: 20,
        padding: "48px 44px", maxWidth: 440, width: "90%", position: "relative",
        boxShadow: "0 24px 80px rgba(0,0,0,.7)",
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 6px 20px rgba(124,58,237,.5)",
          }}>
            <Zap size={22} color="#fff" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 20, color: "#f1f0ff", letterSpacing: "-0.5px" }}>ScriptFlow Studio</div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>AI-powered Office Scripts</div>
          </div>
        </div>

        <h2 style={{ fontSize: 18, fontWeight: 700, color: "#f1f0ff", marginBottom: 8 }}>Enter your Gemini API Key</h2>
        <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 28, lineHeight: 1.6 }}>
          Your key powers the AI script generation. It stays in your browser and is never stored on any server.
        </p>

        <div style={{ marginBottom: 16 }}>
          <input
            type="password"
            value={input}
            onChange={e => { setInput(e.target.value); setError(""); }}
            onKeyDown={e => e.key === "Enter" && handleSave()}
            placeholder="AIzaSy…"
            autoFocus
            style={{
              width: "100%", padding: "13px 16px",
              background: "#0d0d14", border: `1px solid ${error ? "#ef4444" : "#2a2a3d"}`, borderRadius: 11,
              color: "#f1f0ff", fontSize: 14, outline: "none",
              fontFamily: "'JetBrains Mono', monospace",
              transition: "border-color .2s", boxSizing: "border-box",
            }}
            onFocus={e => { if (!error) e.currentTarget.style.borderColor = "#7c3aed"; }}
            onBlur={e => { if (!error) e.currentTarget.style.borderColor = "#2a2a3d"; }}
          />
          {error && <div style={{ fontSize: 12, color: "#ef4444", marginTop: 6 }}>{error}</div>}
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          style={{
            width: "100%", padding: "13px", borderRadius: 11, border: "none",
            background: "linear-gradient(135deg,#7c3aed,#6d28d9)",
            color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            boxShadow: "0 4px 20px rgba(124,58,237,.4)",
            transition: "opacity .2s",
            opacity: saving ? 0.7 : 1,
          }}
        >
          {saving
            ? <div className="spinner" style={{ width: 16, height: 16 }} />
            : <><Key size={15} /> Get Started <ArrowRight size={15} /></>
          }
        </button>

        <p style={{ fontSize: 11, color: "#4b5563", textAlign: "center", marginTop: 18, lineHeight: 1.5 }}>
          No account needed. Get a free key at{" "}
          <a href="https://aistudio.google.com" target="_blank" rel="noopener noreferrer" style={{ color: "#7c3aed" }}>
            aistudio.google.com
          </a>
        </p>
      </div>
    </div>
  );
}
