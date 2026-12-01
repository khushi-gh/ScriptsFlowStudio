# ⚡ ScriptFlow Studio

> **AI-powered Microsoft Office Scripts generator, editor, and testing environment.**
> Built for developers and non-developers who want to automate Excel — without touching Excel's tiny built-in editor.

---

## 🧩 The Problem

Microsoft Office Scripts let you automate Excel with TypeScript — but the experience is painful:

- The built-in Excel editor is **tiny and hard to use**
- `.osts` files **can't be opened** in VS Code or any normal editor
- To test a script you have to: write it → save to root folder → open Excel → open script → run it
- There's **no AI assistance** built in

---

## ✅ The Solution — ScriptFlow Studio

A local web application that gives you:

- 💬 **AI Chat** — describe your task in plain English, get a ready-to-use Office Script instantly
- 🔀 **Flow Builder** — visually build automation pipelines step by step, no code required
- 📝 **Full Code Editor** — Monaco editor (same engine as VS Code) with TypeScript support
- 🧪 **In-app Testing** — upload your `.xlsx` file and run scripts against it without opening Excel
- 📚 **Script Library** — save, search, copy and reuse your scripts
- 📥 **Download Modified Excel** — after running a script, download the updated file

---

## 🚀 Demo

![ScriptFlow Studio Dashboard](https://i.imgur.com/placeholder.png)

| Page | Description |
|---|---|
| **Home** | Dashboard with recent scripts and quick actions |
| **Chat & Generate** | AI chat interface for generating Office Scripts |
| **Flow Builder** | Drag-and-drop step-by-step automation builder |
| **Editor & Test** | Full VS Code editor + run scripts on real Excel files |
| **Script Library** | Browse, copy, and manage all saved scripts |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| AI Model | Google Gemini 3.5 Flash |
| Code Editor | Monaco Editor (VS Code engine) |
| Excel Processing | ExcelJS (read/write `.xlsx` server-side) |
| Styling | Pure CSS with inline styles |
| Storage | Local filesystem (JSON) |

---

## ⚙️ Getting Started

### Prerequisites
- Node.js 18+
- A free Google Gemini API key → [aistudio.google.com](https://aistudio.google.com) *(no credit card needed)*

### Installation

**1. Clone the repository**
```bash
git clone https://github.com/yourusername/scriptflow-studio.git
cd scriptflow-studio
```

**2. Install dependencies**
```bash
npm install
```

**3. Add your API key**

Create a `.env.local` file in the root:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

**4. Start the app**
```bash
npm run dev
```

**5. Open in browser**
```
http://localhost:3000
```

---

## 🎯 How to Use

### Generate a Script with AI
1. Go to **Chat & Generate**
2. Type what you want — e.g. *"highlight all cells in column B greater than 100 in red"*
3. AI generates the Office Script TypeScript instantly
4. Click **Open in Editor** to test it, or **Copy** to paste into Excel

### Build a Flow
1. Go to **Flow Builder**
2. Click **Add Step** and pick from: Read Data, Filter Rows, Write Values, Format Cells, Sort, Formula, Chart, Custom Script
3. Configure each step (sheet name, range, conditions etc.)
4. Paste your Excel file path at the top
5. Click **Run Flow** — see results in the right panel

### Test a Script on Your Excel File
1. Go to **Editor & Test**
2. Write or paste your script in the Monaco editor
3. Upload your `.xlsx` file (drag & drop)
4. Click **Run Script**
5. See every cell change, console output, and download the modified file

---

## 📁 Project Structure

```
scriptflow-studio/
├── app/
│   ├── page.tsx              # Home / Dashboard
│   ├── chat/page.tsx         # AI Chat interface
│   ├── flow/page.tsx         # Flow Builder
│   ├── editor/page.tsx       # Monaco Editor + Test Runner
│   ├── library/page.tsx      # Script Library
│   └── api/
│       ├── chat/             # AI script generation
│       ├── run/              # Script execution engine
│       ├── run-flow/         # Flow execution
│       ├── upload/           # Excel file upload
│       ├── download/         # Modified file download
│       ├── scripts/          # CRUD for saved scripts
│       └── flows/            # CRUD for saved flows
├── components/
│   └── layout/Sidebar.tsx    # Navigation sidebar
├── lib/
│   ├── ai.ts                 # Gemini AI integration
│   ├── excel-runner.ts       # ExcelJS script execution engine
│   ├── storage.ts            # Local file system storage
│   └── types.ts              # TypeScript types
└── data/                     # Auto-created: scripts.json, flows.json, uploads/
```

---

## 🔑 Environment Variables

| Variable | Description | Required |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API key | ✅ Yes |

Get a free key at [aistudio.google.com](https://aistudio.google.com) — no credit card required.

---

## 🧠 How the Excel Testing Works

Office Scripts normally run only inside Excel's sandbox. ScriptFlow Studio works around this by:

1. Reading your `.xlsx` file with **ExcelJS** on the server
2. Building a **mock `ExcelScript.Workbook`** object that mirrors the real API
3. Running your TypeScript against that mock workbook using Node.js `vm`
4. Showing every cell change, console log, and error
5. Saving the modified workbook so you can download it

This covers ~90% of real Office Script use cases — reading/writing cells, sorting, formatting, formulas, and more.

---

## 🏆 Built For

This project was built as a competition submission to solve the real pain of working with Microsoft Office Scripts outside of Excel.

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

<div align="center">
  <strong>Made with ❤️ using Next.js + Google Gemini</strong>
</div>
