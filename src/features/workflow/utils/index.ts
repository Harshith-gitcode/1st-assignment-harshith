// ─── Utility helpers for the workflow store ────────────────────────

import type { NodeType, WorkflowNodeData } from '../types';

/** Unique ID generator — simple but adequate for a frontend-only app. */
let counter = 0;
export const generateId = (): string =>
  `node_${Date.now()}_${++counter}`;

export const generateEdgeId = (): string =>
  `edge_${Date.now()}_${++counter}`;

/** Human-readable default labels per node type. */
const defaultLabels: Record<NodeType, string> = {
  trigger: 'New Trigger',
  action: 'New Action',
  condition: 'New Condition',
  delay: 'New Delay',
  api: 'New API Call',
};

/** Create a fresh WorkflowNodeData for a given type. */
export const createNodeData = (type: NodeType): WorkflowNodeData => ({
  nodeType: type,
  label: defaultLabels[type],
  description: '',
  config: {},
});
