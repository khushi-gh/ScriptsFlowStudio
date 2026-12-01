"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  MessageSquare, GitBranch, Code2, BookOpen,
  Zap, ArrowRight, FileCode2, Clock, TrendingUp, Edit3,
} from "lucide-react";
import { Script, Flow } from "@/lib/types";
import { formatDate, truncate } from "@/lib/utils";
import ProfileSetup, { UserProfile } from "@/components/ProfileSetup";

const QUICK_ACTIONS = [
  { href: "/chat",    icon: MessageSquare, label: "Chat & Generate",  desc: "Describe a task, AI writes the script",  color: "#7c3aed", glow: "rgba(124,58,237,.2)"  },
  { href: "/flow",    icon: GitBranch,     label: "Flow Builder",     desc: "Visual step-by-step automation",          color: "#2563eb", glow: "rgba(37,99,235,.2)"   },
  { href: "/editor",  icon: Code2,         label: "Editor & Test",    desc: "Full VS Code editor + run on Excel",      color: "#0891b2", glow: "rgba(8,145,178,.2)"   },
  { href: "/library", icon: BookOpen,      label: "Script Library",   desc: "Browse, copy and reuse saved scripts",    color: "#059669", glow: "rgba(5,150,105,.2)"   },
];

function getGreeting(name: string) {
  const h = new Date().getHours();
  const time = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return `${time}, ${name.split(" ")[0]} 👋`;
}

