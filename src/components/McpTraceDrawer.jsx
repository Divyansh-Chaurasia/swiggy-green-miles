import React, { useEffect, useRef, useState } from 'react';
import { Terminal, Trash2, RotateCcw, ChevronDown, ChevronRight, Radio } from 'lucide-react';

const TOOL_COLORS = {
  get_restaurants: 'text-sky-400 border-sky-500/30 bg-sky-500/10',
  get_menu: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
  create_address: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
  validate_green_pickup: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/15',
  verify_green_pickup: 'text-green-300 border-green-400/50 bg-green-500/20',
  get_green_profile: 'text-violet-400 border-violet-500/30 bg-violet-500/10',
  claim_reward: 'text-pink-400 border-pink-500/40 bg-pink-500/15',
};

function TraceEntry({ entry, isLatest }) {
  const [expanded, setExpanded] = useState(true);
  const badgeClass =
    TOOL_COLORS[entry.toolName] || 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';

  const requestObj = {
    jsonrpc: '2.0',
    id: entry.id,
    method: 'tools/call',
    params: {
      name: entry.toolName,
      arguments: entry.args,
    },
  };

  const responseObj = {
    jsonrpc: '2.0',
    id: entry.id,
    result: {
      content: [
        {
          type: 'text',
          text: JSON.stringify(entry.result, null, 2),
        },
      ],
    },
  };

  return (
    <div
      className={`rounded-lg border transition-colors ${
        isLatest
          ? 'border-emerald-500/50 bg-[#07140b]'
          : 'border-neutral-800/90 bg-[#0a0f0c]'
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-2.5 py-2 text-left hover:bg-emerald-500/5"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {expanded ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-emerald-500/70" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-emerald-500/70" />
          )}
          <span
            className={`truncate rounded border px-1.5 py-0.5 font-mono text-[10.5px] font-semibold ${badgeClass}`}
          >
            {entry.toolName}
          </span>
          {entry.tag && (
            <span
              className={`shrink-0 rounded px-1 py-0.5 font-mono text-[9.5px] font-bold uppercase ${
                entry.tag === 'BLOCKED'
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {entry.tag}
            </span>
          )}
        </div>
        <span className="shrink-0 font-mono text-[9.5px] text-neutral-500">
          #{entry.id} · {entry.time}
        </span>
      </button>

      {expanded && (
        <div className="space-y-2 border-t border-neutral-800/80 px-2.5 py-2 font-mono text-[10px] leading-[1.45]">
          <div>
            <div className="mb-1 flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-neutral-400">
              <span className="text-emerald-400">→</span> REQUEST (tools/call)
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded bg-black/60 p-2 text-emerald-400/95">
              {JSON.stringify(requestObj, null, 2)}
            </pre>
          </div>

          <div>
            <div className="mb-1 flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-neutral-400">
              <span className="text-lime-300">←</span> RESPONSE (JSON-RPC 2.0)
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded bg-black/60 p-2 text-lime-300/90">
              {JSON.stringify(responseObj, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

export function McpTraceDrawer({ traces, onClear, onResetDemo }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [traces]);

  return (
    <aside className="flex h-[844px] w-[380px] shrink-0 flex-col overflow-hidden rounded-[24px] border border-emerald-500/25 bg-[#050806] shadow-2xl">
      {/* Terminal header */}
      <div className="flex items-center justify-between border-b border-emerald-500/20 bg-[#080e0a] px-3.5 py-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400">
            <Terminal className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="truncate font-mono text-[12px] font-bold text-emerald-300">
                Swiggy MCP Trace
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-400">
                <Radio className="h-2.5 w-2.5 animate-pulse" />
                LIVE
              </span>
            </div>
            <p className="truncate font-mono text-[9.5px] text-neutral-500">
              JSON-RPC 2.0 · tools/call · {traces.length} events
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onResetDemo}
            title="Reset demo state (340 Miles)"
            className="flex items-center gap-1 rounded-md border border-neutral-700 bg-neutral-900 px-2 py-1 font-mono text-[9.5px] text-neutral-300 transition hover:border-emerald-500/50 hover:text-emerald-300"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={onClear}
            title="Clear trace log"
            className="flex items-center gap-1 rounded-md border border-neutral-700 bg-neutral-900 px-2 py-1 font-mono text-[9.5px] text-neutral-300 transition hover:border-red-500/50 hover:text-red-300"
          >
            <Trash2 className="h-2.5 w-2.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Console status line */}
      <div className="flex items-center justify-between border-b border-neutral-900 bg-black/50 px-3.5 py-1.5 font-mono text-[9.5px] text-neutral-500">
        <span>endpoint: mock://swiggy.mcp/v2/green-miles</span>
        <span className="text-emerald-500/80">● 200 OK</span>
      </div>

      {/* Scrollable JSON-RPC feed */}
      <div
        ref={scrollRef}
        className="mcp-scroll flex-1 space-y-2.5 overflow-y-auto p-3"
      >
        {traces.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center px-6">
            <Terminal className="mb-2 h-8 w-8 text-emerald-500/30" />
            <p className="font-mono text-[11px] text-neutral-400">
              Waiting for MCP tool calls...
            </p>
            <p className="mt-1 font-mono text-[9.5px] text-neutral-600">
              Interact with the Swiggy phone frame to stream JSON-RPC 2.0 payloads.
            </p>
          </div>
        ) : (
          traces.map((entry, idx) => (
            <TraceEntry
              key={entry.id}
              entry={entry}
              isLatest={idx === traces.length - 1}
            />
          ))
        )}
      </div>
    </aside>
  );
}
