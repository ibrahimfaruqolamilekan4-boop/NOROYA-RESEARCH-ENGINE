import React, { useState, useEffect } from 'react';
import { RotateCcw, Volume2, VolumeX, Sparkles, CheckCircle2, BookOpen } from 'lucide-react';
import { soundEffects } from '../utils/audio';

interface DhikrItem {
  id: string;
  arabic: string;
  transliteration: string;
  translation: string;
  defaultTarget: number;
  virtue: string;
  source: string;
}

const ADHKAR: DhikrItem[] = [
  {
    id: 'subhanallah',
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'SubhanAllah',
    translation: 'Glory be to Allah',
    defaultTarget: 33,
    virtue: 'Plants a date-palm in Paradise and wipes away sins.',
    source: 'Sahih Muslim 2691',
  },
  {
    id: 'alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alhamdulillah',
    translation: 'All praise belongs to Allah',
    defaultTarget: 33,
    virtue: 'Fills the scale of good deeds with immense weight on the Day of Judgment.',
    source: 'Sahih Muslim 223',
  },
  {
    id: 'allahuakbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    translation: 'Allah is the Greatest',
    defaultTarget: 34,
    virtue: 'Affirms that Allah is greater than every distress, fear, and circumstance.',
    source: 'Sahih al-Bukhari 3113',
  },
  {
    id: 'astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullaha wa atubu ilayh',
    translation: 'I seek forgiveness from Allah and repent to Him',
    defaultTarget: 100,
    virtue: 'The Messenger of Allah ﷺ said: "By Allah, I seek forgiveness of Allah and turn to Him in repentance more than seventy times a day."',
    source: 'Sahih al-Bukhari 6307',
  },
  {
    id: 'lailahaillallah',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    transliteration: 'La ilaha illallah wahdahu la shareeka lah',
    translation: 'There is no deity worthy of worship except Allah alone, without partner',
    defaultTarget: 100,
    virtue: 'Whoever says it 100 times in a day receives the reward of freeing ten slaves, and 100 good deeds are recorded.',
    source: 'Sahih al-Bukhari 6403',
  },
  {
    id: 'subhanallahi-wabihamdihi',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    transliteration: "SubhanAllahi wa bihamdihi, SubhanAllahil-'Adheem",
    translation: 'Glory be to Allah and His is the praise, Glory be to Allah the Tremendous',
    defaultTarget: 100,
    virtue: 'Two words light on the tongue, heavy on the Balance, and beloved to the Most Merciful.',
    source: 'Sahih al-Bukhari 6682',
  },
  {
    id: 'salawat',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ',
    transliteration: "Allahumma salli 'ala Muhammadin wa 'ala aali Muhammad",
    translation: 'O Allah, send blessings upon Muhammad and upon the family of Muhammad',
    defaultTarget: 100,
    virtue: 'Whoever sends blessings upon the Prophet ﷺ once, Allah sends ten blessings upon him.',
    source: 'Sahih Muslim 408',
  },
];

