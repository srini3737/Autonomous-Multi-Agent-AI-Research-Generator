import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpenText,
  LogIn,
  MoonStar,
  Plus,
  SunMedium,
  UserPlus,
} from 'lucide-react';

import type { AuthUser } from '../lib/types';
import { useTheme } from '../context/ThemeContext';

interface NavbarProps {
  currentPage: 'landing' | 'login' | 'signup' | 'workspace' | 'run';
  authUser: AuthUser | null;
  onBack?: () => void;
  onGoHome: () => void;
  onGoWorkspace: () => void;
  onGoLogin: () => void;
  onGoSignup: () => void;
  onLogout: () => void;
}

export default function Navbar({
  currentPage,
  authUser,
  onBack,
  onGoHome,
  onGoWorkspace,
  onGoLogin,
  onGoSignup,
  onLogout,
}: NavbarProps) {
  const { theme, toggleTheme } = useTheme();

  const showBackButton = currentPage !== 'landing';

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-panel)]/82 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 md:px-6">
        <div className="flex items-center gap-3">
          {showBackButton && (
            <button
              type="button"
              onClick={onBack ?? onGoHome}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-secondary)] transition hover:text-[var(--color-foreground)]"
              aria-label="Back"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}

          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-3 text-left"
          >
            <div className="rounded-2xl bg-[color:color-mix(in_srgb,var(--color-primary)_16%,transparent)] p-3 text-[var(--color-primary)]">
              <BookOpenText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-primary)]">
                Autonomous Research AI
              </p>
              <h1 className="text-sm font-semibold text-[var(--color-foreground)] md:text-base">
                Production multi-agent research platform
              </h1>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {authUser ? (
            <>
              {currentPage !== 'workspace' && currentPage !== 'run' && (
                <button
                  type="button"
                  onClick={onGoWorkspace}
                  className="hidden items-center gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-semibold text-[var(--color-foreground)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] md:inline-flex"
                >
                  <Plus className="h-4 w-4" />
                  Workspace
                </button>
              )}
              <div className="hidden rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm font-semibold text-[var(--color-foreground)] md:block">
                {authUser.fullName}
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-semibold text-[var(--color-foreground)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] md:inline-flex"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              {currentPage !== 'login' && (
                <button
                  type="button"
                  onClick={onGoLogin}
                  className="hidden items-center gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm font-semibold text-[var(--color-foreground)] transition hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] md:inline-flex"
                >
                  <LogIn className="h-4 w-4" />
                  Login
                </button>
              )}
              {currentPage !== 'signup' && (
                <button
                  type="button"
                  onClick={onGoSignup}
                  className="hidden items-center gap-2 rounded-2xl border border-[var(--color-primary)] bg-[var(--color-primary)] px-4 py-3 text-sm font-semibold text-[#fff7ed] transition hover:translate-y-[-1px] md:inline-flex"
                >
                  <UserPlus className="h-4 w-4" />
                  Sign Up
                </button>
              )}
            </>
          )}

          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.98 }}
            onClick={toggleTheme}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-primary)]"
            aria-label="Toggle theme"
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === 'dark' ? (
                <motion.span
                  key="sun"
                  initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
                >
                  <SunMedium className="h-5 w-5" />
                </motion.span>
              ) : (
                <motion.span
                  key="moon"
                  initial={{ opacity: 0, rotate: 90, scale: 0.6 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: -90, scale: 0.6 }}
                >
                  <MoonStar className="h-5 w-5" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </header>
  );
}
