import { NextRequest, NextResponse } from "next/server";

type NodeShape = {
  id: string;
  type: string;
  data: any;
};

export async function POST(request: NextRequest) {
  try {
    const { nodes = [], edges = [] } = await request.json() as { nodes: NodeShape[]; edges: any[] };

    // Very simple traversal: find start node, then follow edges by source->target
    const idToNode = new Map(nodes.map((n) => [n.id, n]));
    const graph = new Map<string, string[]>();
    edges.forEach((e: any) => {
      const s = e.source;
      const t = e.target;
      if (!graph.has(s)) graph.set(s, []);
      graph.get(s)!.push(t);
    });

    const start = nodes.find((n) => n.type === "start");
    if (!start) {
      return NextResponse.json({ error: "No start node" }, { status: 400 });
    }

    const visited: Set<string> = new Set();
    const log: Array<{ id: string; title: string; result: string; timestamp: string }> = [];

    function dfs(nodeId: string) {
      if (visited.has(nodeId)) {
        const node = idToNode.get(nodeId);
        log.push({ 
          id: nodeId, 
          title: node?.data?.title || nodeId, 
          result: "⚠️ Skipped (cycle detected)", 
          timestamp: new Date().toISOString() 
        });
        return;
      }
      visited.add(nodeId);
      const node = idToNode.get(nodeId);
      if (!node) return;
      
      let result = `✅ Executed (${node.type})`;
      if (node.type === "automation" && node.data?.actionId) {
        result = `✅ Automation: ${node.data.actionId} executed`;
      } else if (node.type === "approval" && node.data?.approverRole) {
        result = `✅ Approval requested from ${node.data.approverRole}`;
      } else if (node.type === "task" && node.data?.assignee) {
        result = `✅ Task assigned to ${node.data.assignee}`;
      }
      
      log.push({ 
        id: nodeId, 
        title: node.data?.title || node.type.toUpperCase(), 
        result,
        timestamp: new Date().toISOString() 
      });
      
      const neighbors = graph.get(nodeId) || [];
      neighbors.forEach((n) => dfs(n));
    }

    dfs(start.id);

    // simple validation summary
    const validationErrors: string[] = [];
    // ensure all nodes reachable?
    const unreachable = nodes.filter((n) => !visited.has(n.id)).map((n) => n.id);
    if (unreachable.length) {
      validationErrors.push(`Unreachable nodes: ${unreachable.join(", ")}`);
    }

    return NextResponse.json({ log, validationErrors, ok: validationErrors.length === 0 });
  } catch (error) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

