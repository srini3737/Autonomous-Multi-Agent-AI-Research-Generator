import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { TerminalSquare } from 'lucide-react';

import type { LogEntry } from '../lib/types';

interface ThinkingLogsProps {
  logs: LogEntry[];
}

const AGENT_COLORS: Record<string, string> = {
  System: '#94a3b8',
  Planner: '#8b5cf6',
  Retriever: '#0ea5e9',
  Analyzer: '#10b981',
  Writer: '#f97316',
  Reviewer: '#ec4899',
};

export default function ThinkingLogs({ logs }: ThinkingLogsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [logs]);

  return (
    <section className="rounded-[2rem] border border-[var(--color-border)] bg-[#0b1221] shadow-[var(--shadow-soft)]">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/5 p-2 text-slate-400">
            <TerminalSquare className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400">
              Live Agent Logs
            </p>
            <p className="mt-1 text-sm text-slate-300">Real-time progress and fallback handling</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-rose-500/80" />
          <span className="h-3 w-3 rounded-full bg-amber-400/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
        </div>
      </div>

      <div ref={scrollRef} className="h-[320px] overflow-y-auto px-5 py-5 font-mono text-sm">
        {logs.length === 0 ? (
          <p className="pt-10 text-center text-slate-500">System ready. Waiting for a run to begin.</p>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-white/5 bg-white/[0.03] px-4 py-3"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-slate-500">
                      {log.timestamp.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: false,
                      })}
                    </span>
                    <span
                      className="text-xs font-semibold uppercase tracking-[0.18em]"
                      style={{ color: AGENT_COLORS[log.agent] ?? '#cbd5e1' }}
                    >
                      {log.agent}
                    </span>
                  </div>
                  <p className="text-sm leading-6 text-slate-200">{log.message}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
