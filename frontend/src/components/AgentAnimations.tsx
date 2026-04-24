import { motion } from 'framer-motion';

export const PlannerAnimation = () => (
  <div className="flex h-12 items-center justify-center gap-2">
    {[0, 1, 2, 3].map((item) => (
      <motion.div
        key={item}
        initial={{ opacity: 0.5, scale: 0.82 }}
        animate={{ opacity: [0.5, 1, 0.5], scale: [0.82, 1, 0.82] }}
        transition={{ duration: 1.5, repeat: Infinity, delay: item * 0.18 }}
        className="h-8 w-8 rounded-xl border"
        style={{
          borderColor: 'color-mix(in srgb, var(--color-primary) 36%, transparent)',
          background: 'color-mix(in srgb, var(--color-primary) 16%, transparent)',
        }}
      />
    ))}
  </div>
);

export const RetrieverAnimation = () => (
  <div className="relative mx-auto flex h-12 w-12 items-center justify-center">
    <motion.div
      animate={{ scale: [1, 1.9], opacity: [0.6, 0] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
      className="absolute inset-0 rounded-full"
      style={{ background: 'color-mix(in srgb, var(--color-primary) 20%, transparent)' }}
    />
    <div className="relative z-10 h-4 w-4 rounded-full bg-[var(--color-primary)]" />
  </div>
);

export const AnalyzerAnimation = () => (
  <div className="flex h-12 items-center justify-center gap-1">
    {Array.from({ length: 6 }).map((_, index) => (
      <motion.div
        key={index}
        animate={{ height: [10, 26, 14, 32, 10] }}
        transition={{ duration: 1.1, repeat: Infinity, delay: index * 0.08 }}
        className="w-1.5 rounded-full"
        style={{ background: 'var(--color-primary)' }}
      />
    ))}
  </div>
);

export const WriterAnimation = () => (
  <div className="flex h-12 items-center justify-center gap-2">
    <div className="flex w-24 flex-col gap-1">
      <motion.div
        animate={{ width: ['0%', '100%', '25%'] }}
        transition={{ duration: 1.8, repeat: Infinity }}
        className="h-1 rounded-full"
        style={{ background: 'var(--color-primary)' }}
      />
      <motion.div
        animate={{ width: ['0%', '92%', '18%'] }}
        transition={{ duration: 1.8, repeat: Infinity, delay: 0.25 }}
        className="h-1 rounded-full"
        style={{ background: 'color-mix(in srgb, var(--color-primary) 60%, transparent)' }}
      />
    </div>
    <motion.span
      animate={{ opacity: [0, 1, 0] }}
      transition={{ duration: 0.8, repeat: Infinity }}
      className="text-lg font-mono"
      style={{ color: 'var(--color-primary)' }}
    >
      |
    </motion.span>
  </div>
);

export const ReviewerAnimation = () => (
  <div
    className="relative mx-auto flex h-12 w-44 items-center overflow-hidden rounded-xl border"
    style={{
      borderColor: 'var(--color-border)',
      background: 'var(--color-surface)',
    }}
  >
    <div className="px-3 text-[10px] text-[var(--color-secondary)]">
      refine tone, tighten logic, strengthen citations
    </div>
    <motion.div
      animate={{ x: ['-100%', '120%'] }}
      transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
      className="absolute inset-y-0 w-1/2"
      style={{
        background:
          'linear-gradient(90deg, transparent, color-mix(in srgb, var(--color-primary) 22%, transparent), transparent)',
      }}
    />
  </div>
);
