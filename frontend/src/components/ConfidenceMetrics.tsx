import { motion } from 'framer-motion';
import { Gauge, Microscope, ScrollText } from 'lucide-react';

import type { Metrics } from '../lib/types';

interface ConfidenceMetricsProps {
  metrics: Metrics | null;
}

export default function ConfidenceMetrics({ metrics }: ConfidenceMetricsProps) {
  if (!metrics) return null;

  const cards = [
    {
      label: 'Accuracy',
      value: `${metrics.accuracy}%`,
      score: metrics.accuracy,
      icon: Gauge,
      hint: 'Evidence confidence',
    },
    {
      label: 'Research Depth',
      value: `${metrics.research_depth}%`,
      score: metrics.research_depth,
      icon: Microscope,
      hint: `${metrics.papers_considered} papers considered`,
    },
    {
      label: 'Paper Density',
      value: `${metrics.word_count}`,
      score: Math.min(100, Math.round((metrics.word_count / 1800) * 100)),
      icon: ScrollText,
      hint: `${metrics.citation_count} citations used`,
    },
  ];

  return (
    <section className="rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-panel)]/90 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl">
      <div className="mb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-primary)]">
          Confidence Metrics
        </p>
        <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--color-foreground)]">
          Research quality snapshot
        </h3>
      </div>

      <div className="space-y-3">
        {cards.map((card, index) => {
          const Icon = card.icon;

          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[color:color-mix(in_srgb,var(--color-primary)_12%,transparent)] text-[var(--color-primary)]">
                  <Icon className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-primary)]">
                        {card.label}
                      </p>
                      <p className="mt-2 break-words text-3xl font-semibold leading-none text-[var(--color-foreground)]">
                        {card.value}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-[var(--color-secondary)]">{card.hint}</p>

                  <div className="mt-4">
                    <div className="h-2 overflow-hidden rounded-full bg-[var(--color-muted)]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${card.score}%` }}
                        transition={{ duration: 0.8, delay: 0.15 + index * 0.08 }}
                        className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-primary),color-mix(in_srgb,var(--color-primary)_55%,white))]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
