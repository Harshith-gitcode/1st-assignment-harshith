// ─── WorkflowCanvas ─────────────────────────────────────────────────
//
// This is the core component that integrates React Flow with the
// Zustand workflow store.
//
// ── How synchronization works ───────────────────────────────────────
//
//   React Flow (visual layer)        Zustand Store (single source of truth)
//   ┌─────────────────────┐          ┌──────────────────────────────────┐
//   │  renders nodes/edges │ ◄─────── │ nodes, edges (read via selectors)│
//   │                     │          │                                  │
//   │  onNodesChange ─────│────────► │ updateNodes(changes)             │
//   │  onEdgesChange ─────│────────► │ updateEdges(changes)             │
//   │  onConnect ─────────│────────► │ addEdge(connection)              │
//   └─────────────────────┘          └──────────────────────────────────┘
//
// The store is ALWAYS the single source of truth:
//  • React Flow never owns its own copy of nodes/edges.
//  • Every change flows through store actions.
//  • Components re-render only when their subscribed slice changes.
// ────────────────────────────────────────────────────────────────────

import { useCallback, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import type { Connection, NodeMouseHandler } from '@xyflow/react';
import type { WorkflowNodeData } from '../types';

import WorkflowNodeComponent from './WorkflowNode';
import NodeLibrary from './NodeLibrary';
import Toolbar from './Toolbar';
import NodeDetailPanel from './NodeDetailPanel';

import {
  useWorkflowNodes,
  useWorkflowEdges,
  useSelectedNodeId,
  useWorkflowActions,
} from '../hooks/useWorkflow';

// ── Register custom node types ──────────────────────────────────────
const nodeTypes = {
  workflow: WorkflowNodeComponent,
};

export default function WorkflowCanvas() {
  const nodes = useWorkflowNodes();
  const edges = useWorkflowEdges();
  const selectedNodeId = useSelectedNodeId();

  const {
    addNode,
    updateNode,
    deleteNode,
    addEdge,
    updateNodes,
    updateEdges,
    setSelectedNode,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useWorkflowActions();

  // ── Keyboard shortcuts ────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === 'y' || (e.key === 'z' && e.shiftKey))
      ) {
        e.preventDefault();
        redo();
      }
      if (e.key === 'Delete' && selectedNodeId) {
        deleteNode(selectedNodeId);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo, deleteNode, selectedNodeId]);

  // ── Connection handler with validation ────────────────────────────
  const onConnect = useCallback(
    (connection: Connection) => {
      addEdge(connection);
    },
    [addEdge],
  );

  // ── Node click → select ───────────────────────────────────────────
  const onNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      setSelectedNode(node.id);
    },
    [setSelectedNode],
  );

  // ── Pane click → deselect ─────────────────────────────────────────
  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  // ── Selected node data ────────────────────────────────────────────
  const selectedNode = useMemo(
    () => (selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) : undefined),
    [nodes, selectedNodeId],
  );

  // ── Default edge options ──────────────────────────────────────────
  const defaultEdgeOptions = useMemo(
    () => ({
      animated: true,
      style: { stroke: '#4b5563', strokeWidth: 2 },
    }),
    [],
  );

  return (
    <div className="w-full h-screen relative bg-canvas-bg">
      {/* ── Node Library ── */}
      <NodeLibrary onAddNode={addNode} />

      {/* ── Toolbar ── */}
      <Toolbar
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo()}
        canRedo={canRedo()}
        nodeCount={nodes.length}
        edgeCount={edges.length}
      />

      {/* ── React Flow Canvas ── */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={updateNodes}
        onEdgesChange={updateEdges}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        proOptions={{ hideAttribution: true }}
        className="!bg-canvas-bg"
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color="#1e2030"
        />
        <Controls
          showInteractive={false}
          className="!bottom-4 !left-[240px]"
        />
        <MiniMap
          nodeColor={(node) => {
            const data = node.data as WorkflowNodeData | undefined;
            const colors: Record<string, string> = {
              trigger: '#f59e0b',
              action: '#3b82f6',
              condition: '#10b981',
              delay: '#f97316',
              api: '#8b5cf6',
            };
            return data ? (colors[data.nodeType] ?? '#6b7280') : '#6b7280';
          }}
          maskColor="rgba(15, 17, 23, 0.7)"
          className="!bottom-4 !right-4"
        />
      </ReactFlow>

      {/* ── Node Detail Panel ── */}
      {selectedNode && (
        <NodeDetailPanel
          node={selectedNode}
          onUpdate={updateNode}
          onDelete={(id) => {
            deleteNode(id);
            setSelectedNode(null);
          }}
          onClose={() => setSelectedNode(null)}
        />
      )}

      {/* ── Empty state ── */}
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center animate-fade-in-up">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <span className="text-2xl">🔄</span>
            </div>
            <h2 className="text-lg font-semibold text-zinc-300 mb-1">
              Start Building Your Workflow
            </h2>
            <p className="text-sm text-zinc-500 max-w-xs">
              Add nodes from the library on the left, then connect them to create your workflow.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
