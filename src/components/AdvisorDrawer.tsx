import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, RefreshCw, ShieldCheck } from 'lucide-react';
import { AcademicProject } from '../types/project';

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface AdvisorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  project: AcademicProject;
}

export const AdvisorDrawer: React.FC<AdvisorDrawerProps> = ({
  isOpen,
  onClose,
  project,
}) => {
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome-advisor',
      role: 'assistant',
      content: `Welcome to the ScholarForge Research Advisor. I have full context on your project in **${project.field}**.\n\nHow can I help you refine your thesis, evaluate a source, structure a chapter, or prepare for your defense today?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (customPrompt?: string) => {
    const query = (customPrompt || input).trim();
    if (!query || loading) return;

    const userMsg: ChatMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
    };

    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    setInput('');
    setLoading(true);

    const assistantId = `a-${Date.now()}`;
    setMessages([...nextMsgs, { id: assistantId, role: 'assistant', content: '' }]);

    const completedCount = project.sections.filter(
      (s) => s.status === 'Approved' || s.status === 'Reviewed'
    ).length;

    try {
      const res = await fetch('/api/research/advisor-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMsgs.map((m) => ({ role: m.role, content: m.content })),
          projectContext: {
            title: project.title,
            field: project.field,
            researchQuestion: project.researchQuestion,
            methodology: project.methodology,
            citationStyle: project.citationStyle,
            sourceCount: project.sources.length,
            completedSections: completedCount,
            totalSections: project.sections.length,
          },
        }),
      });

      if (!res.body) throw new Error('No stream');
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (dataStr === '[DONE]') break;
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.text) {
                acc += parsed.text;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantId ? { ...m, content: acc } : m
                  )
                );
              }
            } catch {
              // ignore partial JSON
            }
          }
        }
      }
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content:
                  'I encountered a momentary connection error. Please send your question again.',
              }
            : m
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#F8F7F4] h-full flex flex-col shadow-2xl border-l border-stone-300">
        {/* Top Header */}
        <div className="p-4 bg-white border-b border-stone-200 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-serif font-bold text-slate-900">
              AI Academic Research Advisor
            </h3>
            <p className="text-[11px] text-stone-500">
              Socratic guidance · Source integrity · Multi-perspective balance
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-slate-900 rounded-md hover:bg-stone-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Prompts */}
        <div className="px-4 py-2.5 bg-[#F1EFEA] border-b border-stone-200 flex gap-1.5 overflow-x-auto text-xs">
          <button
            onClick={() =>
              handleSend(
                'What are the strongest counter-arguments or alternative scholarly perspectives I should acknowledge in my Literature Review?'
              )
            }
            className="px-2.5 py-1 bg-white border border-stone-300 rounded-md text-slate-800 whitespace-nowrap hover:border-[#1E3A8A]"
          >
            Counter-perspectives
          </button>
          <button
            onClick={() =>
              handleSend(
                'How can I strengthen the transition between my Literature Review and my Methodology chapter?'
              )
            }
            className="px-2.5 py-1 bg-white border border-stone-300 rounded-md text-slate-800 whitespace-nowrap hover:border-[#1E3A8A]"
          >
            Chapter transitions
          </button>
          <button
            onClick={() =>
              handleSend(
                `How do I format a primary archival source or translated treatise in ${project.citationStyle}?`
              )
            }
            className="px-2.5 py-1 bg-white border border-stone-300 rounded-md text-slate-800 whitespace-nowrap hover:border-[#1E3A8A]"
          >
            Citation help
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${
                m.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[88%] rounded-xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#1E3A8A] text-white'
                    : 'bg-white border border-stone-200 text-slate-800 font-serif'
                }`}
              >
                {m.content || (
                  <span className="inline-flex items-center gap-1.5 text-stone-400 font-sans text-xs">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Thinking...
                  </span>
                )}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <div className="p-3 bg-white border-t border-stone-200">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask about methodology, sources, or argument structure..."
              className="flex-1 bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="px-3.5 py-2 bg-[#1E3A8A] disabled:bg-stone-300 text-white rounded-lg hover:bg-[#172E6E] transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
