import React, { useState } from 'react';
import { Compass, Calendar, MapPin, MessageSquare, BookOpen, ChevronRight } from 'lucide-react';

interface TimelineEra {
  id: string;
  name: string;
  arabicName: string;
  timeRange: string;
  locations: string;
  description: string;
  keyFigures: string[];
  keyThemes: string[];
  samplePrompt: string;
}

const HISTORICAL_ERAS: TimelineEra[] = [
  {
    id: 'prophets-early',
    name: 'Era of the Early Prophets',
    arabicName: 'عَصْرُ الأَنْبِيَاءِ الأَوَائِلِ',
    timeRange: 'Ancient Antiquity (Dates approximate & tradition-based)',
    locations: 'Mesopotamia, Levant, Egypt, Ancient Arabia',
    description: 'The stories of Adam, Noah (Nuh), Abraham (Ibrahim), Moses (Musa), and Jesus (Isa) peace be upon them, establishing the eternal call to monotheism, justice against tyrants, and steadfast patience.',
    keyFigures: ['Prophet Ibrahim', 'Prophet Musa & Harun', 'Prophet Isa & Maryam', 'Prophet Yusuf'],
    keyThemes: ['Patience (Sabr)', 'Confronting tyranny', 'Trust in God (Tawakkul)', 'Miracles of Guidance'],
    samplePrompt: 'Please tell me the story of Prophet Ibrahim confronting idolatry and the fire, and how his unwavering trust in Allah serves as a model of faith for all seekers.'
  },
  {
    id: 'seerah-caliphate',
    name: 'The Prophetic Era & Early Caliphs',
    arabicName: 'عَصْرُ النُّبُوَّةِ وَالخُلَفَاءِ الرَّاشِدِينَ',
    timeRange: '570 CE – 661 CE',
    locations: 'Makkah, Madinah, Jerusalem, Kufa, Damascus',
    description: 'The revelation of the Quran, the life of Prophet Muhammad ﷺ, the migration (Hijrah), the constitution of Madinah, the peaceful conquest of Makkah, and the righteous leadership of the four Caliphs.',
    keyFigures: ['Prophet Muhammad ﷺ', 'Abu Bakr As-Siddiq', 'Umar ibn al-Khattab', 'Uthman ibn Affan', 'Ali ibn Abi Talib', 'Khadijah bint Khuwaylid'],
    keyThemes: ['Mercy to the worlds', 'Justice & Equality', 'Treaty of Hudaybiyyah', 'Protection of non-combatants'],
    samplePrompt: 'What were the events and wisdom behind the peaceful conquest of Makkah? How did the Prophet ﷺ treat those who had persecuted him for twenty years?'
  },
  {
    id: 'golden-age-baghdad',
    name: 'The Golden Age & House of Wisdom',
    arabicName: 'بَيْتُ الحِكْمَةِ وَالعَصْرُ الذَّهَبِيُّ',
    timeRange: 'c. 750 CE – 1258 CE',
    locations: 'Baghdad (Iraq), Fez (Morocco), Cairo (Egypt)',
    description: 'A flourishing of science, algebra, medicine, optics, philosophy, and astronomical observatories. The translation movement preserved Greek, Persian, and Indian sciences while forging empirical methodology.',
    keyFigures: ['Al-Khwarizmi (Algebra)', 'Ibn al-Haytham (Optics)', 'Ibn Sina (Avicenna)', 'Fatima al-Fihri (University of al-Qarawiyyin)', 'Al-Jazari (Automata)'],
    keyThemes: ['Harmonizing faith & reason', 'Empirical scientific method', 'Open libraries & hospitals', 'Public patronage of learning'],
    samplePrompt: 'Explain how Ibn al-Haytham’s Book of Optics revolutionized science and established modern experimental methodology in the 11th century.'
  },
  {
    id: 'timbuktu-mali',
    name: 'Timbuktu & Great African Empires',
    arabicName: 'حَضَارَةُ مَالِي وَتِمْبُكْتُو',
    timeRange: 'c. 1200 CE – 1600 CE',
    locations: 'Mali Empire, Songhai Empire, Timbuktu, Gao, Djenne (West Africa)',
    description: 'The intellectual, economic, and architectural zenith of West Africa. Timbuktu housed the prestigious Sankore University, celebrated manuscript collections covering law, medicine, astronomy, and poetry.',
    keyFigures: ['Mansa Musa', 'Askia the Great', 'Ahmad Baba al-Timbukti (Scholar & Jurist)'],
    keyThemes: ['Trans-Saharan book trade', 'African Islamic scholarship', 'Earth and timber architecture', 'Justice in governance'],
    samplePrompt: 'Tell me about the Sankore University of Timbuktu and its precious manuscript libraries. How did scholars live and teach in medieval West Africa?'
  },
  {
    id: 'andalusia-spain',
    name: 'Al-Andalus: Science, Poetry & Coexistence',
    arabicName: 'الأَنْدَلُسُ وَحَضَارَةُ قُرْطُبَةَ',
    timeRange: '711 CE – 1492 CE',
    locations: 'Cordoba, Granada, Seville, Toledo (Iberian Peninsula)',
    description: 'Eight centuries of luminous culture, water engineering, botanical gardens, and interfaith intellectual exchange (convivencia), leaving monuments such as the Alhambra and the Great Mosque of Cordoba.',
    keyFigures: ['Ibn Rushd (Averroes)', 'Ibn Hazm', 'Al-Zahrawi (Father of Operative Surgery)', 'Ibn Battuta'],
    keyThemes: ['Public street lighting & hygiene', 'Surgical instruments', 'Philosophical dialogue', 'Architectural geometry'],
    samplePrompt: 'What made Cordoba in the 10th century one of the most advanced, literate cities in Europe, and what were Al-Zahrawi’s major surgical innovations?'
  },
  {
    id: 'leaders-saladin',
    name: 'The Era of Salahuddin & Chivalry',
    arabicName: 'عَصْرُ صَلَاحِ الدِّينِ الأَيُّوبِيِّ',
    timeRange: 'c. 1137 CE – 1193 CE',
    locations: 'Cairo, Damascus, Jerusalem, Levant',
    description: 'The recapture of Jerusalem in 1187 CE marked by mercy, generosity toward prisoners, protection of holy sites for all faiths, and celebrated chivalry praised by both Muslim and European chroniclers.',
    keyFigures: ['Salahuddin al-Ayyubi', 'Nur al-Din Zangi', 'Ibn Shaddad (Biographer)'],
    keyThemes: ['Chivalry & Magnanimity', 'Protecting holy sanctuaries', 'Humility in victory', 'Generosity toward captives'],
    samplePrompt: 'How did Salahuddin conduct himself upon entering Jerusalem in 1187 CE, and how did his conduct differ from other conquerors of the era?'
  }
];

