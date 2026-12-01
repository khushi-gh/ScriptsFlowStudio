"use client";
import { useState } from "react";
import { User, Building2, Briefcase, ArrowRight } from "lucide-react";

export interface UserProfile {
  name: string;
  company: string;
  role: string;
  avatar: string; // initials-based
}

const AVATARS = ["🧑‍💻", "👩‍💼", "👨‍💼", "👩‍💻", "🧑‍🔬", "👩‍🔬", "🧑‍🎨", "👨‍🎨"];

interface Props {
  onComplete: (profile: UserProfile) => void;
}

export default function ProfileSetup({ onComplete }: Props) {
  const [name,    setName]    = useState("");
  const [company, setCompany] = useState("");
  const [role,    setRole]    = useState("");
  const [avatar,  setAvatar]  = useState("🧑‍💻");
  const [error,   setError]   = useState("");

  const handleSubmit = () => {
    if (!name.trim()) { setError("Please enter your name"); return; }
    const profile: UserProfile = { name: name.trim(), company: company.trim(), role: role.trim(), avatar };
    localStorage.setItem("sf_profile", JSON.stringify(profile));
    onComplete(profile);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "11px 14px 11px 40px",
    background: "#0d0d14", border: "1px solid #2a2a3d", borderRadius: 10,
    color: "#f1f0ff", fontSize: 14, outline: "none",
    transition: "border-color .2s", boxSizing: "border-box", fontFamily: "inherit",
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "#0a0a0f",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999,
    }}>
      {/* Glow */}
      <div style={{ position: "absolute", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(124,58,237,.08) 0%, transparent 70%)", top: "50%", left: "50%", transform: "translate(-50%,-50%)", pointerEvents: "none" }} />

      <div className="fade-up" style={{
        background: "#111118", border: "1px solid #2a2a3d", borderRadius: 20,
        padding: "44px 44px", maxWidth: 480, width: "90%",
        boxShadow: "0 24px 80px rgba(0,0,0,.7)", position: "relative",
      }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>{avatar}</div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#f1f0ff", marginBottom: 6, letterSpacing: "-0.5px" }}>
            Welcome to ScriptFlow Studio
          </h2>
          <p style={{ fontSize: 13, color: "#6b7280", lineHeight: 1.6 }}>
            Set up your profile to get started
          </p>
        </div>

        {/* Avatar picker */}
        <div style={{ marginBottom: 24 }}>
          <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#6b7280", letterSpacing: ".5px", textTransform: "uppercase", marginBottom: 10 }}>
            Pick an Avatar
          </label>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {AVATARS.map(a => (
              <button key={a} onClick={() => setAvatar(a)} style={{
                width: 44, height: 44, borderRadius: 10, fontSize: 22,
                background: avatar === a ? "rgba(124,58,237,.15)" : "#0d0d14",
                border: `2px solid ${avatar === a ? "#7c3aed" : "#2a2a3d"}`,
                cursor: "pointer", transition: "all .15s",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {a}
              </button>
            ))}
          </div>
        </div>

        {/* Fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Name */}
          <div style={{ position: "relative" }}>
            <User size={15} color="#4b5563" style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)" }} />
            <input
              value={name}
              onChange={e => { setName(e.target.value); setError(""); }}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              placeholder="Your name *"
              style={inputStyle}
              onFocus={e => { e.currentTarget.style.borderColor = "#7c3aed"; }}
              onBlur={e => { e.currentTarget.style.borderColor = "#2a2a3d"; }}
            />
          </div>

          {/* Company */}
          <div style={{ position: "relative" }}>
            <Building2 size={15} color="#4b5563" style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)" }} />
            <input
              value={company}
              onChange={e => setCompany(e.target.value)}
              placeholder="Company / Organisation (optional)"
              style={inputStyle}
              onFocus={e => { e.currentTarget.style.borderColor = "#7c3aed"; }}
              onBlur={e => { e.currentTarget.style.borderColor = "#2a2a3d"; }}
            />
          </div>

          {/* Role */}
          <div style={{ position: "relative" }}>
            <Briefcase size={15} color="#4b5563" style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)" }} />
            <input
              value={role}
              onChange={e => setRole(e.target.value)}
              placeholder="Your role — e.g. Data Analyst (optional)"
              style={inputStyle}
              onFocus={e => { e.currentTarget.style.borderColor = "#7c3aed"; }}
              onBlur={e => { e.currentTarget.style.borderColor = "#2a2a3d"; }}
            />
          </div>

          {error && <div style={{ fontSize: 12, color: "#ef4444" }}>{error}</div>}

          <button
            onClick={handleSubmit}
            style={{
              width: "100%", padding: "13px", borderRadius: 10, border: "none", marginTop: 4,
              background: "linear-gradient(135deg,#7c3aed,#6d28d9)",
              color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              boxShadow: "0 4px 20px rgba(124,58,237,.4)",
            }}
          >
            Get Started <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
