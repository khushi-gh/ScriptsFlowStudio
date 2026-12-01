"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Trash2, FileCode2, GitBranch, Copy, Check, Clock, ChevronRight, BookOpen, Plus } from "lucide-react";
import { Script, Flow } from "@/lib/types";
import { formatDate, truncate } from "@/lib/utils";

const card: React.CSSProperties = {
  background: "#111118", border: "1px solid #1e1e2e", borderRadius: 14, padding: "20px",
  transition: "border-color .2s, transform .15s",
};

export default function LibraryPage() {
  const [scripts,  setScripts]  = useState<Script[]>([]);
  const [flows,    setFlows]    = useState<Flow[]>([]);
  const [search,   setSearch]   = useState("");
  const [tab,      setTab]      = useState<"scripts" | "flows">("scripts");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [loading,  setLoading]  = useState(true);

  const load = async () => {
    setLoading(true);
    const [s, f] = await Promise.all([
      fetch("/api/scripts").then(r => r.json()),
      fetch("/api/flows").then(r => r.json()),
    ]);
    setScripts(Array.isArray(s) ? s : []);
    setFlows(Array.isArray(f) ? f : []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const deleteScript = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/scripts/${id}`, { method: "DELETE" }); setScripts(s => s.filter(x => x.id !== id)); };
  const deleteFlow   = async (id: string) => { if (!confirm("Delete?")) return; await fetch(`/api/flows/${id}`,   { method: "DELETE" }); setFlows(f => f.filter(x => x.id !== id)); };
  const copy = async (id: string, code: string) => { await navigator.clipboard.writeText(code); setCopiedId(id); setTimeout(() => setCopiedId(null), 2000); };

  const fScripts = scripts.filter(s => s.title.toLowerCase().includes(search.toLowerCase()) || s.description.toLowerCase().includes(search.toLowerCase()));
  const fFlows   = flows.filter(f => f.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ padding: "40px 48px", maxWidth: 1000, margin: "0 auto" }}>
      {/* Header */}
      <div className="fade-up" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(124,58,237,.12)", border: "1px solid rgba(124,58,237,.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BookOpen size={16} color="#7c3aed" />
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: "#f1f0ff", letterSpacing: "-0.5px" }}>Script Library</h1>
          </div>
          <p style={{ color: "#6b7280", fontSize: 13, paddingLeft: 46 }}>{scripts.length} scripts · {flows.length} flows saved</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/chat" style={{
            display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 9,
            background: "#111118", border: "1px solid #2a2a3d", color: "#9ca3af", fontSize: 13, fontWeight: 600, textDecoration: "none",
          }}>
            <Plus size={14} /> New Script
          </Link>
          <Link href="/flow" style={{
            display: "flex", alignItems: "center", gap: 7, padding: "9px 16px", borderRadius: 9,
            background: "linear-gradient(135deg,#7c3aed,#6d28d9)", color: "#fff", fontSize: 13, fontWeight: 600, textDecoration: "none",
            boxShadow: "0 4px 14px rgba(124,58,237,.35)",
          }}>
            <Plus size={14} /> New Flow
          </Link>
        </div>
      </div>

      {/* Search + Tabs */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <div style={{ position: "relative", flex: 1, maxWidth: 360 }}>
          <Search size={15} color="#4b5563" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search scripts and flows..."
            style={{
              width: "100%", padding: "10px 14px 10px 36px",
              background: "#111118", border: "1px solid #2a2a3d", borderRadius: 10,
              color: "#f1f0ff", fontSize: 13, outline: "none", transition: "border-color .2s",
              boxSizing: "border-box",
            }}
            onFocus={e => { e.currentTarget.style.borderColor = "#7c3aed"; }}
            onBlur={e => { e.currentTarget.style.borderColor = "#2a2a3d"; }}
          />
        </div>
        <div style={{ display: "flex", background: "#111118", border: "1px solid #1e1e2e", borderRadius: 10, overflow: "hidden" }}>
          {(["scripts","flows"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: "9px 20px", fontSize: 13, fontWeight: 600, border: "none", cursor: "pointer",
              background: tab === t ? "linear-gradient(135deg,#7c3aed,#6d28d9)" : "transparent",
              color: tab === t ? "#fff" : "#6b7280",
              transition: "all .15s", textTransform: "capitalize",
            }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", color: "#4b5563", padding: "60px 0", fontSize: 14 }}>Loading...</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {tab === "scripts" && (fScripts.length === 0 ? (
            <div style={{ ...card, textAlign: "center", padding: "60px 24px" }}>
              <FileCode2 size={40} color="#2a2a3d" style={{ margin: "0 auto 14px" }} />
              <p style={{ color: "#4b5563", marginBottom: 8 }}>No scripts found.</p>
              <Link href="/chat" style={{ color: "#a78bfa", fontSize: 13 }}>Generate your first script →</Link>
            </div>
          ) : fScripts.map((s, i) => (
            <div key={s.id} className="fade-up" style={{ ...card, animationDelay: `${i * 50}ms` }}
              onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "rgba(124,58,237,.35)"; el.style.transform = "translateY(-1px)"; }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "#1e1e2e"; el.style.transform = "translateY(0)"; }}
            >
              <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <FileCode2 size={15} color="#7c3aed" />
                    <span style={{ fontWeight: 700, fontSize: 15, color: "#f1f0ff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.title}</span>
                  </div>
                  {s.description && <p style={{ fontSize: 12, color: "#6b7280", marginBottom: 10 }}>{truncate(s.description, 100)}</p>}
                  <pre style={{ background: "#0d0d14", borderRadius: 8, padding: "10px 12px", fontSize: 11, color: "#9ca3af", fontFamily: "monospace", overflow: "hidden", maxHeight: 60, margin: "0 0 10px 0", lineHeight: 1.6 }}>
                    {truncate(s.code, 180)}
                  </pre>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#4b5563" }}>
                    <Clock size={11} /> {formatDate(s.updatedAt)}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, flexShrink: 0 }}>
                  <Link href={`/editor?script=${s.id}`} style={{
                    display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 8,
                    background: "#16161f", border: "1px solid #2a2a3d", color: "#9ca3af", fontSize: 12, fontWeight: 600, textDecoration: "none",
                  }}>
                    <ChevronRight size={13} /> Open
                  </Link>
                  <button onClick={() => copy(s.id, s.code)} style={{
                    display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 8,
                    background: "transparent", border: "1px solid #2a2a3d", color: copiedId === s.id ? "#10b981" : "#6b7280", fontSize: 12, fontWeight: 600, cursor: "pointer",
                  }}>
                    {copiedId === s.id ? <Check size={13} /> : <Copy size={13} />}
                    {copiedId === s.id ? "Copied" : "Copy"}
                  </button>
                  <button onClick={() => deleteScript(s.id)} style={{
                    display: "flex", alignItems: "center", justifyContent: "center", padding: "7px 14px", borderRadius: 8,
                    background: "rgba(239,68,68,.08)", border: "1px solid rgba(239,68,68,.2)", color: "#ef4444", fontSize: 12, cursor: "pointer",
                  }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          )))}

          {tab === "flows" && (fFlows.length === 0 ? (
            <div style={{ ...card, textAlign: "center", padding: "60px 24px" }}>
              <GitBranch size={40} color="#2a2a3d" style={{ margin: "0 auto 14px" }} />
              <p style={{ color: "#4b5563", marginBottom: 8 }}>No flows found.</p>
              <Link href="/flow" style={{ color: "#a78bfa", fontSize: 13 }}>Build your first flow →</Link>
            </div>
          ) : fFlows.map((f, i) => (
            <div key={f.id} className="fade-up" style={{ ...card, animationDelay: `${i * 50}ms` }}
              onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "rgba(37,99,235,.35)"; el.style.transform = "translateY(-1px)"; }}
              onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "#1e1e2e"; el.style.transform = "translateY(0)"; }}
            >
              <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <GitBranch size={15} color="#2563eb" />
                    <span style={{ fontWeight: 700, fontSize: 15, color: "#f1f0ff" }}>{f.title}</span>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                    <span style={{ padding: "3px 10px", borderRadius: 99, background: "rgba(37,99,235,.1)", border: "1px solid rgba(37,99,235,.2)", fontSize: 11, color: "#60a5fa" }}>{f.nodes.length} steps</span>
                    <span style={{ padding: "3px 10px", borderRadius: 99, background: "rgba(124,58,237,.1)", border: "1px solid rgba(124,58,237,.2)", fontSize: 11, color: "#a78bfa" }}>{f.edges.length} connections</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#4b5563" }}>
                    <Clock size={11} /> {formatDate(f.updatedAt)}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <Link href={`/flow?id=${f.id}`} style={{
                    display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 8,
                    background: "#16161f", border: "1px solid #2a2a3d", color: "#9ca3af", fontSize: 12, fontWeight: 600, textDecoration: "none",
                  }}>
                    <ChevronRight size={13} /> Open
                  </Link>
                  <button onClick={() => deleteFlow(f.id)} style={{
                    display: "flex", alignItems: "center", justifyContent: "center", padding: "7px 14px", borderRadius: 8,
                    background: "rgba(239,68,68,.08)", border: "1px solid rgba(239,68,68,.2)", color: "#ef4444", fontSize: 12, cursor: "pointer",
                  }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          )))}
        </div>
      )}
    </div>
  );
}