export const DhikrView: React.FC = () => {
  const [selectedDhikr, setSelectedDhikr] = useState<DhikrItem>(ADHKAR[0]);
  const [count, setCount] = useState<number>(0);
  const [target, setTarget] = useState<number>(selectedDhikr.defaultTarget);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [roundsCompleted, setRoundsCompleted] = useState<number>(0);

  // Sync target when selected dhikr changes
  const handleSelectDhikr = (item: DhikrItem) => {
    setSelectedDhikr(item);
    setTarget(item.defaultTarget);
    setCount(0);
  };

  const handleIncrement = () => {
    const nextCount = count + 1;
    setCount(nextCount);

    if (navigator.vibrate) {
      navigator.vibrate(15);
    }

    if (soundEnabled) {
      const isMilestone = target > 0 && nextCount % target === 0;
      soundEffects.playDhikrChime(isMilestone);
    }

    if (target > 0 && nextCount === target) {
      setRoundsCompleted((prev) => prev + 1);
    }
  };

  const handleReset = () => {
    setCount(0);
  };

  const progressPercent = target > 0 ? Math.min((count / target) * 100, 100) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Title & Introduction */}
      <div className="text-center max-w-xl mx-auto mb-8">
        <span className="text-xs font-serif uppercase tracking-widest text-[#8C7A65]">
          Remembrance of the Divine
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#062A20] mt-1 mb-2">
          Dhikr & Tasbih Sanctuary · التَّسْبِيح
        </h1>
        <p className="text-xs sm:text-sm text-[#574E45] leading-relaxed">
          "Unquestionably, by the remembrance of Allah hearts are assured." [Surah Ar-Ra'd 13:28]
        </p>
      </div>

      {/* Select Adhkar list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 mb-8">
        {ADHKAR.map((item) => (
          <button
            key={item.id}
            onClick={() => handleSelectDhikr(item)}
            className={`p-3 rounded-xl border text-left transition-all ${
              selectedDhikr.id === item.id
                ? 'bg-[#062A20] text-white border-[#062A20] shadow-xs'
                : 'bg-white text-[#1C1917] border-[#E7DFD3] hover:border-[#062A20]'
            }`}
          >
            <div className="arabic-text text-base mb-1 font-serif">
              {item.arabic}
            </div>
            <div
              className={`text-xs font-semibold truncate ${
                selectedDhikr.id === item.id ? 'text-[#D4AF37]' : 'text-[#8C7A65]'
              }`}
            >
              {item.transliteration}
            </div>
          </button>
        ))}
      </div>

      {/* Main Meditative Counter Canvas */}
      <div className="bg-white border border-[#E7DFD3] rounded-3xl p-6 sm:p-10 shadow-sm max-w-xl mx-auto text-center relative overflow-hidden">
        {/* Top Controls */}
        <div className="flex items-center justify-between text-xs text-[#8C7A65] mb-6">
          <div className="flex items-center gap-2">
            <span>Target:</span>
            {[33, 99, 100, 0].map((t) => (
              <button
                key={t}
                onClick={() => setTarget(t)}
                className={`px-2 py-0.5 rounded font-mono ${
                  target === t
                    ? 'bg-[#062A20] text-white font-bold'
                    : 'bg-[#F2ECE3] hover:bg-[#E5DCCF]'
                }`}
              >
                {t === 0 ? 'Free' : t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              title={soundEnabled ? 'Mute chimes' : 'Enable chimes'}
              className="p-1.5 hover:text-[#062A20] rounded-md transition-colors"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={handleReset}
              title="Reset count"
              className="p-1.5 hover:text-[#062A20] rounded-md transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Selected Arabic Dhikr Banner */}
        <div className="mb-6">
          <div className="arabic-text text-3xl sm:text-4xl text-[#062A20] font-serif leading-loose mb-2">
            {selectedDhikr.arabic}
          </div>
          <div className="text-sm font-semibold text-[#8C7A65]">
            {selectedDhikr.transliteration}
          </div>
          <div className="text-xs text-[#6B5E52] mt-1 font-serif">
            "{selectedDhikr.translation}"
          </div>
        </div>

        {/* Big Circular Tap Ring */}
        <div className="relative w-52 h-52 sm:w-60 sm:h-60 mx-auto mb-6 flex items-center justify-center">
          {/* Progress SVG Ring */}
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="44"
              className="text-[#F2ECE3]"
              strokeWidth="5"
              stroke="currentColor"
              fill="transparent"
            />
            {target > 0 && (
              <circle
                cx="50"
                cy="50"
                r="44"
                className="text-[#062A20] transition-all duration-200"
                strokeWidth="5"
                strokeDasharray="276.46"
                strokeDashoffset={276.46 - (276.46 * progressPercent) / 100}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
              />
            )}
          </svg>

          {/* Touchable Center Button */}
          <button
            onClick={handleIncrement}
            className="absolute inset-4 rounded-full bg-[#FAF7F2] hover:bg-[#F2ECE3] active:scale-96 border border-[#E7DFD3] shadow-inner flex flex-col items-center justify-center transition-transform select-none cursor-pointer focus:outline-hidden"
          >
            <span className="text-4xl sm:text-5xl font-serif font-bold text-[#062A20] tabular-nums">
              {count}
            </span>
            {target > 0 && (
              <span className="text-xs font-mono text-[#8C7A65] mt-1">
                of {target}
              </span>
            )}
            <span className="text-[11px] text-[#A89887] uppercase tracking-wider mt-2 font-medium">
              Tap anywhere
            </span>
          </button>
        </div>

        {/* Milestone Achievement indicator */}
        {target > 0 && count >= target && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-full text-xs font-medium mb-4 animate-bounce">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Target Achieved ({count}) · Alhamdulillah</span>
          </div>
        )}

        {/* Prophetic Virtue Reference */}
        <div className="bg-[#FAF7F2] border border-[#E7DFD3] rounded-xl p-3.5 text-left text-xs text-[#574E45]">
          <div className="flex items-center gap-1.5 text-[#062A20] font-semibold mb-1">
            <BookOpen className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Prophetic Virtue · {selectedDhikr.source}</span>
          </div>
          <p className="leading-relaxed font-serif">
            {selectedDhikr.virtue}
          </p>
        </div>
      </div>
    </div>
  );
};
