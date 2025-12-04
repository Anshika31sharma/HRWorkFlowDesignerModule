"use client";
import React, { useCallback, useEffect, useState, useRef } from "react";
import ReactFlow, {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  Background,
  MiniMap,
  Controls,
  Node,
  Edge,
  ReactFlowProvider,
  MarkerType,
  Connection,
  NodeChange,
  EdgeChange,
} from "reactflow";
import "reactflow/dist/style.css";
import { v4 as uuidv4 } from "uuid";
import { nodeTypes } from "./components/CustomNodes";

type WFNodeData = {
  title?: string;
  description?: string;
  assignee?: string;
  dueDate?: string;
  metadata?: Record<string, string>;
  approverRole?: string;
  autoApproveThreshold?: number;
  actionId?: string;
  actionParams?: Record<string, string>;
  endMessage?: string;
  summary?: boolean;
};

type WFNode = Node<WFNodeData> & { type: string };

type HistoryState = {
  nodes: WFNode[];
  edges: Edge[];
};

function useAutomations() {
  const [actions, setActions] = useState<Array<{ id: string; label: string; params: string[] }>>([]);
  useEffect(() => {
    fetch("/api/automations")
      .then((r) => r.json())
      .then(setActions)
      .catch(() => setActions([]));
  }, []);
  return actions;
}

function Sidebar({ onDragStart, isOpen, onClose }: { onDragStart: (type: string) => void; isOpen: boolean; onClose: () => void }) {
  const nodes = [
    { label: "Start", type: "start", icon: "▶", color: "from-blue-100 to-blue-200" },
    { label: "Task", type: "task", icon: "▢", color: "from-green-100 to-green-200" },
    { label: "Approval", type: "approval", icon: "✓", color: "from-yellow-100 to-yellow-200" },
    { label: "Automation", type: "automation", icon: "⚙", color: "from-purple-100 to-purple-200" },
    { label: "End", type: "end", icon: "■", color: "from-slate-100 to-slate-200" },
  ];
  
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
          onClick={onClose}
        />
      )}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white border-r border-slate-700 h-full flex flex-col shadow-xl
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
      <div className="p-4 lg:p-5 border-b border-slate-700 flex items-center justify-between">
        <div>
          <h2 className="text-lg lg:text-xl font-bold flex items-center gap-2">
            <span className="text-base lg:text-lg font-semibold bg-slate-700 px-2 py-1 rounded">CA</span>
            <span className="hidden sm:inline">CodeAuto</span>
          </h2>
          <p className="text-xs lg:text-sm text-slate-400 mt-1 hidden sm:block">HR Workflow Designer</p>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden text-slate-400 hover:text-white p-1"
          aria-label="Close sidebar"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      <div className="p-3 lg:p-4 flex-1 overflow-y-auto">
        <h3 className="font-semibold mb-3 lg:mb-4 text-slate-200 text-xs lg:text-sm uppercase tracking-wide">Node Palette</h3>
        <div className="space-y-2">
          {nodes.map((n) => (
            <div
              key={n.type}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("application/reactflow", n.type);
                onDragStart(n.type);
              }}
              className={`p-2.5 lg:p-3 rounded-lg cursor-grab active:cursor-grabbing bg-gradient-to-r ${n.color} border border-slate-300 hover:shadow-lg hover:scale-105 transition-all duration-200 flex items-center gap-2 lg:gap-3 text-slate-800`}
            >
              <span className="text-xl lg:text-2xl">{n.icon}</span>
              <span className="font-medium text-sm lg:text-base">{n.label}</span>
            </div>
          ))}
        </div>
        
        <div className="mt-6 lg:mt-8 p-3 lg:p-4 bg-slate-800/50 rounded-lg border border-slate-700">
          <p className="text-xs lg:text-sm font-semibold text-slate-200 mb-2">Instructions</p>
          <ol className="text-xs text-slate-300 space-y-1.5 list-decimal ml-4">
            <li>Drag node to canvas</li>
            <li>Connect nodes with edges</li>
            <li>Select a node to edit</li>
            <li>Test workflow in sandbox</li>
          </ol>
        </div>
      </div>
      
      <div className="p-3 lg:p-4 border-t border-slate-700">
        <div className="text-xs text-slate-400 text-center">
          HR Workflow Automation
        </div>
      </div>
    </aside>
    </>
  );
}

