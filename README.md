##  HR Workflow Designer



A clean, responsive, and feature-rich **HR Workflow Designer** built with **Next.js**, **React**, **TypeScript**, **React Flow**, and **Tailwind CSS**. It lets HR admins visually design, configure, and simulate internal workflows such as onboarding, leave approvals, and document verification.



## ✨ Features



- 🧩 **Visual Workflow Canvas (React Flow)** with drag-and-drop node palette (Start, Task, Approval, Automation, End)  
- 🧱 **Configurable Nodes** with rich forms for each type (titles, assignees, approver roles, automation actions, metadata, end messages)  
- 🔗 **Edge Connections** to define execution order between steps with zoom, pan, and mini-map support  
- 🧮 **Workflow Validation** (single Start node, no incoming edges to Start, unreachable node detection during simulation)  
- 🧪 **Sandbox Simulation Panel** that serializes the graph, posts it to a mock `/api/simulate`, and shows a step-by-step execution log  
- ⚙️ **Mock Automations API** (`/api/automations`) exposing actions like `send_email`, `generate_doc`, `add_to_hris`, etc.  
- ⏪ **Undo / Redo** powered by an in-memory history stack for nodes and edges  
- 📤 **Export / Import Workflow as JSON** to save and reload designs  
- 🧱 **Responsive Layout** with collapsible sidebar (palette) and collapsible node editor on small screens  
- 🎨 **Light, Google Sheets–style Palette** using Tailwind CSS for a clean, professional UI  



## 🛠️ Tech Stack



| Tool         | Purpose                                   |
|--------------|-------------------------------------------|
| Next.js      | React framework & App Router              |
| React        | UI layer and component model              |
| TypeScript   | Type safety and better DX                 |
| React Flow   | Workflow graph canvas & node/edge system  |
| Tailwind CSS | Utility‑first styling & responsive design |
| Fetch / APIs | Mock `/api/automations` and `/api/simulate` routes |



## 📦 Installation



### 1. Clone the repository

```bash
git clone https://github.com/Anshika31sharma/HRWorkFlowDesignerModule
cd HRWorkFlowDesignerModule
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Then open `http://localhost:3000` in your browser.



## Author



**Anshika Sharma**