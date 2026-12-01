/**
 * .osts files are JSON with this structure:
 * {
 *   "version": "0.3.0",
 *   "body": "async function main(workbook: ExcelScript.Workbook) {\n  ...\n}",
 *   ... other metadata
 * }
 *
 * This module extracts the body for editing and re-wraps it on save.
 */

export interface OstsFile {
  version: string;
  body: string;
  [key: string]: unknown;
}

/**
 * Parse a raw .osts file string.
 * Returns the clean TypeScript code (the body) + the original parsed JSON
 * so we can re-wrap it on save without losing other metadata.
 */
export function parseOsts(raw: string): { code: string; meta: OstsFile } {
  // Try parsing as JSON first (standard .osts format)
  try {
    const parsed = JSON.parse(raw) as OstsFile;
    if (parsed.body && typeof parsed.body === "string") {
      // The body is already a proper TS string — just format it
      const code = formatCode(parsed.body);
      return { code, meta: parsed };
    }
  } catch {
    // Not JSON — it's already raw TypeScript (plain .ts file)
  }

  // Plain TypeScript file — return as-is
  return {
    code: formatCode(raw),
    meta: { version: "0.3.0", body: raw },
  };
}

/**
 * Re-wrap edited TypeScript code back into the .osts JSON envelope.
 */
export function serializeOsts(code: string, meta: OstsFile): string {
  const updated: OstsFile = { ...meta, body: code };
  return JSON.stringify(updated, null, 2);
}

/**
 * Format TypeScript code with proper indentation.
 * Handles the escaped \n sequences that Excel puts in the body field.
 */
function formatCode(raw: string): string {
  // Unescape common sequences Excel uses
  let code = raw
    .replace(/\\n/g, "\n")
    .replace(/\\t/g, "\t")
    .replace(/\\r/g, "")
    .replace(/\\\"/g, '"')
    .replace(/\\\\/g, "\\");

  // If still looks minified (very long single line), do basic re-indentation
  const lines = code.split("\n");
  if (lines.length <= 3 && code.length > 200) {
    code = reindent(code);
  }

  return code.trim();
}

/**
 * Basic re-indenter for minified TypeScript.
 * Adds newlines and indentation around { } ; characters.
 */
function reindent(code: string): string {
  let result = "";
  let indent = 0;
  let i = 0;

  while (i < code.length) {
    const ch = code[i];

    if (ch === "{") {
      result += " {\n" + "  ".repeat(indent + 1);
      indent++;
    } else if (ch === "}") {
      indent = Math.max(0, indent - 1);
      result = result.trimEnd() + "\n" + "  ".repeat(indent) + "}\n" + "  ".repeat(indent);
    } else if (ch === ";") {
      result += ";\n" + "  ".repeat(indent);
    } else {
      result += ch;
    }
    i++;
  }

  return result.trim();
}
