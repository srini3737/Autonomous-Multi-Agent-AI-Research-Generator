import type { ElementType } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  LineChart,
  PenTool,
  Search,
  Sparkles,
  X,
} from 'lucide-react';

import { ALL_AGENTS, type AgentExplanation, type AgentKey } from '../lib/types';

const AGENT_META: Record<
  AgentKey,
  {
    label: string;
    icon: ElementType;
    accent: string;
    intro: string;
    whatHappens: string;
  }
> = {
  planner: {
    label: 'Planning',
    icon: BrainCircuit,
    accent: '#8b5cf6',
    intro: 'This phase builds the paper blueprint before the longer research pass begins.',
    whatHappens:
      'The planner breaks the topic into a formal academic structure, decides section order, and defines what each section should accomplish.',
  },
  retriever: {
    label: 'Retrieval',
    icon: Search,
    accent: '#0ea5e9',
    intro: 'This phase gathers the evidence base used by downstream agents.',
    whatHappens:
      'The retriever searches arXiv, selects the most relevant papers, and stores summaries so later stages can cite grounded context.',
  },
  analyzer: {
    label: 'Analysis',
    icon: LineChart,
    accent: '#10b981',
    intro: 'This phase translates raw papers into reusable research insight.',
    whatHappens:
      'The analyzer identifies themes, trends, research gaps, and recurring methods that should shape the final manuscript.',
  },
  writer: {
    label: 'Writing',
    icon: PenTool,
    accent: '#f97316',
    intro: 'This phase converts the plan and evidence into the paper itself.',
    whatHappens:
      'The writer expands the outline into long-form academic prose, streams sections live, and uses citations to ground major claims.',
  },
  reviewer: {
    label: 'Review',
    icon: CheckCircle2,
    accent: '#ec4899',
    intro: 'This phase improves clarity, coherence, and final polish.',
    whatHappens:
      'The reviewer tightens logic, improves transitions, checks citation consistency, and refines the final paper before delivery.',
  },
};

interface ExplainableModalProps {
  open: boolean;
  activeAgent: AgentKey | null;
  onClose: () => void;
  onSelectAgent: (agent: AgentKey) => void;
  explanations: Partial<Record<AgentKey, AgentExplanation>>;
  agentsRun: AgentKey[];
}

