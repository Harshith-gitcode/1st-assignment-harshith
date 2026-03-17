// ─── Zustand Workflow Store ─────────────────────────────────────────
//
// The store is the **single source of truth** for the workflow graph.
// React Flow never owns state — it only reads from and writes to this store.
//
// ── Undo / Redo ────────────────────────────────────────────────────
// We use the classic "past / present / future" snapshot pattern:
//
//   ┌──────────┐   mutation   ┌──────────┐
//   │  past    │ ◄─────────── │ present  │  (present gets pushed to past)
//   └──────────┘              └──────────┘
//                                  ▲
//                                  │ new snapshot becomes present
//
//   • Every mutation pushes the CURRENT present into `past` and clears `future`.
//   • `undo()` moves present → future, pops past → present.
//   • `redo()` moves present → past, pops future → present.
//   • Snapshots are plain { nodes, edges } objects — cheap to clone.
// ────────────────────────────────────────────────────────────────────

import { create } from 'zustand';
import type { Connection, NodeChange, EdgeChange } from '@xyflow/react';
import { applyNodeChanges, applyEdgeChanges } from '@xyflow/react';

import type {
  NodeType,
  WorkflowNode,
  WorkflowEdge,
  WorkflowSnapshot,
  WorkflowState,
} from '../types';

import { generateId, generateEdgeId, createNodeData } from '../utils';

// ─── Actions interface ─────────────────────────────────────────────
export interface WorkflowActions {
  // Node CRUD
  addNode: (type: NodeType) => void;
  updateNode: (id: string, data: Partial<WorkflowNode['data']>) => void;
  deleteNode: (id: string) => void;

  // Edge CRUD
  addEdge: (connection: Connection) => void;

  // React Flow sync (called by onNodesChange / onEdgesChange)
  updateNodes: (changes: NodeChange[]) => void;
  updateEdges: (changes: EdgeChange[]) => void;

  // Selection
  setSelectedNode: (id: string | null) => void;

  // History
  undo: () => void;
  redo: () => void;

  // Helpers
  canUndo: () => boolean;
  canRedo: () => boolean;
}

// ─── Initial state ─────────────────────────────────────────────────
const initialSnapshot: WorkflowSnapshot = { nodes: [], edges: [] };

const initialState: WorkflowState = {
  nodes: [],
  edges: [],
  selectedNodeId: null,
  executionLogs: [],
  validationErrors: [],
  history: {
    past: [],
    present: initialSnapshot,
    future: [],
  },
};

// ─── Helpers ───────────────────────────────────────────────────────

/**
 * Take a snapshot of nodes & edges before a mutation,
 * push it into `past`, clear `future`, and return the
 * partial state update for the history slice.
 */
const pushSnapshot = (state: WorkflowState) => ({
  history: {
    past: [...state.history.past, { nodes: state.nodes, edges: state.edges }],
    present: { nodes: state.nodes, edges: state.edges }, // will be overwritten
    future: [] as WorkflowSnapshot[],
  },
});

// Max history depth to avoid memory issues
const MAX_HISTORY = 50;

const trimPast = (past: WorkflowSnapshot[]) =>
  past.length > MAX_HISTORY ? past.slice(past.length - MAX_HISTORY) : past;

