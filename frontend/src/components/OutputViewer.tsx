import { useMemo } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';

import type { CitationEntry } from '../lib/types';

interface OutputViewerProps {
  markdown: string;
  isGenerating: boolean;
  citationMap: Record<string, CitationEntry>;
}

const LoadingPaper = () => (
  <div className="space-y-6">
    <div className="h-10 w-3/4 animate-pulse rounded-2xl bg-[var(--color-muted)]" />
    {Array.from({ length: 8 }).map((_, index) => (
      <div
        key={index}
        className="h-4 animate-pulse rounded-full bg-[var(--color-muted)]"
        style={{ width: `${92 - index * 5}%` }}
      />
    ))}
  </div>
);

export default function OutputViewer({
  markdown,
  isGenerating,
  citationMap,
}: OutputViewerProps) {
  const processedMarkdown = useMemo(
    () => markdown.replace(/\[(\d+)\](?!\()/g, '[$1](cite:$1)'),
    [markdown],
  );

  if (!markdown && !isGenerating) {
    return null;
  }

  return (
    <section className="rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-panel)]/92 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl md:p-7">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-primary)]">
            Paper Viewer
          </p>
          <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--color-foreground)]">
            Live manuscript output
          </h3>
        </div>
        <div className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-medium text-[var(--color-secondary)]">
          {isGenerating ? 'Streaming' : 'Ready'}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[1.75rem] border border-[var(--color-border)] bg-[var(--paper)] px-6 py-10 shadow-[var(--shadow-paper)] md:px-12 md:py-14"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,var(--color-primary),transparent)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.09),transparent_34%)]" />

        {!markdown && isGenerating ? (
          <LoadingPaper />
        ) : (
          <article className="paper-prose relative z-10">
            <ReactMarkdown
              components={{
                h1: ({ node: _node, ...props }) => (
                  <h1 {...props} className="mb-10 text-center text-4xl font-semibold leading-tight text-[var(--paper-foreground)]" />
                ),
                h2: ({ node: _node, ...props }) => (
                  <h2 {...props} className="mt-10 border-b border-[var(--paper-border)] pb-3 text-sm font-semibold uppercase tracking-[0.22em] text-[var(--color-primary)]" />
                ),
                h3: ({ node: _node, ...props }) => (
                  <h3 {...props} className="mt-7 text-xl font-semibold text-[var(--paper-foreground)]" />
                ),
                p: ({ node: _node, ...props }) => (
                  <p {...props} className="my-5 text-[1.03rem] leading-8 text-[var(--paper-foreground)]" />
                ),
                ol: ({ node: _node, ...props }) => (
                  <ol {...props} className="my-5 list-decimal space-y-2 pl-6 text-[var(--paper-foreground)]" />
                ),
                ul: ({ node: _node, ...props }) => (
                  <ul {...props} className="my-5 list-disc space-y-2 pl-6 text-[var(--paper-foreground)]" />
                ),
                li: ({ node: _node, ...props }) => (
                  <li {...props} className="leading-8" />
                ),
                blockquote: ({ node: _node, ...props }) => (
                  <blockquote
                    {...props}
                    className="my-6 border-l-4 border-[var(--color-primary)] bg-[var(--color-muted)] px-5 py-3 italic text-[var(--color-secondary)]"
                  />
                ),
                a: ({ node: _node, href, children, ...props }) => {
                  if (typeof href === 'string' && href.startsWith('cite:')) {
                    const citationId = href.replace('cite:', '');
                    const citation = citationMap[citationId];

                    return (
                      <span className="group relative inline-flex">
                        <span
                          {...props}
                          className="cursor-help rounded px-1 font-medium text-[var(--color-primary)] transition hover:bg-[color:color-mix(in_srgb,var(--color-primary)_12%,transparent)]"
                        >
                          [{citationId}]
                        </span>
                        {citation && (
                          <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-3 hidden w-72 -translate-x-1/2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] p-4 text-left shadow-[var(--shadow-soft)] group-hover:block">
                            <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary)]">
                              Source [{citationId}]
                            </span>
                            <span className="mt-2 block text-sm font-semibold text-[var(--color-foreground)]">
                              {citation.title}
                            </span>
                            <span className="mt-1 block text-xs leading-5 text-[var(--color-secondary)]">
                              {citation.authors} ({citation.year})
                            </span>
                            <span className="mt-3 block text-xs leading-5 text-[var(--color-foreground)]">
                              {citation.summary}
                            </span>
                          </span>
                        )}
                      </span>
                    );
                  }

                  return (
                    <a
                      {...props}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-[var(--color-primary)] underline decoration-[color:color-mix(in_srgb,var(--color-primary)_45%,transparent)] underline-offset-4"
                    >
                      {children}
                    </a>
                  );
                },
              }}
            >
              {processedMarkdown}
            </ReactMarkdown>
          </article>
        )}

        {isGenerating && markdown && (
          <div className="mt-10 flex items-center gap-3 border-t border-[var(--paper-border)] pt-6 text-sm text-[var(--color-secondary)]">
            <motion.span
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="inline-flex h-2.5 w-2.5 rounded-full bg-[var(--color-primary)]"
            />
            Writer is still streaming paragraphs into the paper viewer.
          </div>
        )}
      </motion.div>
    </section>
  );
}
