// ─── Core Workflow Types ───────────────────────────────────────────
// These types form the foundation of the entire workflow system.
// They are designed to be extensible and tightly integrated with React Flow.

import type { Node, Edge } from '@xyflow/react';

// ─── Node Type ─────────────────────────────────────────────────────
/** The five supported node categories in our workflow system. */
export type NodeType = 'trigger' | 'action' | 'condition' | 'delay' | 'api';

// ─── Workflow Node Data ────────────────────────────────────────────
/**
 * The custom data payload stored inside each workflow node.
 * `label` is user-visible, `description` is optional tooltip text,
 * and `config` holds arbitrary key-value settings per node.
 *
 * We use `[key: string]: unknown` index signature so that this
 * interface satisfies React Flow's `Record<string, unknown>` constraint.
 */
export interface WorkflowNodeData extends Record<string, unknown> {
  nodeType: NodeType;
  label: string;
  description?: string;
  config: Record<string, unknown>;
}

// ─── Workflow Node ─────────────────────────────────────────────────
/**
 * A React Flow Node with our custom `WorkflowNodeData`.
 * This is the shape stored in state and rendered on the canvas.
 */
export type WorkflowNode = Node<WorkflowNodeData, 'workflow'>;

// ─── Workflow Edge ─────────────────────────────────────────────────
/**
 * An edge connecting two workflow nodes.
 * Using React Flow's Edge type directly — we might extend this later
 * with labels for condition branches.
 */
export type WorkflowEdge = Edge;

// ─── Execution Log Entry ───────────────────────────────────────────
export interface ExecutionLogEntry {
  id: string;
  nodeId: string;
  message: string;
  timestamp: number;
  level: 'info' | 'warn' | 'error';
}

// ─── Validation Error ──────────────────────────────────────────────
export interface ValidationError {
  nodeId: string;
  message: string;
}

// ─── Workflow Snapshot (Undo / Redo) ───────────────────────────────
/**
 * A lightweight snapshot of the workflow graph.
 * We only capture nodes & edges — UI-specific state like
 * `selectedNodeId` is transient and shouldn't be undone.
 */
export interface WorkflowSnapshot {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

// ─── History Stack ─────────────────────────────────────────────────
export interface HistoryState {
  past: WorkflowSnapshot[];
  present: WorkflowSnapshot;
  future: WorkflowSnapshot[];
}

// ─── Workflow State (full store shape) ─────────────────────────────
/**
 * The complete Zustand store state type.
 * Actions are defined separately in the store file to keep
 * this type file focused on pure data shapes.
 */
export interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  executionLogs: ExecutionLogEntry[];
  validationErrors: ValidationError[];
  history: HistoryState;
}
