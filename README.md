# ⚡ ScriptFlow Studio

> **AI-powered Microsoft Office Scripts generator, editor, and testing environment.**
> Built for anyone who wants to automate Excel — without touching Excel's tiny built-in editor.

---

## 🧩 The Problem

Microsoft Office Scripts let you automate Excel with TypeScript — but the experience is painful:

- The built-in Excel editor is **tiny and hard to use**
- `.osts` files **cannot be opened** in VS Code or any proper editor
- To test a script you have to: write it → save to a specific folder → open Excel → navigate to Automate → run it
- **Non-developers are completely excluded** — no AI help, no visual builder
- This was directly experienced during a **data validation project** where writing and testing scripts took far longer than the actual work

---

## ✅ The Solution — ScriptFlow Studio

A local web application that brings the entire Office Script workflow into one place:

- 💬 **AI Chat** — describe your task in plain English, get a ready-to-use Office Script instantly
- 🔀 **Flow Builder** — visually build step-by-step automation pipelines, no code required
- 📝 **Full Code Editor** — Monaco editor (same engine as VS Code) with TypeScript support
- 📂 **Open & Edit .osts Files** — upload any existing `.osts` file, edit it comfortably, download it back
- 🧪 **In-app Testing** — upload your `.xlsx` file and run scripts against it without opening Excel
- 📚 **Script Library** — save, search, copy and reuse your scripts
- 👤 **User Profiles** — personalised dashboard with your name, role, and stats

---

## 🔄 App Workflow

```
┌─────────────────────────────────────────────────────────────────────┐
│                        ScriptFlow Studio                            │
└─────────────────────────────────────────────────────────────────────┘
                                │
                    ┌───────────▼───────────┐
                    │   First Visit?         │
                    │   Profile Setup        │
                    │   Name · Role · Avatar │
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │      Home Dashboard    │
                    │  Stats · Recent Work  │
                    └─────┬──────┬──────────┘
                          │      │
          ┌───────────────┘      └──────────────────┐
          │                                         │
┌─────────▼──────────┐                   ┌──────────▼─────────┐
│   💬 Chat &        │                   │   🔀 Flow Builder   │
│      Generate      │                   │                     │
│                    │                   │  Add Steps:         │
│  Type plain        │                   │  Read → Filter →    │
│  English task      │                   │  Format → Sort →    │
│        │           │                   │  Write → Formula    │
│        ▼           │                   │        │            │
│  Gemini 3.5 Flash  │                   │  Paste Excel path   │
│  generates script  │                   │  or upload file     │
│        │           │                   │        │            │
│  ┌─────▼────────┐  │                   │  Run Flow →         │
│  │ Copy to Excel│  │                   │  See results        │
│  │ Open Editor  │  │                   │  Generate Script    │
│  │ Save to Lib  │  │                   └──────────┬─────────┘
│  └─────────────┘  │                              │
└─────────┬──────────┘                              │
          │                                         │
          └──────────────┬──────────────────────────┘
                         │
              ┌──────────▼──────────┐
              │  📝 Editor & Test   │
              │                     │
              │  Three ways to open:│
              │  1. AI generated    │
              │  2. Upload .osts    │
              │  3. New blank       │
              │                     │
              │  Monaco Editor      │
              │  (VS Code engine)   │
              │                     │
              │  AI Improve bar ────┼──→ Gemini refines code
              │                     │
              │  ┌───────────────┐  │
              │  │ Test on Excel │  │
              │  │               │  │
              │  │ Upload .xlsx  │  │
              │  │ Run Script    │  │
              │  │ See changes   │  │
              │  │ Download file │  │
              │  └───────────────┘  │
              │                     │
              │  Save to Library ───┼──→ 📚 Script Library
              │  Download .osts  ───┼──→ 💾 Ready for Excel
              └─────────────────────┘
                         │
              ┌──────────▼──────────┐
              │  📚 Script Library  │
              │                     │
              │  All saved scripts  │
              │  Search · Copy      │
              │  Open in Editor     │
              │  Download as .osts  │
              └─────────────────────┘
```

---

### How a `.osts` File Round-trips

```
Your .osts file on disk
        │
        │  Upload (original never modified)
        ▼
ScriptFlow extracts TypeScript body
        │
        │  Unescapes \n \t \" sequences
        ▼
Clean code in Monaco Editor
        │
        │  You edit, improve with AI, test
        ▼
Save to Library  ──────────────────→  Stored in ScriptFlow
        │
        │  Download .osts
        ▼
Proper .osts file (re-wrapped in JSON envelope)
        │
        │  Drop into Excel's script folder
        ▼
Run in Excel ✅
```

---

### How In-app Testing Works

