import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, FileText, ScrollText, X } from 'lucide-react';

import type { PaperEntry } from '../lib/types';

interface PaperDetailsModalProps {
  open: boolean;
  paper: PaperEntry | null;
  onClose: () => void;
}

export default function PaperDetailsModal({
  open,
  paper,
  onClose,
}: PaperDetailsModalProps) {
  return (
    <AnimatePresence>
      {open && paper && (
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
              initial={{ opacity: 0, scale: 0.92, y: 28 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', stiffness: 240, damping: 24 }}
              className="relative flex h-[min(84vh,760px)] w-full max-w-3xl flex-col overflow-hidden rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-panel)]/95 shadow-[var(--shadow-strong)] backdrop-blur-2xl"
            >
              <div className="pointer-events-none absolute right-4 top-0 h-52 w-52 rounded-full bg-[color:color-mix(in_srgb,var(--color-primary)_18%,transparent)] blur-3xl" />

              <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4 md:px-6">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-[color:color-mix(in_srgb,var(--color-primary)_14%,transparent)] p-3 text-[var(--color-primary)]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-primary)]">
                      Retrieved Paper
                    </p>
                    <h3 className="mt-1 text-xl font-semibold text-[var(--color-foreground)]">
                      Source details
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

              <div className="explainable-scroll min-h-0 overflow-y-auto px-5 py-5 md:px-6 md:py-6">
                <section className="rounded-[1.75rem] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--color-primary)]">
                        {paper.year}
                      </p>
                      <h4 className="mt-3 text-2xl font-semibold leading-tight text-[var(--color-foreground)]">
                        {paper.title}
                      </h4>
                      <p className="mt-4 text-sm leading-7 text-[var(--color-secondary)]">
                        {paper.authors}
                      </p>
                    </div>

                    <a
                      href={paper.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-3 text-sm font-semibold text-[var(--color-foreground)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open Source
                    </a>
                  </div>
                </section>

                <section className="mt-5 rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                  <div className="flex items-center gap-2 text-[var(--color-primary)]">
                    <ScrollText className="h-4 w-4" />
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em]">
                      Abstract Summary
                    </p>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-[var(--color-foreground)]">
                    {paper.summary}
                  </p>
                </section>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
