// ─── Node Detail Panel ──────────────────────────────────────────────
// Shows when a node is selected. Allows editing label & description.

import { memo, useCallback, useState, useEffect } from 'react';
import type { WorkflowNode } from '../types';

interface NodeDetailPanelProps {
  node: WorkflowNode;
  onUpdate: (id: string, data: Partial<WorkflowNode['data']>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

const badgeColor: Record<string, string> = {
  trigger: 'bg-amber-500',
  action: 'bg-blue-500',
  condition: 'bg-emerald-500',
  delay: 'bg-orange-500',
  api: 'bg-violet-500',
};

function NodeDetailPanel({ node, onUpdate, onDelete, onClose }: NodeDetailPanelProps) {
  const [label, setLabel] = useState(node.data.label);
  const [description, setDescription] = useState(node.data.description ?? '');

  // Sync when selected node changes
  useEffect(() => {
    setLabel(node.data.label);
    setDescription(node.data.description ?? '');
  }, [node.id, node.data.label, node.data.description]);

  const handleSave = useCallback(() => {
    onUpdate(node.id, { label, description });
  }, [node.id, label, description, onUpdate]);

  const badge = badgeColor[node.data.nodeType] ?? 'bg-gray-500';

  return (
    <div className="absolute bottom-4 right-4 z-10 w-72 animate-fade-in-up">
      <div className="bg-canvas-surface/95 backdrop-blur-xl border border-canvas-border rounded-2xl shadow-2xl shadow-black/30 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-canvas-border">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${badge}`} />
            <span className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              {node.data.nodeType} node
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-300 transition-colors p-1 rounded-lg hover:bg-canvas-hover"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3">
          <div>
            <label className="block text-[11px] uppercase tracking-wider text-zinc-500 mb-1">Label</label>
            <input
              id="node-label-input"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onBlur={handleSave}
              className="w-full bg-canvas-bg border border-canvas-border rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider text-zinc-500 mb-1">Description</label>
            <textarea
              id="node-description-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleSave}
              rows={2}
              className="w-full bg-canvas-bg border border-canvas-border rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
            />
          </div>

          <div className="text-[10px] text-zinc-600 font-mono">
            ID: {node.id}
          </div>

          <button
            id="delete-node-button"
            onClick={() => onDelete(node.id)}
            className="w-full mt-1 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium hover:bg-red-500/20 hover:border-red-500/40 transition-all active:scale-95"
          >
            Delete Node
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(NodeDetailPanel);
