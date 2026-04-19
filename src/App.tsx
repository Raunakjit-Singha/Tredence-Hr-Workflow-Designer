import { useState, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  addEdge,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [logs, setLogs] = useState<string[]>([]);

  /* ---------------- ADD NODE ---------------- */
  const addNode = (type: string) => {
    const id = Date.now().toString();

    const newNode = {
      id,
      position: {
        x: Math.random() * 500 + 100,
        y: Math.random() * 400 + 100,
      },
      style: getNodeStyle(type),
      data: {
        label: type,
        nodeType: type,
        assignee: "",
        dueDate: "",
        approver: "",
        action: "",
      },
    };

    setNodes((prev) => [...prev, newNode]);
  };

  /* ---------------- CONNECT ---------------- */
  const onConnect = useCallback(
    (params: any) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  /* ---------------- CLICK NODE ---------------- */
  const onNodeClick = (_: any, node: any) => {
    setSelectedNode(node);
  };

  /* ---------------- UPDATE FIELD ---------------- */
  const updateField = (field: string, value: string) => {
    setNodes((prev: any[]) =>
      prev.map((node) =>
        node.id === selectedNode.id
          ? {
              ...node,
              data: {
                ...node.data,
                [field]: value,
                label: field === "label" ? value : node.data.label,
              },
            }
          : node
      )
    );

    setSelectedNode((prev: any) => ({
      ...prev,
      data: {
        ...prev.data,
        [field]: value,
        label: field === "label" ? value : prev.data.label,
      },
    }));
  };

  /* ---------------- RUN WORKFLOW ---------------- */
  const runWorkflow = () => {
    const hasStart = nodes.some(
      (node: any) => node.data.nodeType === "Start Node"
    );

    const hasEnd = nodes.some(
      (node: any) => node.data.nodeType === "End Node"
    );

    if (!hasStart) {
      setLogs(["❌ Start Node missing"]);
      return;
    }

    if (!hasEnd) {
      setLogs(["❌ End Node missing"]);
      return;
    }

    const steps = nodes.map(
      (node: any, index: number) =>
        `✅ Step ${index + 1}: ${node.data.label}`
    );

    setLogs(steps);
  };

  return (
    <div style={{ display: "flex", width: "100vw", height: "100vh" }}>
      {/* LEFT PANEL */}
      <div style={leftPanel}>
        <h1 style={{ marginBottom: "20px" }}>Workflow Nodes</h1>

        <button style={runBtn} onClick={runWorkflow}>
          ▶ Run Workflow
        </button>

        <div style={card} onClick={() => addNode("Start Node")}>
          🟢 Start Node
        </div>

        <div style={card} onClick={() => addNode("Task Node")}>
          🔵 Task Node
        </div>

        <div style={card} onClick={() => addNode("Approval Node")}>
          🟠 Approval Node
        </div>

        <div style={card} onClick={() => addNode("Automated Node")}>
          🟣 Automated Node
        </div>

        <div style={card} onClick={() => addNode("End Node")}>
          🔴 End Node
        </div>
      </div>

      {/* CENTER */}
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
        >
          <Background />
          <Controls />
        </ReactFlow>
      </div>

      {/* RIGHT PANEL */}
      <div style={rightPanel}>
        <h1>Properties</h1>

        {selectedNode ? (
          <>
            <p>
              <strong>Type:</strong> {selectedNode.data.nodeType}
            </p>

            <input
              style={input}
              placeholder="Title"
              value={selectedNode.data.label}
              onChange={(e) =>
                updateField("label", e.target.value)
              }
            />

            {selectedNode.data.nodeType === "Task Node" && (
              <>
                <input
                  style={input}
                  placeholder="Assignee"
                  value={selectedNode.data.assignee}
                  onChange={(e) =>
                    updateField("assignee", e.target.value)
                  }
                />

                <input
                  style={input}
                  placeholder="Due Date"
                  value={selectedNode.data.dueDate}
                  onChange={(e) =>
                    updateField("dueDate", e.target.value)
                  }
                />
              </>
            )}

            {selectedNode.data.nodeType === "Approval Node" && (
              <input
                style={input}
                placeholder="Approver Role"
                value={selectedNode.data.approver}
                onChange={(e) =>
                  updateField("approver", e.target.value)
                }
              />
            )}

            {selectedNode.data.nodeType === "Automated Node" && (
              <input
                style={input}
                placeholder="Action"
                value={selectedNode.data.action}
                onChange={(e) =>
                  updateField("action", e.target.value)
                }
              />
            )}
          </>
        ) : (
          <p>Select a node to edit.</p>
        )}

        <h2 style={{ marginTop: "30px" }}>Execution Log</h2>

        {logs.map((log, index) => (
          <p key={index}>{log}</p>
        ))}
      </div>
    </div>
  );
}

/* ---------------- NODE COLORS ---------------- */

function getNodeStyle(type: string) {
  if (type === "Start Node")
    return {
      background: "#dcfce7",
      border: "2px solid green",
      borderRadius: "8px",
      padding: 10,
    };

  if (type === "Task Node")
    return {
      background: "#dbeafe",
      border: "2px solid #2563eb",
      borderRadius: "8px",
      padding: 10,
    };

  if (type === "Approval Node")
    return {
      background: "#fed7aa",
      border: "2px solid orange",
      borderRadius: "8px",
      padding: 10,
    };

  if (type === "Automated Node")
    return {
      background: "#f3e8ff",
      border: "2px solid purple",
      borderRadius: "8px",
      padding: 10,
    };

  return {
    background: "#fecaca",
    border: "2px solid red",
    borderRadius: "8px",
    padding: 10,
  };
}

/* ---------------- STYLES ---------------- */

const leftPanel = {
  width: "280px",
  padding: "20px",
  background: "#f8f5ea",
  borderRight: "1px solid #ccc",
};

const rightPanel = {
  width: "340px",
  padding: "20px",
  background: "#f8f5ea",
  borderLeft: "1px solid #ccc",
  overflowY: "auto" as const,
};

const card = {
  padding: "14px",
  marginTop: "12px",
  background: "white",
  border: "1px solid #ccc",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "18px",
};

const runBtn = {
  width: "100%",
  padding: "14px",
  marginBottom: "18px",
  background: "#111",
  color: "white",
  border: "none",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: "bold",
};

const input = {
  width: "100%",
  padding: "10px",
  marginTop: "10px",
  borderRadius: "8px",
  border: "1px solid #ccc",
};

export default App;