"use client";
import { useState, useEffect } from "react";
import {
  Plus, Trash2, Play, Save, Wand2, ChevronDown, ChevronUp,
  Database, Filter, PenLine, Palette, ArrowUpDown, Calculator,
  BarChart3, Code2, CheckCircle2, XCircle, GripVertical,
  FolderOpen, FileSpreadsheet, Zap, ChevronRight, Copy, Check,
  ArrowDown, Settings2,
} from "lucide-react";
import { generateId } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

type StepType =
  | "readData" | "filterRows" | "writeValues" | "formatCells"
  | "sortData"  | "formulaCalc" | "createChart" | "customScript";

interface StepConfig {
  // readData
  sheet?: string; range?: string;
  // filterRows
  column?: string; condition?: string; value?: string;
  // writeValues
  targetCell?: string; writeValue?: string;
  // formatCells
  formatRange?: string; boldHeader?: boolean; fillColor?: string;
  // sortData
  sortColumn?: string; sortOrder?: "asc" | "desc";
  // formulaCalc
  formulaCell?: string; formula?: string;
  // createChart
  chartType?: string; chartRange?: string;
  // customScript
  code?: string;
  // description for AI
  aiDescription?: string;
}

interface Step {
  id: string;
  type: StepType;
  label: string;
  config: StepConfig;
  expanded: boolean;
  status?: "pending" | "running" | "done" | "error";
  output?: string;
}

interface StepDef {
  label: string;
  icon: React.ElementType;
  color: string;
  desc: string;
  fields: FieldDef[];
}

interface FieldDef {
  key: keyof StepConfig;
  label: string;
  placeholder: string;
  type?: "text" | "select" | "textarea" | "toggle";
  options?: { value: string; label: string }[];
}

// ─── Step definitions ────────────────────────────────────────────────────────

const STEP_DEFS: Record<StepType, StepDef> = {
  readData: {
    label: "Read Data", icon: Database, color: "#3b82f6", desc: "Read cells from a sheet",
    fields: [
      { key: "sheet", label: "Sheet Name", placeholder: "Sheet1" },
      { key: "range", label: "Cell Range", placeholder: "A1:D100  (leave empty for used range)" },
    ],
  },
  filterRows: {
    label: "Filter Rows", icon: Filter, color: "#f59e0b", desc: "Keep rows matching a condition",
    fields: [
      { key: "sheet",     label: "Sheet Name",   placeholder: "Sheet1" },
      { key: "column",    label: "Column Letter", placeholder: "B" },
      { key: "condition", label: "Condition",     placeholder: "> 100  or  == 'Active'  or  contains 'John'" },
      { key: "value",     label: "Compare Value", placeholder: "100" },
    ],
  },
  writeValues: {
    label: "Write Values", icon: PenLine, color: "#7c3aed", desc: "Write a value to a cell or range",
    fields: [
      { key: "sheet",      label: "Sheet Name",    placeholder: "Sheet1" },
      { key: "targetCell", label: "Target Cell",   placeholder: "A1  or  A1:C5" },
      { key: "writeValue", label: "Value to Write", placeholder: "Total  or  =SUM(B2:B100)" },
    ],
  },
  formatCells: {
    label: "Format Cells", icon: Palette, color: "#ec4899", desc: "Apply formatting to a range",
    fields: [
      { key: "sheet",       label: "Sheet Name",    placeholder: "Sheet1" },
      { key: "formatRange", label: "Range",         placeholder: "A1:Z1" },
      { key: "fillColor",   label: "Fill Color (hex)", placeholder: "#4F81BD" },
      { key: "boldHeader",  label: "Bold",          placeholder: "", type: "toggle" },
    ],
  },
  sortData: {
    label: "Sort Data", icon: ArrowUpDown, color: "#8b5cf6", desc: "Sort rows by a column",
    fields: [
      { key: "sheet",      label: "Sheet Name",    placeholder: "Sheet1" },
      { key: "sortColumn", label: "Sort Column",   placeholder: "B" },
      { key: "sortOrder",  label: "Order",         placeholder: "", type: "select", options: [{ value: "asc", label: "Ascending" }, { value: "desc", label: "Descending" }] },
    ],
  },
  formulaCalc: {
    label: "Formula", icon: Calculator, color: "#10b981", desc: "Insert a formula into a cell",
    fields: [
      { key: "sheet",       label: "Sheet Name",  placeholder: "Sheet1" },
      { key: "formulaCell", label: "Target Cell", placeholder: "E2" },
      { key: "formula",     label: "Formula",     placeholder: "=SUM(B2:B100)" },
    ],
  },
  createChart: {
    label: "Create Chart", icon: BarChart3, color: "#f97316", desc: "Insert a chart from data",
    fields: [
      { key: "sheet",      label: "Sheet Name",  placeholder: "Sheet1" },
      { key: "chartRange", label: "Data Range",  placeholder: "A1:B20" },
      { key: "chartType",  label: "Chart Type",  placeholder: "", type: "select", options: [
        { value: "ColumnClustered", label: "Column" },
        { value: "BarClustered",    label: "Bar"    },
        { value: "Line",            label: "Line"   },
        { value: "Pie",             label: "Pie"    },
      ]},
    ],
  },
  customScript: {
    label: "Custom Script", icon: Code2, color: "#a78bfa", desc: "Write any TypeScript code",
    fields: [
      { key: "aiDescription", label: "Describe what this step should do (AI will write it)", placeholder: "e.g. Highlight every cell in column C that is greater than the average" },
      { key: "code",          label: "TypeScript Code (auto-filled by AI or write manually)", placeholder: "// code will appear here after AI generates it", type: "textarea" },
    ],
  },
};