// ─── Store ─────────────────────────────────────────────────────────
export const useWorkflowStore = create<WorkflowState & WorkflowActions>(
  (set, get) => ({
    ...initialState,

    // ── addNode ────────────────────────────────────────────────────
    addNode: (type: NodeType) => {
      const state = get();
      const id = generateId();

      // Spread nodes in a rough grid so they don't pile up
      const offset = state.nodes.length;
      const newNode: WorkflowNode = {
        id,
        type: 'workflow',
        position: { x: 100 + (offset % 4) * 220, y: 80 + Math.floor(offset / 4) * 160 },
        data: createNodeData(type),
      };

      const snapshot = pushSnapshot(state);
      const updatedNodes = [...state.nodes, newNode];

      set({
        nodes: updatedNodes,
        edges: state.edges,
        history: {
          ...snapshot.history,
          past: trimPast(snapshot.history.past),
          present: { nodes: updatedNodes, edges: state.edges },
        },
      });
    },

    // ── updateNode ─────────────────────────────────────────────────
    updateNode: (id, data) => {
      const state = get();
      const snapshot = pushSnapshot(state);

      const updatedNodes = state.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } } : n,
      );

      set({
        nodes: updatedNodes,
        history: {
          ...snapshot.history,
          past: trimPast(snapshot.history.past),
          present: { nodes: updatedNodes, edges: state.edges },
        },
      });
    },

    // ── deleteNode ─────────────────────────────────────────────────
    deleteNode: (id) => {
      const state = get();
      const snapshot = pushSnapshot(state);

      const updatedNodes = state.nodes.filter((n) => n.id !== id);
      const updatedEdges = state.edges.filter(
        (e) => e.source !== id && e.target !== id,
      );

      set({
        nodes: updatedNodes,
        edges: updatedEdges,
        selectedNodeId:
          state.selectedNodeId === id ? null : state.selectedNodeId,
        history: {
          ...snapshot.history,
          past: trimPast(snapshot.history.past),
          present: { nodes: updatedNodes, edges: updatedEdges },
        },
      });
    },

    // ── addEdge (with validation) ──────────────────────────────────
    addEdge: (connection: Connection) => {
      // Prevent self-connections
      if (connection.source === connection.target) return;

      const state = get();

      // Prevent duplicate edges
      const duplicate = state.edges.some(
        (e) =>
          e.source === connection.source &&
          e.target === connection.target &&
          e.sourceHandle === connection.sourceHandle &&
          e.targetHandle === connection.targetHandle,
      );
      if (duplicate) return;

      const snapshot = pushSnapshot(state);

      const newEdge: WorkflowEdge = {
        id: generateEdgeId(),
        source: connection.source,
        target: connection.target,
        sourceHandle: connection.sourceHandle ?? undefined,
        targetHandle: connection.targetHandle ?? undefined,
        animated: true,
      };

      const updatedEdges = [...state.edges, newEdge];

      set({
        edges: updatedEdges,
        history: {
          ...snapshot.history,
          past: trimPast(snapshot.history.past),
          present: { nodes: state.nodes, edges: updatedEdges },
        },
      });
    },

    // ── updateNodes (React Flow onNodesChange) ─────────────────────
    // Drag / select / resize events come here.
    // We do NOT push to history for every pixel of a drag — only
    // user-initiated mutations (add/update/delete) get snapshots.
    updateNodes: (changes) => {
      set((state) => ({
        nodes: applyNodeChanges(changes, state.nodes) as WorkflowNode[],
      }));
    },

    // ── updateEdges (React Flow onEdgesChange) ─────────────────────
    updateEdges: (changes) => {
      set((state) => ({
        edges: applyEdgeChanges(changes, state.edges) as WorkflowEdge[],
      }));
    },

    // ── setSelectedNode ────────────────────────────────────────────
    setSelectedNode: (id) => set({ selectedNodeId: id }),

    // ── undo ───────────────────────────────────────────────────────
    undo: () => {
      const { history } = get();
      if (history.past.length === 0) return;

      const previous = history.past[history.past.length - 1]!;
      const newPast = history.past.slice(0, -1);

      set({
        nodes: previous.nodes,
        edges: previous.edges,
        history: {
          past: newPast,
          present: previous,
          future: [history.present, ...history.future],
        },
      });
    },

    // ── redo ───────────────────────────────────────────────────────
    redo: () => {
      const { history } = get();
      if (history.future.length === 0) return;

      const next = history.future[0]!;
      const newFuture = history.future.slice(1);

      set({
        nodes: next.nodes,
        edges: next.edges,
        history: {
          past: [...history.past, history.present],
          present: next,
          future: newFuture,
        },
      });
    },

    // ── canUndo / canRedo ──────────────────────────────────────────
    canUndo: () => get().history.past.length > 0,
    canRedo: () => get().history.future.length > 0,
  }),
);
