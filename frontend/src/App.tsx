import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BrainCircuit,
  CheckCircle2,
  FlaskConical,
  LineChart,
  PenTool,
  Search,
} from 'lucide-react';

import ActionButtons from './components/ActionButtons';
import AgentSelector from './components/AgentSelector';
import AgentWorkflow from './components/AgentWorkflow';
import AuthPage from './components/AuthPage';
import ConfidenceMetrics from './components/ConfidenceMetrics';
import ExplainableModal from './components/ExplainableModal';
import Footer from './components/Footer';
import LandingPage from './components/LandingPage';
import Navbar from './components/Navbar';
import OutputViewer from './components/OutputViewer';
import PaperDetailsModal from './components/PaperDetailsModal';
import RetrievedPapersPanel from './components/RetrievedPapersPanel';
import ThinkingLogs from './components/ThinkingLogs';
import TopicInput from './components/TopicInput';
import {
  ALL_AGENTS,
  type AgentExplanation,
  type AgentKey,
  type AuthUser,
  type GenerationResult,
  type LogEntry,
  type PaperEntry,
  type WorkflowItem,
} from './lib/types';
import { downloadMarkdownAsPdf } from './lib/pdf';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';
const SESSION_STORAGE_KEY = 'research-auth-user';

const ROUTES = {
  landing: '/',
  login: '/login',
  signup: '/signup',
  workspace: '/workspace',
  run: '/workspace/run',
} as const;

type PageView = keyof typeof ROUTES;

const emptyWorkflow: WorkflowItem[] = ALL_AGENTS.map((agent) => ({
  agent,
  selected: true,
  completed: false,
  summary: '',
  uses_fallback: false,
}));

const AGENT_BUTTON_META: Record<
  AgentKey,
  { label: string; icon: typeof BrainCircuit; accent: string }
> = {
  planner: { label: 'Planning', icon: BrainCircuit, accent: '#8b5cf6' },
  retriever: { label: 'Retrieval', icon: Search, accent: '#0ea5e9' },
  analyzer: { label: 'Analysis', icon: LineChart, accent: '#10b981' },
  writer: { label: 'Writing', icon: PenTool, accent: '#f97316' },
  reviewer: { label: 'Review', icon: CheckCircle2, accent: '#ec4899' },
};

function getViewFromLocation(): PageView {
  const pathname = window.location.pathname;
  if (pathname === ROUTES.login) return 'login';
  if (pathname === ROUTES.signup) return 'signup';
  if (pathname === ROUTES.workspace) return 'workspace';
  if (pathname === ROUTES.run) return 'run';
  return 'landing';
}

