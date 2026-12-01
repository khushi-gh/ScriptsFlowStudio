import { GoogleGenAI } from "@google/genai";

const SYSTEM_PROMPT = `You are a friendly AI assistant inside ScriptFlow Studio, a tool for generating Microsoft Office Scripts.

If the user sends a greeting, casual message, or question that is NOT about Excel automation, respond naturally in plain text — do NOT generate any code.

Only generate an Office Script when the user clearly asks you to automate something in Excel (e.g. "sort column A", "highlight duplicates", "calculate totals").

When generating Office Scripts:
- The main function MUST be: async function main(workbook: ExcelScript.Workbook)
- Use ExcelScript namespace for all Excel operations
- Common APIs:
  - workbook.getActiveWorksheet() → ExcelScript.Worksheet
  - sheet.getRange("A1:B10") → ExcelScript.Range
  - range.getValues() → (string | number | boolean)[][]
  - range.setValues(values) → void
  - range.getFormat().getFill().setColor("#FF0000")
  - range.getFormat().getFont().setBold(true)
  - sheet.getUsedRange() → ExcelScript.Range
- Add helpful console.log() statements
- Handle edge cases (empty cells etc.)
- Add comments explaining each section

When generating a script, respond with ONLY the TypeScript code block using markdown code fences with typescript. No explanation before or after.
When NOT generating a script, respond in plain conversational text.`;

function getApiKey(): string {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === "your_gemini_api_key_here") {
    throw new Error("GEMINI_API_KEY is not set in .env.local");
  }
  return key;
}

type Message = { role: string; content: string };

async function callGemini(model: string, prompt: string, history: Message[] = []): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });

  const contents = [
    ...history.map(m => ({
      role: (m.role === "assistant" ? "model" : "user") as "user" | "model",
      parts: [{ text: m.content }],
    })),
    { role: "user" as const, parts: [{ text: prompt }] },
  ];

  const res = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.3,
      maxOutputTokens: 4096,
    },
  });

  return res.text ?? "";
}

function extractCode(text: string): { code: string; explanation: string } {
  const match = text.match(/```(?:typescript|ts)?\n([\s\S]*?)```/);
  const code  = match ? match[1].trim() : text.trim();
  const explanation = text.replace(/```(?:typescript|ts)?\n[\s\S]*?```/g, "").trim();
  return { code, explanation };
}

export async function generateScript(model: string, prompt: string, history: Message[] = []) {
  const text = await callGemini(model, prompt, history);
  return extractCode(text);
}

export async function improveScript(model: string, code: string, instruction: string) {
  const prompt = `Here is an existing Office Script:\n\`\`\`typescript\n${code}\n\`\`\`\n\nInstruction: ${instruction}\n\nReturn the improved TypeScript code block only.`;
  const text = await callGemini(model, prompt);
  return extractCode(text).code;
}

export async function generateFlowScript(model: string, description: string) {
  const prompt = `Convert this flow into a single Office Script TypeScript function:\n\n${description}\n\nReturn only the TypeScript code block.`;
  const text = await callGemini(model, prompt);
  return extractCode(text).code;
}
