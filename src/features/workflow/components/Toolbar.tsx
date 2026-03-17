// ─── Toolbar — Undo / Redo + status indicators ─────────────────────

import { memo } from 'react';

interface ToolbarProps {
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  nodeCount: number;
  edgeCount: number;
}

function Toolbar({ onUndo, onRedo, canUndo, canRedo, nodeCount, edgeCount }: ToolbarProps) {
  return (
    <div className="absolute top-4 right-4 z-10 animate-fade-in-up">
      <div className="flex items-center gap-2 bg-canvas-surface/90 backdrop-blur-xl border border-canvas-border rounded-2xl px-4 py-2.5 shadow-2xl shadow-black/30">
        {/* Stats */}
        <div className="flex items-center gap-3 pr-3 border-r border-canvas-border">
          <span className="text-[11px] text-zinc-500">
            <span className="text-zinc-300 font-semibold">{nodeCount}</span> nodes
          </span>
          <span className="text-[11px] text-zinc-500">
            <span className="text-zinc-300 font-semibold">{edgeCount}</span> edges
          </span>
        </div>

        {/* Undo */}
        <button
          id="undo-button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo (Ctrl+Z)"
          className={`
            p-2 rounded-lg transition-all duration-200
            ${canUndo
              ? 'text-zinc-300 hover:bg-canvas-hover hover:text-white active:scale-90'
              : 'text-zinc-600 cursor-not-allowed'}
          `}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
        </button>

        {/* Redo */}
        <button
          id="redo-button"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo (Ctrl+Y)"
          className={`
            p-2 rounded-lg transition-all duration-200
            ${canRedo
              ? 'text-zinc-300 hover:bg-canvas-hover hover:text-white active:scale-90'
              : 'text-zinc-600 cursor-not-allowed'}
          `}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 1 1-2.13-9.36L23 10" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default memo(Toolbar);
