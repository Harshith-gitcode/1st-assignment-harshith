// ─── Custom Workflow Node ───────────────────────────────────────────
// Each node type gets a unique color accent and icon.

import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { WorkflowNode } from '../types';

/** Color map per node type */
const colorMap: Record<string, { bg: string; border: string; icon: string }> = {
  trigger: { bg: 'bg-amber-500/10', border: 'border-amber-500/50', icon: '⚡' },
  action: { bg: 'bg-blue-500/10', border: 'border-blue-500/50', icon: '▶' },
  condition: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/50', icon: '◆' },
  delay: { bg: 'bg-orange-500/10', border: 'border-orange-500/50', icon: '⏱' },
  api: { bg: 'bg-violet-500/10', border: 'border-violet-500/50', icon: '🔗' },
};

const badgeColor: Record<string, string> = {
  trigger: 'bg-amber-500',
  action: 'bg-blue-500',
  condition: 'bg-emerald-500',
  delay: 'bg-orange-500',
  api: 'bg-violet-500',
};

function WorkflowNodeComponent({ data, selected }: NodeProps<WorkflowNode>) {
  const nodeType = data.nodeType as string;
  const label = data.label as string;
  const description = data.description as string | undefined;
  const colors = colorMap[nodeType] ?? colorMap['action']!;
  const badge = badgeColor[nodeType] ?? 'bg-gray-500';

  return (
    <div
      className={`
        relative min-w-[180px] rounded-xl border px-4 py-3
        backdrop-blur-sm transition-all duration-200
        ${colors.bg} ${colors.border}
        ${selected ? 'ring-2 ring-indigo-500 shadow-glow' : 'shadow-lg shadow-black/20'}
        hover:shadow-node-hover hover:scale-[1.02]
      `}
    >
      {/* ── Target handle (top) ── */}
      <Handle
        type="target"
        position={Position.Top}
        className="!-top-[5px]"
      />

      {/* ── Header ── */}
      <div className="flex items-center gap-2 mb-1">
        <span
          className={`w-6 h-6 rounded-md ${badge} flex items-center justify-center text-xs text-white font-bold`}
        >
          {colors.icon}
        </span>
        <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
          {nodeType}
        </span>
      </div>

      {/* ── Label ── */}
      <p className="text-sm font-medium text-zinc-100 truncate">{label}</p>

      {/* ── Description ── */}
      {description && (
        <p className="text-[11px] text-zinc-500 mt-0.5 truncate">{description}</p>
      )}

      {/* ── Source handle (bottom) ── */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!-bottom-[5px]"
      />
    </div>
  );
}

export default memo(WorkflowNodeComponent);