function NodeEditor({
  node,
  onChange,
  actions,
}: {
  node: WFNode | null;
  onChange: (patch: Partial<WFNodeData>) => void;
  actions: Array<{ id: string; label: string; params: string[] }>;
}) {
  if (!node) {
    return (
      <div className="p-4 sm:p-6 text-center text-slate-500">
        <div className="text-xl sm:text-2xl mb-2 font-light text-slate-400">←</div>
        <p className="text-xs sm:text-sm">Select a node to edit its properties</p>
      </div>
    );
  }
  
  const data = node.data || {};
  
  return (
    <div className="p-3 sm:p-5 space-y-3 sm:space-y-4 overflow-y-auto h-full">
      <div className="border-b border-slate-200 pb-2 sm:pb-3">
        <h4 className="font-bold text-base sm:text-lg text-slate-800">
          Edit: {node.type.toUpperCase()} Node
        </h4>
        <p className="text-xs text-slate-500 mt-1 hidden sm:block">Configure node properties</p>
      </div>

      {node.type === "start" && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 sm:mb-1.5">Start Title</label>
            <input
              value={data.title || ""}
              onChange={(e) => onChange({ title: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              placeholder="Workflow Start"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 sm:mb-1.5">
              Metadata (key=value, comma separated)
            </label>
            <input
              value={
                data.metadata ? Object.entries(data.metadata).map(([k, v]) => `${k}=${v}`).join(",") : ""
              }
              onChange={(e) => {
                const m: Record<string, string> = {};
                e.target.value.split(",").forEach((part) => {
                  const [k, v] = part.split("=").map((s) => s?.trim());
                  if (k) m[k] = v || "";
                });
                onChange({ metadata: m });
              }}
              className="w-full border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-transparent"
              placeholder="env=prod,retry=3"
            />
          </div>
        </div>
      )}

      {node.type === "task" && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 sm:mb-1.5">
              Title <span className="text-slate-600">*</span>
            </label>
            <input
              value={data.title || ""}
              onChange={(e) => onChange({ title: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
              placeholder="Collect documents"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 sm:mb-1.5">Description</label>
            <textarea
              value={data.description || ""}
              onChange={(e) => onChange({ description: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
              rows={3}
              className="sm:rows-3"
              placeholder="Task description..."
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 sm:mb-1.5">Assignee</label>
            <input
              value={data.assignee || ""}
              onChange={(e) => onChange({ assignee: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
              placeholder="john.doe@company.com"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 sm:mb-1.5">Due Date</label>
            <input
              type="date"
              value={data.dueDate || ""}
              onChange={(e) => onChange({ dueDate: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
            />
          </div>
        </div>
      )}

      {node.type === "approval" && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 sm:mb-1.5">Title</label>
            <input
              value={data.title || ""}
              onChange={(e) => onChange({ title: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent"
              placeholder="Manager Approval"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 sm:mb-1.5">Approver Role</label>
            <select
              value={data.approverRole || ""}
              onChange={(e) => onChange({ approverRole: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent"
            >
              <option value="">Select role...</option>
              <option value="Manager">Manager</option>
              <option value="HRBP">HRBP</option>
              <option value="Director">Director</option>
              <option value="VP">VP</option>
            </select>
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 sm:mb-1.5">Auto-approve Threshold</label>
            <input
              type="number"
              value={data.autoApproveThreshold ?? ""}
              onChange={(e) => onChange({ autoApproveThreshold: Number(e.target.value || 0) })}
              className="w-full border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-600 focus:border-transparent"
              placeholder="0"
            />
          </div>
        </div>
      )}

      {node.type === "automation" && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 sm:mb-1.5">Title</label>
            <input
              value={data.title || ""}
              onChange={(e) => onChange({ title: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
              placeholder="Send Email Notification"
            />
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 sm:mb-1.5">Action</label>
            <select
              value={data.actionId || ""}
              onChange={(e) => onChange({ actionId: e.target.value, actionParams: {} })}
              className="w-full border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
            >
              <option value="">-- Choose action --</option>
              {actions.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>

          {data.actionId && (
            <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
              <p className="text-sm font-medium text-slate-700 mb-2">Action Parameters</p>
              {actions
                .find((a) => a.id === data.actionId)
                ?.params.map((p) => (
                  <div key={p} className="mt-2">
                    <label className="text-xs text-slate-600 block mb-1">{p}</label>
                    <input
                      value={data.actionParams?.[p] || ""}
                      onChange={(e) => onChange({ actionParams: { ...(data.actionParams || {}), [p]: e.target.value } })}
                      className="w-full border border-slate-300 rounded px-2 py-1.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
                      placeholder={`Enter ${p}...`}
                    />
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {node.type === "end" && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1 sm:mb-1.5">End Message</label>
            <input
              value={data.endMessage || ""}
              onChange={(e) => onChange({ endMessage: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-slate-600 focus:border-transparent"
              placeholder="Workflow complete"
            />
          </div>
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={!!data.summary}
                onChange={(e) => onChange({ summary: e.target.checked })}
                className="w-4 h-4 text-slate-700 border-slate-300 rounded focus:ring-slate-600"
              />
              <span className="text-sm text-slate-700">Show summary on completion</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <div className="h-screen flex bg-slate-50">
      <ReactFlowProvider>
        <FlowApp />
      </ReactFlowProvider>
    </div>
  );
}

function FlowApp() {
  const actions = useAutomations();
  const [nodes, setNodes] = useState<WFNode[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNode, setSelectedNode] = useState<WFNode | null>(null);
  const [sandboxLog, setSandboxLog] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [lastDragType, setLastDragType] = useState<string | null>(null);
  const [showSandbox, setShowSandbox] = useState(false);
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize with a start node
  useEffect(() => {
    if (nodes.length === 0) {
      const startNode: WFNode = {
        id: "start-1",
        position: { x: 250, y: 100 },
        data: { title: "Start Workflow" },
        type: "start",
      } as any;
      setNodes([startNode]);
      saveToHistory([startNode], []);
    }
  }, []);

  const saveToHistory = useCallback((newNodes: WFNode[], newEdges: Edge[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ nodes: JSON.parse(JSON.stringify(newNodes)), edges: JSON.parse(JSON.stringify(newEdges)) });
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      const prevState = history[prevIndex];
      setNodes(prevState.nodes);
      setEdges(prevState.edges);
      setHistoryIndex(prevIndex);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const nextState = history[nextIndex];
      setNodes(nextState.nodes);
      setEdges(nextState.edges);
      setHistoryIndex(nextIndex);
    }
  }, [history, historyIndex]);

  const onNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes((nds) => {
      const newNodes = applyNodeChanges(changes, nds) as WFNode[];
      saveToHistory(newNodes, edges);
      return newNodes;
    });
  }, [edges, saveToHistory]);

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    setEdges((eds) => {
      const newEdges = applyEdgeChanges(changes, eds);
      saveToHistory(nodes, newEdges);
      return newEdges;
    });
  }, [nodes, saveToHistory]);

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => {
      const newEdges = addEdge({ ...params, markerEnd: { type: MarkerType.ArrowClosed }, style: { strokeWidth: 2 } }, eds);
      saveToHistory(nodes, newEdges);
      return newEdges;
    });
  }, [nodes, saveToHistory]);

  const onDragStart = (type: string) => setLastDragType(type);

  const onDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    const type = event.dataTransfer.getData("application/reactflow") || lastDragType;
    if (!type) return;
    const reactFlowBounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const position = {
      x: event.clientX - reactFlowBounds.left - 100,
      y: event.clientY - reactFlowBounds.top - 50,
    };
    const id = `${type}-${uuidv4().slice(0, 8)}`;
    const baseData: WFNodeData = { title: `${type.charAt(0).toUpperCase() + type.slice(1)} Node` };
    const node: WFNode = { id, position, data: baseData, type };
    setNodes((nds) => {
      const newNodes = nds.concat(node);
      saveToHistory(newNodes, edges);
      return newNodes;
    });
    setLastDragType(null);
  }, [lastDragType, edges, saveToHistory]);

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const onSelectionChange = useCallback(({ nodes: selectedNodes }: { nodes: Node[]; edges: Edge[] }) => {
    if (selectedNodes && selectedNodes.length > 0) {
      setSelectedNode(selectedNodes[0] as WFNode);
    } else {
      setSelectedNode(null);
    }
  }, []);

  const updateSelectedNode = (patch: Partial<WFNodeData>) => {
    if (!selectedNode) return;
    setNodes((nds) => {
      const newNodes = nds.map((n) => (n.id === selectedNode.id ? { ...n, data: { ...(n.data || {}), ...patch } } : n));
      saveToHistory(newNodes, edges);
      return newNodes;
    });
    setSelectedNode((prev) => prev ? { ...prev, data: { ...(prev.data || {}), ...patch } } : prev);
  };

  const validateWorkflow = useCallback(() => {
    const errors: string[] = [];
    const startNodes = nodes.filter((n) => n.type === "start");
    if (startNodes.length === 0) errors.push("No Start node found");
    if (startNodes.length > 1) errors.push("More than one Start node");
    startNodes.forEach((s) => {
      const incoming = edges.filter((e) => e.target === s.id);
      if (incoming.length > 0) errors.push(`Start node should not have incoming edges`);
    });
    setValidationErrors(errors);
    return errors.length === 0;
  }, [nodes, edges]);

  const runSimulation = useCallback(async () => {
    setSandboxLog([]);
    const isValid = validateWorkflow();
    if (!isValid) {
      setShowSandbox(true);
      return;
    }
    const payload = { nodes, edges };
    try {
      const r = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await r.json();
      setSandboxLog(json.log || []);
      if (json.validationErrors?.length > 0) {
        setValidationErrors((prev) => [...prev, ...json.validationErrors]);
      }
      setShowSandbox(true);
    } catch (err) {
      setSandboxLog([{ id: "err", title: "Error", result: String(err), timestamp: new Date().toISOString() }]);
      setShowSandbox(true);
    }
  }, [nodes, edges, validateWorkflow]);

  const exportJSON = () => {
    const payload = { nodes, edges, metadata: { exportedAt: new Date().toISOString() } };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `workflow-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJSON = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (json.nodes && json.edges) {
          setNodes(json.nodes);
          setEdges(json.edges);
          saveToHistory(json.nodes, json.edges);
        }
      } catch (err) {
        alert("Invalid JSON file");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="flex h-full w-full relative">
      <Sidebar onDragStart={onDragStart} isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="flex-1 relative flex flex-col lg:ml-0">
        {/* Top toolbar */}
        <div className="bg-white border-b border-slate-200 px-2 sm:px-4 py-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-sm z-10">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="Toggle sidebar"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="text-base sm:text-lg font-bold text-slate-800">HR Workflow Designer</h1>
            <span className="hidden sm:inline text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">Canvas</span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 flex-wrap w-full sm:w-auto">
            <button
              onClick={undo}
              disabled={historyIndex <= 0}
              className="px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Undo"
            >
              <span className="hidden sm:inline">↶ Undo</span>
              <span className="sm:hidden">↶</span>
            </button>
            <button
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              className="px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-slate-300 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Redo"
            >
              <span className="hidden sm:inline">↷ Redo</span>
              <span className="sm:hidden">↷</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={importJSON}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <span className="hidden md:inline">Import</span>
              <span className="md:hidden">📥</span>
            </button>
            <button
              onClick={exportJSON}
              className="px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors"
            >
              <span className="hidden md:inline">Export</span>
              <span className="md:hidden">📤</span>
            </button>
            <button
              onClick={validateWorkflow}
              className="px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg bg-slate-700 text-white hover:bg-slate-800 transition-colors"
            >
              <span className="hidden sm:inline">✓ Validate</span>
              <span className="sm:hidden">✓</span>
            </button>
            <button
              onClick={runSimulation}
              className="px-3 sm:px-4 py-1.5 text-xs sm:text-sm rounded-lg bg-gradient-to-r from-emerald-700 to-emerald-800 text-white hover:from-emerald-800 hover:to-emerald-900 transition-all shadow-md"
            >
              <span className="hidden md:inline">Test Workflow</span>
              <span className="md:hidden">Test</span>
            </button>
            <button
              onClick={() => setEditorOpen(!editorOpen)}
              className="lg:hidden px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors"
              aria-label="Toggle editor"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Main canvas area */}
        <div className="flex-1 relative">
          <div className="h-full w-full" onDrop={onDrop} onDragOver={onDragOver}>
            <ReactFlow
              nodes={nodes as Node[]}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onSelectionChange={onSelectionChange}
              nodeTypes={nodeTypes}
              fitView
              className="bg-slate-50"
            >
              <Background color="#cbd5e1" gap={20} />
              <Controls className="bg-white border border-slate-300 rounded-lg shadow-lg scale-90 sm:scale-100" />
              <MiniMap 
                className="bg-white border border-slate-300 rounded-lg shadow-lg hidden sm:block"
                nodeColor={(node) => {
                  const colors: Record<string, string> = {
                    start: "#93c5fd",
                    task: "#86efac",
                    approval: "#fde047",
                    automation: "#c4b5fd",
                    end: "#cbd5e1",
                  };
                  return colors[node.type || ""] || "#94a3b8";
                }}
                maskColor="rgba(0, 0, 0, 0.1)"
              />
            </ReactFlow>
          </div>
        </div>

        {/* Bottom status bar */}
        {validationErrors.length > 0 && (
          <div className="bg-amber-50 border-t border-amber-200 px-2 sm:px-4 py-2 flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-2 text-xs sm:text-sm text-amber-800">
            <span className="font-semibold">Validation Errors:</span>
            <div className="flex flex-wrap gap-1 sm:gap-2">
              {validationErrors.map((e, i) => (
                <span key={i}>{e}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right sidebar - Node Editor */}
      <div className={`
        fixed lg:static inset-y-0 right-0 z-50
        w-full sm:w-80 bg-white border-l border-slate-200 shadow-xl flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${editorOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-3 sm:p-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-slate-800">Node Editor</h3>
            <p className="text-xs text-slate-500 mt-0.5 hidden sm:block">Configure selected node</p>
          </div>
          <button
            onClick={() => setEditorOpen(false)}
            className="lg:hidden text-slate-400 hover:text-slate-700 p-1"
            aria-label="Close editor"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <NodeEditor node={selectedNode} onChange={updateSelectedNode} actions={actions} />
        </div>
      </div>

      {/* Sandbox Modal */}
      {showSandbox && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4" onClick={() => setShowSandbox(false)}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-full sm:h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="p-3 sm:p-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-slate-50 to-slate-100">
              <div>
                <h3 className="font-bold text-base sm:text-lg text-slate-800">Workflow Simulation</h3>
                <p className="text-xs text-slate-600 mt-0.5 hidden sm:block">Step-by-step execution log</p>
              </div>
              <button
                onClick={() => setShowSandbox(false)}
                className="text-slate-500 hover:text-slate-700 text-xl font-bold w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100"
              >
                ×
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-slate-50">
              {sandboxLog.length === 0 ? (
                <div className="text-center text-slate-500 py-12">
                  <div className="text-2xl mb-2 font-light">—</div>
                  <p>No simulation run yet. Click "Test Workflow" to execute.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sandboxLog.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-4 bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start gap-2 sm:gap-3">
                        <div className="shrink-0 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 font-semibold text-xs sm:text-sm border border-slate-300">
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm sm:text-base text-slate-800 break-words">{item.title}</div>
                          <div className="text-xs sm:text-sm text-slate-600 mt-1 break-words">{item.result}</div>
                          {item.timestamp && (
                            <div className="text-xs text-slate-400 mt-1">
                              {new Date(item.timestamp).toLocaleTimeString()}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