function readStoredSession(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [pageView, setPageView] = useState<PageView>(getViewFromLocation);
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => readStoredSession());
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedAgents, setSelectedAgents] = useState<AgentKey[]>([...ALL_AGENTS]);
  const [referenceDocumentation, setReferenceDocumentation] = useState('');
  const [activeAgent, setActiveAgent] = useState<AgentKey | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [markdown, setMarkdown] = useState('');
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [workflow, setWorkflow] = useState<WorkflowItem[]>(emptyWorkflow);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAgent, setModalAgent] = useState<AgentKey | null>(null);
  const [paperModalOpen, setPaperModalOpen] = useState(false);
  const [selectedPaper, setSelectedPaper] = useState<PaperEntry | null>(null);

  useEffect(() => {
    const onPopState = () => setPageView(getViewFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (target: PageView) => {
    const nextPath = ROUTES[target];
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setPageView(target);
  };

  useEffect(() => {
    if ((pageView === 'workspace' || pageView === 'run') && !authUser) {
      navigateTo('signup');
    }
  }, [pageView, authUser]);

  useEffect(() => {
    if (authUser) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(authUser));
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }, [authUser]);

  const explanations = result?.explanations ?? ({} as Partial<Record<AgentKey, AgentExplanation>>);
  const agentsRun = result?.agents_run ?? [];
  const citationMap = result?.citation_map ?? {};
  const metrics = result?.metrics ?? null;
  const papers = result?.papers ?? [];

  const visibleExplainButtons = useMemo(
    () => ALL_AGENTS.filter((agent) => explanations[agent]),
    [explanations],
  );

  const pushLog = (agent: string, message: string) => {
    setLogs((current) => [
      ...current,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        agent,
        message,
        timestamp: new Date(),
      },
    ]);
  };

  const resetForRun = (newTopic: string, newReferenceDocumentation = '') => {
    setTopic(newTopic);
    setReferenceDocumentation(newReferenceDocumentation);
    setIsGenerating(true);
    setActiveAgent(null);
    setLogs([]);
    setMarkdown('');
    setResult(null);
    setModalOpen(false);
    setModalAgent(null);
    setPaperModalOpen(false);
    setSelectedPaper(null);
    setWorkflow(
      ALL_AGENTS.map((agent) => ({
        agent,
        selected: selectedAgents.includes(agent),
        completed: false,
        summary: selectedAgents.includes(agent) ? 'Queued for execution.' : 'Skipped by the user.',
        uses_fallback: false,
      })),
    );
  };

  const handleGenerate = async (newTopic: string, newReferenceDocumentation = '') => {
    if (!selectedAgents.length) return;

    navigateTo('run');
    resetForRun(newTopic, newReferenceDocumentation);
    pushLog('System', `Starting research run for "${newTopic}".`);
    if (newReferenceDocumentation.trim()) {
      pushLog('System', 'Reference documentation attached. The writer will reuse its structure only.');
    }

    try {
      const response = await fetch(`${API_BASE}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: newTopic,
          agents: selectedAgents,
          reference_documentation: newReferenceDocumentation,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }
      if (!response.body) {
        throw new Error('Streaming response body is unavailable.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const messages = buffer.split('\n\n');
        buffer = messages.pop() ?? '';

        for (const message of messages) {
          const line = message.trim();
          if (!line.startsWith('data:')) continue;

          const payload = JSON.parse(line.slice(5).trim()) as Record<string, unknown>;
          handleSseEvent(payload);
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      pushLog('System', `Pipeline error: ${message}`);
      setIsGenerating(false);
      setActiveAgent(null);
    }
  };

  const handleSseEvent = (payload: Record<string, unknown>) => {
    const eventType = payload.type;

    if (eventType === 'status') {
      pushLog('System', String(payload.message ?? 'Pipeline initialized.'));
      return;
    }

    if (eventType === 'log') {
      pushLog(String(payload.agent ?? 'System'), String(payload.message ?? ''));
      return;
    }

    if (eventType === 'agent_start') {
      const agent = payload.agent as AgentKey;
      setActiveAgent(agent);
      setWorkflow((current) =>
        current.map((item) =>
          item.agent === agent
            ? {
                ...item,
                selected: true,
                summary: 'Running now.',
              }
            : item,
        ),
      );
      return;
    }

    if (eventType === 'agent_complete') {
      const agent = payload.agent as AgentKey;
      setWorkflow((current) =>
        current.map((item) =>
          item.agent === agent
            ? {
                ...item,
                completed: true,
                summary: String(payload.summary ?? 'Completed'),
                uses_fallback: Boolean(payload.uses_fallback),
              }
            : item,
        ),
      );
      return;
    }

    if (eventType === 'stream') {
      setMarkdown((current) => current + String(payload.chunk ?? ''));
      return;
    }

    if (eventType === 'output') {
      setMarkdown(String(payload.content ?? ''));
      return;
    }

    if (eventType === 'complete') {
      const nextResult = payload.result as GenerationResult;
      setResult(nextResult);
      setMarkdown(nextResult.output);
      setWorkflow(nextResult.workflow);
      setActiveAgent(null);
      setIsGenerating(false);
      pushLog('System', 'Pipeline complete. Research manuscript is ready.');
      return;
    }

    if (eventType === 'error') {
      pushLog('System', String(payload.message ?? 'Unknown pipeline error.'));
      setActiveAgent(null);
      setIsGenerating(false);
    }
  };

  const openAgentModal = (agent: AgentKey) => {
    setModalAgent(agent);
    setModalOpen(true);
  };

  const openPaperModal = (paper: PaperEntry) => {
    setSelectedPaper(paper);
    setPaperModalOpen(true);
  };

  const handleDownload = () => {
    const filename = `${(topic || 'research-paper').replace(/\s+/g, '_').toLowerCase()}.pdf`;
    downloadMarkdownAsPdf(markdown, filename);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(markdown);
  };

  const handleRegenerate = () => {
    if (topic) {
      void handleGenerate(topic, referenceDocumentation);
    }
  };

  const handleAuthSubmit = (payload: {
    fullName: string;
    email: string;
    password: string;
    organization: string;
  }) => {
    const user: AuthUser = {
      fullName: payload.fullName || payload.email.split('@')[0] || 'Research User',
      email: payload.email,
      organization: payload.organization || 'Independent Research',
    };
    setAuthUser(user);
    navigateTo('workspace');
  };

  const handleLogout = () => {
    setAuthUser(null);
    navigateTo('landing');
  };

  const workspaceSetupHeader = (
    <section className="px-4 pt-8">
      <div className="mx-auto max-w-7xl rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-panel)]/90 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--color-primary)]">
          Research Prompt
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--color-foreground)]">
          Configure your next research run
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--color-secondary)]">
          Select the agents you want, define the prompt, and launch a new autonomous research run.
          The workflow, logs, papers, and explainability panels will open on the next page after
          you generate.
        </p>
      </div>
    </section>
  );

  const runHeader = (
    <section className="px-4 pt-8">
      <div className="mx-auto grid w-full max-w-7xl gap-6 rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-panel)]/90 p-6 shadow-[var(--shadow-soft)] backdrop-blur-xl lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[var(--color-primary)]">
            Research Run
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--color-foreground)]">
            {topic || 'Preparing your research run'}
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--color-secondary)]">
            This run page focuses on execution only: workflow progress, live logs, streaming output,
            retrieved sources, and explainability.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {selectedAgents.map((agent) => (
              <span
                key={agent}
                className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-foreground)]"
              >
                {AGENT_BUTTON_META[agent].label}
              </span>
            ))}
          </div>
        </div>

        <div className="grid gap-3">
          <div className="rounded-[1.5rem] border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--color-primary)]">
              Run Status
            </p>
            <p className="mt-2 text-lg font-semibold text-[var(--color-foreground)]">
              {isGenerating ? 'Agents are working' : markdown ? 'Generation complete' : 'Ready'}
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--color-secondary)]">
              {isGenerating
                ? 'Planning, retrieval, analysis, writing, and review update here in real time.'
                : 'Use the phase buttons below to inspect how each selected agent behaved.'}
            </p>
          </div>

          {!isGenerating && !!markdown && (
            <ActionButtons
              onDownload={handleDownload}
              onCopy={handleCopy}
              onRegenerate={handleRegenerate}
            />
          )}
        </div>
      </div>
    </section>
  );

  const explainabilityPanel = !!markdown && !isGenerating && (
    <section className="rounded-[2rem] border border-[var(--color-border)] bg-[var(--color-panel)]/90 p-5 shadow-[var(--shadow-soft)] backdrop-blur-xl">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-primary)]">
            Agent Transparency
          </p>
          <h3 className="mt-2 text-lg font-semibold tracking-tight text-[var(--color-foreground)]">
            Open a phase panel
          </h3>
        </div>

        <p className="max-w-xl text-sm leading-6 text-[var(--color-secondary)]">
          Hover to inspect, click to open the floating explainability window.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {visibleExplainButtons.map((agent) => {
          const meta = AGENT_BUTTON_META[agent];
          const Icon = meta.icon;

          return (
            <motion.button
              key={agent}
              type="button"
              whileHover={{ y: -4, scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => openAgentModal(agent)}
              className="group relative overflow-hidden rounded-[1.5rem] border px-4 py-3 text-left transition"
              style={{
                borderColor: meta.accent,
                background: `linear-gradient(180deg, color-mix(in srgb, ${meta.accent} 10%, var(--color-panel)), var(--color-surface))`,
              }}
            >
              <div
                className="absolute inset-x-0 top-0 h-0.5 opacity-0 transition group-hover:opacity-100"
                style={{
                  background: `linear-gradient(90deg, ${meta.accent}, transparent)`,
                }}
              />

              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-110"
                  style={{
                    background: `color-mix(in srgb, ${meta.accent} 15%, var(--color-surface))`,
                    color: meta.accent,
                  }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p
                    className="text-sm font-semibold uppercase tracking-[0.18em]"
                    style={{ color: meta.accent }}
                  >
                    {meta.label}
                  </p>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-[var(--color-secondary)]">
                    Open panel
                  </p>
                </div>
                <FlaskConical className="ml-auto h-4 w-4 text-[var(--color-secondary)] transition group-hover:rotate-6 group-hover:text-[var(--color-foreground)]" />
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-foreground)]">
      {pageView !== 'landing' && (
        <Navbar
          currentPage={pageView}
          authUser={authUser}
          onBack={() =>
            pageView === 'run' ? navigateTo('workspace') : navigateTo('landing')
          }
          onGoHome={() => navigateTo('landing')}
          onGoWorkspace={() => navigateTo('workspace')}
          onGoLogin={() => navigateTo('login')}
          onGoSignup={() => navigateTo('signup')}
          onLogout={handleLogout}
        />
      )}

      <main className="pb-12">
        <AnimatePresence mode="wait">
          {pageView === 'landing' && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.28 }}
            >
              <LandingPage
                authUser={authUser}
                onGoLogin={() => navigateTo('login')}
                onGoSignup={() => navigateTo('signup')}
                onGoWorkspace={() => navigateTo('workspace')}
              />
            </motion.div>
          )}

          {pageView === 'login' && (
            <motion.div
              key="login"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.28 }}
            >
              <AuthPage
                mode="login"
                onSubmit={handleAuthSubmit}
                onToggleMode={() => navigateTo('signup')}
              />
            </motion.div>
          )}

          {pageView === 'signup' && (
            <motion.div
              key="signup"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.28 }}
            >
              <AuthPage
                mode="signup"
                onSubmit={handleAuthSubmit}
                onToggleMode={() => navigateTo('login')}
              />
            </motion.div>
          )}

          {pageView === 'workspace' && (
            <motion.div
              key="workspace"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.28 }}
            >
              {workspaceSetupHeader}

              <div className="mx-auto mt-6 flex w-full max-w-7xl flex-col gap-6 px-4">
                <AgentSelector
                  selected={selectedAgents}
                  onChange={setSelectedAgents}
                  disabled={isGenerating}
                />

                <TopicInput
                  onSubmit={(newTopic, newReferenceDocumentation) => {
                    void handleGenerate(newTopic, newReferenceDocumentation);
                  }}
                  isLoading={isGenerating}
                  disabled={!selectedAgents.length}
                />
              </div>
            </motion.div>
          )}

          {pageView === 'run' && (
            <motion.div
              key="run"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.28 }}
            >
              {runHeader}

              <div className="mx-auto mt-6 grid w-full max-w-7xl gap-6 px-4 lg:grid-cols-[minmax(0,1.35fr)_400px]">
                <div className="space-y-6">
                  <AgentWorkflow
                    activeAgent={activeAgent}
                    workflow={workflow}
                    explanations={explanations}
                  />
                  <OutputViewer
                    markdown={markdown}
                    isGenerating={isGenerating}
                    citationMap={citationMap}
                  />
                </div>

                <div className="space-y-6">
                  <ThinkingLogs logs={logs} />
                  <ConfidenceMetrics metrics={metrics} />
                  {explainabilityPanel}
                  <RetrievedPapersPanel papers={papers.slice(0, 8)} onOpenPaper={openPaperModal} />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {pageView !== 'landing' && <Footer />}

      <ExplainableModal
        open={modalOpen}
        activeAgent={modalAgent}
        onClose={() => setModalOpen(false)}
        onSelectAgent={setModalAgent}
        explanations={explanations}
        agentsRun={agentsRun}
      />

      <PaperDetailsModal
        open={paperModalOpen}
        paper={selectedPaper}
        onClose={() => setPaperModalOpen(false)}
      />
    </div>
  );
}
