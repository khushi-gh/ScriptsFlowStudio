import { GoogleGenAI } from "@google/genai";

const SYSTEM_PROMPT = `You are an expert Microsoft Office Scripts developer. Office Scripts use TypeScript and run inside Excel.

Key rules:
- The main function MUST be: async function main(workbook: ExcelScript.Workbook)
- Use ExcelScript namespace for all Excel operations
- Common APIs:
  - workbook.getActiveWorksheet() → ExcelScript.Worksheet
  - sheet.getRange("A1:B10") → ExcelScript.Range
  - range.getValues() → (string | number | boolean)[][]
  - range.setValues(values) → void
  - range.getFormat() → ExcelScript.RangeFormat
  - format.getFill().setColor("#FF0000") → void
  - format.getFont().setBold(true) → void
  - sheet.getUsedRange() → ExcelScript.Range
  - range.getRowCount(), range.getColumnCount()

When generating scripts:
1. Add helpful console.log() statements so users can see progress
2. Handle edge cases (empty cells, etc.)
3. Add comments explaining what each section does
4. Keep code clean and readable

Respond with ONLY the TypeScript code block, no explanation before or after. Use markdown code fences with typescript.`;

export async function generateScript(
  apiKey: string,
  prompt: string,
  conversationHistory: { role: string; content: string }[] = []
): Promise<{ code: string; explanation: string }> {
  const ai = new GoogleGenAI({ apiKey });

  const messages = [
    ...conversationHistory.map((m) => ({
      role: m.role as "user" | "model",
      parts: [{ text: m.content }],
    })),
    {
      role: "user" as const,
      parts: [{ text: prompt }],
    },
  ];

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: messages,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.3,
      maxOutputTokens: 4096,
    },
  });

  const text = response.text ?? "";

  // Extract code block
  const codeMatch = text.match(/```(?:typescript|ts)?\n([\s\S]*?)```/);
  const code = codeMatch ? codeMatch[1].trim() : text.trim();

  // Get explanation (text outside code block)
  const explanation = text.replace(/```(?:typescript|ts)?\n[\s\S]*?```/g, "").trim();

  return { code, explanation };
}

export async function generateFlowScript(
  apiKey: string,
  flowDescription: string
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Convert this flow description into a single Office Script TypeScript function:\n\n${flowDescription}\n\nReturn only the TypeScript code block.`,
          },
        ],
      },
    ],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.2,
      maxOutputTokens: 4096,
    },
  });

  const text = response.text ?? "";
  const codeMatch = text.match(/```(?:typescript|ts)?\n([\s\S]*?)```/);
  return codeMatch ? codeMatch[1].trim() : text.trim();
}

export async function improveScript(
  apiKey: string,
  code: string,
  instruction: string
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: [
      {
        role: "user",
        parts: [
          {
            text: `Here is an existing Office Script:\n\`\`\`typescript\n${code}\n\`\`\`\n\nInstruction: ${instruction}\n\nReturn the improved TypeScript code block only.`,
          },
        ],
      },
    ],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.2,
      maxOutputTokens: 4096,
    },
  });

  const text = response.text ?? "";
  const codeMatch = text.match(/```(?:typescript|ts)?\n([\s\S]*?)```/);
  return codeMatch ? codeMatch[1].trim() : text.trim();
}
