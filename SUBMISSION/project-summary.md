# ScriptFlow Studio — Project Summary
**AI IN ACTION Competition | Team 6**

---

## Project Overview

**ScriptFlow Studio** is an AI-powered web application that solves a real workplace problem: automating Microsoft Excel tasks using Office Scripts is difficult, time-consuming, and inaccessible to non-developers.

The app allows any employee to describe an Excel task in plain English, receive a complete Office Script in seconds, test it against their actual Excel file — all without opening Excel or touching its tiny built-in editor.

---

## The Problem

Microsoft Office Scripts allow users to automate Excel using TypeScript. However, the experience has major limitations:

- **The editor inside Excel is too small** to write or read code comfortably
- **No external editor support** — `.osts` files cannot be opened in VS Code or similar tools
- **Testing is a multi-step process** — write script → save to folder → open Excel → navigate to Automate tab → run → check results
- **Non-developers are completely excluded** — no AI assistance, no visual builder

This problem was directly encountered during a **data validation project**, where writing and testing Office Scripts consumed far more time than the actual data work.

---

## Our Approach

We built a local web application using Next.js that acts as a full development environment for Office Scripts, powered by Google's Gemini AI.

The core idea: **bring the entire Office Script workflow into one place** — generation, editing, and testing — so employees never need to leave the browser.

---

## Features

### 1. AI Chat & Script Generation
- Describe any Excel task in plain English
- Gemini 3.5 Flash generates a complete, commented Office Script
- Multi-turn conversation — refine the script by chatting
- One-click copy or send to editor

### 2. Visual Flow Builder
- Build step-by-step automation pipelines without writing code
- 8 step types: Read Data, Filter Rows, Write Values, Format Cells, Sort, Formula, Chart, Custom Script
- Each step has configurable fields (sheet name, range, conditions, etc.)
- Paste your Excel file path, click Run — entire flow executes in sequence

### 3. Full Code Editor
- Monaco Editor — the same engine powering VS Code
- TypeScript syntax highlighting and formatting
- AI "Improve" bar — ask the AI to refine the current script inline
- Save scripts to local library with one click

### 4. In-App Script Testing
- Upload any `.xlsx` file directly in the browser
- Script runs server-side against the uploaded file using ExcelJS
- Results panel shows: every cell changed, console output, errors, execution time
- Download the modified Excel file after the script runs

### 5. Script Library
- All generated and saved scripts stored locally
- Search by name or description
- One-click copy to clipboard
- Open any saved script directly in the editor

---

## Technical Approach

Office Scripts are designed to run only inside Excel's sandbox environment. ScriptFlow Studio works around this limitation by:

1. Reading the uploaded `.xlsx` file using **ExcelJS** on the server
2. Constructing a **mock `ExcelScript.Workbook` object** that mirrors the real Office Scripts API surface
3. Running the user's TypeScript against that mock workbook using Node.js **`vm` module**
4. Tracking every cell change, formula insertion, and format update
5. Writing the modified workbook back to disk for download

This approach covers approximately 90% of real-world Office Script use cases.

---

## Technology Stack

| Component | Technology |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| AI Model | Google Gemini 3.5 Flash |
| Code Editor | Monaco Editor |
| Excel Processing | ExcelJS |
| Script Execution | Node.js vm module |
| Storage | Local filesystem (JSON) |
| Styling | Pure CSS |

---

## AI Integration

The application uses **Google Gemini 3.5 Flash** via the `@google/genai` SDK. The API key is stored securely in a server-side `.env.local` file and is never exposed to the browser or frontend. All AI calls are made server-to-server through Next.js API routes.

The AI is given a detailed system prompt that teaches it the Office Scripts TypeScript API, ensuring every generated script follows the correct structure and uses valid methods.

---

## Real-World Impact

| User Type | Benefit |
|---|---|
| Non-developer employees | Can automate Excel tasks by just describing them |
| Developers | Full VS Code-quality editor, no more tiny Excel editor |
| Data analysts | Generate, test, and run data validation scripts in seconds |
| Team leads | Build reusable script libraries for the whole team |

---

## Running the Project

**Requirements:** Node.js 18+, free Google Gemini API key

```bash
# 1. Install dependencies
npm install

# 2. Add API key to .env.local
echo "GEMINI_API_KEY=your_key_here" > .env.local

# 3. Start the application
npm run dev

# 4. Open in browser
# http://localhost:3000
```

---

## Team

**Team 6** — AI IN ACTION Competition

---
