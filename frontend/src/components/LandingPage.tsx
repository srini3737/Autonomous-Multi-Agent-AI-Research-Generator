import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
} from 'lucide-react';

import type { AuthUser } from '../lib/types';

interface LandingPageProps {
  authUser: AuthUser | null;
  onGoLogin: () => void;
  onGoSignup: () => void;
  onGoWorkspace: () => void;
}

const floatingCards = [
  { label: 'Planner', accent: '#8b5cf6', x: 0, y: 0, z: 0, delay: 0 },
  { label: 'Retriever', accent: '#0ea5e9', x: 170, y: 56, z: 30, delay: 0.15 },
  { label: 'Analyzer', accent: '#10b981', x: 48, y: 164, z: 20, delay: 0.3 },
  { label: 'Writer', accent: '#f97316', x: 232, y: 182, z: 48, delay: 0.45 },
  { label: 'Reviewer', accent: '#ec4899', x: 115, y: 286, z: 24, delay: 0.6 },
];

export default function LandingPage({
  authUser,
  onGoLogin,
  onGoSignup,
  onGoWorkspace,
}: LandingPageProps) {
  return (
    <div className="pb-14">
      <section className="relative overflow-hidden px-4 pt-12 md:pt-16">
        <div className="absolute inset-0 -z-10">
          <div className="absolute left-[4%] top-0 h-72 w-72 rounded-full bg-[color:color-mix(in_srgb,var(--color-primary)_18%,transparent)] blur-3xl" />
          <div className="absolute right-[8%] top-16 h-80 w-80 rounded-full bg-[color:color-mix(in_srgb,var(--color-primary-strong)_16%,transparent)] blur-3xl" />
          <div className="absolute bottom-0 left-1/2 h-64 w-[46rem] -translate-x-1/2 rounded-full bg-[color:color-mix(in_srgb,var(--color-primary)_8%,transparent)] blur-3xl" />
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_560px]">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-panel)] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--color-primary)]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Production AI Research Platform
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="mt-6 text-4xl font-semibold leading-tight tracking-tight text-[var(--color-foreground)] md:text-6xl"
            >
              Autonomous research generation with
              <span className="block text-[var(--color-primary)]">transparent reasoning and live orchestration.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14 }}
              className="mt-6 max-w-2xl text-base leading-8 text-[var(--color-secondary)] md:text-lg"
            >
              Launch long-form academic reports with selective agent execution, Groq-backed speed,
              RAG-grounded citations, live streaming output, and explainable phase-by-phase visibility.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              {authUser ? (
                <button
                  type="button"
                  onClick={onGoWorkspace}
                  className="inline-flex items-center gap-2 rounded-[1.35rem] border border-[var(--color-primary)] bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[#fff7ed] shadow-[var(--shadow-soft)] transition hover:translate-y-[-1px]"
                >
                  Enter Workspace
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onGoSignup}
                    className="inline-flex items-center gap-2 rounded-[1.35rem] border border-[var(--color-primary)] bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[#fff7ed] shadow-[var(--shadow-soft)] transition hover:translate-y-[-1px]"
                  >
                    Create Account
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onGoLogin}
                    className="rounded-[1.35rem] border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3 text-sm font-semibold text-[var(--color-foreground)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  >
                    Sign In
                  </button>
                </>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.26 }}
              className="mt-10 grid gap-4 sm:grid-cols-3"
            >
              {[
                ['Groq', 'Fast inference'],
                ['RAG', 'Grounded output'],
                ['Live UX', 'Streaming research'],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-panel)]/90 p-4 shadow-[var(--shadow-soft)] backdrop-blur-xl"
                >
                  <p className="text-2xl font-semibold text-[var(--color-foreground)]">{value}</p>
                  <p className="mt-1 text-sm text-[var(--color-secondary)]">{label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.12 }}
            className="relative mx-auto h-[520px] w-full max-w-[560px] perspective-[1600px]"
          >
            <motion.div
              animate={{ rotateX: [12, 8, 12], rotateY: [-10, 8, -10] }}
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
              className="relative h-full w-full"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="absolute inset-[14%] rounded-[2.5rem] border border-[var(--color-border)] bg-[var(--color-panel)]/75 shadow-[var(--shadow-strong)] backdrop-blur-2xl" />

              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
                className="absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[color:color-mix(in_srgb,var(--color-primary)_25%,transparent)]"
                style={{ transformStyle: 'preserve-3d' }}
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                className="absolute left-1/2 top-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[color:color-mix(in_srgb,var(--color-primary-strong)_26%,transparent)]"
              />

              <motion.div
                animate={{ y: [0, -18, 0], scale: [1, 1.04, 1] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-[2rem] bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.65),transparent_35%),linear-gradient(135deg,color-mix(in_srgb,var(--color-primary)_45%,transparent),color-mix(in_srgb,var(--color-primary-strong)_28%,transparent))] shadow-[0_20px_80px_rgba(245,158,11,0.25)]"
              />

              {floatingCards.map((card) => {
                return (
                  <motion.div
                    key={card.label}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{
                      opacity: 1,
                      y: [0, -10, 0],
                      rotateZ: [-2, 2, -2],
                    }}
                    transition={{
                      delay: card.delay,
                      duration: 4.6 + card.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="absolute w-[180px] rounded-[1.75rem] border p-4 shadow-[var(--shadow-soft)] backdrop-blur-xl"
                    style={{
                      left: card.x,
                      top: card.y,
                      transform: `translateZ(${card.z}px)`,
                      borderColor: card.accent,
                      background: `linear-gradient(180deg, color-mix(in srgb, ${card.accent} 12%, var(--color-panel)), var(--color-surface))`,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-11 w-11 items-center justify-center rounded-2xl"
                        style={{
                          background: `color-mix(in srgb, ${card.accent} 15%, var(--color-surface))`,
                          color: card.accent,
                        }}
                      />
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.24em]" style={{ color: card.accent }}>
                          {card.label}
                        </p>
                        <p className="mt-1 text-sm text-[var(--color-secondary)]">Active intelligence layer</p>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              <div className="absolute inset-x-[10%] bottom-[8%] h-32 rounded-[50%] bg-[radial-gradient(circle,rgba(245,158,11,0.18),transparent_65%)] blur-2xl" />
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
