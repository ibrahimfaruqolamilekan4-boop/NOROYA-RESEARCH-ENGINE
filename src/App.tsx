/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  PanelLeftOpen,
  ArrowUp,
  Sun,
  Moon,
  Plus,
  Loader2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import {
  ResearchProject,
  ResearchMessage,
  ResearchSource,
} from './types/research';
import { ProjectSidebar } from './components/ProjectSidebar';
import { ChatMessageItem } from './components/ChatMessageItem';
import './firebase';

const STORAGE_KEY = 'university_research_projects_v2';
const THEME_KEY = 'university_research_theme_v2';

const STARTER_SUGGESTIONS = [
  'History of the Microsoft Word word processor',
  'Effects of climate change on coral reefs',
  'Comparative ethics of artificial intelligence in higher education',
  'Economic and cultural impact of the Trans-Saharan trade routes',
];

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function App() {
  // Theme state (Light / Dark)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved !== null) return saved === 'dark';
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches || false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  // Saved projects state (synced with backend database endpoints + localStorage cache)
  const [projects, setProjects] = useState<ResearchProject[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  // Start on a clean opening screen (null activeProjectId = new conversation)
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  // Sidebar open on desktop by default, collapsed on small mobile screens
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 768;
    }
    return true;
  });

  // Input & streaming states
  const [input, setInput] = useState('');
  const [isResearching, setIsResearching] = useState(false);
  const [researchStep, setResearchStep] = useState<string>('');
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<{
    message: string;
    failedPrompt: string;
    targetProjectId: string | null;
  } | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Load projects from backend database on mount
  useEffect(() => {
    let mounted = true;
    async function fetchProjectsFromServer() {
      try {
        const res = await fetch('/api/projects');
        if (!res.ok) return;
        const data = await res.json();
        if (mounted && Array.isArray(data.projects) && data.projects.length > 0) {
          setProjects(data.projects);
        }
      } catch {
        // fallback to cached local state
      }
    }
    fetchProjectsFromServer();
    return () => {
      mounted = false;
    };
  }, []);

  // Persist projects to localStorage cache whenever updated
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // ignore storage errors
    }
  }, [projects]);

  const activeProject =
    projects.find((p) => p.id === activeProjectId) || null;

  // Auto-scroll when messages update or stream
  useEffect(() => {
    if (activeProject && activeProject.messages.length > 0) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeProject?.messages.length, researchStep, streamingMsgId]);

  // Auto-resize textarea height
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  // Helper to update a specific project in state
  const updateProjectById = (
    projId: string,
    updater: (proj: ResearchProject) => ResearchProject
  ) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projId ? updater(p) : p))
    );
  };

  /**
   * When a user selects a saved project in the sidebar, load its full ordered history from `/api/projects/:id`
   */
  const handleSelectProject = async (id: string) => {
    setActiveProjectId(id);
    setErrorState(null);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(id)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.project) {
          updateProjectById(id, () => data.project);
        }
      }
    } catch {
      // use local state if offline
    }
  };

  /**
   * Core function that calls the backend `/api/research` endpoint
   */
  const runResearchQuery = async (
    promptText: string,
    existingProjId?: string | null,
    historyOverride?: ResearchMessage[]
  ) => {
    const trimmed = promptText.trim();
    if (!trimmed || isResearching) return;

    setErrorState(null);
    setIsResearching(true);
    setResearchStep('Searching sources');

    const now = new Date();
    let targetProjId = existingProjId ?? activeProjectId;
    let priorMessages: ResearchMessage[] = [];

    if (!targetProjId) {
      // Create a new project titled from its first topic
      const newProjId = `proj-${Date.now()}`;
      const cleanTitle =
        trimmed.length > 56 ? `${trimmed.slice(0, 56).trim()}...` : trimmed;

      // Also notify POST /api/projects
      fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: newProjId, title: cleanTitle }),
      }).catch(() => {});

      const userMsgId = `user-${Date.now()}`;
      const userMsg: ResearchMessage = {
        id: userMsgId,
        projectId: newProjId,
        role: 'user',
        content: trimmed,
        createdAt: now.toISOString(),
      };

      const assistantMsgId = `asst-${Date.now() + 1}`;
      const assistantPlaceholder: ResearchMessage = {
        id: assistantMsgId,
        projectId: newProjId,
        role: 'assistant',
        content: '',
        createdAt: now.toISOString(),
      };

      const newProject: ResearchProject = {
        id: newProjId,
        title: cleanTitle,
        createdAt: now.toISOString(),
        updatedAt: Date.now(),
        dateLabel: formatShortDate(now),
        messages: [userMsg, assistantPlaceholder],
      };

      setProjects((prev) => [newProject, ...prev]);
      setActiveProjectId(newProjId);
      targetProjId = newProjId;
      priorMessages = [];
      setStreamingMsgId(assistantMsgId);
      setInput('');

      await streamFromBackend(
        newProjId,
        trimmed,
        priorMessages,
        userMsgId,
        assistantMsgId
      );
    } else {
      // Existing project
      const currentProj = projects.find((p) => p.id === targetProjId);
      const baseHistory =
        historyOverride !== undefined
          ? historyOverride
          : currentProj?.messages || [];

      priorMessages = baseHistory;

      const userMsgId = `user-${Date.now()}`;
      const userMsg: ResearchMessage = {
        id: userMsgId,
        projectId: targetProjId,
        role: 'user',
        content: trimmed,
        createdAt: now.toISOString(),
      };

      const assistantMsgId = `asst-${Date.now() + 1}`;
      const assistantPlaceholder: ResearchMessage = {
        id: assistantMsgId,
        projectId: targetProjId,
        role: 'assistant',
        content: '',
        createdAt: now.toISOString(),
      };

      updateProjectById(targetProjId, (p) => ({
        ...p,
        updatedAt: Date.now(),
        dateLabel: formatShortDate(now),
        messages: [...baseHistory, userMsg, assistantPlaceholder],
      }));

      setStreamingMsgId(assistantMsgId);
      setInput('');

      await streamFromBackend(
        targetProjId,
        trimmed,
        priorMessages,
        userMsgId,
        assistantMsgId
      );
    }
  };

  const streamFromBackend = async (
    projId: string,
    userQuery: string,
    priorMessages: ResearchMessage[],
    userMsgId: string,
    assistantMsgId: string
  ) => {
    let accumulatedText = '';
    let receivedSources: ResearchSource[] = [];
    let canOfferPdfFlag = true;

    try {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: projId,
          message: userQuery,
          userMessageId: userMsgId,
          assistantMessageId: assistantMsgId,
          history: priorMessages
            .filter((m) => m.content.trim().length > 0)
            .map((m) => ({
              role: m.role,
              content: m.content,
            })),
          action: 'chat',
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Research service error (${response.status})`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const dataStr = line.slice(6).trim();
          if (dataStr === '[DONE]') break;

          try {
            const event = JSON.parse(dataStr);

            if (event.type === 'status' && event.step) {
              setResearchStep(event.step);
            } else if (event.type === 'text' && event.delta) {
              accumulatedText += event.delta;
              updateProjectById(projId, (proj) => ({
                ...proj,
                messages: proj.messages.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, content: accumulatedText }
                    : m
                ),
              }));
            } else if (event.type === 'sources' && Array.isArray(event.sources)) {
              receivedSources = event.sources;
              if (typeof event.canOfferPdf === 'boolean') {
                canOfferPdfFlag = event.canOfferPdf;
              }
              updateProjectById(projId, (proj) => ({
                ...proj,
                field: event.field || proj.field,
                messages: proj.messages.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        sources: receivedSources,
                        canOfferPdf: canOfferPdfFlag,
                        pdfOfferState: canOfferPdfFlag ? 'offered' : undefined,
                      }
                    : m
                ),
              }));
            } else if (event.type === 'error') {
              throw new Error(event.error || 'Research engine error.');
            }
          } catch (parseErr: any) {
            if (
              parseErr instanceof Error &&
              parseErr.message &&
              !parseErr.message.includes('JSON')
            ) {
              throw parseErr;
            }
          }
        }
      }

      // Finalize assistant message once stream completes
      updateProjectById(projId, (proj) => ({
        ...proj,
        messages: proj.messages.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                content: accumulatedText,
                sources: receivedSources.length > 0 ? receivedSources : m.sources,
                canOfferPdf: canOfferPdfFlag,
                pdfOfferState: canOfferPdfFlag ? 'offered' : undefined,
              }
            : m
        ),
      }));
    } catch (err: any) {
      console.error('Research stream error:', err);
      // Remove empty assistant placeholder if it failed before streaming
      updateProjectById(projId, (proj) => ({
        ...proj,
        messages: proj.messages.filter(
          (m) => !(m.id === assistantMsgId && !m.content)
        ),
      }));

      // Restore the user's typed message so they never lose their input
      setInput(userQuery);
      setErrorState({
        message:
          err?.message ||
          'The research engine is temporarily unavailable. Please try again.',
        failedPrompt: userQuery,
        targetProjectId: projId,
      });
    } finally {
      setIsResearching(false);
      setResearchStep('');
      setStreamingMsgId(null);
    }
  };

  /**
   * Regenerate an assistant response
   */
  const handleRegenerateMessage = (assistantMsgId: string) => {
    if (!activeProject || isResearching) return;
    const msgIdx = activeProject.messages.findIndex(
      (m) => m.id === assistantMsgId
    );
    if (msgIdx <= 0) return;

    const precedingUserMsg = activeProject.messages[msgIdx - 1];
    if (!precedingUserMsg || precedingUserMsg.role !== 'user') return;

    const historyBeforeUserMsg = activeProject.messages.slice(0, msgIdx - 1);
    runResearchQuery(
      precedingUserMsg.content,
      activeProject.id,
      historyBeforeUserMsg
    );
  };

  /**
   * Confirmed PDF Creation ("Yes, create PDF")
   */
  const handleAcceptPdfOffer = async (assistantMsgId: string) => {
    if (!activeProject) return;
    const targetMsg = activeProject.messages.find(
      (m) => m.id === assistantMsgId
    );
    if (!targetMsg) return;

    updateProjectById(activeProject.id, (proj) => ({
      ...proj,
      messages: proj.messages.map((m) =>
        m.id === assistantMsgId
          ? {
              ...m,
              pdfOfferState: 'generating',
              pdfGeneratingStep:
                'Structuring title page, table of contents & abstract',
            }
          : m
      ),
    }));

    try {
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: activeProject.id,
          assistantMessageId: assistantMsgId,
          message: activeProject.title,
          history: activeProject.messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          existingSources: targetMsg.sources || [],
          action: 'generate_pdf',
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error('Could not compile research PDF');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const dataStr = line.slice(6).trim();
          if (dataStr === '[DONE]') break;

          try {
            const event = JSON.parse(dataStr);
            if (event.type === 'status' && event.step) {
              updateProjectById(activeProject.id, (proj) => ({
                ...proj,
                messages: proj.messages.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, pdfGeneratingStep: event.step }
                    : m
                ),
              }));
            } else if (event.type === 'pdf_ready' && event.pdfDocument) {
              updateProjectById(activeProject.id, (proj) => ({
                ...proj,
                updatedAt: Date.now(),
                messages: proj.messages.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        pdfOfferState: 'generated',
                        pdfDocument: event.pdfDocument,
                      }
                    : m
                ),
              }));
            }
          } catch {
            // ignore partial chunks
          }
        }
      }
    } catch (err) {
      console.error('PDF compilation failed:', err);
      updateProjectById(activeProject.id, (proj) => ({
        ...proj,
        messages: proj.messages.map((m) =>
          m.id === assistantMsgId ? { ...m, pdfOfferState: 'offered' } : m
        ),
      }));
    }
  };

  /**
   * Dismiss PDF Offer ("Not now")
   */
  const handleDismissPdfOffer = (assistantMsgId: string) => {
    if (!activeProject) return;
    updateProjectById(activeProject.id, (proj) => ({
      ...proj,
      messages: proj.messages.map((m) =>
        m.id === assistantMsgId ? { ...m, pdfOfferState: 'dismissed' } : m
      ),
    }));
    // Sync dismissal state with backend
    fetch(`/api/projects/${encodeURIComponent(activeProject.id)}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: {
          id: assistantMsgId,
          pdfOfferState: 'dismissed',
        },
      }),
    }).catch(() => {});
  };

  const handleRenameProject = (id: string, newTitle: string) => {
    updateProjectById(id, (p) => ({
      ...p,
      title: newTitle,
      updatedAt: Date.now(),
    }));
    fetch(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTitle }),
    }).catch(() => {});
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    if (activeProjectId === id) {
      setActiveProjectId(null);
    }
    fetch(`/api/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }).catch(() => {});
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isResearching) {
        runResearchQuery(input);
      }
    }
  };

  const handleStarterTap = (suggestion: string) => {
    setInput(suggestion);
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 20);
  };

  const handleTryAgain = () => {
    if (!errorState) return;
    const promptToRetry = input.trim() || errorState.failedPrompt;
    const projId = errorState.targetProjectId;
    if (projId) {
      const proj = projects.find((p) => p.id === projId);
      if (proj && proj.messages.length > 0) {
        const lastMsg = proj.messages[proj.messages.length - 1];
        if (lastMsg.role === 'user' && lastMsg.content === promptToRetry) {
          const trimmedHistory = proj.messages.slice(0, -1);
          runResearchQuery(promptToRetry, projId, trimmedHistory);
          return;
        }
      }
    }
    runResearchQuery(promptToRetry, projId);
  };

  const isOpeningScreen =
    !activeProject || activeProject.messages.length === 0;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#FAF9F6] dark:bg-[#121212] text-stone-900 dark:text-stone-100 transition-colors">
      {/* Collapsible Saved Research Projects Sidebar */}
      <ProjectSidebar
        projects={projects}
        activeProjectId={activeProjectId}
        isOpen={sidebarOpen}
        onCloseMobile={() => {
          if (window.innerWidth < 768) setSidebarOpen(false);
        }}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onSelectProject={handleSelectProject}
        onNewProject={() => {
          setActiveProjectId(null);
          setInput('');
          setErrorState(null);
          setTimeout(() => textareaRef.current?.focus(), 30);
        }}
        onRenameProject={handleRenameProject}
        onDeleteProject={handleDeleteProject}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
      />

      {/* Main Chat Viewport */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Minimal Top Header */}
        <header className="h-14 px-4 sm:px-6 flex items-center justify-between border-b border-stone-200/60 dark:border-neutral-800/80 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                title="Open projects sidebar"
                className="p-2 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white rounded-lg hover:bg-stone-200/60 dark:hover:bg-neutral-800 transition-colors"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => {
                setActiveProjectId(null);
                setErrorState(null);
              }}
              className="text-base font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100 truncate"
            >
              {activeProject ? activeProject.title : 'ScholarForge'}
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeProject && (
              <button
                onClick={() => {
                  setActiveProjectId(null);
                  setInput('');
                  setErrorState(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-neutral-800 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">New research</span>
              </button>
            )}

            <button
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white rounded-lg hover:bg-stone-200/60 dark:hover:bg-neutral-800 transition-colors"
            >
              {darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        {/* Center Content Area: Either Opening Screen OR Active Conversation */}
        {isOpeningScreen ? (
          <main className="flex-1 overflow-y-auto flex flex-col items-center justify-center px-4 sm:px-6 pb-12">
            <div className="w-full max-w-2xl mx-auto space-y-7 text-center">
              {/* Simple Welcome Message */}
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-4xl font-serif font-semibold text-stone-900 dark:text-stone-100 tracking-tight">
                  What would you like to research today?
                </h1>
                <p className="text-sm text-stone-500 dark:text-stone-400">
                  Live Google Search grounded research across history, science, religion, and education — with on-demand A4 PDF compilation.
                </p>
              </div>

              {/* Error Banner if opening query failed */}
              {errorState && (
                <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-3 text-left">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorState.message}</span>
                  </div>
                  <button
                    onClick={handleTryAgain}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Try again</span>
                  </button>
                </div>
              )}

              {/* Single Input Box */}
              <div className="bg-white dark:bg-neutral-900 border border-stone-300/90 dark:border-neutral-700 focus-within:border-stone-500 dark:focus-within:border-neutral-500 rounded-2xl p-3 shadow-xs transition-colors text-left">
                <textarea
                  ref={textareaRef}
                  rows={2}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter a research topic, thesis question, or subject..."
                  className="w-full resize-none bg-transparent px-2 py-1 text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-neutral-500 focus:outline-hidden"
                />
                <div className="flex items-center justify-between pt-2 px-2">
                  <span className="text-[11px] text-stone-400 dark:text-neutral-500">
                    Enter to send · Shift + Enter for new line
                  </span>
                  <button
                    onClick={() => runResearchQuery(input)}
                    disabled={!input.trim() || isResearching}
                    aria-label="Send research query"
                    className="w-8 h-8 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 disabled:opacity-30 flex items-center justify-center hover:opacity-90 transition-opacity"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 4 Optional Starter Suggestions (fill input when tapped) */}
              <div className="space-y-2 text-left">
                <div className="text-xs text-stone-400 dark:text-neutral-500 px-1">
                  Optional starter topics (tap to fill input):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {STARTER_SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => handleStarterTap(suggestion)}
                      className="text-left px-3.5 py-2.5 rounded-xl border border-stone-200/90 dark:border-neutral-800 bg-white/60 dark:bg-neutral-900/60 hover:bg-stone-200/50 dark:hover:bg-neutral-800 text-xs text-stone-700 dark:text-stone-300 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </main>
        ) : (
          /* Active Conversation Screen */
          <>
            <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
              <div className="max-w-3xl mx-auto">
                {activeProject.messages.map((msg) => (
                  <ChatMessageItem
                    key={msg.id}
                    message={msg}
                    projectId={activeProject.id}
                    isStreamingThisMessage={streamingMsgId === msg.id}
                    onRegenerate={handleRegenerateMessage}
                    onAcceptPdfOffer={handleAcceptPdfOffer}
                    onDismissPdfOffer={handleDismissPdfOffer}
                  />
                ))}

                {/* Visible "Researching..." Status Indicator with Short Steps */}
                {isResearching && (
                  <div className="py-4 flex items-center gap-3 text-xs sm:text-sm text-stone-600 dark:text-stone-300">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-blue-400 shrink-0" />
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-stone-900 dark:text-stone-100">
                        Researching...
                      </span>
                      <span className="text-stone-500 dark:text-stone-400">
                        {researchStep || 'Searching sources'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Clear Error Message with "Try again" button */}
                {errorState && (
                  <div className="my-4 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs sm:text-sm text-red-700 dark:text-red-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorState.message}</span>
                    </div>
                    <button
                      onClick={handleTryAgain}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 text-white text-xs font-semibold rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap self-start sm:self-auto"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Try again</span>
                    </button>
                  </div>
                )}

                <div ref={chatBottomRef} />
              </div>
            </main>

            {/* Bottom Message Box */}
            <div className="px-4 sm:px-6 pb-4 pt-2 bg-[#FAF9F6] dark:bg-[#121212]">
              <div className="max-w-3xl mx-auto">
                <div className="bg-white dark:bg-neutral-900 border border-stone-300/90 dark:border-neutral-700 focus-within:border-stone-500 dark:focus-within:border-neutral-500 rounded-2xl p-2.5 shadow-xs transition-colors">
                  <textarea
                    ref={textareaRef}
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask a follow-up question or explore another angle..."
                    className="w-full resize-none bg-transparent px-2.5 py-1.5 text-sm sm:text-base text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-neutral-500 focus:outline-hidden"
                  />
                  <div className="flex items-center justify-between pt-1.5 px-2">
                    <span className="text-[11px] text-stone-400 dark:text-neutral-500">
                      Enter to send · Shift + Enter for new line
                    </span>
                    <button
                      onClick={() => runResearchQuery(input)}
                      disabled={!input.trim() || isResearching}
                      aria-label="Send message"
                      className="w-8 h-8 rounded-xl bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 disabled:opacity-30 flex items-center justify-center hover:opacity-90 transition-opacity"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
