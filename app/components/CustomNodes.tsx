"use client";
import React from "react";
import { Handle, Position, NodeProps } from "reactflow";

const nodeStyles = {
  start: "bg-gradient-to-br from-blue-100 to-blue-200 border-blue-300 text-blue-900",
  task: "bg-gradient-to-br from-green-100 to-green-200 border-green-300 text-green-900",
  approval: "bg-gradient-to-br from-yellow-100 to-yellow-200 border-yellow-300 text-yellow-900",
  automation: "bg-gradient-to-br from-purple-100 to-purple-200 border-purple-300 text-purple-900",
  end: "bg-gradient-to-br from-slate-100 to-slate-200 border-slate-300 text-slate-900",
};

const iconMap: Record<string, string> = {
  start: "▶",
  task: "▢",
  approval: "✓",
  automation: "⚙",
  end: "■",
};

export function StartNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`px-4 py-3 shadow-lg rounded-lg border-2 min-w-[180px] ${
        nodeStyles.start
      } ${selected ? "ring-2 ring-blue-400 ring-offset-2" : ""}`}
    >
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-blue-400" />
      <div className="flex items-center gap-2">
        <span className="text-xl">{iconMap.start}</span>
        <div>
          <div className="font-semibold text-xs sm:text-sm">{data?.title || "Start"}</div>
          {data?.metadata && Object.keys(data.metadata).length > 0 && (
            <div className="text-xs opacity-70 mt-1">
              {Object.entries(data.metadata).slice(0, 2).map(([k, v]) => (
                <div key={k}>{k}: {v as string}</div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function TaskNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`px-3 sm:px-4 py-2 sm:py-3 shadow-lg rounded-lg border-2 min-w-[160px] sm:min-w-[200px] ${
        nodeStyles.task
      } ${selected ? "ring-2 ring-green-400 ring-offset-2" : ""}`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-green-400" />
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-green-400" />
      <div className="flex items-start gap-2">
        <span className="text-xl">{iconMap.task}</span>
        <div className="flex-1">
          <div className="font-semibold text-xs sm:text-sm">{data?.title || "Task"}</div>
          {data?.description && (
            <div className="text-xs opacity-70 mt-1 line-clamp-2">{data.description}</div>
          )}
          {data?.assignee && (
            <div className="text-xs opacity-70 mt-1">→ {data.assignee}</div>
          )}
          {data?.dueDate && (
            <div className="text-xs opacity-70">→ {data.dueDate}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ApprovalNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`px-3 sm:px-4 py-2 sm:py-3 shadow-lg rounded-lg border-2 min-w-[160px] sm:min-w-[200px] ${
        nodeStyles.approval
      } ${selected ? "ring-2 ring-yellow-400 ring-offset-2" : ""}`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-yellow-400" />
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-yellow-400" />
      <div className="flex items-start gap-2">
        <span className="text-xl">{iconMap.approval}</span>
        <div className="flex-1">
          <div className="font-semibold text-xs sm:text-sm">{data?.title || "Approval"}</div>
          {data?.approverRole && (
            <div className="text-xs opacity-70 mt-1">→ {data.approverRole}</div>
          )}
          {data?.autoApproveThreshold !== undefined && (
            <div className="text-xs opacity-70">→ Threshold: {data.autoApproveThreshold}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AutomationNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`px-3 sm:px-4 py-2 sm:py-3 shadow-lg rounded-lg border-2 min-w-[160px] sm:min-w-[200px] ${
        nodeStyles.automation
      } ${selected ? "ring-2 ring-purple-400 ring-offset-2" : ""}`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-purple-400" />
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-purple-400" />
      <div className="flex items-start gap-2">
        <span className="text-xl">{iconMap.automation}</span>
        <div className="flex-1">
          <div className="font-semibold text-xs sm:text-sm">{data?.title || "Automation"}</div>
          {data?.actionId && (
            <div className="text-xs opacity-70 mt-1">→ {data.actionId}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export function EndNode({ data, selected }: NodeProps) {
  return (
    <div
      className={`px-4 py-3 shadow-lg rounded-lg border-2 min-w-[180px] ${
        nodeStyles.end
      } ${selected ? "ring-2 ring-slate-400 ring-offset-2" : ""}`}
    >
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-slate-400" />
      <div className="flex items-center gap-2">
        <span className="text-xl">{iconMap.end}</span>
        <div>
          <div className="font-semibold text-xs sm:text-sm">{data?.endMessage || "End"}</div>
          {data?.summary && (
            <div className="text-xs opacity-70 mt-1">→ Summary enabled</div>
          )}
        </div>
      </div>
    </div>
  );
}

export const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automation: AutomationNode,
  end: EndNode,
};