export default function Dashboard() {
  const [profile,  setProfile]  = useState<UserProfile | null>(null);
  const [scripts,  setScripts]  = useState<Script[]>([]);
  const [flows,    setFlows]    = useState<Flow[]>([]);
  const [ready,    setReady]    = useState(false);
  const [editing,  setEditing]  = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("sf_profile");
    if (raw) setProfile(JSON.parse(raw));
    setReady(true);
    fetch("/api/scripts").then(r => r.json()).then(d => setScripts(Array.isArray(d) ? d.slice(0,5) : []));
    fetch("/api/flows").then(r => r.json()).then(d => setFlows(Array.isArray(d) ? d.slice(0,3) : []));
  }, []);

  const handleProfileComplete = (p: UserProfile) => {
    setProfile(p);
    setEditing(false);
    window.dispatchEvent(new Event("sf_profile_updated"));
  };

  if (!ready) return null;

  // Show setup if no profile yet
  if (!profile || editing) {
    return <ProfileSetup onComplete={handleProfileComplete} />;
  }

  const card: React.CSSProperties = {
    background: "#111118", border: "1px solid #1e1e2e", borderRadius: 14,
    padding: "20px", transition: "border-color .2s, transform .2s",
  };

  return (
    <div style={{ padding: "40px 48px", maxWidth: 1100, margin: "0 auto" }}>

      {/* Profile greeting */}
      <div className="fade-up" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 40 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {/* Avatar */}
          <div style={{
            width: 60, height: 60, borderRadius: "50%",
            background: "linear-gradient(135deg,#7c3aed,#a78bfa)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, flexShrink: 0,
            boxShadow: "0 4px 20px rgba(124,58,237,.35)",
          }}>
            {profile.avatar}
          </div>
          <div>
            <h1 style={{
              fontSize: 28, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 4,
              background: "linear-gradient(135deg, #f1f0ff 30%, #a78bfa)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              {getGreeting(profile.name)}
            </h1>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {profile.role && (
                <span style={{ fontSize: 13, color: "#6b7280" }}>{profile.role}</span>
              )}
              {profile.role && profile.company && (
                <span style={{ fontSize: 13, color: "#2a2a3d" }}>·</span>
              )}
              {profile.company && (
                <span style={{ fontSize: 13, color: "#6b7280" }}>{profile.company}</span>
              )}
            </div>
          </div>
        </div>

        {/* Edit profile button */}
        <button onClick={() => setEditing(true)} style={{
          display: "flex", alignItems: "center", gap: 7, padding: "8px 14px", borderRadius: 9,
          background: "#111118", border: "1px solid #2a2a3d", color: "#6b7280",
          fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all .15s",
        }}
        onMouseEnter={e => { const el = e.currentTarget; el.style.borderColor = "#7c3aed"; el.style.color = "#a78bfa"; }}
        onMouseLeave={e => { const el = e.currentTarget; el.style.borderColor = "#2a2a3d"; el.style.color = "#6b7280"; }}
        >
          <Edit3 size={13} /> Edit Profile
        </button>
      </div>

      {/* Stats row */}
      <div className="fade-up" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 36 }}>
        {[
          { label: "Scripts Saved",   value: scripts.length,                       color: "#7c3aed", icon: FileCode2  },
          { label: "Flows Built",     value: flows.length,                         color: "#2563eb", icon: GitBranch  },
          { label: "Total Automations", value: scripts.length + flows.length,      color: "#0891b2", icon: Zap        },
          { label: "Member Since",    value: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }), color: "#059669", icon: TrendingUp },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} style={{
            background: "#111118", border: `1px solid ${color}20`,
            borderRadius: 14, padding: "18px 20px",
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={15} color={color} />
              </div>
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color, lineHeight: 1, marginBottom: 4 }}>{value}</div>
            <div style={{ fontSize: 11, color: "#6b7280" }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 36 }}>
        {QUICK_ACTIONS.map(({ href, icon: Icon, label, desc, color, glow }) => (
          <Link key={href} href={href} style={{ textDecoration: "none" }}>
            <div style={{ ...card, cursor: "pointer", position: "relative", overflow: "hidden" }}
              onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = color; el.style.transform = "translateY(-2px)"; el.style.boxShadow = `0 8px 30px ${glow}`; }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "#1e1e2e"; el.style.transform = "translateY(0)"; el.style.boxShadow = "none"; }}
            >
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color}18`, border: `1px solid ${color}30`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                <Icon size={17} color={color} />
              </div>
              <div style={{ fontWeight: 700, fontSize: 13, color: "#f1f0ff", marginBottom: 5 }}>{label}</div>
              <div style={{ fontSize: 11, color: "#6b7280", lineHeight: 1.5 }}>{desc}</div>
              <ArrowRight size={13} color={color} style={{ position: "absolute", top: 18, right: 16, opacity: 0.5 }} />
            </div>
          </Link>
        ))}
      </div>

      {/* Bottom row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24 }}>

        {/* Recent Scripts */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <FileCode2 size={15} color="#7c3aed" />
              <span style={{ fontWeight: 700, fontSize: 15, color: "#f1f0ff" }}>Recent Scripts</span>
            </div>
            <Link href="/library" style={{ fontSize: 12, color: "#7c3aed", textDecoration: "none", fontWeight: 500 }}>View all →</Link>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {scripts.length === 0 ? (
              <div style={{ ...card, textAlign: "center", padding: "48px 24px" }}>
                <FileCode2 size={32} color="#2a2a3d" style={{ margin: "0 auto 12px" }} />
                <p style={{ color: "#4b5563", fontSize: 13, marginBottom: 8 }}>No scripts yet.</p>
                <Link href="/chat" style={{ color: "#a78bfa", fontSize: 13 }}>Generate your first one →</Link>
              </div>
            ) : scripts.map((s, i) => (
              <Link key={s.id} href={`/editor?script=${s.id}`} style={{ textDecoration: "none" }}>
                <div className="fade-up" style={{ ...card, animationDelay: `${i * 60}ms` }}
                  onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "rgba(124,58,237,.4)"; el.style.transform = "translateY(-1px)"; }}
                  onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "#1e1e2e"; el.style.transform = "translateY(0)"; }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 14, color: "#f1f0ff", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.title}</div>
                      <div style={{ fontSize: 12, color: "#6b7280" }}>{truncate(s.description || s.code.split("\n")[0], 70)}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#4b5563", whiteSpace: "nowrap", flexShrink: 0 }}>
                      <Clock size={11} />{formatDate(s.updatedAt)}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Profile card */}
          <div style={{ ...card, background: "linear-gradient(135deg, #111118, #16101f)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#a78bfa)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
                {profile.avatar}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: "#f1f0ff" }}>{profile.name}</div>
                {profile.role && <div style={{ fontSize: 12, color: "#a78bfa" }}>{profile.role}</div>}
                {profile.company && <div style={{ fontSize: 11, color: "#6b7280" }}>{profile.company}</div>}
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { label: "Scripts", value: scripts.length, color: "#7c3aed" },
                { label: "Flows",   value: flows.length,   color: "#2563eb" },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ padding: "12px", borderRadius: 10, background: `${color}0f`, border: `1px solid ${color}20`, textAlign: "center" }}>
                  <div style={{ fontSize: 24, fontWeight: 800, color }}>{value}</div>
                  <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Flows */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <GitBranch size={15} color="#2563eb" />
                <span style={{ fontWeight: 700, fontSize: 14, color: "#f1f0ff" }}>Recent Flows</span>
              </div>
              <Link href="/flow" style={{ fontSize: 12, color: "#7c3aed", textDecoration: "none" }}>View all →</Link>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {flows.length === 0 ? (
                <div style={{ ...card, textAlign: "center", padding: "32px 16px" }}>
                  <p style={{ color: "#4b5563", fontSize: 12, marginBottom: 6 }}>No flows yet.</p>
                  <Link href="/flow" style={{ color: "#a78bfa", fontSize: 12 }}>Build one →</Link>
                </div>
              ) : flows.map(f => (
                <Link key={f.id} href={`/flow?id=${f.id}`} style={{ textDecoration: "none" }}>
                  <div style={{ ...card, padding: "14px 16px" }}
                    onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "rgba(37,99,235,.4)"; }}
                    onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "#1e1e2e"; }}
                  >
                    <div style={{ fontWeight: 600, fontSize: 13, color: "#f1f0ff", marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.title}</div>
                    <div style={{ fontSize: 11, color: "#6b7280" }}>{f.nodes.length} steps</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
