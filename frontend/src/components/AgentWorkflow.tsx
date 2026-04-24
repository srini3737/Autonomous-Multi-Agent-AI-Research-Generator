import { Fragment, type ElementType, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { BrainCircuit, CheckCircle2, CircleDashed, LineChart, PenTool, Search } from 'lucide-react';

import {
  ALL_AGENTS,
  type AgentExplanation,
  type AgentKey,
  type WorkflowItem,
} from '../lib/types';
import {
  AnalyzerAnimation,
  PlannerAnimation,
  RetrieverAnimation,
  ReviewerAnimation,
  WriterAnimation,
} from './AgentAnimations';

const AGENT_META: Record<
  AgentKey,
  { label: string; icon: ElementType; accent: string; animation: ReactNode }
> = {
  planner: {
    label: 'Planner',
    icon: BrainCircuit,
    accent: '#8b5cf6',
    animation: <PlannerAnimation />,
  },
  retriever: {
    label: 'Retriever',
    icon: Search,
    accent: '#0ea5e9',
    animation: <RetrieverAnimation />,
  },
  analyzer: {
    label: 'Analyzer',
    icon: LineChart,
    accent: '#10b981',
    animation: <AnalyzerAnimation />,
  },
  writer: {
    label: 'Writer',
    icon: PenTool,
    accent: '#f97316',
    animation: <WriterAnimation />,
  },
  reviewer: {
    label: 'Reviewer',
    icon: CheckCircle2,
    accent: '#ec4899',
    animation: <ReviewerAnimation />,
  },
};

interface AgentWorkflowProps {
  activeAgent: AgentKey | null;
  workflow: WorkflowItem[];
  explanations: Partial<Record<AgentKey, AgentExplanation>>;
}

export default function AgentWorkflow({
  activeAgent,
  workflow,
  explanations,
}: AgentWorkflowProps) {
  const workflowMap = Object.fromEntries(workflow.map((item) => [item.agent, item]));

  return (
    <section className="rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-panel)]/90 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-primary)]">
            Agent Workflow
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--color-foreground)]">
            Real-time pipeline visibility
          </h3>
        </div>
        <div className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-medium text-[var(--color-secondary)]">
          {activeAgent ? `${AGENT_META[activeAgent].label} active` : 'Awaiting run'}
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex min-w-[880px] items-start justify-between gap-2">
          {ALL_AGENTS.map((agent, index) => {
            const workflowItem = workflowMap[agent];
            const selected = workflowItem?.selected ?? false;
            const completed = workflowItem?.completed ?? false;
            const active = activeAgent === agent;
            const explanation = explanations[agent];
            const meta = AGENT_META[agent];
            const Icon = meta.icon;

            return (
              <Fragment key={agent}>
                <div className="flex w-40 flex-col items-center text-center">
                  <motion.div
                    animate={
                      active
                        ? {
                            y: [0, -4, 0],
                            boxShadow: [
                              '0 0 0 rgba(0,0,0,0)',
                              `0 0 28px color-mix(in srgb, ${meta.accent} 40%, transparent)`,
                              '0 0 0 rgba(0,0,0,0)',
                            ],
                          }
                        : undefined
                    }
                    transition={{ duration: 2, repeat: active ? Infinity : 0 }}
                    className="relative flex h-20 w-20 items-center justify-center rounded-[1.75rem] border"
                    style={{
                      borderColor: completed || active ? meta.accent : 'var(--color-border)',
                      background: !selected
                        ? 'var(--color-muted)'
                        : completed
                          ? `color-mix(in srgb, ${meta.accent} 16%, var(--color-surface))`
                          : 'var(--color-surface)',
                      opacity: selected ? 1 : 0.45,
                    }}
                  >
                    <Icon
                      className="h-7 w-7"
                      style={{
                        color: completed || active ? meta.accent : 'var(--color-secondary)',
                      }}
                    />
                    {!selected && (
                      <CircleDashed className="absolute -right-1 -top-1 h-5 w-5 rounded-full bg-[var(--color-panel)] p-0.5 text-[var(--color-secondary)]" />
                    )}
                  </motion.div>

                  <p
                    className="mt-4 text-sm font-semibold uppercase tracking-[0.18em]"
                    style={{
                      color: completed || active ? meta.accent : 'var(--color-foreground)',
                    }}
                  >
                    {meta.label}
                  </p>
                  <p className="mt-2 min-h-12 text-xs leading-5 text-[var(--color-secondary)]">
                    {workflowItem?.summary ||
                      (selected
                        ? 'Selected for this run.'
                        : 'Skipped by the user.')}
                  </p>
                  <div className="mt-4 min-h-14 w-full">
                    {active ? meta.animation : completed ? (
                      <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-muted)] px-3 py-2 text-xs text-[var(--color-secondary)]">
                        {explanation?.uses_fallback ? 'Completed with fallback handling' : 'Completed'}
                      </div>
                    ) : null}
                  </div>
                </div>

                {index < ALL_AGENTS.length - 1 && (
                  <div className="mt-10 flex flex-1 items-center">
                    <div className="relative h-1 w-full rounded-full bg-[var(--color-border)]">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: completed ? 1 : 0 }}
                        transition={{ duration: 0.5 }}
                        className="absolute inset-0 origin-left rounded-full"
                        style={{ background: meta.accent }}
                      />
                    </div>
                  </div>
                )}
              </Fragment>
            );
          })}
        </div>
      </div>
    </section>
  );
}
