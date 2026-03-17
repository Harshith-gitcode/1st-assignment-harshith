// ─── Node Library Panel ─────────────────────────────────────────────
// Buttons to add each node type to the canvas.

import { memo } from 'react';
import type { NodeType } from '../types';

interface NodeLibraryProps {
  onAddNode: (type: NodeType) => void;
}

const nodeOptions: { type: NodeType; label: string; icon: string; color: string }[] = [
  { type: 'trigger', label: 'Trigger', icon: '⚡', color: 'from-amber-500 to-amber-600' },
  { type: 'action', label: 'Action', icon: '▶', color: 'from-blue-500 to-blue-600' },
  { type: 'condition', label: 'Condition', icon: '◆', color: 'from-emerald-500 to-emerald-600' },
  { type: 'delay', label: 'Delay', icon: '⏱', color: 'from-orange-500 to-orange-600' },
  { type: 'api', label: 'API Call', icon: '🔗', color: 'from-violet-500 to-violet-600' },
];

function NodeLibrary({ onAddNode }: NodeLibraryProps) {
  return (
    <div className="absolute top-4 left-4 z-10 animate-fade-in-up">
      <div className="bg-canvas-surface/90 backdrop-blur-xl border border-canvas-border rounded-2xl p-4 shadow-2xl shadow-black/30 w-52">
        {/* Header */}
        <h2 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold mb-3 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse-glow" />
          Node Library
        </h2>

        {/* Buttons */}
        <div className="flex flex-col gap-2">
          {nodeOptions.map(({ type, label, icon, color }) => (
            <button
              key={type}
              id={`add-node-${type}`}
              onClick={() => onAddNode(type)}
              className={`
                group flex items-center gap-3 px-3 py-2.5 rounded-xl
                bg-canvas-bg/60 border border-canvas-border
                hover:border-indigo-500/40 hover:bg-canvas-hover
                transition-all duration-200 text-left
                active:scale-95
              `}
            >
              <span
                className={`w-8 h-8 rounded-lg bg-gradient-to-br ${color}
                  flex items-center justify-center text-sm text-white
                  shadow-lg shadow-black/20
                  group-hover:shadow-xl transition-shadow duration-200`}
              >
                {icon}
              </span>
              <div>
                <span className="text-sm text-zinc-200 font-medium">{label}</span>
                <span className="block text-[10px] text-zinc-500 capitalize">{type} node</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default memo(NodeLibrary);
