import type { ElementType } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpenCheck,
  BrainCircuit,
  Check,
  CheckCircle2,
  LineChart,
  PenTool,
  Search,
  Zap,
} from 'lucide-react';

import { ALL_AGENTS, type AgentKey } from '../lib/types';

const AGENT_META: Record<
  AgentKey,
  { label: string; icon: ElementType; description: string; accent: string }
> = {
  planner: {
    label: 'Planner',
    icon: BrainCircuit,
    description: 'Builds the academic outline and section goals.',
    accent: '#8b5cf6',
  },
  retriever: {
    label: 'Retriever',
    icon: Search,
    description: 'Fetches papers and populates the RAG memory.',
    accent: '#0ea5e9',
  },
  analyzer: {
    label: 'Analyzer',
    icon: LineChart,
    description: 'Extracts trends, gaps, and key insights.',
    accent: '#10b981',
  },
  writer: {
    label: 'Writer',
    icon: PenTool,
    description: 'Streams a long-form research paper to the viewer.',
    accent: '#f97316',
  },
  reviewer: {
    label: 'Reviewer',
    icon: CheckCircle2,
    description: 'Polishes the final manuscript for publication quality.',
    accent: '#ec4899',
  },
};

interface AgentSelectorProps {
  selected: AgentKey[];
  onChange: (agents: AgentKey[]) => void;
  disabled?: boolean;
}

export default function AgentSelector({
  selected,
  onChange,
  disabled = false,
}: AgentSelectorProps) {
  const allSelected = selected.length === ALL_AGENTS.length;

  const toggleAgent = (agent: AgentKey) => {
    if (disabled) return;
    if (selected.includes(agent)) {
      onChange(selected.filter((item) => item !== agent));
      return;
    }

    const ordered = ALL_AGENTS.filter((item) => [...selected, agent].includes(item));
    onChange(ordered);
  };

  const runFullPipeline = () => {
    if (disabled) return;
    onChange([...ALL_AGENTS]);
  };

  return (
    <section className="w-full max-w-6xl px-4">
      <div className="rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-panel)]/90 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl">
        <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-muted)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-primary)]">
              <BookOpenCheck className="h-3.5 w-3.5" />
              Selective Agent Execution
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-foreground)]">
              Choose the workflow you want to run
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-secondary)]">
              Selected agents run in order and skipped agents stay skipped. The pipeline falls back
              gracefully when an upstream artifact is unavailable.
            </p>
          </div>

          <motion.button
            type="button"
            whileHover={{ scale: disabled ? 1 : 1.02 }}
            whileTap={{ scale: disabled ? 1 : 0.98 }}
            onClick={runFullPipeline}
            disabled={disabled}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition"
            style={{
              borderColor: allSelected ? 'var(--color-primary)' : 'var(--color-border)',
              background: allSelected
                ? 'color-mix(in srgb, var(--color-primary) 14%, var(--color-panel))'
                : 'var(--color-surface)',
              color: allSelected ? 'var(--color-primary)' : 'var(--color-foreground)',
              opacity: disabled ? 0.65 : 1,
            }}
          >
            <Zap className="h-4 w-4" />
            Run Full Pipeline
          </motion.button>
        </div>

        <div className="grid gap-3 md:grid-cols-5">
          {ALL_AGENTS.map((agent) => {
            const meta = AGENT_META[agent];
            const selectedState = selected.includes(agent);
            const Icon = meta.icon;

            return (
              <motion.button
                key={agent}
                type="button"
                whileHover={{ y: disabled ? 0 : -2 }}
                whileTap={{ scale: disabled ? 1 : 0.98 }}
                disabled={disabled}
                onClick={() => toggleAgent(agent)}
                className="group relative overflow-hidden rounded-[1.5rem] border p-4 text-left transition"
                style={{
                  borderColor: selectedState ? meta.accent : 'var(--color-border)',
                  background: selectedState
                    ? `linear-gradient(180deg, color-mix(in srgb, ${meta.accent} 15%, var(--color-panel)), var(--color-surface))`
                    : 'var(--color-surface)',
                  opacity: disabled ? 0.7 : 1,
                }}
              >
                <div
                  className="absolute inset-x-0 top-0 h-1"
                  style={{
                    background: selectedState
                      ? `linear-gradient(90deg, ${meta.accent}, color-mix(in srgb, ${meta.accent} 30%, transparent))`
                      : 'transparent',
                  }}
                />

                <div className="mb-4 flex items-center justify-between">
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border"
                    style={{
                      borderColor: selectedState ? meta.accent : 'var(--color-border)',
                      background: selectedState
                        ? `color-mix(in srgb, ${meta.accent} 15%, var(--color-surface))`
                        : 'var(--color-muted)',
                    }}
                  >
                    <Icon
                      className="h-5 w-5"
                      style={{ color: selectedState ? meta.accent : 'var(--color-secondary)' }}
                    />
                  </div>

                  <div
                    className="flex h-6 w-10 items-center rounded-full border px-1"
                    style={{
                      borderColor: selectedState ? meta.accent : 'var(--color-border)',
                      background: selectedState
                        ? `color-mix(in srgb, ${meta.accent} 18%, transparent)`
                        : 'var(--color-muted)',
                    }}
                  >
                    <motion.div
                      animate={{ x: selectedState ? 16 : 0 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className="h-4 w-4 rounded-full"
                      style={{
                        background: selectedState ? meta.accent : 'var(--color-secondary)',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex h-6 min-w-6 items-center justify-center rounded-full border px-1.5"
                      style={{
                        borderColor: selectedState ? meta.accent : 'var(--color-border)',
                        color: selectedState ? meta.accent : 'var(--color-secondary)',
                        background: selectedState
                          ? `color-mix(in srgb, ${meta.accent} 14%, transparent)`
                          : 'var(--color-muted)',
                      }}
                    >
                      {selectedState ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-current opacity-60" />
                      )}
                    </span>

                    <h3
                      className="text-sm font-semibold uppercase tracking-[0.18em]"
                      style={{ color: selectedState ? meta.accent : 'var(--color-foreground)' }}
                    >
                      {meta.label}
                    </h3>
                  </div>

                  <p className="mt-2 text-sm leading-6 text-[var(--color-secondary)]">
                    {meta.description}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        {selected.length === 0 && (
          <p className="mt-4 text-sm font-medium text-rose-500">
            Select at least one agent to start generation.
          </p>
        )}
      </div>
    </section>
  );
}
