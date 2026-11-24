import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, AlertCircle, RefreshCw, Heart, BookOpen, Compass, ChevronRight, LifeBuoy } from 'lucide-react';
import { MessageBubble, ChatMessage } from './MessageBubble';
import { CONVERSATION_THEMES, ConversationTheme } from '../data/prompts';
import { CrisisSupportModal } from './CrisisSupportModal';

interface ChatViewProps {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onBookmark: (msg: ChatMessage) => void;
  savedMessageIds: Set<string>;
  kidsMode: boolean;
}

export const ChatView: React.FC<ChatViewProps> = ({
  messages,
  setMessages,
  onBookmark,
  savedMessageIds,
  kidsMode,
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const detectCrisis = (text: string): boolean => {
    const lower = text.toLowerCase();
    const crisisPatterns = [
      'kill myself',
      'end my life',
      'suicide',
      'want to die',
      'better off dead',
      'hurt myself',
      'self harm',
      'no reason to live',
    ];
    return crisisPatterns.some((pattern) => lower.includes(pattern));
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    if (detectCrisis(query)) {
      setShowCrisisModal(true);
    }

    setErrorMessage(null);
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    const assistantMsgId = `assistant-${Date.now()}`;
    const assistantMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages([...newMessages, assistantMsg]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          stream: true,
          kidsMode,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with ${response.status}`);
      }

      if (!response.body) {
        throw new Error('No readable stream received from server');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (dataStr === '[DONE]') {
              break;
            }
            try {
              const parsed = JSON.parse(dataStr);
              if (parsed.text) {
                accumulatedContent += parsed.text;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMsgId
                      ? { ...msg, content: accumulatedContent }
                      : msg
                  )
                );
              }
              if (parsed.error) {
                throw new Error(parsed.error);
              }
            } catch (e: any) {
              if (dataStr.includes('error')) {
                console.error('SSE Error:', e);
              }
            }
          }
        }
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      setErrorMessage(err.message || 'Unable to receive response. Please try again.');
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMsgId
            ? {
                ...msg,
                content:
                  msg.content ||
                  'I apologize, I encountered a brief connection interruption. Please kindly send your message once more, and I will be glad to assist you.',
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-4xl mx-auto px-3 sm:px-6">
      <CrisisSupportModal
        isOpen={showCrisisModal}
        onClose={() => setShowCrisisModal(false)}
      />

      {/* Scrollable conversation canvas */}
      <div className="flex-1 overflow-y-auto pt-6 pb-4">
        {messages.length === 0 ? (
          <div className="max-w-2xl mx-auto text-center py-6 sm:py-10">
            {/* Medallion Emblem */}
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-5 rounded-2xl overflow-hidden shadow-md border-2 border-[#C5A059]/40 bg-[#062A20]">
              <img
                src="/src/assets/images/noroya_emblem_1791065263017.jpg"
                alt="NOROYA AI Emblem"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-xs font-serif uppercase tracking-widest text-[#8C7A65]">
                Warm · Wise · Thoughtful Companion
              </span>
              {kidsMode && (
                <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  Kids Mode
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#062A20] tracking-tight mb-2">
              Welcome to NOROYA AI
            </h1>
            <p className="text-sm sm:text-base text-[#574E45] max-w-lg mx-auto leading-relaxed mb-6">
              A companion for everyone—people of any faith, background, or none. Here to answer questions, tell vivid stories of prophets and civilizations, and offer comfort grounded in wisdom.
            </p>

            {/* Gentle Onboarding Prompt Cards */}
            <div className="bg-[#FAF7F2] border border-[#E7DFD3] rounded-2xl p-4 sm:p-5 mb-8 text-left text-xs sm:text-sm text-[#4A423A] space-y-3">
              <div className="flex items-center justify-between border-b border-[#EAE2D4] pb-2">
                <span className="font-serif font-bold text-[#062A20]">
                  Where would you like to begin today?
                </span>
                <span className="text-xs text-[#8C7A65]">Gentle, no-pressure exploration</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  onClick={() =>
                    handleSendMessage(
                      'Hello, I am exploring Islam and would love to understand its core beliefs gently and without any pressure.'
                    )
                  }
                  className="p-2.5 rounded-lg bg-white border border-[#E0D7C9] hover:border-[#062A20] text-left text-xs text-[#292524] transition-colors"
                >
                  <strong className="block text-[#062A20] mb-0.5">Exploring Islam</strong>
                  <span>Curious about core beliefs and stories.</span>
                </button>

                <button
                  onClick={() =>
                    handleSendMessage(
                      'As-salamu alaykum. I am a Muslim looking to grow closer to Allah, find comfort, and learn more about the Quran and Sunnah.'
                    )
                  }
                  className="p-2.5 rounded-lg bg-white border border-[#E0D7C9] hover:border-[#062A20] text-left text-xs text-[#292524] transition-colors"
                >
                  <strong className="block text-[#062A20] mb-0.5">Muslim Seeker</strong>
                  <span>Seeking deeper practice, comfort, and knowledge.</span>
                </button>

                <button
                  onClick={() =>
                    handleSendMessage(
                      'I am feeling stressed, anxious, or down today and would like some gentle comfort and reflection.'
                    )
                  }
                  className="p-2.5 rounded-lg bg-white border border-[#E0D7C9] hover:border-[#062A20] text-left text-xs text-[#292524] transition-colors"
                >
                  <strong className="block text-[#062A20] mb-0.5">Finding Solace</strong>
                  <span>Seeking peace of mind and heartfelt supplications.</span>
                </button>
              </div>
            </div>

            {/* Thematic Prompt Grid */}
            <div className="text-left mb-4">
              <h2 className="text-xs font-serif font-semibold uppercase tracking-wider text-[#8C7A65] mb-3">
                Explore Knowledge Modules & Inquiries
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CONVERSATION_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => handleSendMessage(theme.prompt)}
                    className="p-3.5 rounded-xl bg-white border border-[#E7DFD3] hover:border-[#062A20] hover:shadow-xs transition-all text-left group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs text-[#8C7A65] mb-1">
                        <span className="font-medium">{theme.category}</span>
                        <span className="arabic-text text-sm text-[#062A20]">{theme.arabicSubtitle}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-[#1C1917] group-hover:text-[#062A20] mb-1">
                        {theme.title}
                      </h3>
                      <p className="text-xs text-[#6B5E52] line-clamp-2 leading-relaxed">
                        {theme.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-semibold text-[#062A20] mt-3 group-hover:translate-x-1 transition-transform">
                      <span>Explore with NOROYA</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div>
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                onBookmark={onBookmark}
                isBookmarked={savedMessageIds.has(msg.id)}
              />
            ))}

            {isLoading && (
              <div className="flex gap-3 mb-6 max-w-xl">
                <div className="w-8 h-8 rounded-full bg-[#062A20] text-[#D4AF37] flex items-center justify-center shrink-0 border border-[#C5A059]/40 mt-1 shadow-2xs animate-pulse">
                  <span className="font-serif font-bold text-xs">ن</span>
                </div>
                <div className="bg-white border border-[#E7DFD3] rounded-2xl rounded-tl-xs p-4 shadow-xs">
                  <div className="flex items-center gap-2 text-xs text-[#8C7A65]">
                    <Sparkles className="w-3.5 h-3.5 text-[#C5A059] animate-spin" />
                    <span className="italic">
                      {kidsMode ? 'Gathering a gentle, cheerful story...' : 'Contemplating with wisdom and authentic sources...'}
                    </span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Error notification if any */}
      {errorMessage && (
        <div className="mx-2 mb-2 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => handleSendMessage()}
            className="flex items-center gap-1 text-red-800 font-semibold hover:underline"
          >
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>
      )}

      {/* Input Console */}
      <div className="pb-4 pt-2">
        <div className="bg-white border border-[#DCD3C5] focus-within:border-[#062A20] focus-within:ring-2 focus-within:ring-[#062A20]/10 rounded-2xl p-2 sm:p-2.5 shadow-sm transition-all">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              kidsMode
                ? 'Ask a friendly question about animals, prophets, or a kind deed...'
                : 'Ask about a story, polymath, Quranic verse, Hadith, comfort, or a ruling...'
            }
            rows={2}
            className="w-full resize-none bg-transparent px-3 py-1.5 text-sm sm:text-base text-[#1C1917] placeholder:text-[#9C8E7F] focus:outline-hidden"
          />

          <div className="flex items-center justify-between pt-1 border-t border-[#F2ECE3] px-2 text-xs text-[#8C7A65]">
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline">Press Enter to send · Shift+Enter for new line</span>
              <span className="sm:hidden">Enter to send</span>
            </div>

            <div className="flex items-center gap-2">
              {messages.length > 0 && (
                <button
                  onClick={() => setMessages([])}
                  className="hover:text-[#062A20] px-2 py-1 rounded transition-colors text-xs"
                >
                  Clear Dialogue
                </button>
              )}

              <button
                onClick={() => handleSendMessage()}
                disabled={isLoading || !input.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#062A20] disabled:bg-[#C9BFB2] text-white text-xs font-semibold rounded-xl hover:bg-[#093d2e] transition-colors shadow-xs"
              >
                <span>Ask</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
