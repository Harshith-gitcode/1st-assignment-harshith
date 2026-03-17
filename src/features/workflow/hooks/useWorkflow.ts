// ─── Custom hook — Zustand selectors for workflow state ─────────────
// Using individual selectors prevents unnecessary re-renders:
// a component that only reads `nodes` won't re-render when `edges` change.

import { useWorkflowStore } from '../store/workflowStore';

export const useWorkflowNodes = () =>
  useWorkflowStore((s) => s.nodes);

export const useWorkflowEdges = () =>
  useWorkflowStore((s) => s.edges);

export const useSelectedNodeId = () =>
  useWorkflowStore((s) => s.selectedNodeId);

export const useWorkflowActions = () => {
  const store = useWorkflowStore();
  return {
    addNode: store.addNode,
    updateNode: store.updateNode,
    deleteNode: store.deleteNode,
    addEdge: store.addEdge,
    updateNodes: store.updateNodes,
    updateEdges: store.updateEdges,
    setSelectedNode: store.setSelectedNode,
    undo: store.undo,
    redo: store.redo,
    canUndo: store.canUndo,
    canRedo: store.canRedo,
  };
};
