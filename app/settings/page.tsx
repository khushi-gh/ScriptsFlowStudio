"use client";
import { useState, useEffect } from "react";
import { Key, Save, CheckCircle, ExternalLink, Shield, Trash2 } from "lucide-react";

export default function SettingsPage() {
  const [input,    setInput]    = useState("");
  const [hasSaved, setHasSaved] = useState(false);
  const [saved,    setSaved]    = useState(false);

  useEffect(() => {
    // Only check if a key exists — never expose it
    setHasSaved(!!localStorage.getItem("sf_api_key"));
  }, []);

  const handleSave = () => {
    if (!input.trim()) return;
    localStorage.setItem("sf_api_key", input.trim());
    setInput("");
    setHasSaved(true);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleRemove = () => {
    if (!confirm("Remove your saved API key?")) return;
    localStorage.removeItem("sf_api_key");
    setHasSaved(false);
    setInput("");
  };

  return (
    <div style={{ padding: "40px 48px", maxWidth: 620, margin: "0 auto" }}>
      <div className="fade-up">
        <h1 style={{ fontSize: 28, fontWeight: 800, color: "#f1f0ff", marginBottom: 6, letterSpacing: "-0.5px" }}>Settings</h1>
        <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 36 }}>Configure your API key to enable AI features.</p>

        {/* Status card — shown when a key is already saved */}
        {hasSaved && (
          <div style={{
            display: "flex", alignItems: "center", gap: 14,
            padding: "16px 20px", marginBottom: 20,
            background: "rgba(16,185,129,.06)", border: "1px solid rgba(16,185,129,.25)", borderRadius: 14,
          }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(16,185,129,.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <CheckCircle size={18} color="#10b981" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#10b981" }}>API key is saved</div>
              <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>AI features are active. Your key is stored securely in your browser.</div>
            </div>
            <button onClick={handleRemove} style={{
              display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 8,
              background: "rgba(239,68,68,.08)", border: "1px solid rgba(239,68,68,.2)",
              color: "#ef4444", fontSize: 12, fontWeight: 600, cursor: "pointer",
            }}>
              <Trash2 size={13} /> Remove
            </button>
          </div>
        )}

        {/* Input card */}
        <div style={{ background: "#111118", border: "1px solid #1e1e2e", borderRadius: 16, padding: 28, marginBottom: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(124,58,237,.12)", border: "1px solid rgba(124,58,237,.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Key size={18} color="#7c3aed" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, color: "#f1f0ff" }}>
                {hasSaved ? "Update API Key" : "Add API Key"}
              </div>
              <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>
                Get yours free at{" "}
                <a href="https://aistudio.google.com" target="_blank" rel="noopener noreferrer"
                  style={{ color: "#a78bfa", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 3 }}>
                  aistudio.google.com <ExternalLink size={10} />
                </a>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#6b7280", letterSpacing: ".5px", textTransform: "uppercase", marginBottom: 8 }}>
              {hasSaved ? "New API Key" : "API Key"}
            </label>
            <input
              type="password"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSave()}
              placeholder={hasSaved ? "Paste new key to replace…" : "AIzaSy…"}
              style={{
                width: "100%", padding: "11px 14px",
                background: "#0d0d14", border: "1px solid #2a2a3d", borderRadius: 10,
                color: "#f1f0ff", fontSize: 14, outline: "none",
                fontFamily: "'JetBrains Mono', monospace",
                transition: "border-color .2s", boxSizing: "border-box",
              }}
              onFocus={e => { e.currentTarget.style.borderColor = "#7c3aed"; }}
              onBlur={e => { e.currentTarget.style.borderColor = "#2a2a3d"; }}
            />
          </div>

          {/* Security note */}
          <div style={{ display: "flex", gap: 10, padding: "11px 14px", background: "rgba(245,158,11,.06)", border: "1px solid rgba(245,158,11,.2)", borderRadius: 9, marginBottom: 20 }}>
            <Shield size={14} color="#f59e0b" style={{ flexShrink: 0, marginTop: 1 }} />
            <p style={{ fontSize: 12, color: "#d97706", lineHeight: 1.5, margin: 0 }}>
              Stored only in your browser&apos;s local storage. Never visible after saving, never sent to any server except Google&apos;s Gemini API.
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={!input.trim()}
            style={{
              width: "100%", padding: "12px", borderRadius: 10, border: "none",
              background: saved
                ? "linear-gradient(135deg,#059669,#10b981)"
                : !input.trim()
                ? "#1e1e2e"
                : "linear-gradient(135deg,#7c3aed,#6d28d9)",
              color: !input.trim() ? "#4b5563" : "#fff",
              fontWeight: 700, fontSize: 14,
              cursor: input.trim() ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              transition: "all .2s",
              boxShadow: input.trim() && !saved ? "0 4px 16px rgba(124,58,237,.3)" : "none",
            }}
          >
            {saved ? <><CheckCircle size={16} /> Saved!</> : <><Save size={16} /> {hasSaved ? "Update Key" : "Save API Key"}</>}
          </button>
        </div>

        {/* Model info */}
        <div style={{ background: "#111118", border: "1px solid #1e1e2e", borderRadius: 16, padding: 24 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: "#f1f0ff", marginBottom: 12 }}>AI Model</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 14px", background: "#0d0d14", borderRadius: 9, border: "1px solid #2a2a3d" }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#f1f0ff" }}>gemini-3.5-flash</div>
              <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>Google DeepMind · Fast &amp; capable</div>
            </div>
            <span style={{ padding: "3px 10px", borderRadius: 99, background: "rgba(16,185,129,.1)", border: "1px solid rgba(16,185,129,.25)", fontSize: 11, color: "#10b981", fontWeight: 600 }}>Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
