import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, LockKeyhole, Mail, UserRound } from 'lucide-react';

interface AuthPageProps {
  mode: 'login' | 'signup';
  onSubmit: (payload: { fullName: string; email: string; password: string; organization: string }) => void;
  onToggleMode: () => void;
}

export default function AuthPage({
  mode,
  onSubmit,
  onToggleMode,
}: AuthPageProps) {
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const isSignup = mode === 'signup';

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      organization: organization.trim(),
    });
  };

  return (
    <section className="relative overflow-hidden px-4 py-12 md:py-18">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-[8%] top-8 h-64 w-64 rounded-full bg-[color:color-mix(in_srgb,var(--color-primary)_16%,transparent)] blur-3xl" />
        <div className="absolute right-[10%] top-20 h-80 w-80 rounded-full bg-[color:color-mix(in_srgb,var(--color-primary-strong)_12%,transparent)] blur-3xl" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_500px]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl"
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-panel)] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--color-primary)]">
            <LockKeyhole className="h-3.5 w-3.5" />
            {isSignup ? 'Create your account' : 'Welcome back'}
          </p>
          <h1 className="mt-6 text-4xl font-semibold leading-tight tracking-tight text-[var(--color-foreground)] md:text-5xl">
            {isSignup
              ? 'Unlock your multi-agent research workspace.'
              : 'Sign in to continue building explainable research runs.'}
          </h1>
          <p className="mt-6 text-base leading-8 text-[var(--color-secondary)] md:text-lg">
            The auth flow uses the same premium visual language as the platform: warm gradients,
            glass surfaces, and focused motion that guides the user into the workspace.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              ['Selective workflows', 'Choose the agents you want in each run.'],
              ['Explainable panels', 'Inspect exactly what happened in every stage.'],
              ['Grounded sources', 'Open retrieved papers in floating detail views.'],
              ['Fast generation', 'Groq-backed inference with live output streaming.'],
            ].map(([title, body]) => (
              <div
                key={title}
                className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-panel)]/88 p-4 shadow-[var(--shadow-soft)] backdrop-blur-xl"
              >
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-primary)]">
                  {title}
                </p>
                <p className="mt-2 text-sm leading-7 text-[var(--color-secondary)]">{body}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 22, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-panel)]/92 p-6 shadow-[var(--shadow-strong)] backdrop-blur-2xl md:p-7"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-primary)]">
            {isSignup ? 'Sign Up' : 'Login'}
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[var(--color-foreground)]">
            {isSignup ? 'Create a research operator profile' : 'Access your workspace'}
          </h2>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isSignup && (
              <>
                <label className="block">
                  <span className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--color-foreground)]">
                    <UserRound className="h-4 w-4 text-[var(--color-primary)]" />
                    Full name
                  </span>
                  <input
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    className="w-full rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-[var(--color-foreground)] outline-none transition focus:border-[var(--color-primary)]"
                    placeholder="Ada Lovelace"
                    required
                  />
                </label>

                <label className="block">
                  <span className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--color-foreground)]">
                    <UserRound className="h-4 w-4 text-[var(--color-primary)]" />
                    Organization
                  </span>
                  <input
                    value={organization}
                    onChange={(event) => setOrganization(event.target.value)}
                    className="w-full rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-[var(--color-foreground)] outline-none transition focus:border-[var(--color-primary)]"
                    placeholder="Research Lab or Team"
                  />
                </label>
              </>
            )}

            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--color-foreground)]">
                <Mail className="h-4 w-4 text-[var(--color-primary)]" />
                Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-[var(--color-foreground)] outline-none transition focus:border-[var(--color-primary)]"
                placeholder="name@example.com"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-medium text-[var(--color-foreground)]">
                <LockKeyhole className="h-4 w-4 text-[var(--color-primary)]" />
                Password
              </span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-[var(--color-foreground)] outline-none transition focus:border-[var(--color-primary)]"
                placeholder="••••••••"
                required
              />
            </label>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-[1.35rem] border border-[var(--color-primary)] bg-[var(--color-primary)] px-5 py-3 text-sm font-semibold text-[#fff7ed] transition hover:translate-y-[-1px]"
            >
              {isSignup ? 'Create account' : 'Sign in'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm leading-6 text-[var(--color-secondary)]">
            {isSignup ? 'Already have an account?' : 'Need an account?'}
            <button
              type="button"
              onClick={onToggleMode}
              className="ml-2 font-semibold text-[var(--color-primary)] transition hover:opacity-80"
            >
              {isSignup ? 'Sign in instead' : 'Create one'}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
