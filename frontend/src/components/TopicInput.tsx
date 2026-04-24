import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FileText, Sparkles, X } from 'lucide-react';

interface TopicInputProps {
  onSubmit: (topic: string, referenceDocumentation?: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

const SUGGESTIONS = [
  'Multi-agent systems for scientific discovery',
  'RAG-enhanced AI research assistants',
  'LLM transparency in autonomous workflows',
  'Generative AI applications in healthcare',
];

export default function TopicInput({
  onSubmit,
  isLoading,
  disabled = false,
}: TopicInputProps) {
  const [topic, setTopic] = useState('');
  const [referenceDocumentation, setReferenceDocumentation] = useState('');
  const [referenceName, setReferenceName] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!topic.trim() || isLoading || disabled) return;
    onSubmit(topic.trim(), referenceDocumentation.trim());
  };

  const handleReferenceFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    setReferenceDocumentation(text.slice(0, 50000));
    setReferenceName(file.name);
    event.target.value = '';
  };

  const clearReference = () => {
    setReferenceDocumentation('');
    setReferenceName('');
  };

  return (
    <section className="w-full max-w-6xl px-4">
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-panel)]/90 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl"
      >
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-2xl bg-[color:color-mix(in_srgb,var(--color-primary)_14%,transparent)] p-3 text-[var(--color-primary)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-primary)]">
              Research Prompt
            </p>
            <p className="mt-1 text-sm text-[var(--color-secondary)]">
              Describe the research topic, thesis, or survey area you want the agents to study.
            </p>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="grid gap-4">
            <textarea
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="Example: Assess how autonomous multi-agent AI systems use retrieval-augmented generation to produce high-quality long-form research with transparent reasoning."
              disabled={isLoading || disabled}
              rows={5}
              className="resize-none rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-4 text-base leading-7 text-[var(--color-foreground)] outline-none transition placeholder:text-[var(--color-secondary)] focus:border-[var(--color-primary)]"
            />

            <div className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[color:color-mix(in_srgb,var(--color-primary)_12%,transparent)] text-[var(--color-primary)]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--color-foreground)]">
                      Reference documentation
                    </p>
                    <p className="mt-1 truncate text-xs text-[var(--color-secondary)]">
                      {referenceName || 'Optional structure template for the final paper'}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center justify-center rounded-2xl border border-[var(--color-border)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]">
                    Upload
                    <input
                      type="file"
                      accept=".txt,.md,.markdown,.csv,.tex"
                      onChange={(event) => {
                        void handleReferenceFile(event);
                      }}
                      disabled={isLoading || disabled}
                      className="sr-only"
                    />
                  </label>
                  {referenceDocumentation && (
                    <button
                      type="button"
                      onClick={clearReference}
                      disabled={isLoading || disabled}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--color-border)] text-[var(--color-secondary)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                      aria-label="Clear reference documentation"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <textarea
                value={referenceDocumentation}
                onChange={(event) => {
                  setReferenceDocumentation(event.target.value.slice(0, 50000));
                  setReferenceName(event.target.value ? 'Pasted reference structure' : '');
                }}
                placeholder="Paste a structured reference document here, or upload a text/Markdown/LaTeX file. The agent will copy the structure only, then write new research content for your topic."
                disabled={isLoading || disabled}
                rows={4}
                className="mt-4 w-full resize-none rounded-2xl border border-[var(--color-border)] bg-[var(--color-panel)] px-4 py-3 text-sm leading-6 text-[var(--color-foreground)] outline-none transition placeholder:text-[var(--color-secondary)] focus:border-[var(--color-primary)]"
              />
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <button
              type="submit"
              disabled={isLoading || disabled || !topic.trim()}
              className="inline-flex min-h-[64px] items-center justify-center gap-2 rounded-[1.5rem] border border-[var(--color-primary)] bg-[var(--color-primary)] px-5 py-4 text-base font-semibold text-[#fff7ed] transition disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? 'Generating...' : 'Generate Research'}
              <ArrowRight className="h-5 w-5" />
            </button>

            <div className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-primary)]">
                Prompt Tips
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--color-secondary)]">
                Include domain, scope, and any special angle you care about such as benchmarks,
                future work, or deployment risk.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setTopic(suggestion)}
              disabled={isLoading || disabled}
              className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm text-[var(--color-secondary)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </motion.form>
    </section>
  );
}
