import React, { useState, useEffect } from 'react';
import { BookOpen, Sparkles, RefreshCw, MessageSquare, Compass, Shield, Heart, Award } from 'lucide-react';

interface StoryData {
  title: string;
  category: string;
  era: string;
  story: string;
  takeaway: string;
  source: string;
}

interface StoryExplorerViewProps {
  kidsMode: boolean;
  onDiscussStory: (prompt: string) => void;
  onSaveToJournal: (title: string, text: string) => void;
}

export const StoryExplorerView: React.FC<StoryExplorerViewProps> = ({
  kidsMode,
  onDiscussStory,
  onSaveToJournal,
}) => {
  const [story, setStory] = useState<StoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Chronicles' },
    { id: 'prophets', label: 'Prophets & Seerah' },
    { id: 'nations', label: 'Past Nations' },
    { id: 'golden_age', label: 'Golden Age & Polymaths' },
    { id: 'civilizations', label: 'Timbuktu & Great Cities' },
    { id: 'women', label: 'Inspiring Women' },
    { id: 'leaders', label: 'Leaders & Justice' },
    { id: 'battles', label: 'Battles & Rules of Peace' },
  ];

  const fetchDailyStory = async (cat?: string) => {
    setLoading(true);
    try {
      const queryParam = cat && cat !== 'all' ? `&category=${cat}` : '';
      const res = await fetch(`/api/daily-story?kidsMode=${kidsMode}${queryParam}`);
      const data = await res.json();
      setStory(data);
    } catch (err) {
      console.error('Failed to fetch daily story:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDailyStory();
  }, [kidsMode]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="flex items-center justify-center gap-2 mb-1">
          <span className="text-xs font-serif uppercase tracking-widest text-[#8C7A65]">
            Chronicles of Wisdom & Heritage
          </span>
          {kidsMode && (
            <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
              Kids Mode Active
            </span>
          )}
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#062A20] mb-2">
          Story of the Day & Islamic History
        </h1>
        <p className="text-xs sm:text-sm text-[#574E45] leading-relaxed">
          Vivid 150–250 word historical accounts from the Quran, authentic Seerah, the Islamic Golden Age, and great civilizations, complete with timeless lessons and verified sources.
        </p>
      </div>

      {/* Category Segmented Selector */}
      <div className="flex items-center gap-1.5 p-1 bg-[#EFE9DF] rounded-xl overflow-x-auto mb-8">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setSelectedCategory(cat.id);
              fetchDailyStory(cat.id);
            }}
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

      {/* Main Story Card */}
      {loading ? (
        <div className="text-center py-20 bg-white border border-[#E7DFD3] rounded-2xl p-8">
          <RefreshCw className="w-6 h-6 text-[#062A20] animate-spin mx-auto mb-3" />
          <p className="font-serif text-[#574E45] text-sm">
            Unrolling the manuscript of history...
          </p>
        </div>
      ) : story ? (
        <div className="bg-white border border-[#E7DFD3] rounded-2xl p-6 sm:p-9 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2ECE3] pb-3">
            <div>
              <span className="text-xs font-serif font-semibold text-[#8C7A65]">
                {story.category}
              </span>
              <span className="text-xs text-[#8C7A65] mx-2">·</span>
              <span className="text-xs text-[#8C7A65] font-mono">{story.era}</span>
            </div>
            <button
              onClick={() => fetchDailyStory(selectedCategory)}
              className="inline-flex items-center gap-1.5 text-xs text-[#062A20] hover:underline font-medium"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Generate Another Story</span>
            </button>
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#062A20] leading-snug">
            {story.title}
          </h2>

          <div className="text-base sm:text-lg leading-relaxed text-[#292524] font-serif whitespace-pre-line border-l-3 border-[#C5A059] pl-4 sm:pl-6 my-4">
            {story.story}
          </div>

          {/* Takeaway Box */}
          <div className="bg-[#FAF7F2] border border-[#E7DFD3] rounded-xl p-4 sm:p-5 flex items-start gap-3">
            <Award className="w-5 h-5 text-[#C5A059] shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-[#062A20] mb-1">
                Timeless Takeaway
              </h4>
              <p className="text-sm text-[#4A423A] font-serif leading-relaxed italic">
                "{story.takeaway}"
              </p>
            </div>
          </div>

          {/* Sources and Discuss Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F2ECE3] text-xs text-[#8C7A65]">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Source: <strong className="text-[#062A20]">{story.source}</strong></span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() =>
                  onSaveToJournal(
                    `Story: ${story.title}`,
                    `${story.story}\n\nTakeaway: "${story.takeaway}"\nSource: ${story.source}`
                  )
                }
                className="hover:text-[#062A20] underline font-medium"
              >
                Save to Journal
              </button>

              <button
                onClick={() =>
                  onDiscussStory(
                    `I just read the story: "${story.title}" (${story.era}). Can you tell me more about what happened next, what classical historians record about it, and what spiritual or ethical lessons we can apply today?`
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#062A20] text-white rounded-lg hover:bg-[#0a4233] transition-colors font-medium shadow-2xs"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Discuss with NOROYA</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
