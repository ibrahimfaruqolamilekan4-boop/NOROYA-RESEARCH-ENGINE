import React, { useState } from 'react';
import { Bookmark, Trash2, Copy, Check, MessageSquare, BookOpen } from 'lucide-react';

export interface SavedItem {
  id: string;
  title: string;
  content: string;
  category: string;
  timestamp: string;
}

interface SavedJournalViewProps {
  savedItems: SavedItem[];
  onRemoveItem: (id: string) => void;
  onDiscussItem: (prompt: string) => void;
}

export const SavedJournalView: React.FC<SavedJournalViewProps> = ({
  savedItems,
  onRemoveItem,
  onDiscussItem,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (item: SavedItem) => {
    navigator.clipboard.writeText(`${item.title}\n\n${item.content}`);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Title */}
      <div className="text-center max-w-xl mx-auto mb-8">
        <span className="text-xs font-serif uppercase tracking-widest text-[#8C7A65]">
          Spiritual Journal & Saved Contemplations
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#062A20] mt-1 mb-2">
          Saved Notes · دَفْتَرُ الْفَوَائِدِ
        </h1>
        <p className="text-xs sm:text-sm text-[#574E45] leading-relaxed">
          Your personal collection of noble verses, authentic Hadiths, heartfelt supplications, and compassionate answers from NOROYA AI.
        </p>
      </div>

      {savedItems.length === 0 ? (
        <div className="text-center py-16 bg-white border border-[#E7DFD3] rounded-2xl p-8 max-w-md mx-auto">
          <Bookmark className="w-8 h-8 text-[#C5A059] mx-auto mb-3 opacity-60" />
          <h3 className="text-sm font-serif font-semibold text-[#062A20] mb-1">
            No Saved Notes Yet
          </h3>
          <p className="text-xs text-[#6B5E52] leading-relaxed">
            While exploring with NOROYA AI or reading Duas, click the bookmark icon on any reflection, verse, or answer to save it here for peaceful contemplation.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {savedItems.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#E7DFD3] rounded-2xl p-5 sm:p-6 shadow-xs hover:border-[#062A20] transition-colors"
            >
              <div className="flex items-center justify-between border-b border-[#F4EFE6] pb-2.5 mb-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-[#C5A059]" />
                  <span className="text-xs font-serif font-semibold text-[#062A20]">
                    {item.title}
                  </span>
                  <span className="text-xs text-[#8C7A65]">·</span>
                  <span className="text-[11px] text-[#8C7A65]">{item.category}</span>
                </div>

                <div className="flex items-center gap-1.5 text-[#8C7A65]">
                  <span className="text-[11px] mr-2 font-mono tabular-nums">{item.timestamp}</span>

                  <button
                    onClick={() => handleCopy(item)}
                    title="Copy note"
                    className="p-1.5 hover:text-[#062A20] rounded hover:bg-[#F4EFE6] transition-colors"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    onClick={() => onRemoveItem(item.id)}
                    title="Remove from saved notes"
                    className="p-1.5 hover:text-red-700 rounded hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="text-xs sm:text-sm text-[#292524] whitespace-pre-wrap leading-relaxed font-serif">
                {item.content}
              </div>

              <div className="mt-4 pt-2.5 border-t border-[#F5EFE6] flex justify-end">
                <button
                  onClick={() =>
                    onDiscussItem(
                      `Let's discuss my saved note: "${item.title}". Can you give me more context, verses, and practical reflection upon: ${item.content.slice(0, 200)}?`
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#062A20] hover:underline"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Discuss further with NOROYA</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
