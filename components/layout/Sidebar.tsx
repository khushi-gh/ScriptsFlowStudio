"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, GitBranch, Code2, BookOpen, Home, Zap } from "lucide-react";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/",        icon: Home,          label: "Home"            },
  { href: "/chat",    icon: MessageSquare, label: "Chat & Generate" },
  { href: "/flow",    icon: GitBranch,     label: "Flow Builder"    },
  { href: "/editor",  icon: Code2,         label: "Editor & Test"   },
  { href: "/library", icon: BookOpen,      label: "Script Library"  },
];

interface Profile { name: string; company: string; role: string; avatar: string; }

export default function Sidebar() {
  const pathname = usePathname();
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("sf_profile");
    if (raw) setProfile(JSON.parse(raw));
    // Listen for profile updates
    const handler = () => {
      const r = localStorage.getItem("sf_profile");
      if (r) setProfile(JSON.parse(r));
    };
    window.addEventListener("sf_profile_updated", handler);
    return () => window.removeEventListener("sf_profile_updated", handler);
  }, []);

  return (
    <aside style={{
      position: "fixed", left: 0, top: 0, bottom: 0, width: 220,
      background: "linear-gradient(180deg, #0d0d14 0%, #0a0a0f 100%)",
      borderRight: "1px solid #1e1e2e",
      display: "flex", flexDirection: "column", zIndex: 100,
    }}>
      {/* Logo */}
      <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid #1e1e2e" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 14px rgba(124,58,237,.4)",
          }}>
            <Zap size={16} color="#fff" />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, color: "#f1f0ff", letterSpacing: "-0.3px" }}>ScriptFlow</div>
            <div style={{ fontSize: 10, color: "#6b7280", letterSpacing: "0.5px", textTransform: "uppercase" }}>Studio</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 10px", display: "flex", flexDirection: "column", gap: 2 }}>
        <div style={{ fontSize: 10, color: "#4b5563", letterSpacing: "0.8px", textTransform: "uppercase", padding: "4px 8px 8px", fontWeight: 600 }}>
          Navigation
        </div>
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "9px 10px", borderRadius: 8,
              background: active ? "rgba(124,58,237,.15)" : "transparent",
              border: active ? "1px solid rgba(124,58,237,.3)" : "1px solid transparent",
              color: active ? "#a78bfa" : "#6b7280",
              fontWeight: active ? 600 : 400, fontSize: 13,
              transition: "all .15s ease", textDecoration: "none",
            }}
            onMouseEnter={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = "#16161f"; (e.currentTarget as HTMLElement).style.color = "#f1f0ff"; } }}
            onMouseLeave={e => { if (!active) { (e.currentTarget as HTMLElement).style.background = "transparent"; (e.currentTarget as HTMLElement).style.color = "#6b7280"; } }}
            >
              <Icon size={15} color={active ? "#7c3aed" : "currentColor"} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Profile card at bottom */}
      {profile && (
        <div style={{ padding: "12px 10px", borderTop: "1px solid #1e1e2e" }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "10px 10px", borderRadius: 10,
            background: "#16161f", border: "1px solid #2a2a3d",
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "linear-gradient(135deg,#7c3aed,#a78bfa)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, flexShrink: 0,
            }}>
              {profile.avatar}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#f1f0ff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {profile.name}
              </div>
              {profile.role && (
                <div style={{ fontSize: 10, color: "#6b7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {profile.role}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