export default function ExplainableModal({
  open,
  activeAgent,
  onClose,
  onSelectAgent,
  explanations,
  agentsRun,
}: ExplainableModalProps) {
  const availableAgents = ALL_AGENTS.filter((agent) => agentsRun.includes(agent));
  const selectedAgent = activeAgent && explanations[activeAgent] ? activeAgent : availableAgents[0] ?? null;
  const explanation = selectedAgent ? explanations[selectedAgent] : null;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/45 backdrop-blur-lg"
            onClick={onClose}
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 32 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 24 }}
              transition={{ type: 'spring', stiffness: 250, damping: 24 }}
              className="relative flex h-[min(88vh,860px)] w-full max-w-6xl overflow-hidden rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-panel)]/95 shadow-[var(--shadow-strong)] backdrop-blur-2xl"
            >
              <div
                className="pointer-events-none absolute left-8 top-0 h-52 w-52 rounded-full blur-3xl"
                style={{
                  background: selectedAgent
                    ? `color-mix(in srgb, ${AGENT_META[selectedAgent].accent} 28%, transparent)`
                    : 'color-mix(in srgb, var(--color-primary) 18%, transparent)',
                }}
              />

              <aside className="relative hidden h-full w-[280px] shrink-0 border-r border-[var(--color-border)] bg-[var(--color-surface)]/90 p-5 lg:block">
                <div className="mb-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-primary)]">
                    Explainable Panels
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-foreground)]">
                    Phase explorer
                  </h2>
                </div>

                <div className="explainable-scroll max-h-[calc(88vh-170px)] space-y-3 overflow-y-auto pr-2">
                  {availableAgents.map((agent) => {
                    const meta = AGENT_META[agent];
                    const Icon = meta.icon;
                    const selected = selectedAgent === agent;

                    return (
                      <motion.button
                        key={agent}
                        type="button"
                        whileHover={{ x: 2 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onSelectAgent(agent)}
                        className="w-full rounded-[1.5rem] border p-4 text-left transition"
                        style={{
                          borderColor: selected ? meta.accent : 'var(--color-border)',
                          background: selected
                            ? `linear-gradient(180deg, color-mix(in srgb, ${meta.accent} 16%, var(--color-panel)), var(--color-surface))`
                            : 'var(--color-panel)',
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                            style={{
                              background: `color-mix(in srgb, ${meta.accent} 14%, var(--color-surface))`,
                              color: meta.accent,
                            }}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[var(--color-foreground)]">
                              {meta.label}
                            </p>
                            <p className="mt-1 text-xs leading-5 text-[var(--color-secondary)]">
                              {meta.intro}
                            </p>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </aside>

              <div className="relative flex min-w-0 flex-1 flex-col">
                <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 md:px-6">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-[color:color-mix(in_srgb,var(--color-primary)_14%,transparent)] p-3 text-[var(--color-primary)]">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-primary)]">
                        Floating Explanation Window
                      </p>
                      <h3 className="mt-1 text-xl font-semibold text-[var(--color-foreground)]">
                        {selectedAgent ? `${AGENT_META[selectedAgent].label} phase details` : 'Agent details'}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-secondary)] transition hover:text-[var(--color-foreground)]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="border-b border-[var(--color-border)] px-5 py-3 lg:hidden">
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {availableAgents.map((agent) => {
                      const meta = AGENT_META[agent];
                      return (
                        <button
                          key={agent}
                          type="button"
                          onClick={() => onSelectAgent(agent)}
                          className="whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em]"
                          style={{
                            borderColor:
                              selectedAgent === agent ? meta.accent : 'var(--color-border)',
                            color: selectedAgent === agent ? meta.accent : 'var(--color-secondary)',
                            background:
                              selectedAgent === agent
                                ? `color-mix(in srgb, ${meta.accent} 14%, transparent)`
                                : 'var(--color-surface)',
                          }}
                        >
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="explainable-scroll min-h-0 overflow-y-auto px-5 py-5 md:px-6 md:py-6">
                  {!selectedAgent || !explanation ? (
                    <div className="flex h-full items-center justify-center rounded-[1.5rem] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center text-sm text-[var(--color-secondary)]">
                      Run the pipeline first, then click Planning, Retrieval, Analysis, Writing, or
                      Review to inspect that phase.
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <motion.section
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-[1.75rem] border p-5 md:p-6"
                        style={{
                          borderColor: AGENT_META[selectedAgent].accent,
                          background: `linear-gradient(135deg, color-mix(in srgb, ${AGENT_META[selectedAgent].accent} 15%, var(--color-panel)), var(--color-surface))`,
                        }}
                      >
                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                          <div>
                            <p
                              className="text-sm font-semibold uppercase tracking-[0.22em]"
                              style={{ color: AGENT_META[selectedAgent].accent }}
                            >
                              {AGENT_META[selectedAgent].label}
                            </p>
                            <h4 className="mt-2 text-2xl font-semibold text-[var(--color-foreground)]">
                              {explanation.summary}
                            </h4>
                            <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--color-secondary)]">
                              {AGENT_META[selectedAgent].intro}
                            </p>
                          </div>

                          {explanation.model && (
                            <div className="rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-secondary)]">
                              <div>Model: {explanation.model.model}</div>
                              <div>Temperature: {explanation.model.temperature}</div>
                            </div>
                          )}
                        </div>
                      </motion.section>

                      <div className="grid gap-4 xl:grid-cols-2">
                        <section className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-primary)]">
                            What Happened In This Phase
                          </p>
                          <p className="mt-3 text-sm leading-7 text-[var(--color-foreground)]">
                            {AGENT_META[selectedAgent].whatHappens}
                          </p>
                        </section>

                        <section className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-primary)]">
                            How The Agent Worked
                          </p>
                          <p className="mt-3 text-sm leading-7 text-[var(--color-foreground)]">
                            The explanation below comes from the actual agent output captured during
                            the run, so this panel reflects what the system did rather than a generic
                            placeholder description.
                          </p>
                        </section>
                      </div>

                      {explanation.sections.map((section, index) => (
                        <motion.section
                          key={`${section.title}-${index}`}
                          initial={{ opacity: 0, y: 18 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full"
                              style={{
                                background: `color-mix(in srgb, ${AGENT_META[selectedAgent].accent} 14%, transparent)`,
                                color: AGENT_META[selectedAgent].accent,
                              }}
                            >
                              <ChevronRight className="h-4 w-4" />
                            </span>
                            <h5 className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-primary)]">
                              {section.title}
                            </h5>
                          </div>
                          <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[var(--color-foreground)]">
                            {section.content}
                          </div>
                        </motion.section>
                      ))}

                      {explanation.artifact_preview && (
                        <section className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-muted)] p-5">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-primary)]">
                            Captured Output Preview
                          </p>
                          <pre className="mt-4 overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-6 text-[var(--color-foreground)]">
                            {explanation.artifact_preview}
                          </pre>
                        </section>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
