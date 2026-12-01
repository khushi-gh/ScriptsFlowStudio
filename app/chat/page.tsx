"use client";
import { useState, useRef, useEffect } from "react";
import { Send, Copy, Code2, Save, Sparkles, User, Bot, Check } from "lucide-react";
import { ChatMessage } from "@/lib/types";
import { generateId, formatDate } from "@/lib/utils";
import Link from "next/link";

const S: Record<string, React.CSSProperties> = {
  page:    { display: "flex", flexDirection: "column", height: "100vh", background: "#0a0a0f" },
  header:  { padding: "16px 24px", borderBottom: "1px solid #1e1e2e", background: "#0d0d14", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 },
  msgs:    { flex: 1, overflowY: "auto", padding: "24px", display: "flex", flexDirection: "column", gap: 20 },
  footer:  { padding: "16px 24px", borderTop: "1px solid #1e1e2e", background: "#0d0d14", flexShrink: 0 },
};

const SUGGESTIONS = [
  "Sort column A alphabetically and bold the header",
  "Highlight duplicate values in column B in yellow",
  "Sum column C and write total to the last row",
  "Filter rows where column D is greater than 100",
  "Format all dates in column E to MM/DD/YYYY",
  "Create a summary sheet with totals from each tab",
];

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedId, setSavedId]   = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = { id: generateId(), role: "user", content: text.trim(), timestamp: new Date().toISOString() };
    setMessages(m => [...m, userMsg]);
    setInput("");

    // Handle greetings and non-script messages instantly without calling the API
    const lower = text.trim().toLowerCase();
    const isChitchat = /^(hi|hello|hey|sup|yo|howdy|hii+|helo|hii|what'?s up|good (morning|afternoon|evening)|thanks|thank you|ok|okay|cool|nice|great|bye|goodbye|who are you|what (are|can) you do)[\s!?.]*$/.test(lower);
    if (isChitchat) {
      const replies: Record<string, string> = {
        default: "Hey! 👋 Describe an Excel task and I'll write the Office Script for you.",
        thanks: "You're welcome! Need anything else automated?",
        bye: "Goodbye! Come back when you need more scripts. 👋",
        who: "I'm ScriptFlow Studio's AI assistant — I write Microsoft Office Scripts from plain English descriptions.",
      };
      const reply = lower.includes("thank") ? replies.thanks : lower.includes("bye") || lower.includes("goodbye") ? replies.bye : lower.includes("who") || lower.includes("what are you") || lower.includes("what can you") ? replies.who : replies.default;
      setMessages(m => [...m, { id: generateId(), role: "assistant", content: reply, timestamp: new Date().toISOString() }]);
      return;
    }

    setLoading(true);
    try {
      const history = messages.map(m => ({ role: m.role === "assistant" ? "model" : "user", content: m.content }));
      const res  = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: text.trim(), history }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      // Only attach code if the response actually contains a script
      const hasCode = data.code && data.code.includes("function main");
      setMessages(m => [...m, {
        id: generateId(), role: "assistant",
        content: data.explanation || (hasCode ? "Here is your Office Script:" : data.code),
        code: hasCode ? data.code : undefined,
        timestamp: new Date().toISOString(),
      }]);
    } catch (err) {
      setMessages(m => [...m, { id: generateId(), role: "assistant", content: `Error: ${err instanceof Error ? err.message : "Failed to generate"}`, timestamp: new Date().toISOString() }]);
    } finally { setLoading(false); }
  };

  const copyCode = async (id: string, code: string) => { await navigator.clipboard.writeText(code); setCopiedId(id); setTimeout(() => setCopiedId(null), 2000); };
  const saveScript = async (msg: ChatMessage) => {
    if (!msg.code) return;
    const title = messages.find(m => m.role === "user" && messages.indexOf(m) < messages.indexOf(msg))?.content.slice(0, 60) ?? "Untitled";
    await fetch("/api/scripts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, description: msg.content, code: msg.code }) });
    setSavedId(msg.id); setTimeout(() => setSavedId(null), 2000);
  };

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={S.header}>
        <div>
          <div style={{ fontWeight: 700, fontSize: 18, color: "#f1f0ff" }}>Chat & Generate</div>
          <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>Describe your task — AI writes the Office Script</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "6px 12px", background: "rgba(66,133,244,.1)", border: "1px solid rgba(66,133,244,.2)", borderRadius: 8 }}>
          <span style={{ fontSize: 13 }}>✦</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#93c5fd" }}>Gemini 3.5 Flash</span>
        </div>
      </div>

      {/* Messages */}
      <div style={S.msgs}>
        {messages.length === 0 && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, paddingBottom: 40 }}>
            <div style={{
              width: 72, height: 72, borderRadius: 20,
              background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 8px 32px rgba(124,58,237,.4)",
            }}>
              <Sparkles size={32} color="#fff" />
            </div>
            <div style={{ textAlign: "center" }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: "#f1f0ff", marginBottom: 8 }}>What do you want to automate?</h2>
              <p style={{ color: "#6b7280", fontSize: 14, maxWidth: 400, lineHeight: 1.6 }}>
                Describe your Excel task in plain English and I&apos;ll write the Office Script TypeScript for you.
              </p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, maxWidth: 640, width: "100%" }}>
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => send(s)} style={{
                  textAlign: "left", padding: "12px 14px", borderRadius: 10,
                  background: "#111118", border: "1px solid #1e1e2e",
                  color: "#9ca3af", fontSize: 12, lineHeight: 1.4,
                  transition: "all .15s", cursor: "pointer",
                }}
                onMouseEnter={e => { const el = e.currentTarget; el.style.borderColor = "rgba(124,58,237,.4)"; el.style.color = "#f1f0ff"; el.style.background = "#16161f"; }}
                onMouseLeave={e => { const el = e.currentTarget; el.style.borderColor = "#1e1e2e"; el.style.color = "#9ca3af"; el.style.background = "#111118"; }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map(msg => (
          <div key={msg.id} className="fade-up" style={{ display: "flex", gap: 12, justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
            {msg.role === "assistant" && (
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#a78bfa)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 4 }}>
                <Bot size={15} color="#fff" />
              </div>
            )}

            <div style={{ maxWidth: "75%", display: "flex", flexDirection: "column", gap: 10, alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
              <div style={{
                padding: "11px 16px", fontSize: 14, lineHeight: 1.6,
                background: msg.role === "user" ? "linear-gradient(135deg,#7c3aed,#6d28d9)" : "#111118",
                border: msg.role === "user" ? "none" : "1px solid #1e1e2e",
                borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                color: "#f1f0ff",
                boxShadow: msg.role === "user" ? "0 4px 20px rgba(124,58,237,.3)" : "none",
              }}>
                {msg.content}
              </div>

              {msg.code && (
                <div style={{ width: "100%", border: "1px solid #1e1e2e", borderRadius: 12, overflow: "hidden", background: "#0d0d14" }}>
                  {/* Code header */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "#111118", borderBottom: "1px solid #1e1e2e" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <Code2 size={13} color="#7c3aed" />
                      <span style={{ fontSize: 11, color: "#9ca3af", fontWeight: 600, letterSpacing: ".3px" }}>OFFICE SCRIPT · TYPESCRIPT</span>
                    </div>
                    <div style={{ display: "flex", gap: 12 }}>
                      {[
                        { label: copiedId === msg.id ? "Copied!" : "Copy",          icon: copiedId === msg.id ? Check : Copy,  onClick: () => copyCode(msg.id, msg.code!), color: copiedId === msg.id ? "#10b981" : "#6b7280" },
                        { label: savedId === msg.id ? "Saved!" : "Save",           icon: savedId === msg.id ? Check : Save,   onClick: () => saveScript(msg),              color: savedId === msg.id ? "#10b981" : "#6b7280" },
                      ].map(({ label, icon: Icon, onClick, color }) => (
                        <button key={label} onClick={onClick} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color, background: "none", border: "none", cursor: "pointer", fontWeight: 600, transition: "color .15s" }}>
                          <Icon size={12} />{label}
                        </button>
                      ))}
                      <Link href="/editor" onClick={() => localStorage.setItem("sf_editor_code", msg.code!)} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#a78bfa", fontWeight: 600, textDecoration: "none" }}>
                        <Code2 size={12} /> Open in Editor
                      </Link>
                    </div>
                  </div>
                  <pre style={{ padding: "16px", fontSize: 12, color: "#e2e8f0", overflowX: "auto", lineHeight: 1.7, fontFamily: "'JetBrains Mono','Cascadia Code','Fira Code',monospace", maxHeight: 380, overflowY: "auto", margin: 0 }}>
                    <code>{msg.code}</code>
                  </pre>
                </div>
              )}
              <span style={{ fontSize: 10, color: "#374151" }}>{formatDate(msg.timestamp)}</span>
            </div>

            {msg.role === "user" && (
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#16161f", border: "1px solid #2a2a3d", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 4 }}>
                <User size={14} color="#6b7280" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="fade-up" style={{ display: "flex", gap: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#7c3aed,#a78bfa)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Bot size={15} color="#fff" />
            </div>
            <div style={{ padding: "14px 18px", background: "#111118", border: "1px solid #1e1e2e", borderRadius: "18px 18px 18px 4px", display: "flex", alignItems: "center", gap: 10 }}>
              {[0,1,2].map(i => (
                <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#7c3aed", animation: `blink 1.2s ${i*.2}s ease-in-out infinite` }} />
              ))}
              <span style={{ fontSize: 12, color: "#6b7280", marginLeft: 4 }}>Generating script...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={S.footer}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-end", maxWidth: 900, margin: "0 auto" }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
            placeholder="Describe what you want to automate… (Enter to send, Shift+Enter for new line)"
            rows={2}
            style={{
              flex: 1, padding: "12px 16px",
              background: "#111118", border: "1px solid #2a2a3d", borderRadius: 12,
              color: "#f1f0ff", fontSize: 14, resize: "none", outline: "none",
              lineHeight: 1.5, transition: "border-color .2s",
              fontFamily: "inherit",
            }}
            onFocus={e => { e.currentTarget.style.borderColor = "#7c3aed"; }}
            onBlur={e => { e.currentTarget.style.borderColor = "#2a2a3d"; }}
          />
          <button
            onClick={() => send(input)}
            disabled={!input.trim() || loading}
            style={{
              width: 48, height: 48, borderRadius: 12, flexShrink: 0,
              background: input.trim() && !loading ? "linear-gradient(135deg,#7c3aed,#6d28d9)" : "#1e1e2e",
              border: "none", cursor: input.trim() && !loading ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all .2s",
              boxShadow: input.trim() && !loading ? "0 4px 16px rgba(124,58,237,.4)" : "none",
            }}
          >
            {loading ? <div className="spinner" style={{ width: 18, height: 18, borderColor: "#6b7280", borderTopColor: "transparent" }} /> : <Send size={18} color={input.trim() ? "#fff" : "#4b5563"} />}
          </button>
        </div>
      </div>
    </div>
  );
}