interface TimelineAtlasViewProps {
  onDiscussEra: (prompt: string) => void;
}

export const TimelineAtlasView: React.FC<TimelineAtlasViewProps> = ({ onDiscussEra }) => {
  const [selectedEra, setSelectedEra] = useState<TimelineEra>(HISTORICAL_ERAS[2]); // Default Golden Age

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <span className="text-xs font-serif uppercase tracking-widest text-[#8C7A65]">
          Historical Geography & Eras
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#062A20] mt-1 mb-2">
          Timeline & Islamic Civilizations
        </h1>
        <p className="text-xs sm:text-sm text-[#574E45] leading-relaxed">
          Journey through the pivotal chapters of Islamic history—from early prophetic messages to the scientific revolutions of Baghdad, the manuscript treasures of Timbuktu, and the gardens of Andalusia.
        </p>
      </div>

      {/* Interactive Horizontal Timeline Rail */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-8">
        {HISTORICAL_ERAS.map((era) => (
          <button
            key={era.id}
            onClick={() => setSelectedEra(era)}
            className={`p-3 rounded-xl border text-left transition-all ${
              selectedEra.id === era.id
                ? 'bg-[#062A20] text-white border-[#062A20] shadow-xs'
                : 'bg-white text-[#1C1917] border-[#E7DFD3] hover:border-[#062A20]'
            }`}
          >
            <div className="text-[11px] font-mono text-[#C5A059] mb-1 truncate">
              {era.timeRange.split('(')[0]}
            </div>
            <div className="text-xs font-serif font-bold leading-snug line-clamp-2">
              {era.name}
            </div>
          </button>
        ))}
      </div>

      {/* Selected Era Spotlight Card */}
      <div className="bg-white border border-[#E7DFD3] rounded-2xl p-6 sm:p-9 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2ECE3] pb-4">
          <div>
            <div className="arabic-text text-lg text-[#062A20] mb-1 font-serif">
              {selectedEra.arabicName}
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#062A20]">
              {selectedEra.name}
            </h2>
          </div>

          <div className="flex flex-col sm:items-end text-xs text-[#8C7A65]">
            <div className="flex items-center gap-1.5 font-mono">
              <Calendar className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>{selectedEra.timeRange}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <MapPin className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>{selectedEra.locations}</span>
            </div>
          </div>
        </div>

        <p className="text-base sm:text-lg text-[#292524] font-serif leading-relaxed">
          {selectedEra.description}
        </p>

        {/* Figures & Themes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="bg-[#FAF7F2] p-4 rounded-xl border border-[#E7DFD3]">
            <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-[#062A20] mb-2">
              Prominent Figures
            </h4>
            <ul className="space-y-1.5 text-xs text-[#574E45]">
              {selectedEra.keyFigures.map((fig, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]" />
                  <span>{fig}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#FAF7F2] p-4 rounded-xl border border-[#E7DFD3]">
            <h4 className="text-xs font-serif font-bold uppercase tracking-wider text-[#062A20] mb-2">
              Core Enduring Themes
            </h4>
            <ul className="space-y-1.5 text-xs text-[#574E45]">
              {selectedEra.keyThemes.map((th, idx) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#062A20]" />
                  <span>{th}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* CTA to inquire */}
        <div className="pt-4 border-t border-[#F2ECE3] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#8C7A65]">
          <span>Ask questions about historical context, timelines, or reliable primary sources.</span>

          <button
            onClick={() => onDiscussEra(selectedEra.samplePrompt)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#062A20] text-white rounded-xl hover:bg-[#0a4233] transition-colors font-medium shadow-xs"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Explore this Era with NOROYA</span>
          </button>
        </div>
      </div>
    </div>
  );
};
