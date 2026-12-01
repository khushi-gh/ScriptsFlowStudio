"use client";
import { useState, useEffect, Suspense } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  Play,
  Save,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Wand2,
  Copy,
  Check,
  Table,
  Trash2,
  Code2,
  Download,
  FileCode,
  FilePlus,
  CheckCheck,
} from "lucide-react";
import { TestResult, WorkbookData } from "@/lib/types";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
});

const DEFAULT_CODE = `async function main(workbook: ExcelScript.Workbook) {
  // Get the active sheet
  const sheet = workbook.getActiveWorksheet();
  
  // Get used range
  const usedRange = sheet.getUsedRange();
  const values = usedRange.getValues();
  
  console.log(\`Sheet: \${sheet.getName()}\`);
  console.log(\`Rows: \${usedRange.getRowCount()}, Columns: \${usedRange.getColumnCount()}\`);
  console.log(\`First cell value: \${values[0][0]}\`);
}`;

function EditorContent() {
  const searchParams = useSearchParams();
  const scriptId = searchParams.get("script");

  const [code, setCode] = useState(DEFAULT_CODE);
  const [scriptTitle, setScriptTitle] = useState("Untitled Script");
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<TestResult | null>(null);
  const [uploadedFile, setUploadedFile] = useState<{
    fileName: string;
    originalName: string;
    workbookData: WorkbookData;
  } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<"output" | "cells" | "preview">(
    "output"
  );
  const [improvePrompt, setImprovePrompt] = useState("");
  const [improving, setImproving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [savedOk, setSavedOk] = useState(false);

  // .osts file states
  const [ostsFileName, setOstsFileName] = useState("");
  const [ostsError, setOstsError] = useState("");
  const [showOstsPanel, setShowOstsPanel] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [ostsMeta, setOstsMeta] = useState<any>(null);

  // Load code stashed by another page (e.g. chat)
  useEffect(() => {
    const editorCode = localStorage.getItem("sf_editor_code");
    if (editorCode) {
      setCode(editorCode);
      localStorage.removeItem("sf_editor_code");
    }
  }, []);

  // Load script from library via ?script= URL param
  useEffect(() => {
    if (!scriptId) return;
    fetch(`/api/scripts/${scriptId}`)
      .then((r) => r.json())
      .then((s) => {
        if (s.code) {
          setCode(s.code);
          setScriptTitle(s.title);
          setCurrentId(s.id);
        }
      });
  }, [scriptId]);

  // ── .osts upload ──────────────────────────────────────────────────────────
  // Original file is NEVER modified — the POST only reads and parses.
  const uploadOsts = async (file: File) => {
    setOstsError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/osts/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (data.error) {
        setOstsError(data.error);
        return;
      }
      setCode(data.content);
      setScriptTitle(file.name.replace(/\.(osts|ts)$/, ""));
      setOstsFileName(file.name);
      setOstsMeta(data.meta ?? null);
    } catch (err) {
      setOstsError(err instanceof Error ? err.message : "Upload failed");
    }
  };

  // ── Download current code as .osts ────────────────────────────────────────
  const downloadAsOsts = async () => {
    const res = await fetch("/api/osts/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, fileName: scriptTitle, meta: ostsMeta }),
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${scriptTitle.replace(/[^a-zA-Z0-9_-]/g, "_")}.osts`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ── Run script ────────────────────────────────────────────────────────────
  const runScript = async () => {
    setRunning(true);
    setResult(null);
    try {
      const res = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, fileName: uploadedFile?.fileName }),
      });
      setResult(await res.json());
      setActiveTab("output");
    } finally {
      setRunning(false);
    }
  };

  // ── Save to Library ───────────────────────────────────────────────────────
  const saveScript = async () => {
    setSaving(true);
    try {
      const payload = { title: scriptTitle, code, description: "" };
      if (currentId) {
        await fetch(`/api/scripts/${currentId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        const data = await fetch("/api/scripts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }).then((r) => r.json());
        setCurrentId(data.id);
      }
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  // ── Upload Excel for testing ───────────────────────────────────────────────
  const uploadExcel = async (file: File) => {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const data = await fetch("/api/upload", {
        method: "POST",
        body: form,
      }).then((r) => r.json());
      if (data.error) throw new Error(data.error);
      setUploadedFile(data);
      setActiveTab("preview");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // ── AI Improve ────────────────────────────────────────────────────────────
  const improveCode = async () => {
    if (!improvePrompt.trim()) return;
    setImproving(true);
    try {
      const data = await fetch("/api/improve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, instruction: improvePrompt }),
      }).then((r) => r.json());
      if (data.code) {
        setCode(data.code);
        setImprovePrompt("");
      }
    } finally {
      setImproving(false);
    }
  };

  const TABS = ["output", "cells", "preview"] as const;
  const TAB_LABELS = { output: "Output", cells: "Changes", preview: "Preview" };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#0a0a0f" }}>
      {/* ── LEFT: Editor ───────────────────────────────────────────────── */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
          borderRight: "1px solid #1e1e2e",
        }}
      >
        {/* Toolbar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "11px 16px",
            borderBottom: "1px solid #1e1e2e",
            background: "#0d0d14",
            flexShrink: 0,
          }}
        >
          <input
            value={scriptTitle}
            onChange={(e) => setScriptTitle(e.target.value)}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#f1f0ff",
              fontSize: 14,
              fontWeight: 700,
              minWidth: 0,
            }}
          />

          {/* Gemini badge */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 10px",
              background: "rgba(66,133,244,.1)",
              border: "1px solid rgba(66,133,244,.2)",
              borderRadius: 7,
            }}
          >
            <span style={{ fontSize: 12 }}>✦</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: "#93c5fd" }}>
              Gemini 3.5 Flash
            </span>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            {/* Copy */}
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(code);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              title="Copy code"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "7px 11px",
                borderRadius: 8,
                background: "transparent",
                border: "1px solid #2a2a3d",
                color: copied ? "#10b981" : "#6b7280",
                fontSize: 12,
                cursor: "pointer",
              }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
            </button>

            {/* Save to Library */}
            <button
              onClick={saveScript}
              disabled={saving}
              title="Save to Library"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 13px",
                borderRadius: 8,
                background: "#16161f",
                border: "1px solid #2a2a3d",
                color: savedOk ? "#10b981" : "#9ca3af",
                fontSize: 12,
                fontWeight: 600,
                cursor: saving ? "not-allowed" : "pointer",
              }}
            >
              {saving ? (
                <div
                  className="spinner"
                  style={{ width: 12, height: 12 }}
                />
              ) : savedOk ? (
                <CheckCheck size={13} />
              ) : (
                <Save size={13} />
              )}
              {savedOk ? "Saved!" : "Save to Library"}
            </button>

            {/* Download .osts */}
            <button
              onClick={downloadAsOsts}
              title="Download as .osts"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 13px",
                borderRadius: 8,
                background: "#16161f",
                border: "1px solid #2a2a3d",
                color: "#9ca3af",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Download size={13} />
              Download .osts
            </button>

            {/* Run Script */}
            <button
              onClick={runScript}
              disabled={running}
              title="Run Script"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 14px",
                borderRadius: 8,
                border: "none",
                background: running
                  ? "#1e1e2e"
                  : "linear-gradient(135deg,#7c3aed,#6d28d9)",
                color: running ? "#4b5563" : "#fff",
                fontSize: 12,
                fontWeight: 700,
                cursor: running ? "not-allowed" : "pointer",
                boxShadow: running ? "none" : "0 4px 14px rgba(124,58,237,.3)",
              }}
            >
              {running ? (
                <div className="spinner" style={{ width: 13, height: 13 }} />
              ) : (
                <Play size={13} />
              )}
              {running ? "Running…" : "Run Script"}
            </button>
          </div>
        </div>

        {/* .osts file panel */}
        {showOstsPanel && (
          <div
            style={{
              padding: "10px 16px",
              borderBottom: "1px solid #1e1e2e",
              background: "#0d0d14",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <FileCode size={14} color="#7c3aed" />
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#6b7280",
                  letterSpacing: ".5px",
                  textTransform: "uppercase",
                }}
              >
                Open .osts File
              </span>

              <div
                style={{ flex: 1, display: "flex", gap: 8, alignItems: "center" }}
              >
                {/* Upload .osts */}
                <button
                  onClick={() =>
                    document.getElementById("osts-upload")?.click()
                  }
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "6px 12px",
                    borderRadius: 7,
                    background: "#16161f",
                    border: "1px solid #2a2a3d",
                    color: "#9ca3af",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <FilePlus size={13} /> Upload .osts
                </button>
                <input
                  id="osts-upload"
                  type="file"
                  accept=".osts,.ts"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadOsts(f);
                    // Reset so the same file can be re-selected
                    e.target.value = "";
                  }}
                />

                {/* New blank script */}
                <button
                  onClick={() => {
                    setCode(DEFAULT_CODE);
                    setScriptTitle("Untitled Script");
                    setOstsFileName("");
                    setOstsMeta(null);
                    setOstsError("");
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "6px 12px",
                    borderRadius: 7,
                    background: "#16161f",
                    border: "1px solid #2a2a3d",
                    color: "#9ca3af",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <Code2 size={13} /> New Script
                </button>
              </div>

              <button
                onClick={() => setShowOstsPanel(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#4b5563",
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                ✕
              </button>
            </div>

            {/* Active file indicator */}
            {ostsFileName && !ostsError && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  marginTop: 7,
                  padding: "5px 10px",
                  background: "rgba(16,185,129,.06)",
                  border: "1px solid rgba(16,185,129,.2)",
                  borderRadius: 7,
                }}
              >
                <FileCode size={12} color="#10b981" />
                <span
                  style={{
                    fontSize: 11,
                    color: "#10b981",
                    fontFamily: "monospace",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {ostsFileName}
                </span>
                <span
                  style={{
                    fontSize: 10,
                    color: "#6b7280",
                    marginLeft: "auto",
                    whiteSpace: "nowrap",
                  }}
                >
                  Original file is never modified
                </span>
              </div>
            )}

            {ostsError && (
              <div
                style={{
                  marginTop: 7,
                  padding: "5px 10px",
                  background: "rgba(239,68,68,.06)",
                  border: "1px solid rgba(239,68,68,.2)",
                  borderRadius: 7,
                  fontSize: 11,
                  color: "#ef4444",
                }}
              >
                {ostsError}
              </div>
            )}
          </div>
        )}

        {!showOstsPanel && (
          <button
            onClick={() => setShowOstsPanel(true)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 16px",
              borderBottom: "1px solid #1e1e2e",
              background: "#0d0d14",
              border: "none",
              color: "#6b7280",
              fontSize: 11,
              cursor: "pointer",
              width: "100%",
              flexShrink: 0,
            }}
          >
            <FileCode size={12} color="#7c3aed" /> Open .osts file…
          </button>
        )}

        {/* Monaco Editor */}
        <div style={{ flex: 1, minHeight: 0 }}>
          <MonacoEditor
            height="100%"
            language="typescript"
            theme="vs-dark"
            value={code}
            onChange={(v) => setCode(v ?? "")}
            options={{
              fontSize: 13,
              fontFamily:
                "'JetBrains Mono','Cascadia Code','Fira Code',monospace",
              minimap: { enabled: true },
              scrollBeyondLastLine: false,
              lineNumbers: "on",
              renderLineHighlight: "line",
              tabSize: 2,
              wordWrap: "on",
              padding: { top: 16, bottom: 16 },
              smoothScrolling: true,
              cursorBlinking: "smooth",
            }}
          />
        </div>

        {/* AI Improve bar */}
        <div
          style={{
            display: "flex",
            gap: 10,
            padding: "10px 14px",
            borderTop: "1px solid #1e1e2e",
            background: "#0d0d14",
            flexShrink: 0,
          }}
        >
          <input
            value={improvePrompt}
            onChange={(e) => setImprovePrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && improveCode()}
            placeholder="Ask AI to improve: 'add error handling', 'add comments', 'make it faster'…"
            style={{
              flex: 1,
              padding: "8px 12px",
              background: "#111118",
              border: "1px solid #2a2a3d",
              borderRadius: 8,
              color: "#f1f0ff",
              fontSize: 12,
              outline: "none",
              fontFamily: "inherit",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#7c3aed";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#2a2a3d";
            }}
          />
          <button
            onClick={improveCode}
            disabled={!improvePrompt.trim() || improving}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 8,
              background: "#16161f",
              border: "1px solid #2a2a3d",
              color: "#a78bfa",
              fontSize: 12,
              fontWeight: 600,
              cursor:
                !improvePrompt.trim() || improving ? "not-allowed" : "pointer",
              opacity: !improvePrompt.trim() ? 0.5 : 1,
            }}
          >
            {improving ? (
              <div className="spinner" style={{ width: 12, height: 12 }} />
            ) : (
              <Wand2 size={13} />
            )}{" "}
            Improve with AI
          </button>
        </div>
      </div>

      {/* ── RIGHT: Test Panel ───────────────────────────────────────────── */}
      <div
        style={{
          width: 380,
          display: "flex",
          flexDirection: "column",
          background: "#0d0d14",
          flexShrink: 0,
        }}
      >
        {/* Excel upload */}
        <div
          style={{ padding: "14px 16px", borderBottom: "1px solid #1e1e2e" }}
        >
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: "#4b5563",
              letterSpacing: ".8px",
              textTransform: "uppercase",
              marginBottom: 10,
            }}
          >
            Test on Excel File
          </div>
          {!uploadedFile ? (
            <div
              style={{
                border: "2px dashed #2a2a3d",
                borderRadius: 12,
                padding: "20px 16px",
                textAlign: "center",
                cursor: "pointer",
                transition: "border-color .2s",
              }}
              onClick={() => document.getElementById("excel-input")?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                e.currentTarget.style.borderColor = "#7c3aed";
              }}
              onDragLeave={(e) => {
                e.currentTarget.style.borderColor = "#2a2a3d";
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.currentTarget.style.borderColor = "#2a2a3d";
                const f = e.dataTransfer.files[0];
                if (f) uploadExcel(f);
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "#7c3aed";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.borderColor = "#2a2a3d";
              }}
            >
              <FileSpreadsheet
                size={22}
                color="#10b981"
                style={{ margin: "0 auto 8px" }}
              />
              <div style={{ fontSize: 12, color: "#6b7280" }}>
                {uploading ? "Uploading…" : "Drop .xlsx here or click"}
              </div>
              <input
                id="excel-input"
                type="file"
                accept=".xlsx,.xls"
                style={{ display: "none" }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadExcel(f);
                }}
              />
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 12px",
                background: "rgba(16,185,129,.06)",
                border: "1px solid rgba(16,185,129,.2)",
                borderRadius: 9,
              }}
            >
              <FileSpreadsheet size={16} color="#10b981" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#f1f0ff",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {uploadedFile.originalName}
                </div>
                <div style={{ fontSize: 11, color: "#6b7280" }}>
                  {uploadedFile.workbookData.sheets.length} sheet(s)
                </div>
              </div>
              <button
                onClick={() => setUploadedFile(null)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#6b7280",
                  cursor: "pointer",
                }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid #1e1e2e",
            flexShrink: 0,
          }}
        >
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              style={{
                flex: 1,
                padding: "10px 6px",
                fontSize: 11,
                fontWeight: 600,
                border: "none",
                cursor: "pointer",
                background: "transparent",
                color: activeTab === t ? "#a78bfa" : "#6b7280",
                borderBottom:
                  activeTab === t
                    ? "2px solid #7c3aed"
                    : "2px solid transparent",
                transition: "all .15s",
              }}
            >
              {TAB_LABELS[t]}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
          {/* Output */}
          {activeTab === "output" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {!result ? (
                <div
                  style={{
                    textAlign: "center",
                    color: "#374151",
                    padding: "40px 0",
                    fontSize: 13,
                  }}
                >
                  <Code2
                    size={28}
                    color="#2a2a3d"
                    style={{ margin: "0 auto 10px" }}
                  />
                  Run your script to see output
                </div>
              ) : (
                <>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "9px 12px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 600,
                      background: result.success
                        ? "rgba(16,185,129,.08)"
                        : "rgba(239,68,68,.08)",
                      border: `1px solid ${
                        result.success
                          ? "rgba(16,185,129,.25)"
                          : "rgba(239,68,68,.25)"
                      }`,
                      color: result.success ? "#10b981" : "#ef4444",
                    }}
                  >
                    {result.success ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <XCircle size={14} />
                    )}
                    {result.success
                      ? "Script ran successfully"
                      : "Script failed"}
                    <span
                      style={{
                        marginLeft: "auto",
                        color: "#6b7280",
                        fontWeight: 400,
                      }}
                    >
                      {result.executionTime}ms
                    </span>
                  </div>

                  {result.errors.map((e, i) => (
                    <div
                      key={i}
                      style={{
                        padding: "8px 10px",
                        background: "rgba(239,68,68,.06)",
                        border: "1px solid rgba(239,68,68,.2)",
                        borderRadius: 7,
                      }}
                    >
                      <code
                        style={{
                          fontSize: 11,
                          color: "#fca5a5",
                          wordBreak: "break-all",
                          lineHeight: 1.5,
                        }}
                      >
                        {e}
                      </code>
                    </div>
                  ))}

                  <div
                    style={{
                      background: "#0a0a0f",
                      border: "1px solid #1e1e2e",
                      borderRadius: 8,
                      overflow: "hidden",
                    }}
                  >
                    {result.output.map((line, i) => (
                      <div
                        key={i}
                        style={{
                          padding: "4px 12px",
                          fontSize: 11,
                          color: "#9ca3af",
                          fontFamily: "monospace",
                          lineHeight: 1.7,
                          borderBottom: "1px solid #0f0f18",
                        }}
                      >
                        {line}
                      </div>
                    ))}
                  </div>

                  {result.modifiedFilePath && (
                    <button
                      onClick={() => {
                        const f = result.modifiedFilePath!.split("/").pop();
                        window.open(`/api/download?file=${f}`, "_blank");
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        padding: "10px",
                        borderRadius: 8,
                        background: "rgba(16,185,129,.1)",
                        border: "1px solid rgba(16,185,129,.25)",
                        color: "#10b981",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      <Download size={13} /> Download Modified Excel
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {/* Cell Changes */}
          {activeTab === "cells" && (
            <div>
              {!result || result.cellChanges.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    color: "#374151",
                    padding: "40px 0",
                    fontSize: 13,
                  }}
                >
                  {!result ? "Run the script first" : "No cell changes"}
                </div>
              ) : (
                <>
                  <div
                    style={{ fontSize: 11, color: "#6b7280", marginBottom: 10 }}
                  >
                    {result.cellChanges.length} cell(s) modified
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 5,
                    }}
                  >
                    {result.cellChanges.slice(0, 50).map((c, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          padding: "7px 10px",
                          background: "#111118",
                          borderRadius: 7,
                          fontSize: 11,
                        }}
                      >
                        <span
                          style={{
                            padding: "1px 7px",
                            borderRadius: 99,
                            background: "rgba(37,99,235,.1)",
                            color: "#60a5fa",
                            fontSize: 10,
                            fontWeight: 600,
                          }}
                        >
                          {c.sheet}
                        </span>
                        <span
                          style={{
                            color: "#a78bfa",
                            fontFamily: "monospace",
                            fontWeight: 700,
                          }}
                        >
                          {c.cell}
                        </span>
                        <span
                          style={{
                            color: "#6b7280",
                            flex: 1,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {String(c.oldValue ?? "—")}
                        </span>
                        <ChevronRight size={11} color="#374151" />
                        <span style={{ color: "#10b981", fontWeight: 600 }}>
                          {String(c.newValue ?? "—")}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Preview */}
          {activeTab === "preview" && (
            <div>
              {!uploadedFile ? (
                <div
                  style={{
                    textAlign: "center",
                    color: "#374151",
                    padding: "40px 0",
                    fontSize: 13,
                  }}
                >
                  Upload an Excel file to preview
                </div>
              ) : (
                uploadedFile.workbookData.sheets.map((sheet) => (
                  <div key={sheet.name} style={{ marginBottom: 20 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 7,
                        marginBottom: 8,
                      }}
                    >
                      <Table size={13} color="#7c3aed" />
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: "#f1f0ff",
                        }}
                      >
                        {sheet.name}
                      </span>
                      <span
                        style={{
                          padding: "1px 7px",
                          borderRadius: 99,
                          background: "rgba(124,58,237,.1)",
                          border: "1px solid rgba(124,58,237,.2)",
                          fontSize: 10,
                          color: "#a78bfa",
                        }}
                      >
                        {sheet.rows.length} rows
                      </span>
                    </div>
                    <div
                      style={{
                        overflowX: "auto",
                        borderRadius: 8,
                        border: "1px solid #1e1e2e",
                      }}
                    >
                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          fontSize: 10,
                        }}
                      >
                        <thead>
                          <tr style={{ background: "#111118" }}>
                            {sheet.headers.slice(0, 8).map((h, i) => (
                              <th
                                key={i}
                                style={{
                                  padding: "7px 10px",
                                  textAlign: "left",
                                  color: "#6b7280",
                                  fontWeight: 600,
                                  borderBottom: "1px solid #1e1e2e",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {h || `Col ${i + 1}`}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {sheet.rows.slice(0, 10).map((row, ri) => (
                            <tr
                              key={ri}
                              style={{ borderBottom: "1px solid #0f0f18" }}
                            >
                              {row.slice(0, 8).map((cell, ci) => (
                                <td
                                  key={ci}
                                  style={{
                                    padding: "6px 10px",
                                    color: "#9ca3af",
                                    whiteSpace: "nowrap",
                                    maxWidth: 100,
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                  }}
                                >
                                  {String(cell ?? "")}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {sheet.rows.length > 10 && (
                        <div
                          style={{
                            padding: "5px",
                            textAlign: "center",
                            fontSize: 10,
                            color: "#374151",
                            background: "#111118",
                          }}
                        >
                          +{sheet.rows.length - 10} more rows
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: "100vh",
            color: "#6b7280",
          }}
        >
          Loading editor…
        </div>
      }
    >
      <EditorContent />
    </Suspense>
  );
}
