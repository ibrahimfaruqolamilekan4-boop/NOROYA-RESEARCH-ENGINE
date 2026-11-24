import React, { useState } from 'react';
import { Copy, Check, Bookmark, BookmarkCheck, Volume2, VolumeX, ShieldCheck, BookOpen, AlertCircle } from 'lucide-react';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface MessageBubbleProps {
  message: ChatMessage;
  onBookmark?: (msg: ChatMessage) => void;
  isBookmarked?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  onBookmark,
  isBookmarked = false,
}) => {
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    window.speechSynthesis.cancel();
    // Clean text of markdown characters before reading
    const cleanText = message.content.replace(/[*_#`>]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsPlayingAudio(false);
    utterance.onerror = () => setIsPlayingAudio(false);
    
    setIsPlayingAudio(true);
    window.speechSynthesis.speak(utterance);
  };

  const isUser = message.role === 'user';

  // Format content with custom rendering for Quran citations, Hadiths, and Arabic text
  const renderFormattedText = (rawText: string) => {
    const paragraphs = rawText.split('\n\n');

    return paragraphs.map((para, pIdx) => {
      // Check if it's a blockquote (Quran / Hadith)
      if (para.startsWith('>')) {
        const quoteContent = para.replace(/^>\s*/gm, '').trim();
        const isQuran = /Surah|Quran|ayah|آية/i.test(quoteContent);
        const isHadith = /Bukhari|Muslim|Tirmidhi|Dawud|Hadith|حديث/i.test(quoteContent);

        return (
          <div
            key={pIdx}
            className="my-3 p-4 rounded-lg bg-[#F4EFE6] border-l-4 border-[#062A20] shadow-2xs relative"
          >
            <div className="flex items-center gap-1.5 mb-2 text-xs font-serif font-semibold text-[#8C7A65]">
              <BookOpen className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>{isQuran ? 'Noble Quran Citation' : isHadith ? 'Prophetic Hadith' : 'Sacred Text'}</span>
            </div>
            <div className="text-sm sm:text-base leading-relaxed text-[#1C1917] whitespace-pre-line font-serif">
              {quoteContent}
            </div>
          </div>
        );
      }

      // Check for scholarly disclaimer / Ikhtilaf mention
      if (
        para.toLowerCase().includes('consult a qualified') ||
        para.toLowerCase().includes('scholarly view') ||
        para.toLowerCase().includes('allah knows best') ||
        para.toLowerCase().includes("allahu a'lam")
      ) {
        return (
          <div
            key={pIdx}
            className="my-3 p-3.5 rounded-lg bg-[#FAF5EB] border border-[#E0D3C1] text-xs sm:text-sm text-[#574E45] flex items-start gap-2.5"
          >
            <ShieldCheck className="w-4 h-4 text-[#8C7A65] shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              {para}
            </div>
          </div>
        );
      }

      // Regular paragraph: check for Arabic lines
      const lines = para.split('\n');
      return (
        <div key={pIdx} className="mb-2.5 last:mb-0 leading-relaxed text-sm sm:text-base text-[#292524]">
          {lines.map((line, lIdx) => {
            // Simple check for Arabic Unicode range (\u0600-\u06FF)
            const hasArabic = /[\u0600-\u06FF]/.test(line);
            if (hasArabic && line.length < 200) {
              return (
                <div
                  key={lIdx}
                  className="arabic-text text-xl sm:text-2xl text-[#062A20] my-2 text-right font-serif leading-loose"
                >
                  {line}
                </div>
              );
            }

            // Headers or bullet lists
            if (line.startsWith('### ')) {
              return (
                <h4 key={lIdx} className="font-serif font-semibold text-base text-[#062A20] mt-3 mb-1">
                  {line.replace('### ', '')}
                </h4>
              );
            }
            if (line.startsWith('## ')) {
              return (
                <h3 key={lIdx} className="font-serif font-semibold text-lg text-[#062A20] mt-4 mb-1.5">
                  {line.replace('## ', '')}
                </h3>
              );
            }
            if (line.startsWith('- ') || line.startsWith('* ')) {
              return (
                <div key={lIdx} className="flex items-start gap-2 pl-2 my-1">
                  <span className="text-[#C5A059] font-bold">·</span>
                  <span>{line.substring(2)}</span>
                </div>
              );
            }

            return (
              <p key={lIdx} className="my-1">
                {line}
              </p>
            );
          })}
        </div>
      );
    });
  };

  if (isUser) {
    return (
      <div className="flex justify-end mb-6">
        <div className="max-w-[85%] sm:max-w-xl bg-[#062A20] text-[#FAF7F2] rounded-2xl rounded-tr-xs px-4 py-3 shadow-xs">
          <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap">{message.content}</p>
          <div className="text-[11px] text-[#A3B8B0] text-right mt-1 font-mono tabular-nums">
            {message.timestamp}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 mb-7 max-w-3xl">
      {/* Avatar */}
      <div className="w-8 h-8 rounded-full bg-[#062A20] text-[#D4AF37] flex items-center justify-center shrink-0 border border-[#C5A059]/40 mt-1 shadow-2xs">
        <span className="font-serif font-bold text-xs">ن</span>
      </div>

      <div className="flex-1 bg-white border border-[#E7DFD3] rounded-2xl rounded-tl-xs p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#F2ECE3] pb-2.5 mb-3">
          <div className="flex items-center gap-2">
            <span className="font-serif font-semibold text-xs sm:text-sm text-[#062A20]">
              NOROYA AI
            </span>
            <span className="text-xs text-[#8C7A65]">·</span>
            <span className="text-xs text-[#8C7A65]">Islamic Companion</span>
          </div>

          <div className="flex items-center gap-1.5 text-[#8C7A65]">
            <button
              onClick={handleToggleSpeech}
              title={isPlayingAudio ? 'Stop reading' : 'Read aloud'}
              className="p-1.5 hover:text-[#062A20] hover:bg-[#F4EFE6] rounded-md transition-colors"
            >
              {isPlayingAudio ? (
                <VolumeX className="w-4 h-4 text-emerald-700 animate-pulse" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>

            {onBookmark && (
              <button
                onClick={() => onBookmark(message)}
                title={isBookmarked ? 'Bookmarked' : 'Save to spiritual notes'}
                className="p-1.5 hover:text-[#062A20] hover:bg-[#F4EFE6] rounded-md transition-colors"
              >
                {isBookmarked ? (
                  <BookmarkCheck className="w-4 h-4 text-[#062A20]" />
                ) : (
                  <Bookmark className="w-4 h-4" />
                )}
              </button>
            )}

            <button
              onClick={handleCopy}
              title="Copy answer"
              className="p-1.5 hover:text-[#062A20] hover:bg-[#F4EFE6] rounded-md transition-colors"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-600" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Message body */}
        <div className="text-stone-800">
          {renderFormattedText(message.content)}
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#A89887] border-t border-[#F5EFE6] pt-2 mt-4 font-mono tabular-nums">
          <span>Grounded in Quran & Authentic Sunnah</span>
          <span>{message.timestamp}</span>
        </div>
      </div>
    </div>
  );
};
