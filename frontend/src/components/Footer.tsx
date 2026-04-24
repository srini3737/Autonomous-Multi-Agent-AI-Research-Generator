export default function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--color-border)] bg-[var(--color-panel)]/80">
      <div className="mx-auto max-w-7xl px-4 py-8 text-sm text-[var(--color-secondary)] md:px-6">
        Autonomous Multi-Agent AI Research Generator.
        <span className="ml-2 text-[var(--color-primary)]">
          React frontend only, Groq-backed inference, RAG grounding, and explainable agent outputs.
        </span>
      </div>
    </footer>
  );
}
