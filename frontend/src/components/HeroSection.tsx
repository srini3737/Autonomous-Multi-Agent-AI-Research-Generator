import { motion } from 'framer-motion';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden px-4 pt-14 md:pt-18">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-[10%] top-10 h-64 w-64 rounded-full bg-[color:color-mix(in_srgb,var(--color-primary)_18%,transparent)] blur-3xl" />
        <div className="absolute bottom-0 right-[8%] h-72 w-72 rounded-full bg-[color:color-mix(in_srgb,var(--color-primary-strong)_14%,transparent)] blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl"
        >
          <p className="inline-flex rounded-full border border-[var(--color-border)] bg-[var(--color-panel)] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--color-primary)]">
            User Control + Transparency + Long-form Quality
          </p>
          <h2 className="mt-6 text-4xl font-semibold leading-tight tracking-tight text-[var(--color-foreground)] md:text-6xl">
            Build explainable research papers with a selective autonomous agent workflow.
          </h2>
          <p className="mt-6 max-w-3xl text-base leading-8 text-[var(--color-secondary)] md:text-lg">
            Run only the agents you want, inspect why each one made its decisions, stream the
            paper live, and keep every citation grounded in retrieved academic context.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mt-10 grid gap-4 md:grid-cols-4"
        >
          {[
            ['Selective execution', 'Users control which agents run and which stay skipped.'],
            ['Groq speed', 'Role-based model routing improves latency and output quality.'],
            ['RAG grounding', 'Retrieved arXiv summaries feed planning, analysis, and writing.'],
            ['Explainable UI', 'Each agent exposes structured decisions after the run.'],
          ].map(([title, body]) => (
            <div
              key={title}
              className="rounded-[1.75rem] border border-[var(--color-border)] bg-[var(--color-panel)]/88 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl"
            >
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-primary)]">
                {title}
              </p>
              <p className="mt-3 text-sm leading-7 text-[var(--color-secondary)]">{body}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