```
Upload .xlsx file
        │
        ▼
ExcelJS reads the workbook server-side
        │
        ▼
Mock ExcelScript.Workbook built
(mirrors the real Office Scripts API)
        │
        ▼
Your TypeScript runs against the mock
via Node.js vm module
        │
        ├──→ Console logs captured
        ├──→ Every cell change tracked
        ├──→ Errors reported with line numbers
        │
        ▼
Results shown in Output panel
        │
        ▼
Modified workbook saved → Download updated .xlsx
```

---

## 🚀 Pages

| Page | Description |
|---|---|
| **Home** | Personalised dashboard — greeting, stats, recent scripts and flows |
| **Chat & Generate** | AI chat to generate Office Scripts from plain English |
| **Flow Builder** | Visual step-by-step automation builder with 8 step types |
| **Editor & Test** | Monaco editor + upload `.osts` files + test on real Excel files |
| **Script Library** | Browse, copy, download, and manage all saved scripts |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript) |
| AI Model | Google Gemini 3.5 Flash |
| Code Editor | Monaco Editor (VS Code engine) |
| Excel Processing | ExcelJS (read/write `.xlsx` server-side) |
| Script Execution | Node.js `vm` module (mock ExcelScript workbook) |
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

You will be prompted to set up your profile on first visit.

---

## 🎯 How to Use

### Set Up Your Profile
On first visit, enter your name, role, and pick an avatar. This personalises the dashboard with a greeting and your script/flow stats.

### Generate a Script with AI
1. Go to **Chat & Generate**
2. Type what you want — e.g. *"highlight all cells in column B greater than 100 in red"*
3. AI generates the complete Office Script TypeScript instantly
4. Click **Open in Editor** to test it, or **Copy** to paste directly into Excel

### Open and Edit an Existing .osts File
1. Go to **Editor & Test**
2. Click **Upload .osts / .ts file** and pick your file — the original is never modified
3. The clean TypeScript body loads into Monaco with proper formatting
4. Edit your script comfortably
5. Click **Save to Library** to keep a copy, or **Download .osts** to get it back as a proper `.osts` file ready for Excel

### Build a Flow
1. Go to **Flow Builder**
2. Click **Add Step** and pick from 8 step types: Read Data, Filter Rows, Write Values, Format Cells, Sort, Formula, Chart, Custom Script
3. Configure each step (sheet name, range, conditions etc.)
4. Paste your Excel file path at the top bar
5. Click **Run Flow** — results appear in the right panel

### Test a Script on Your Excel File
1. Go to **Editor & Test**
2. Write or paste your script in Monaco
3. Upload your `.xlsx` file (drag & drop on the right panel)
4. Click **Run Script**
5. See every cell change, console output, errors, and execution time
6. Download the modified Excel file

---

## 📁 Project Structure

```
scriptflow-studio/
├── app/
│   ├── page.tsx                    # Home / Dashboard
│   ├── chat/page.tsx               # AI Chat interface
│   ├── flow/page.tsx               # Visual Flow Builder
│   ├── editor/page.tsx             # Monaco Editor + .osts support + Test Runner
│   ├── library/page.tsx            # Script Library
│   └── api/
│       ├── chat/                   # AI script generation (Gemini)
│       ├── improve/                # AI script improvement
│       ├── run/                    # Script execution on uploaded Excel
│       ├── run-flow/               # Full flow execution
│       ├── upload/                 # Excel .xlsx upload
│       ├── download/               # Modified Excel download
│       ├── osts/
│       │   ├── upload/             # .osts upload → extract TypeScript body
│       │   ├── download/           # Re-wrap code into .osts envelope
│       │   └── read/               # Read .osts from local path
│       ├── scripts/                # CRUD for saved scripts
│       └── flows/                  # CRUD for saved flows
├── components/
│   ├── layout/Sidebar.tsx          # Navigation sidebar with profile card
│   └── ProfileSetup.tsx            # First-time profile setup modal
├── lib/
│   ├── ai.ts                       # Gemini AI integration (server-side only)
│   ├── excel-runner.ts             # ExcelJS + mock ExcelScript workbook engine
│   ├── osts-parser.ts              # .osts JSON parsing and serialisation
│   ├── models.ts                   # AI model configuration
│   ├── storage.ts                  # Local filesystem storage
│   └── types.ts                    # TypeScript types
└── data/                           # Auto-created at runtime
    ├── scripts.json
    ├── flows.json
    └── uploads/
```

---

## 🔑 Environment Variables

| Variable | Description | Required |
|---|---|---|
| `GEMINI_API_KEY` | Google Gemini API key (server-side only, never exposed to browser) | ✅ Yes |

Get a free key at [aistudio.google.com](https://aistudio.google.com) — no credit card required.

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

<div align="center">
  <strong>Made with ❤️ using Next.js + Google Gemini</strong>
</div>
