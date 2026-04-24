import { motion } from 'framer-motion';
import { ExternalLink, FileText, Microscope } from 'lucide-react';

import type { PaperEntry } from '../lib/types';

interface RetrievedPapersPanelProps {
  papers: PaperEntry[];
  onOpenPaper: (paper: PaperEntry) => void;
}

export default function RetrievedPapersPanel({
  papers,
  onOpenPaper,
}: RetrievedPapersPanelProps) {
  if (!papers.length) return null;

  return (
    <section className="rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-panel)]/90 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-primary)]">
            Retrieved Papers
          </p>
          <h3 className="mt-2 text-lg font-semibold tracking-tight text-[var(--color-foreground)]">
            Open a source panel
          </h3>
        </div>

        <p className="max-w-xl text-sm leading-6 text-[var(--color-secondary)]">
          Hover to inspect, click to open paper details in a floating window.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {papers.map((paper, index) => (
          <motion.button
            key={`${paper.id}-${index}`}
            type="button"
            whileHover={{ y: -4, scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onOpenPaper(paper)}
            className="group relative overflow-hidden rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-left transition"
          >
            <div className="absolute inset-x-0 top-0 h-0.5 bg-[linear-gradient(90deg,var(--color-primary),transparent)] opacity-0 transition group-hover:opacity-100" />

            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[color:color-mix(in_srgb,var(--color-primary)_12%,transparent)] text-[var(--color-primary)] transition duration-300 group-hover:scale-110">
                {index % 2 === 0 ? (
                  <Microscope className="h-5 w-5" />
                ) : (
                  <FileText className="h-5 w-5" />
                )}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)]">
                  Source {index + 1}
                </p>
                <p className="mt-1 max-w-[10rem] truncate text-xs uppercase tracking-[0.16em] text-[var(--color-secondary)]">
                  {paper.year}
                </p>
              </div>

              <ExternalLink className="ml-auto h-4 w-4 text-[var(--color-secondary)] transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-foreground)]" />
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