const STEP_ORDER: StepType[] = ["readData","filterRows","writeValues","formatCells","sortData","formulaCalc","createChart","customScript"];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function col2num(col: string): number {
  return col.trim().toUpperCase().split("").reduce((acc, ch) => acc * 26 + ch.charCodeAt(0) - 64, 0);
}

// Build a single combined Office Script from all steps
function buildScript(steps: Step[]): string {
  const parts: string[] = [];

  for (const step of steps) {
    const c = step.config;
    const sheet = c.sheet || "Sheet1";

    if (step.type === "readData") {
      const range = c.range ? `sheet.getRange("${c.range}")` : "sheet.getUsedRange()";
      parts.push(`
  // ── ${step.label} ──────────────────────────────
  {
    console.log("▶ ${step.label}");
    const sheet = workbook.getWorksheet("${sheet}") ?? workbook.getActiveWorksheet();
    const range = ${range};
    const values = range.getValues();
    console.log("  Rows: " + range.getRowCount() + "  Cols: " + range.getColumnCount());
    console.log("  First cell: " + values[0][0]);
  }`);
    }

    else if (step.type === "filterRows") {
      const col = col2num(c.column || "A");
      const cond = c.condition || "> 0";
      const val = c.value || "0";
      parts.push(`
  // ── ${step.label} ──────────────────────────────
  {
    console.log("▶ ${step.label}: column ${c.column || "A"} ${cond}");
    const sheet = workbook.getWorksheet("${sheet}") ?? workbook.getActiveWorksheet();
    const usedRange = sheet.getUsedRange();
    const values = usedRange.getValues();
    let kept = 0, removed = 0;
    for (let r = values.length - 1; r >= 1; r--) {
      const cellVal = values[r][${col - 1}];
      const numVal = Number(cellVal);
      const strVal = String(cellVal ?? "").toLowerCase();
      let keep = true;
      if ("${cond}".includes(">"))  keep = numVal > ${isNaN(Number(val)) ? 0 : Number(val)};
      else if ("${cond}".includes("<")) keep = numVal < ${isNaN(Number(val)) ? 0 : Number(val)};
      else if ("${cond}".includes("==")) keep = strVal === "${val}".toLowerCase();
      else if ("${cond}".toLowerCase().includes("contains")) keep = strVal.includes("${val}".toLowerCase());
      if (!keep) { removed++; } else { kept++; }
    }
    console.log("  Kept: " + kept + "  Would remove: " + removed + " rows");
  }`);
    }

    else if (step.type === "writeValues") {
      parts.push(`
  // ── ${step.label} ──────────────────────────────
  {
    console.log("▶ ${step.label}: writing to ${c.targetCell || "A1"}");
    const sheet = workbook.getWorksheet("${sheet}") ?? workbook.getActiveWorksheet();
    const range = sheet.getRange("${c.targetCell || "A1"}");
    range.setValue(${isNaN(Number(c.writeValue)) ? `"${c.writeValue || ""}"` : c.writeValue});
    console.log("  Written: ${c.writeValue || ""} → ${c.targetCell || "A1"}");
  }`);
    }

    else if (step.type === "formatCells") {
      const color = (c.fillColor || "#4F81BD").replace("#", "");
      parts.push(`
  // ── ${step.label} ──────────────────────────────
  {
    console.log("▶ ${step.label}: range ${c.formatRange || "A1"}");
    const sheet = workbook.getWorksheet("${sheet}") ?? workbook.getActiveWorksheet();
    const range = sheet.getRange("${c.formatRange || "A1"}");
    const fmt = range.getFormat();
    ${c.fillColor ? `fmt.getFill().setColor("#${color}");` : ""}
    ${c.boldHeader ? `fmt.getFont().setBold(true);` : ""}
    console.log("  Formatted: ${c.formatRange || "A1"}  fill:${c.fillColor || "none"}  bold:${c.boldHeader ? "yes" : "no"}");
  }`);
    }

    else if (step.type === "sortData") {
      const col = col2num(c.sortColumn || "A");
      parts.push(`
  // ── ${step.label} ──────────────────────────────
  {
    console.log("▶ ${step.label}: column ${c.sortColumn || "A"} ${c.sortOrder || "asc"}");
    const sheet = workbook.getWorksheet("${sheet}") ?? workbook.getActiveWorksheet();
    const range = sheet.getUsedRange();
    range.sort([{ key: ${col - 1}, ascending: ${c.sortOrder !== "desc"} }]);
    console.log("  Sorted successfully");
  }`);
    }

    else if (step.type === "formulaCalc") {
      parts.push(`
  // ── ${step.label} ──────────────────────────────
  {
    console.log("▶ ${step.label}: ${c.formula || ""} → ${c.formulaCell || "A1"}");
    const sheet = workbook.getWorksheet("${sheet}") ?? workbook.getActiveWorksheet();
    const cell = sheet.getRange("${c.formulaCell || "A1"}");
    cell.setFormula("${c.formula || "=SUM(A1:A10)"}");
    console.log("  Formula inserted");
  }`);
    }

    else if (step.type === "createChart") {
      parts.push(`
  // ── ${step.label} ──────────────────────────────
  {
    console.log("▶ ${step.label}: ${c.chartType || "ColumnClustered"} from ${c.chartRange || "A1:B10"}");
    const sheet = workbook.getWorksheet("${sheet}") ?? workbook.getActiveWorksheet();
    const dataRange = sheet.getRange("${c.chartRange || "A1:B10"}");
    sheet.addChart("${c.chartType || "ColumnClustered"}" as ExcelScript.ChartType, dataRange);
    console.log("  Chart created");
  }`);
    }

    else if (step.type === "customScript") {
      const code = (c.code || "// custom code here").trim();
      parts.push(`
  // ── ${step.label} ──────────────────────────────
  {
    console.log("▶ ${step.label}");
    ${code}
    console.log("  Done");
  }`);
    }
  }

  return `async function main(workbook: ExcelScript.Workbook) {
  console.log("🚀 Flow started: ${new Date().toLocaleTimeString()}");
${parts.join("\n")}
  console.log("✅ Flow completed");
}`;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function FlowPage() {
  const [steps,       setSteps]       = useState<Step[]>([]);
  const [flowTitle,   setFlowTitle]   = useState("Untitled Flow");
  const [filePath,    setFilePath]    = useState("");
  const [running,     setRunning]     = useState(false);
  const [saving,      setSaving]      = useState(false);
  const [generating,  setGenerating]  = useState<string | null>(null); // step id
  const [results,     setResults]     = useState<{ success: boolean; output: string[]; errors: string[]; executionTime: number } | null>(null);
  const [generatedScript, setGeneratedScript] = useState("");
  const [copied,      setCopied]      = useState(false);
  const [showAddMenu, setShowAddMenu] = useState(false);

  // ── Step management ──────────────────────────────────────────────────────

  const addStep = (type: StepType) => {
    const def = STEP_DEFS[type];
    setSteps(s => [...s, {
      id: generateId(), type, label: def.label,
      config: {}, expanded: true, status: "pending",
    }]);
    setShowAddMenu(false);
  };

  const removeStep = (id: string) => setSteps(s => s.filter(x => x.id !== id));

  const toggleExpand = (id: string) => setSteps(s => s.map(x => x.id === id ? { ...x, expanded: !x.expanded } : x));

  const updateConfig = (id: string, key: keyof StepConfig, value: string | boolean) => {
    setSteps(s => s.map(x => x.id === id ? { ...x, config: { ...x.config, [key]: value } } : x));
  };

  const moveStep = (id: string, dir: -1 | 1) => {
    setSteps(s => {
      const idx = s.findIndex(x => x.id === id);
      if (idx + dir < 0 || idx + dir >= s.length) return s;
      const copy = [...s];
      [copy[idx], copy[idx + dir]] = [copy[idx + dir], copy[idx]];
      return copy;
    });
  };

  // ── AI generate for custom step ──────────────────────────────────────────

  const aiGenerateStep = async (id: string) => {
    const step = steps.find(s => s.id === id);
    if (!step) return;
    const desc = step.config.aiDescription;
    if (!desc) { alert("Fill in the description first"); return; }
    setGenerating(id);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: desc, history: [] }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      // Extract just the body of main()
      const code = data.code ?? "";
      const inner = code.replace(/async function main\(workbook[^)]*\)\s*\{/, "").replace(/\}$/, "").trim();
      updateConfig(id, "code", inner || code);
    } catch (err) {
      alert(err instanceof Error ? err.message : "AI failed");
    } finally {
      setGenerating(null);
    }
  };

  // ── Run flow ─────────────────────────────────────────────────────────────

  const runFlow = async () => {
    if (steps.length === 0) { alert("Add at least one step"); return; }
    setRunning(true);
    setResults(null);
    setGeneratedScript("");

    // Build combined script
    const script = buildScript(steps);
    setGeneratedScript(script);

    // Mark all as running
    setSteps(s => s.map(x => ({ ...x, status: "running" })));

    try {
      // If filePath given, we need to tell the API to use it
      // We pass it as a local path hint; the API will read it via fs
      const body: Record<string, string> = { code: script };
      if (filePath.trim()) body.localPath = filePath.trim();

      const res  = await fetch("/api/run-flow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setResults(data);
      setSteps(s => s.map(x => ({ ...x, status: data.success ? "done" : "error" })));
    } catch (err) {
      setResults({ success: false, output: [], errors: [String(err)], executionTime: 0 });
      setSteps(s => s.map(x => ({ ...x, status: "error" })));
    } finally {
      setRunning(false);
    }
  };

  // ── Save flow ─────────────────────────────────────────────────────────────

  const saveFlow = async () => {
    setSaving(true);
    try {
      await fetch("/api/flows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: flowTitle,
          nodes: steps.map(s => ({ id: s.id, type: s.type, position: { x: 0, y: 0 }, data: { label: s.label, config: s.config } })),
          edges: [],
        }),
      });
    } finally { setSaving(false); }
  };

  const copyScript = async () => {
    if (!generatedScript) return;
    await navigator.clipboard.writeText(generatedScript);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  // ── Render ────────────────────────────────────────────────────────────────

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "8px 11px",
    background: "#0a0a0f", border: "1px solid #2a2a3d", borderRadius: 7,
    color: "#f1f0ff", fontSize: 12, outline: "none", boxSizing: "border-box",
    fontFamily: "inherit",
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#0a0a0f", overflow: "hidden" }}>

      {/* ── LEFT: Flow canvas ──────────────────────────────────────────────── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

        {/* Top bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 20px", borderBottom: "1px solid #1e1e2e", background: "#0d0d14", flexShrink: 0 }}>
          <input
            value={flowTitle}
            onChange={e => setFlowTitle(e.target.value)}
            style={{ background: "transparent", border: "none", outline: "none", color: "#f1f0ff", fontSize: 16, fontWeight: 700, minWidth: 0, flex: 1 }}
          />
          <div style={{ fontSize: 12, color: "#4b5563" }}>{steps.length} step{steps.length !== 1 ? "s" : ""}</div>

          {/* File path input */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#111118", border: "1px solid #2a2a3d", borderRadius: 9, padding: "6px 12px", flex: 2, maxWidth: 420 }}>
            <FolderOpen size={14} color="#6b7280" style={{ flexShrink: 0 }} />
            <input
              value={filePath}
              onChange={e => setFilePath(e.target.value)}
              placeholder="/Users/you/Desktop/data.xlsx  (optional — leave blank for sample data)"
              style={{ background: "transparent", border: "none", outline: "none", color: "#f1f0ff", fontSize: 12, minWidth: 0, flex: 1, fontFamily: "monospace" }}
            />
          </div>

          <button onClick={saveFlow} disabled={saving} style={{
            display: "flex", alignItems: "center", gap: 6, padding: "8px 15px", borderRadius: 8,
            background: "#16161f", border: "1px solid #2a2a3d", color: "#9ca3af", fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}>
            <Save size={13} /> {saving ? "Saving…" : "Save"}
          </button>

          <button onClick={runFlow} disabled={running || steps.length === 0} style={{
            display: "flex", alignItems: "center", gap: 7, padding: "8px 18px", borderRadius: 8, border: "none",
            background: running || steps.length === 0 ? "#1e1e2e" : "linear-gradient(135deg,#7c3aed,#6d28d9)",
            color: running || steps.length === 0 ? "#4b5563" : "#fff", fontSize: 13, fontWeight: 700, cursor: running || steps.length === 0 ? "not-allowed" : "pointer",
            boxShadow: running || steps.length === 0 ? "none" : "0 4px 16px rgba(124,58,237,.4)",
          }}>
            {running ? <div className="spinner" style={{ width: 14, height: 14 }} /> : <Play size={14} />}
            {running ? "Running…" : "Run Flow"}
          </button>
        </div>

        {/* Steps */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 24px 100px" }}>

          {/* Empty state */}
          {steps.length === 0 && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 0", gap: 16, textAlign: "center" }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: "rgba(124,58,237,.1)", border: "1px solid rgba(124,58,237,.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Zap size={28} color="#7c3aed" />
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#f1f0ff", marginBottom: 8 }}>Build your automation flow</div>
                <div style={{ fontSize: 13, color: "#6b7280", maxWidth: 380, lineHeight: 1.6 }}>
                  Add steps below to define what happens to your Excel file — read, filter, format, calculate and more.
                </div>
              </div>
            </div>
          )}

          {/* Step list */}
          {steps.map((step, idx) => {
            const def  = STEP_DEFS[step.type];
            const Icon = def.icon;
            const statusColor = step.status === "done" ? "#10b981" : step.status === "error" ? "#ef4444" : step.status === "running" ? "#f59e0b" : "#4b5563";

            return (
              <div key={step.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 0 }}>
                {/* Step card */}
                <div style={{
                  width: "100%", maxWidth: 720,
                  background: "#111118", border: `1px solid ${step.expanded ? def.color + "40" : "#1e1e2e"}`,
                  borderRadius: 14, overflow: "hidden",
                  transition: "border-color .2s, box-shadow .2s",
                  boxShadow: step.expanded ? `0 0 0 1px ${def.color}20, 0 4px 20px rgba(0,0,0,.3)` : "0 2px 8px rgba(0,0,0,.2)",
                }}>
                  {/* Step header */}
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", cursor: "pointer", userSelect: "none" }}
                    onClick={() => toggleExpand(step.id)}
                  >
                    {/* Status dot */}
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: statusColor, flexShrink: 0, boxShadow: `0 0 6px ${statusColor}` }} />

                    {/* Step number */}
                    <div style={{ width: 24, height: 24, borderRadius: 6, background: `${def.color}18`, border: `1px solid ${def.color}30`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: def.color }}>{idx + 1}</span>
                    </div>

                    {/* Icon + label */}
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: `${def.color}15`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon size={14} color={def.color} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: "#f1f0ff" }}>{step.label}</div>
                      <div style={{ fontSize: 11, color: "#6b7280" }}>{def.desc}</div>
                    </div>

                    {/* Move buttons */}
                    <div style={{ display: "flex", gap: 3 }} onClick={e => e.stopPropagation()}>
                      <button onClick={() => moveStep(step.id, -1)} disabled={idx === 0} style={{ background: "none", border: "1px solid #2a2a3d", borderRadius: 5, padding: "3px 6px", color: idx === 0 ? "#2a2a3d" : "#6b7280", cursor: idx === 0 ? "not-allowed" : "pointer" }}>
                        <ChevronUp size={12} />
                      </button>
                      <button onClick={() => moveStep(step.id, 1)} disabled={idx === steps.length - 1} style={{ background: "none", border: "1px solid #2a2a3d", borderRadius: 5, padding: "3px 6px", color: idx === steps.length - 1 ? "#2a2a3d" : "#6b7280", cursor: idx === steps.length - 1 ? "not-allowed" : "pointer" }}>
                        <ChevronDown size={12} />
                      </button>
                    </div>

                    {/* Delete */}
                    <button onClick={e => { e.stopPropagation(); removeStep(step.id); }} style={{ background: "rgba(239,68,68,.1)", border: "1px solid rgba(239,68,68,.2)", borderRadius: 6, padding: "5px 8px", color: "#ef4444", cursor: "pointer" }}>
                      <Trash2 size={12} />
                    </button>

                    {step.expanded ? <ChevronUp size={15} color="#6b7280" /> : <ChevronDown size={15} color="#6b7280" />}
                  </div>

                  {/* Step config fields */}
                  {step.expanded && (
                    <div style={{ padding: "0 16px 16px", borderTop: "1px solid #1a1a24" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}>
                        {def.fields.map(field => (
                          <div key={field.key} style={{ gridColumn: field.type === "textarea" ? "1 / -1" : "auto" }}>
                            <label style={{ display: "block", fontSize: 10, fontWeight: 700, color: "#6b7280", letterSpacing: ".5px", textTransform: "uppercase", marginBottom: 5 }}>
                              {field.label}
                            </label>

                            {field.type === "select" ? (
                              <select
                                value={(step.config[field.key] as string) || ""}
                                onChange={e => updateConfig(step.id, field.key, e.target.value)}
                                style={{ ...inputStyle }}
                              >
                                <option value="">Select…</option>
                                {field.options?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                              </select>
                            ) : field.type === "toggle" ? (
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <button
                                  onClick={() => updateConfig(step.id, field.key, !step.config[field.key])}
                                  style={{
                                    width: 42, height: 24, borderRadius: 12, border: "none", cursor: "pointer",
                                    background: step.config[field.key] ? def.color : "#2a2a3d",
                                    position: "relative", transition: "background .2s",
                                  }}
                                >
                                  <div style={{
                                    width: 18, height: 18, borderRadius: "50%", background: "#fff",
                                    position: "absolute", top: 3,
                                    left: step.config[field.key] ? 21 : 3,
                                    transition: "left .2s",
                                  }} />
                                </button>
                                <span style={{ fontSize: 12, color: "#9ca3af" }}>{step.config[field.key] ? "On" : "Off"}</span>
                              </div>
                            ) : field.type === "textarea" ? (
                              <>
                                <textarea
                                  value={(step.config[field.key] as string) || ""}
                                  onChange={e => updateConfig(step.id, field.key, e.target.value)}
                                  placeholder={field.placeholder}
                                  rows={field.key === "code" ? 6 : 2}
                                  style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6, fontFamily: field.key === "code" ? "'JetBrains Mono',monospace" : "inherit", fontSize: 12 }}
                                  onFocus={e => { e.currentTarget.style.borderColor = def.color; }}
                                  onBlur={e => { e.currentTarget.style.borderColor = "#2a2a3d"; }}
                                />
                                {field.key === "aiDescription" && (
                                  <button
                                    onClick={() => aiGenerateStep(step.id)}
                                    disabled={generating === step.id || !step.config.aiDescription}
                                    style={{
                                      marginTop: 6, display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 7, border: "none",
                                      background: generating === step.id ? "#1e1e2e" : "linear-gradient(135deg,#7c3aed,#6d28d9)",
                                      color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer",
                                    }}
                                  >
                                    {generating === step.id ? <div className="spinner" style={{ width: 12, height: 12 }} /> : <Wand2 size={12} />}
                                    {generating === step.id ? "Generating…" : "Generate with AI"}
                                  </button>
                                )}
                              </>
                            ) : (
                              <input
                                type="text"
                                value={(step.config[field.key] as string) || ""}
                                onChange={e => updateConfig(step.id, field.key, e.target.value)}
                                placeholder={field.placeholder}
                                style={inputStyle}
                                onFocus={e => { e.currentTarget.style.borderColor = def.color; }}
                                onBlur={e => { e.currentTarget.style.borderColor = "#2a2a3d"; }}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Arrow between steps */}
                {idx < steps.length - 1 && (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "4px 0", gap: 0 }}>
                    <div style={{ width: 2, height: 10, background: "#2a2a3d" }} />
                    <ArrowDown size={14} color="#4b5563" />
                    <div style={{ width: 2, height: 10, background: "#2a2a3d" }} />
                  </div>
                )}
              </div>
            );
          })}

          {/* Add step button */}
          <div style={{ display: "flex", justifyContent: "center", marginTop: steps.length > 0 ? 20 : 0, position: "relative" }}>
            <button
              onClick={() => setShowAddMenu(v => !v)}
              style={{
                display: "flex", alignItems: "center", gap: 8, padding: "10px 24px", borderRadius: 10,
                background: showAddMenu ? "rgba(124,58,237,.15)" : "#111118",
                border: `1px dashed ${showAddMenu ? "#7c3aed" : "#2a2a3d"}`,
                color: showAddMenu ? "#a78bfa" : "#6b7280", fontSize: 13, fontWeight: 600, cursor: "pointer",
                transition: "all .2s",
              }}
            >
              <Plus size={15} /> Add Step
            </button>

            {showAddMenu && (
              <div style={{
                position: "absolute", top: "calc(100% + 10px)", zIndex: 50,
                background: "#111118", border: "1px solid #2a2a3d", borderRadius: 14,
                padding: "10px", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6,
                boxShadow: "0 16px 48px rgba(0,0,0,.6)", minWidth: 560,
              }}>
                {STEP_ORDER.map(type => {
                  const def = STEP_DEFS[type];
                  const Icon = def.icon;
                  return (
                    <button key={type} onClick={() => addStep(type)} style={{
                      display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                      padding: "14px 10px", borderRadius: 10,
                      background: "#16161f", border: `1px solid ${def.color}25`, cursor: "pointer",
                      transition: "all .15s",
                    }}
                    onMouseEnter={e => { const el = e.currentTarget; el.style.background = `${def.color}12`; el.style.borderColor = `${def.color}50`; }}
                    onMouseLeave={e => { const el = e.currentTarget; el.style.background = "#16161f"; el.style.borderColor = `${def.color}25`; }}
                    >
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: `${def.color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <Icon size={16} color={def.color} />
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#e2e8f0", textAlign: "center" }}>{def.label}</div>
                      <div style={{ fontSize: 10, color: "#6b7280", textAlign: "center", lineHeight: 1.4 }}>{def.desc}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── RIGHT: Results panel ───────────────────────────────────────────── */}
      <div style={{ width: 380, borderLeft: "1px solid #1e1e2e", display: "flex", flexDirection: "column", background: "#0d0d14", flexShrink: 0 }}>

        {/* Panel header */}
        <div style={{ padding: "16px 18px", borderBottom: "1px solid #1e1e2e" }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: "#f1f0ff", marginBottom: 4 }}>Run Results</div>
          <div style={{ fontSize: 11, color: "#4b5563" }}>Output appears here after you run the flow</div>
        </div>

        {/* File info */}
        <div style={{ padding: "12px 18px", borderBottom: "1px solid #1e1e2e", background: "#111118" }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: "#4b5563", letterSpacing: ".8px", textTransform: "uppercase", marginBottom: 7 }}>Target File</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <FileSpreadsheet size={15} color={filePath ? "#10b981" : "#4b5563"} />
            <span style={{ fontSize: 12, color: filePath ? "#10b981" : "#6b7280", fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {filePath || "No file — will use sample data"}
            </span>
          </div>
        </div>

        {/* Results */}
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 18px" }}>
          {!results ? (
            <div style={{ textAlign: "center", padding: "48px 0", color: "#374151" }}>
              <Play size={32} color="#2a2a3d" style={{ margin: "0 auto 12px" }} />
              <div style={{ fontSize: 13 }}>Run the flow to see results</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {/* Status banner */}
              <div style={{
                display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 9,
                background: results.success ? "rgba(16,185,129,.08)" : "rgba(239,68,68,.08)",
                border: `1px solid ${results.success ? "rgba(16,185,129,.25)" : "rgba(239,68,68,.25)"}`,
                color: results.success ? "#10b981" : "#ef4444", fontWeight: 700, fontSize: 13,
              }}>
                {results.success ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                {results.success ? "Flow completed!" : "Flow failed"}
                <span style={{ marginLeft: "auto", fontWeight: 400, color: "#6b7280", fontSize: 11 }}>{results.executionTime}ms</span>
              </div>

              {/* Errors */}
              {results.errors.map((e, i) => (
                <div key={i} style={{ padding: "9px 12px", background: "rgba(239,68,68,.06)", border: "1px solid rgba(239,68,68,.2)", borderRadius: 8 }}>
                  <code style={{ fontSize: 11, color: "#fca5a5", lineHeight: 1.5, display: "block" }}>{e}</code>
                </div>
              ))}

              {/* Output log */}
              <div style={{ background: "#0a0a0f", border: "1px solid #1e1e2e", borderRadius: 10, overflow: "hidden" }}>
                <div style={{ padding: "7px 12px", background: "#111118", borderBottom: "1px solid #1e1e2e", fontSize: 10, color: "#4b5563", fontWeight: 700, letterSpacing: ".5px", textTransform: "uppercase" }}>
                  Console Output
                </div>
                {results.output.map((line, i) => (
                  <div key={i} style={{ padding: "4px 12px", fontSize: 11, color: line.includes("✅") ? "#10b981" : line.includes("❌") || line.includes("Error") ? "#ef4444" : line.includes("▶") ? "#a78bfa" : "#9ca3af", fontFamily: "monospace", lineHeight: 1.7, borderBottom: "1px solid #0f0f18" }}>
                    {line}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Generated script preview */}
        {generatedScript && (
          <div style={{ borderTop: "1px solid #1e1e2e", flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", background: "#111118" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <Code2 size={13} color="#7c3aed" />
                <span style={{ fontSize: 12, fontWeight: 700, color: "#f1f0ff" }}>Generated Script</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={copyScript} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 6, background: "transparent", border: "1px solid #2a2a3d", color: copied ? "#10b981" : "#6b7280", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>
                  {copied ? <Check size={11} /> : <Copy size={11} />} {copied ? "Copied!" : "Copy"}
                </button>
                <button onClick={() => { localStorage.setItem("sf_editor_code", generatedScript); window.open("/editor","_blank"); }} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", borderRadius: 6, background: "rgba(124,58,237,.12)", border: "1px solid rgba(124,58,237,.25)", color: "#a78bfa", fontSize: 11, cursor: "pointer", fontWeight: 600 }}>
                  <Code2 size={11} /> Edit
                </button>
              </div>
            </div>
            <pre style={{ maxHeight: 180, overflowY: "auto", padding: "12px 16px", fontSize: 10, color: "#9ca3af", fontFamily: "monospace", lineHeight: 1.6, margin: 0 }}>
              {generatedScript}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
