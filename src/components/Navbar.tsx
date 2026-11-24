import React from 'react';
import { Sparkles, Bookmark, Smile, BookOpen, Clock, Heart, Award, Compass, Share2 } from 'lucide-react';

export type ActiveTab =
  | 'chat'
  | 'stories'
  | 'timeline'
  | 'reflection'
  | 'duas'
  | 'quiz'
  | 'cards'
  | 'dhikr'
  | 'prayer'
  | 'saved';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  savedCount: number;
  onNewChat: () => void;
  kidsMode: boolean;
  setKidsMode: (enabled: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  savedCount,
  onNewChat,
  kidsMode,
  setKidsMode,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E7DFD3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Zone 1: Brand Wordmark (Single text element in display face) */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('chat')}
            className="text-left group flex items-center gap-2.5 transition-transform active:scale-98"
          >
            <div className="w-9 h-9 rounded-lg bg-[#062A20] text-[#D4AF37] flex items-center justify-center shadow-xs border border-[#C5A059]/30">
              <span className="font-serif font-bold text-lg">ن</span>
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-[#062A20] font-serif group-hover:text-[#0a4233] transition-colors">
                NOROYA AI
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-serif text-[#8C7A65]">
                {kidsMode ? '✨ Kids Explorer' : 'Islamic Companion'}
              </span>
            </div>
          </button>
        </div>

        {/* Zone 2: Clean text navigation links */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-[#574E45]">
          <button
            onClick={() => setActiveTab('chat')}
            className={`transition-colors py-1 ${
              activeTab === 'chat'
                ? 'text-[#062A20] font-semibold border-b-2 border-[#062A20]'
                : 'hover:text-[#062A20]'
            }`}
          >
            Companion
          </button>

          <button
            onClick={() => setActiveTab('stories')}
            className={`transition-colors py-1 ${
              activeTab === 'stories'
                ? 'text-[#062A20] font-semibold border-b-2 border-[#062A20]'
                : 'hover:text-[#062A20]'
            }`}
          >
            Stories & History
          </button>

          <button
            onClick={() => setActiveTab('timeline')}
            className={`transition-colors py-1 ${
              activeTab === 'timeline'
                ? 'text-[#062A20] font-semibold border-b-2 border-[#062A20]'
                : 'hover:text-[#062A20]'
            }`}
          >
            Timeline & Atlas
          </button>

          <button
            onClick={() => setActiveTab('reflection')}
            className={`transition-colors py-1 ${
              activeTab === 'reflection'
                ? 'text-[#062A20] font-semibold border-b-2 border-[#062A20]'
                : 'hover:text-[#062A20]'
            }`}
          >
            Daily Reflection
          </button>

          <button
            onClick={() => setActiveTab('duas')}
            className={`transition-colors py-1 ${
              activeTab === 'duas'
                ? 'text-[#062A20] font-semibold border-b-2 border-[#062A20]'
                : 'hover:text-[#062A20]'
            }`}
          >
            Dua Sanctuary
          </button>

          <button
            onClick={() => setActiveTab('quiz')}
            className={`transition-colors py-1 ${
              activeTab === 'quiz'
                ? 'text-[#062A20] font-semibold border-b-2 border-[#062A20]'
                : 'hover:text-[#062A20]'
            }`}
          >
            Quiz Hub
          </button>

          <button
            onClick={() => setActiveTab('cards')}
            className={`transition-colors py-1 ${
              activeTab === 'cards'
                ? 'text-[#062A20] font-semibold border-b-2 border-[#062A20]'
                : 'hover:text-[#062A20]'
            }`}
          >
            Quote Cards
          </button>

          <button
            onClick={() => setActiveTab('dhikr')}
            className={`transition-colors py-1 ${
              activeTab === 'dhikr'
                ? 'text-[#062A20] font-semibold border-b-2 border-[#062A20]'
                : 'hover:text-[#062A20]'
            }`}
          >
            Tasbih
          </button>

          <button
            onClick={() => setActiveTab('prayer')}
            className={`transition-colors py-1 ${
              activeTab === 'prayer'
                ? 'text-[#062A20] font-semibold border-b-2 border-[#062A20]'
                : 'hover:text-[#062A20]'
            }`}
          >
            Prayers
          </button>

          <button
            onClick={() => setActiveTab('saved')}
            className={`transition-colors py-1 flex items-center gap-1 ${
              activeTab === 'saved'
                ? 'text-[#062A20] font-semibold border-b-2 border-[#062A20]'
                : 'hover:text-[#062A20]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Saved ({savedCount})</span>
          </button>
        </nav>

        {/* Zone 3: Actions (Kids Mode Toggle & New Dialogue) */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setKidsMode(!kidsMode)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
              kidsMode
                ? 'bg-amber-100 text-amber-900 border-amber-300 shadow-xs'
                : 'bg-white text-[#574E45] border-[#E7DFD3] hover:border-[#062A20]'
            }`}
            title="Toggle gentle, cheerful, age-appropriate Kids Mode"
          >
            <Smile className={`w-3.5 h-3.5 ${kidsMode ? 'text-amber-700' : 'text-[#8C7A65]'}`} />
            <span className="hidden sm:inline">Kids Mode</span>
          </button>

          <button
            onClick={onNewChat}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#FAF7F2] bg-[#062A20] hover:bg-[#093d2e] rounded-md transition-colors shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span className="whitespace-nowrap">New Dialogue</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <div className="lg:hidden flex items-center gap-1 border-t border-[#E7DFD3] bg-[#F5EFE6] px-2 py-2 text-xs overflow-x-auto">
        {[
          { id: 'chat', label: 'Companion' },
          { id: 'stories', label: 'Stories' },
          { id: 'timeline', label: 'Timeline' },
          { id: 'reflection', label: 'Reflection' },
          { id: 'duas', label: 'Duas' },
          { id: 'quiz', label: 'Quiz' },
          { id: 'cards', label: 'Cards' },
          { id: 'dhikr', label: 'Tasbih' },
          { id: 'prayer', label: 'Prayers' },
          { id: 'saved', label: `Saved (${savedCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as ActiveTab)}
            className={`px-2.5 py-1 rounded whitespace-nowrap text-xs ${
              activeTab === tab.id ? 'bg-[#062A20] text-white font-medium' : 'text-[#574E45]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </header>
  );
};
