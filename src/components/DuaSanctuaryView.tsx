import React, { useState } from 'react';
import { Search, Heart, Copy, Check, MessageSquare, Bookmark, Volume2, Shield } from 'lucide-react';
import { AUTHENTIC_DUAS, DuaItem } from '../data/duas';

interface DuaSanctuaryViewProps {
  onDiscussDua: (prompt: string) => void;
  onSaveToJournal: (title: string, text: string) => void;
}

export const DuaSanctuaryView: React.FC<DuaSanctuaryViewProps> = ({
  onDiscussDua,
  onSaveToJournal,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showTransliteration, setShowTransliteration] = useState<boolean>(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'All Duas' },
    { id: 'anxiety', label: 'Anxiety & Relief' },
    { id: 'morning_evening', label: 'Morning & Evening' },
    { id: 'forgiveness', label: 'Forgiveness' },
    { id: 'guidance', label: 'Guidance & Faith' },
    { id: 'protection', label: 'Protection' },
    { id: 'parents', label: 'Parents' },
    { id: 'gratitude', label: 'Ease & Gratitude' },
  ];

  const filteredDuas = AUTHENTIC_DUAS.filter((dua) => {
    const matchesCategory = selectedCategory === 'all' || dua.category === selectedCategory;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      dua.title.toLowerCase().includes(q) ||
      dua.translation.toLowerCase().includes(q) ||
      dua.transliteration.toLowerCase().includes(q) ||
      dua.source.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const handleCopy = (dua: DuaItem) => {
    const fullText = `${dua.title}\n\n${dua.arabic}\n\n${dua.transliteration}\n\n"${dua.translation}"\n\nSource: ${dua.source} (${dua.grading || 'Authentic'})`;
    navigator.clipboard.writeText(fullText);
    setCopiedId(dua.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Title & Introduction */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <span className="text-xs font-serif uppercase tracking-widest text-[#8C7A65]">
          Hisn al-Muslim & Noble Quran
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#062A20] mt-1 mb-2">
          Dua Sanctuary · حِصْنُ الْمُسْلِمِ
        </h1>
        <p className="text-xs sm:text-sm text-[#574E45] leading-relaxed">
          Supplications grounded in the words of Allah and the verified Sunnah of the Prophet Muhammad ﷺ. Call upon your Lord with humility, certainty, and presence of heart.
        </p>
      </div>

      {/* Search and Transliteration Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#8C7A65] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by distress, ease, forgiveness..."
            className="w-full pl-9 pr-4 py-2 bg-white border border-[#D5C9B8] rounded-xl text-xs sm:text-sm focus:outline-hidden focus:border-[#062A20]"
          />
        </div>

        <button
          onClick={() => setShowTransliteration(!showTransliteration)}
          className="text-xs text-[#574E45] hover:text-[#062A20] flex items-center gap-1.5 self-end sm:self-center font-medium"
        >
          <span>{showTransliteration ? 'Hide Transliteration' : 'Show Transliteration'}</span>
        </button>
      </div>

      {/* Interactive Category Filter Tabs (Zero-pill discipline: segmented control) */}
      <div className="flex items-center gap-1.5 p-1 bg-[#EFE9DF] rounded-xl overflow-x-auto mb-8">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
              selectedCategory === cat.id
                ? 'bg-white text-[#062A20] shadow-xs font-semibold'
                : 'text-[#6B5E52] hover:text-[#062A20]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Duas Grid */}
      {filteredDuas.length === 0 ? (
        <div className="text-center py-16 bg-white border border-[#E7DFD3] rounded-2xl p-8">
          <p className="text-sm font-serif text-[#574E45]">No supplications found matching "{searchQuery}".</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="mt-3 text-xs text-[#062A20] font-semibold underline"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredDuas.map((dua) => (
            <div
              key={dua.id}
              className="bg-white border border-[#E7DFD3] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between hover:border-[#062A20] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-3 border-b border-[#F4EFE6] pb-2">
                  <h3 className="text-sm font-serif font-bold text-[#062A20]">
                    {dua.title}
                  </h3>
                  <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                    {dua.grading || 'Authentic'}
                  </span>
                </div>

                {/* Arabic Text */}
                <div className="arabic-text text-xl sm:text-2xl text-[#062A20] text-right my-4 leading-loose font-serif">
                  {dua.arabic}
                </div>

                {/* Transliteration */}
                {showTransliteration && (
                  <p className="text-xs text-[#7A6C5D] italic mb-3 leading-relaxed">
                    {dua.transliteration}
                  </p>
                )}

                {/* Translation */}
                <p className="text-sm text-[#1C1917] font-serif leading-relaxed mb-4">
                  "{dua.translation}"
                </p>

                {/* Context & Source */}
                {dua.context && (
                  <p className="text-xs text-[#8C7A65] bg-[#FAF7F2] p-2.5 rounded-lg border border-[#F2ECE3] mb-4 leading-relaxed">
                    {dua.context}
                  </p>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="pt-3 border-t border-[#F2ECE3] flex items-center justify-between text-xs text-[#8C7A65]">
                <span className="font-serif">{dua.source}</span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(dua)}
                    title="Copy full dua"
                    className="p-1.5 hover:text-[#062A20] rounded hover:bg-[#F4EFE6] transition-colors"
                  >
                    {copiedId === dua.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    onClick={() =>
                      onSaveToJournal(
                        dua.title,
                        `${dua.arabic}\n\n${dua.transliteration}\n\n"${dua.translation}"\n— ${dua.source}`
                      )
                    }
                    title="Save to journal"
                    className="p-1.5 hover:text-[#062A20] rounded hover:bg-[#F4EFE6] transition-colors"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() =>
                      onDiscussDua(
                        `Can you explain the deeper spiritual benefits, when it was revealed, and how to practice the Dua: "${dua.title}" (${dua.source})? Arabic: ${dua.arabic}`
                      )
                    }
                    className="inline-flex items-center gap-1 text-[#062A20] font-medium hover:underline ml-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Inquire</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
