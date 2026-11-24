import React, { useState } from 'react';
import { Sparkles, Copy, Check, Bookmark, RefreshCw, Share2 } from 'lucide-react';

interface QuoteCardData {
  quote: string;
  reflection: string;
  source: string;
}

const PRESET_CARDS: QuoteCardData[] = [
  {
    quote: "Indeed, with hardship comes ease.",
    source: "Surah Ash-Sharh 94:6",
    reflection: "Every difficulty carries within it the seed of Divine relief."
  },
  {
    quote: "So remember Me; I will remember you. And be grateful to Me and do not deny Me.",
    source: "Surah Al-Baqarah 2:152",
    reflection: "Your whisper in prayer is answered by the Creator of the cosmos."
  },
  {
    quote: "The strong person is not the good wrestler, but the one who controls himself when angry.",
    source: "Sahih al-Bukhari 6114 (Sahih)",
    reflection: "True power is dignity and self-mastery in times of provocation."
  },
  {
    quote: "My mercy encompasses all things.",
    source: "Surah Al-A'raf 7:156",
    reflection: "No matter how heavy your shortcomings, Allah's grace is vaster."
  }
];

interface QuoteCardViewProps {
  onSaveToJournal: (title: string, text: string) => void;
}

export const QuoteCardView: React.FC<QuoteCardViewProps> = ({ onSaveToJournal }) => {
  const [currentCard, setCurrentCard] = useState<QuoteCardData>(PRESET_CARDS[0]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<'emerald' | 'parchment' | 'midnight'>('emerald');

  const themes = [
    'Patience & Solace',
    'Mercy & Forgiveness',
    'Controlling Anger & Gentleness',
    'Gratitude & Contentment',
    'Seeking Knowledge',
    'Trust in Allah (Tawakkul)'
  ];

  const generateCard = async (themeName: string) => {
    setLoading(true);
    setCopied(false);
    try {
      const res = await fetch('/api/generate-quote-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: themeName }),
      });
      const data = await res.json();
      setCurrentCard(data);
    } catch (err) {
      console.error('Failed to generate quote card:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    const formatted = `"${currentCard.quote}"\n— ${currentCard.source}\n\n${currentCard.reflection}`;
    navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Title */}
      <div className="text-center max-w-xl mx-auto mb-8">
        <span className="text-xs font-serif uppercase tracking-widest text-[#8C7A65]">
          Micro-Reflections (Under 40 Words)
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#062A20] mt-1 mb-2">
          Shareable Quote Cards · كَلِمَاتٌ مُضِيئَةٌ
        </h1>
        <p className="text-xs sm:text-sm text-[#574E45] leading-relaxed">
          Concise, beautiful reflections grounded in the Quran and authentic Sunnah, crafted to illuminate your day or share with someone in need of comfort.
        </p>
      </div>

      {/* Theme Presets */}
      <div className="flex items-center gap-1.5 p-1 bg-[#EFE9DF] rounded-xl overflow-x-auto mb-8">
        {themes.map((th) => (
          <button
            key={th}
            onClick={() => generateCard(th)}
            className="px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap bg-white text-[#062A20] hover:bg-[#F7F3EC] shadow-2xs transition-colors"
          >
            {th}
          </button>
        ))}
      </div>

      {/* Card Visual Staging */}
      <div className="max-w-md mx-auto mb-6">
        <div
          className={`rounded-3xl p-8 sm:p-10 shadow-lg border transition-all duration-300 relative text-center min-h-[260px] flex flex-col justify-between ${
            selectedTheme === 'emerald'
              ? 'bg-[#062A20] text-[#FAF7F2] border-[#C5A059]/40'
              : selectedTheme === 'midnight'
              ? 'bg-[#0D1527] text-white border-blue-400/30'
              : 'bg-[#FAF7F2] text-[#1C1917] border-[#D5C9B8]'
          }`}
        >
          {loading ? (
            <div className="my-auto flex flex-col items-center">
              <RefreshCw className="w-6 h-6 animate-spin text-[#C5A059] mb-2" />
              <p className="text-xs font-serif">Curating authentic reflection...</p>
            </div>
          ) : (
            <>
              <div className="text-[11px] font-serif tracking-widest uppercase opacity-75 mb-4">
                NOROYA AI · Sacred Wisdom
              </div>

              <div className="my-auto">
                <blockquote className="text-lg sm:text-xl font-serif font-bold leading-relaxed mb-3">
                  "{currentCard.quote}"
                </blockquote>
                <div className="text-xs font-semibold opacity-85 mb-4">
                  — {currentCard.source}
                </div>
                <p className="text-xs sm:text-sm italic opacity-90 font-serif leading-relaxed">
                  {currentCard.reflection}
                </p>
              </div>

              <div className="text-[10px] font-mono tracking-wider opacity-60 mt-6 pt-3 border-t border-current/15">
                Grounded in Quran & Authentic Sunnah
              </div>
            </>
          )}
        </div>
      </div>

      {/* Styling & Actions */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-1.5 p-1 bg-[#EAE3D6] rounded-xl text-xs font-medium text-[#574E45]">
          <span className="px-2">Style:</span>
          <button
            onClick={() => setSelectedTheme('emerald')}
            className={`px-2.5 py-1 rounded-lg ${
              selectedTheme === 'emerald' ? 'bg-[#062A20] text-white font-bold' : 'hover:text-black'
            }`}
          >
            Emerald
          </button>
          <button
            onClick={() => setSelectedTheme('midnight')}
            className={`px-2.5 py-1 rounded-lg ${
              selectedTheme === 'midnight' ? 'bg-[#0D1527] text-white font-bold' : 'hover:text-black'
            }`}
          >
            Midnight
          </button>
          <button
            onClick={() => setSelectedTheme('parchment')}
            className={`px-2.5 py-1 rounded-lg ${
              selectedTheme === 'parchment' ? 'bg-[#FAF7F2] text-black font-bold shadow-2xs' : 'hover:text-black'
            }`}
          >
            Parchment
          </button>
        </div>

        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#D5C9B8] text-xs font-semibold text-[#062A20] rounded-xl hover:border-[#062A20] transition-colors shadow-2xs"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy Text'}</span>
        </button>

        <button
          onClick={() =>
            onSaveToJournal(
              `Quote Card: ${currentCard.source}`,
              `"${currentCard.quote}"\n— ${currentCard.source}\n\nReflection: ${currentCard.reflection}`
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#062A20] text-white text-xs font-semibold rounded-xl hover:bg-[#0a4233] transition-colors shadow-2xs"
        >
          <Bookmark className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>Save to Journal</span>
        </button>
      </div>
    </div>
  );
};
