export interface Script {
  id: string;
  title: string;
  description: string;
  code: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  flowId?: string;
}

export interface Flow {
  id: string;
  title: string;
  description: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  createdAt: string;
  updatedAt: string;
}

export interface FlowNode {
  id: string;
  type: FlowNodeType;
  position: { x: number; y: number };
  data: FlowNodeData;
}

export interface FlowEdge {
  id: string;
  source: string;
  target: string;
  animated?: boolean;
}

export type FlowNodeType =
  | "readData"
  | "filterRows"
  | "writeValues"
  | "formatCells"
  | "sortData"
  | "formulaCalc"
  | "createChart"
  | "sendEmail"
  | "customScript"
  | "startNode"
  | "endNode";

export interface FlowNodeData {
  label: string;
  description?: string;
  config?: Record<string, string | number | boolean>;
  code?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  code?: string;
  timestamp: string;
}

export interface TestResult {
  success: boolean;
  output: string[];
  errors: string[];
  cellChanges: CellChange[];
  executionTime: number;
  modifiedFilePath?: string;
}

export interface CellChange {
  sheet: string;
  cell: string;
  oldValue: string | number | boolean | null;
  newValue: string | number | boolean | null;
}

export interface WorkbookData {
  sheets: SheetData[];
}

export interface SheetData {
  name: string;
  rows: (string | number | boolean | null)[][];
  headers: string[];
}
