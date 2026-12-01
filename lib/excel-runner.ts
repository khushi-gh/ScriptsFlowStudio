import ExcelJS from "exceljs";
import { TestResult, CellChange, WorkbookData } from "./types";
import * as vm from "vm";

// Build a mock ExcelScript workbook from ExcelJS workbook
function buildMockWorkbook(excelWorkbook: ExcelJS.Workbook, logs: string[], cellChanges: CellChange[]) {
  const worksheets = excelWorkbook.worksheets;

  function buildRangeFormat(worksheet: ExcelJS.Worksheet, startRow: number, startCol: number, endRow: number, endCol: number) {
    const fills: Record<string, string> = {};
    const fonts: Record<string, { bold?: boolean; italic?: boolean; color?: string; size?: number }> = {};
    const borders: Record<string, boolean> = {};

    return {
      getFill: () => ({
        setColor: (color: string) => {
          for (let r = startRow; r <= endRow; r++) {
            for (let c = startCol; c <= endCol; c++) {
              const key = `${r},${c}`;
              fills[key] = color;
              try {
                const cell = worksheet.getCell(r, c);
                const hex = color.replace("#", "");
                cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${hex}` } };
                cellChanges.push({ sheet: worksheet.name, cell: cellAddress(r, c), oldValue: null, newValue: `fill:${color}` });
              } catch {}
            }
          }
        },
        getColor: () => fills[`${startRow},${startCol}`] ?? "",
      }),
      getFont: () => ({
        setBold: (bold: boolean) => {
          for (let r = startRow; r <= endRow; r++) {
            for (let c = startCol; c <= endCol; c++) {
              try { worksheet.getCell(r, c).font = { ...(worksheet.getCell(r, c).font as object || {}), bold }; } catch {}
            }
          }
        },
        setItalic: (italic: boolean) => {
          for (let r = startRow; r <= endRow; r++) {
            for (let c = startCol; c <= endCol; c++) {
              try { worksheet.getCell(r, c).font = { ...(worksheet.getCell(r, c).font as object || {}), italic }; } catch {}
            }
          }
        },
        setColor: (color: string) => {
          for (let r = startRow; r <= endRow; r++) {
            for (let c = startCol; c <= endCol; c++) {
              const hex = color.replace("#", "");
              try { worksheet.getCell(r, c).font = { ...(worksheet.getCell(r, c).font as object || {}), color: { argb: `FF${hex}` } }; } catch {}
            }
          }
        },
        setSize: (size: number) => {
          for (let r = startRow; r <= endRow; r++) {
            for (let c = startCol; c <= endCol; c++) {
              try { worksheet.getCell(r, c).font = { ...(worksheet.getCell(r, c).font as object || {}), size }; } catch {}
            }
          }
        },
        getBold: () => false,
        getItalic: () => false,
      }),
      getBorders: () => ({
        setAllBorders: (style: string) => {
          borders["all"] = true;
          for (let r = startRow; r <= endRow; r++) {
            for (let c = startCol; c <= endCol; c++) {
              try {
                worksheet.getCell(r, c).border = {
                  top: { style: "thin" }, left: { style: "thin" },
                  bottom: { style: "thin" }, right: { style: "thin" },
                };
              } catch {}
            }
          }
        },
      }),
      setHorizontalAlignment: (alignment: string) => {
        for (let r = startRow; r <= endRow; r++) {
          for (let c = startCol; c <= endCol; c++) {
            try { worksheet.getCell(r, c).alignment = { horizontal: alignment as ExcelJS.Alignment["horizontal"] }; } catch {}
          }
        }
      },
      setWrapText: (wrap: boolean) => {
        for (let r = startRow; r <= endRow; r++) {
          for (let c = startCol; c <= endCol; c++) {
            try { worksheet.getCell(r, c).alignment = { ...(worksheet.getCell(r, c).alignment || {}), wrapText: wrap }; } catch {}
          }
        }
      },
      setColumnWidth: (width: number) => {
        for (let c = startCol; c <= endCol; c++) {
          try { worksheet.getColumn(c).width = width; } catch {}
        }
      },
    };
  }

  function cellAddress(row: number, col: number): string {
    let colStr = "";
    while (col > 0) {
      colStr = String.fromCharCode(((col - 1) % 26) + 65) + colStr;
      col = Math.floor((col - 1) / 26);
    }
    return `${colStr}${row}`;
  }

  function parseAddress(addr: string): { row: number; col: number } {
    const match = addr.match(/^([A-Z]+)(\d+)$/);
    if (!match) return { row: 1, col: 1 };
    const col = match[1].split("").reduce((acc, ch) => acc * 26 + (ch.charCodeAt(0) - 64), 0);
    const row = parseInt(match[2]);
    return { row, col };
  }

  function parseRange(rangeStr: string): { startRow: number; startCol: number; endRow: number; endCol: number } {
    if (rangeStr.includes(":")) {
      const [start, end] = rangeStr.split(":");
      const s = parseAddress(start);
      const e = parseAddress(end);
      return { startRow: s.row, startCol: s.col, endRow: e.row, endCol: e.col };
    }
    const p = parseAddress(rangeStr);
    return { startRow: p.row, startCol: p.col, endRow: p.row, endCol: p.col };
  }

  function buildRange(worksheet: ExcelJS.Worksheet, startRow: number, startCol: number, endRow: number, endCol: number) {
    const range = {
      getValues: () => {
        const values: (string | number | boolean | null)[][] = [];
        for (let r = startRow; r <= endRow; r++) {
          const row: (string | number | boolean | null)[] = [];
          for (let c = startCol; c <= endCol; c++) {
            const cell = worksheet.getCell(r, c);
            const v = cell.value;
            if (v === null || v === undefined) row.push(null);
            else if (typeof v === "object" && "result" in (v as object)) row.push((v as { result: string | number | boolean | null }).result ?? null);
            else row.push(v as string | number | boolean);
          }
          values.push(row);
        }
        return values;
      },
      setValues: (values: (string | number | boolean | null)[][]) => {
        for (let r = 0; r < values.length && startRow + r <= endRow; r++) {
          for (let c = 0; c < (values[r]?.length ?? 0) && startCol + c <= endCol; c++) {
            const cell = worksheet.getCell(startRow + r, startCol + c);
            const oldVal = cell.value;
            const newVal = values[r][c];
            cell.value = newVal as ExcelJS.CellValue;
            cellChanges.push({
              sheet: worksheet.name,
              cell: cellAddress(startRow + r, startCol + c),
              oldValue: oldVal as string | number | boolean | null,
              newValue: newVal,
            });
          }
        }
      },
      getValue: () => {
        const cell = worksheet.getCell(startRow, startCol);
        const v = cell.value;
        if (v === null || v === undefined) return null;
        if (typeof v === "object" && "result" in (v as object)) return (v as { result: string | number | boolean | null }).result ?? null;
        return v as string | number | boolean;
      },
      setValue: (value: string | number | boolean | null) => {
        const cell = worksheet.getCell(startRow, startCol);
        const oldVal = cell.value;
        cell.value = value as ExcelJS.CellValue;
        cellChanges.push({ sheet: worksheet.name, cell: cellAddress(startRow, startCol), oldValue: oldVal as string | number | boolean | null, newValue: value });
      },
      getRowCount: () => endRow - startRow + 1,
      getColumnCount: () => endCol - startCol + 1,
      getFormat: () => buildRangeFormat(worksheet, startRow, startCol, endRow, endCol),
      getRow: (rowIndex: number) => buildRange(worksheet, startRow + rowIndex, startCol, startRow + rowIndex, endCol),
      getColumn: (colIndex: number) => buildRange(worksheet, startRow, startCol + colIndex, endRow, startCol + colIndex),
      getCell: (rowOffset: number, colOffset: number) => buildRange(worksheet, startRow + rowOffset, startCol + colOffset, startRow + rowOffset, startCol + colOffset),
      setFormula: (formula: string) => {
        worksheet.getCell(startRow, startCol).value = { formula } as ExcelJS.CellFormulaValue;
      },
      setNumberFormat: (format: string) => {
        for (let r = startRow; r <= endRow; r++) {
          for (let c = startCol; c <= endCol; c++) {
            worksheet.getCell(r, c).numFmt = format;
          }
        }
      },
      clear: () => {
        for (let r = startRow; r <= endRow; r++) {
          for (let c = startCol; c <= endCol; c++) {
            worksheet.getCell(r, c).value = null;
          }
        }
      },
      delete: (_shift: string) => {},
      insert: (_shift: string) => {},
      sort: (fields: { key: number; ascending: boolean }[]) => {
        const values = range.getValues();
        if (fields.length === 0) return;
        const { key, ascending } = fields[0];
        values.sort((a, b) => {
          const av = a[key] ?? "";
          const bv = b[key] ?? "";
          if (av < bv) return ascending ? -1 : 1;
          if (av > bv) return ascending ? 1 : -1;
          return 0;
        });
        range.setValues(values);
      },
      autoFilter: () => {},
      getAddress: () => `${cellAddress(startRow, startCol)}:${cellAddress(endRow, endCol)}`,
    };
    return range;
  }

  function buildWorksheet(worksheet: ExcelJS.Worksheet) {
    return {
      getName: () => worksheet.name,
      getRange: (rangeStr: string) => {
        const { startRow, startCol, endRow, endCol } = parseRange(rangeStr);
        return buildRange(worksheet, startRow, startCol, endRow, endCol);
      },
      getUsedRange: () => {
        const lastRow = worksheet.lastRow?.number ?? 1;
        const lastCol = worksheet.columnCount ?? 1;
        return buildRange(worksheet, 1, 1, Math.max(lastRow, 1), Math.max(lastCol, 1));
      },
      getRangeByIndexes: (startRowIdx: number, startColIdx: number, rowCount: number, colCount: number) => {
        return buildRange(worksheet, startRowIdx + 1, startColIdx + 1, startRowIdx + rowCount, startColIdx + colCount);
      },
      getCell: (row: number, col: number) => buildRange(worksheet, row + 1, col + 1, row + 1, col + 1),
      addTable: (rangeStr: string, hasHeaders: boolean) => ({
        getName: () => "Table1",
        getHeaderRowRange: () => {
          const { startRow, startCol, endCol } = parseRange(rangeStr);
          return buildRange(worksheet, startRow, startCol, startRow, endCol);
        },
      }),
      getTables: () => [],
      getCharts: () => [],
      addChart: (_chartType: string, _range: unknown) => ({ setName: (_n: string) => {}, setTitle: (_t: string) => {} }),
      setName: (name: string) => { logs.push(`Sheet renamed to: ${name}`); },
      activate: () => { logs.push(`Sheet activated: ${worksheet.name}`); },
      delete: () => { logs.push(`Sheet deleted: ${worksheet.name}`); },
      getPosition: () => 0,
      setPosition: (_pos: number) => {},
      getFreezePanes: () => ({ freezeRows: (_n: number) => {}, freezeColumns: (_n: number) => {} }),
    };
  }

  const mockWorkbook = {
    getActiveWorksheet: () => buildWorksheet(worksheets[0]),
    getWorksheet: (nameOrIndex: string | number) => {
      const ws = typeof nameOrIndex === "string"
        ? worksheets.find((w) => w.name === nameOrIndex)
        : worksheets[nameOrIndex];
      return ws ? buildWorksheet(ws) : buildWorksheet(worksheets[0]);
    },
    getWorksheets: () => worksheets.map(buildWorksheet),
    addWorksheet: (name: string) => {
      const newWs = excelWorkbook.addWorksheet(name);
      logs.push(`New sheet added: ${name}`);
      return buildWorksheet(newWs);
    },
    getNamedItem: (_name: string) => null,
    getSelectedRange: () => buildWorksheet(worksheets[0]).getUsedRange(),
  };

  return mockWorkbook;
}

export async function readWorkbookData(filePath: string): Promise<WorkbookData> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const sheets = workbook.worksheets.map((ws) => {
    const rows: (string | number | boolean | null)[][] = [];
    const headers: string[] = [];

    ws.eachRow((row, rowNum) => {
      const rowData: (string | number | boolean | null)[] = [];
      row.eachCell({ includeEmpty: true }, (cell) => {
        const v = cell.value;
        if (v === null || v === undefined) rowData.push(null);
        else if (typeof v === "object" && "result" in (v as object)) rowData.push((v as { result: string | number | boolean | null }).result ?? null);
        else if (typeof v === "object" && "text" in (v as object)) rowData.push((v as { text: string }).text);
        else rowData.push(v as string | number | boolean);
      });
      if (rowNum === 1) headers.push(...rowData.map((v) => String(v ?? "")));
      else rows.push(rowData);
    });

    return { name: ws.name, rows, headers };
  });

  return { sheets };
}

export async function runScript(
  scriptCode: string,
  excelFilePath?: string
): Promise<TestResult> {
  const startTime = Date.now();
  const logs: string[] = [];
  const errors: string[] = [];
  const cellChanges: CellChange[] = [];

  let excelWorkbook: ExcelJS.Workbook | null = null;
  let tempFilePath: string | undefined;

  try {
    // Set up workbook
    if (excelFilePath) {
      excelWorkbook = new ExcelJS.Workbook();
      await excelWorkbook.xlsx.readFile(excelFilePath);
      logs.push(`✓ Loaded workbook: ${excelFilePath.split("/").pop()}`);
    } else {
      excelWorkbook = new ExcelJS.Workbook();
      const ws = excelWorkbook.addWorksheet("Sheet1");
      ws.addRow(["Name", "Value", "Date"]);
      ws.addRow(["Alice", 100, "2024-01-01"]);
      ws.addRow(["Bob", 200, "2024-01-02"]);
      ws.addRow(["Charlie", 150, "2024-01-03"]);
      logs.push("ℹ No file uploaded — using sample workbook (3 rows, columns: Name, Value, Date)");
    }

    const mockWorkbook = buildMockWorkbook(excelWorkbook, logs, cellChanges);

    // Wrap the user script into a function we can call
    const wrappedCode = `
      ${scriptCode}
      __result = main(__workbook);
    `;

    const context = {
      __workbook: mockWorkbook,
      __result: undefined as unknown,
      console: {
        log: (...args: unknown[]) => {
          const msg = args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ");
          logs.push(`📋 ${msg}`);
        },
        error: (...args: unknown[]) => {
          const msg = args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ");
          errors.push(`❌ ${msg}`);
        },
        warn: (...args: unknown[]) => {
          const msg = args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" ");
          logs.push(`⚠️ ${msg}`);
        },
      },
      Math,
      Date,
      JSON,
      parseInt,
      parseFloat,
      isNaN,
      isFinite,
      String,
      Number,
      Boolean,
      Array,
      Object,
      Promise,
      setTimeout: () => {},
      clearTimeout: () => {},
    };

    vm.createContext(context);

    const script = new vm.Script(wrappedCode, { filename: "office-script.ts" });
    const result = script.runInContext(context, { timeout: 15000 });

    if (result && typeof result.then === "function") {
      await result;
    } else if (context.__result && typeof (context.__result as Promise<unknown>).then === "function") {
      await (context.__result as Promise<unknown>);
    }

    // Save modified workbook
    if (excelFilePath && excelWorkbook) {
      const pathParsed = require("path").parse(excelFilePath) as { dir: string; name: string };
      const { dir, name } = pathParsed;
      tempFilePath = require("path").join(dir, `${name}_modified.xlsx`) as string;
      await excelWorkbook.xlsx.writeFile(tempFilePath as string);
      logs.push(`✓ Modified workbook saved`);
    }

    logs.push(`✅ Script completed in ${Date.now() - startTime}ms`);

    return {
      success: true,
      output: logs,
      errors,
      cellChanges,
      executionTime: Date.now() - startTime,
      modifiedFilePath: tempFilePath,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    errors.push(`Script error: ${message}`);
    return {
      success: false,
      output: logs,
      errors,
      cellChanges,
      executionTime: Date.now() - startTime,
    };
  }
}
