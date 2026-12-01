import fs from "fs";
import path from "path";
import { Script, Flow } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const SCRIPTS_FILE = path.join(DATA_DIR, "scripts.json");
const FLOWS_FILE = path.join(DATA_DIR, "flows.json");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(SCRIPTS_FILE)) fs.writeFileSync(SCRIPTS_FILE, "[]");
  if (!fs.existsSync(FLOWS_FILE)) fs.writeFileSync(FLOWS_FILE, "[]");
}

// Scripts
export function getScripts(): Script[] {
  ensureDirs();
  const raw = fs.readFileSync(SCRIPTS_FILE, "utf-8");
  return JSON.parse(raw);
}

export function saveScript(script: Script): Script {
  ensureDirs();
  const scripts = getScripts();
  const index = scripts.findIndex((s) => s.id === script.id);
  if (index >= 0) {
    scripts[index] = { ...script, updatedAt: new Date().toISOString() };
  } else {
    scripts.unshift({ ...script, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  }
  fs.writeFileSync(SCRIPTS_FILE, JSON.stringify(scripts, null, 2));
  return script;
}

export function deleteScript(id: string): void {
  ensureDirs();
  const scripts = getScripts().filter((s) => s.id !== id);
  fs.writeFileSync(SCRIPTS_FILE, JSON.stringify(scripts, null, 2));
}

export function getScriptById(id: string): Script | null {
  return getScripts().find((s) => s.id === id) ?? null;
}

// Flows
export function getFlows(): Flow[] {
  ensureDirs();
  const raw = fs.readFileSync(FLOWS_FILE, "utf-8");
  return JSON.parse(raw);
}

export function saveFlow(flow: Flow): Flow {
  ensureDirs();
  const flows = getFlows();
  const index = flows.findIndex((f) => f.id === flow.id);
  if (index >= 0) {
    flows[index] = { ...flow, updatedAt: new Date().toISOString() };
  } else {
    flows.unshift({ ...flow, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  }
  fs.writeFileSync(FLOWS_FILE, JSON.stringify(flows, null, 2));
  return flow;
}

export function deleteFlow(id: string): void {
  ensureDirs();
  const flows = getFlows().filter((f) => f.id !== id);
  fs.writeFileSync(FLOWS_FILE, JSON.stringify(flows, null, 2));
}

export function getFlowById(id: string): Flow | null {
  return getFlows().find((f) => f.id === id) ?? null;
}

export function getUploadsDir(): string {
  ensureDirs();
  return UPLOADS_DIR;
}
