import React, { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, BookOpen, Heart, Copy, Check, MessageSquare } from 'lucide-react';

interface DailyReflectionData {
  theme: string;
  ayah: {
    arabic: string;
    translation: string;
    surahName: string;
    ayahNumber: string;
  };
  hadith: {
    arabic?: string;
    translation: string;
    source: string;
    grading: string;
  };
  reflection: string;
  dua: {
    arabic: string;
    transliteration: string;
    translation: string;
    source: string;
  };
}

interface DailyReflectionViewProps {
  onDiscussInChat: (prompt: string) => void;
  onSaveToJournal: (title: string, text: string) => void;
}

export const DailyReflectionView: React.FC<DailyReflectionViewProps> = ({
  onDiscussInChat,
  onSaveToJournal,
}) => {
  const [data, setData] = useState<DailyReflectionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const fetchReflection = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/daily-reflection');
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Failed to load reflection:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReflection();
  }, []);

  const handleCopy = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Visual Focal Banner */}
      <div className="relative rounded-2xl overflow-hidden mb-8 border border-[#E7DFD3] shadow-sm max-h-64 sm:max-h-80 bg-[#062A20]">
        <img
          src="/src/assets/images/sanctuary_banner_1791065272876.jpg"
          alt="Islamic Sanctuary Courtyard"
          className="w-full h-full object-cover opacity-85 hover:scale-101 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#062A20] via-[#062A20]/40 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
          <div className="flex items-center gap-2 text-xs font-serif tracking-widest uppercase text-[#D4AF37] mb-1">
            <span>Daily Contemplation</span>
            <span>·</span>
            <span>تَدَبُّر</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#FAF7F2]">
            {data?.theme || 'Tranquility Through Remembrance'}
          </h1>
          <p className="text-xs sm:text-sm text-[#D3C7B6] mt-1 max-w-xl">
            A quiet sanctuary for your soul to pause, absorb the timeless words of Allah, and walk with the Prophet’s guidance.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#E7DFD3] p-8">
          <RefreshCw className="w-6 h-6 text-[#062A20] animate-spin mx-auto mb-3" />
          <p className="font-serif text-[#574E45] text-sm">Gathering today’s noble Ayah and authentic Hadith...</p>
        </div>
      ) : data ? (
        <div className="space-y-6">
          {/* Section 1: The Noble Quranic Ayah */}
          <div className="bg-white border border-[#E7DFD3] rounded-2xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#F2ECE3] pb-3 mb-6">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#C5A059]" />
                <span className="text-xs font-serif uppercase tracking-wider font-semibold text-[#8C7A65]">
                  Ayah of the Day · {data.ayah.surahName} [{data.ayah.ayahNumber}]
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    handleCopy(
                      `${data.ayah.arabic}\n\n"${data.ayah.translation}"\n— Surah ${data.ayah.surahName} [${data.ayah.ayahNumber}]`,
                      'ayah'
                    )
                  }
                  className="p-1.5 text-[#8C7A65] hover:text-[#062A20] rounded-md transition-colors"
                  title="Copy verse"
                >
                  {copiedSection === 'ayah' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="arabic-text text-2xl sm:text-3xl text-[#062A20] leading-loose text-right mb-6 font-serif">
              {data.ayah.arabic}
            </div>

            <blockquote className="border-l-3 border-[#062A20] pl-4 italic text-base sm:text-lg text-[#292524] font-serif leading-relaxed mb-4">
              "{data.ayah.translation}"
            </blockquote>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F5EFE6] text-xs">
              <span className="text-[#8C7A65]">Noble Quran citation</span>
              <button
                onClick={() =>
                  onDiscussInChat(
                    `Please explain the deeper meaning, context of revelation, and lessons of Surah ${data.ayah.surahName}, verse [${data.ayah.ayahNumber}]: "${data.ayah.translation}".`
                  )
                }
                className="inline-flex items-center gap-1.5 font-medium text-[#062A20] hover:underline"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Explore this Ayah with NOROYA</span>
              </button>
            </div>
          </div>

          {/* Section 2: Authentic Hadith */}
          <div className="bg-[#FAF7F2] border border-[#E7DFD3] rounded-2xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-center justify-between border-b border-[#EBE2D4] pb-3 mb-5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C5A059]" />
                <span className="text-xs font-serif uppercase tracking-wider font-semibold text-[#8C7A65]">
                  Authentic Sunnah · {data.hadith.source}
                </span>
              </div>
              <span className="text-xs font-semibold text-emerald-800 bg-emerald-100/60 px-2 py-0.5 rounded">
                {data.hadith.grading}
              </span>
            </div>

            {data.hadith.arabic && (
              <div className="arabic-text text-xl sm:text-2xl text-[#062A20] leading-loose text-right mb-4 font-serif">
                {data.hadith.arabic}
              </div>
            )}

            <p className="text-sm sm:text-base leading-relaxed text-[#292524] font-serif mb-4">
              "{data.hadith.translation}"
            </p>

            <div className="text-xs text-[#8C7A65] border-t border-[#EBE2D4] pt-3 flex items-center justify-between">
              <span>Attribution: {data.hadith.source}</span>
              <button
                onClick={() =>
                  onDiscussInChat(
                    `Can you share the explanation and practical applications of this authentic Hadith from ${data.hadith.source}: "${data.hadith.translation}"?`
                  )
                }
                className="inline-flex items-center gap-1 text-[#062A20] hover:underline font-medium"
              >
                <span>Ask about this Hadith</span>
              </button>
            </div>
          </div>

          {/* Section 3: Spiritual Contemplation & Daily Dua */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Contemplation */}
            <div className="bg-white border border-[#E7DFD3] rounded-2xl p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-serif font-bold text-[#062A20] mb-3 flex items-center gap-2">
                  <Heart className="w-4 h-4 text-[#C5A059]" />
                  <span>Heart Reflection (Tadabbur)</span>
                </h3>
                <p className="text-sm text-[#4A423A] leading-relaxed font-serif">
                  {data.reflection}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-[#F2ECE3]">
                <button
                  onClick={() => onSaveToJournal(`Reflection: ${data.theme}`, data.reflection)}
                  className="text-xs font-medium text-[#062A20] hover:underline"
                >
                  Save reflection to your journal
                </button>
              </div>
            </div>

            {/* Daily Supplication */}
            <div className="bg-[#062A20] text-[#FAF7F2] rounded-2xl p-6 shadow-xs flex flex-col justify-between border border-[#C5A059]/30">
              <div>
                <div className="flex items-center justify-between text-xs text-[#D4AF37] mb-2 font-serif uppercase tracking-wider">
                  <span>Supplication (Dua)</span>
                  <span>{data.dua.source}</span>
                </div>
                <div className="arabic-text text-xl text-[#FAF7F2] text-right mb-3 font-serif">
                  {data.dua.arabic}
                </div>
                <div className="text-xs text-[#C5BAAF] italic mb-2">
                  {data.dua.transliteration}
                </div>
                <div className="text-sm text-[#FAF7F2] leading-relaxed font-serif">
                  "{data.dua.translation}"
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#144839] flex items-center justify-between text-xs">
                <button
                  onClick={() =>
                    handleCopy(
                      `${data.dua.arabic}\n\n${data.dua.transliteration}\n\n"${data.dua.translation}"\n— ${data.dua.source}`,
                      'dua'
                    )
                  }
                  className="text-[#D4AF37] hover:underline"
                >
                  {copiedSection === 'dua' ? 'Copied' : 'Copy Dua'}
                </button>
                <button
                  onClick={() =>
                    onDiscussInChat(
                      `Please share the virtues and story of this Dua: "${data.dua.translation}" (${data.dua.source}).`
                    )
                  }
                  className="text-white hover:underline"
                >
                  Virtues of this Dua
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-4">
            <button
              onClick={fetchReflection}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D5C9B8] bg-white text-xs font-medium text-[#574E45] hover:text-[#062A20] hover:border-[#062A20] transition-colors shadow-2xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Daily Reflection</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
