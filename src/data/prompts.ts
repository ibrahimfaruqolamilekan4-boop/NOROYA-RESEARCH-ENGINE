export interface ConversationTheme {
  id: string;
  category: string;
  arabicSubtitle: string;
  title: string;
  prompt: string;
  description: string;
}

export const CONVERSATION_THEMES: ConversationTheme[] = [
  {
    id: 'theme-daily-story',
    category: 'Daily Story',
    arabicSubtitle: 'قِصَّةُ الْيَوْمِ',
    title: 'Tell Me the Story of the Day',
    prompt: 'Please tell me the story of the day: a captivating historical narrative (about a prophet, past nation, scientist, inspiring woman, or leader of justice) with its turning point, takeaway lesson, and primary source.',
    description: 'A vivid 150-250 word story with historical context and timeless moral.'
  },
  {
    id: 'theme-golden-age',
    category: 'Golden Age & Science',
    arabicSubtitle: 'بَيْتُ الْحِكْمَةِ',
    title: 'The House of Wisdom & Polymaths',
    prompt: 'Tell me about the Islamic Golden Age in Baghdad and Andalusia. What were the breakthroughs of figures like Ibn al-Haytham in optics, Al-Khwarizmi in algebra, and Fatima al-Fihri in education?',
    description: 'Discover how Muslim scholars pioneered the scientific method and universities.'
  },
  {
    id: 'theme-solace',
    category: 'Comfort & Empathy',
    arabicSubtitle: 'طَمَأْنِينَةُ الْقَلْبِ',
    title: 'Anxiety, Grief & Feeling Weighed Down',
    prompt: 'I have been carrying heavy worry and feeling overwhelmed recently. Could you listen, offer gentle comfort from the Quran and Sunnah, share how the prophets dealt with similar heartache, and suggest a specific authentic dua with its meaning?',
    description: 'Find solace in verses of relief, patience (Sabr), and Divine compassion.'
  },
  {
    id: 'theme-timbuktu',
    category: 'Great Civilizations',
    arabicSubtitle: 'حَضَارَةُ تِمْبُكْتُو',
    title: 'Timbuktu & Great African Empires',
    prompt: 'Tell the story of Timbuktu and the Mali and Songhai empires. How did they become global centers of trade, Islamic scholarship, libraries, and architecture, and what led to their decline?',
    description: 'Explore the vast manuscript traditions and intellectual glory of West Africa.'
  },
  {
    id: 'theme-dreams',
    category: 'Islamic Framework',
    arabicSubtitle: 'رُؤْيَا وَأَحْلَامٌ',
    title: 'Understanding Dreams in Islam',
    prompt: 'What is the Islamic understanding of dreams? What are the three types of dreams mentioned by the Prophet ﷺ, and what should someone do after experiencing a troubling dream?',
    description: 'Learn the authentic etiquette, types of dreams, and classical interpretations.'
  },
  {
    id: 'theme-women',
    category: 'Inspiring Women',
    arabicSubtitle: 'نِسَاءٌ خَالِدَاتٌ',
    title: 'Women Scholars & Leaders in Islam',
    prompt: 'Tell the stories of prominent women in Islamic history—such as Khadijah bint Khuwaylid, Aisha bint Abi Bakr, Maryam, and Fatima al-Fihri—and their contributions to faith, knowledge, and society.',
    description: 'Reflect upon the intellectual and spiritual leadership of historic women.'
  },
  {
    id: 'theme-misconceptions',
    category: 'Honest Dialogue',
    arabicSubtitle: 'الْعَدْلُ وَالسَّلَامُ',
    title: 'Sanctity of Life & Misconceptions',
    prompt: 'What does the Quran actually teach about peace, justice, and the sanctity of human life (such as Surah Al-Ma’idah 5:32)? How do mainstream Islamic scholars address claims regarding violence and terrorism?',
    description: 'Explore verses in full context alongside historic rules of engagement.'
  },
  {
    id: 'theme-jesus',
    category: 'Interfaith Dialogue',
    arabicSubtitle: 'عِيسَى ابْنُ مَرْيَمَ',
    title: 'Jesus (Isa) in the Quran & Bible',
    prompt: 'How is Jesus (Isa ibn Maryam) portrayed in the Quran (e.g. Surah Maryam 19:30, Al-Imran 3:59)? Where do Islamic and Christian teachings agree, and where do they respectfully differ?',
    description: 'A dignified, textually grounded explanation honoring mutual respect.'
  },
  {
    id: 'theme-creation',
    category: 'Creation & Cosmos',
    arabicSubtitle: 'خَلْقُ السَّمَاوَاتِ',
    title: 'Creation, Life & Science',
    prompt: 'What does the Quran say about the origin of the universe, creation in stages, water as the origin of living things, and the development of humankind? How do classical scholars and modern thinkers discuss this?',
    description: 'Reflect upon cosmological and biological verses with scholarly depth.'
  },
  {
    id: 'theme-pillars',
    category: 'Worship Step-by-Step',
    arabicSubtitle: 'أَرْكَانُ الإِسْلَامِ',
    title: 'Learning the Five Pillars & Prayer',
    prompt: 'Could you explain the Five Pillars of Islam step-by-step for a beginner or learner, and how one can begin learning the daily prayers (Salah) at a comfortable pace?',
    description: 'Clear, encouraging guidance with no shame and gentle small steps.'
  }
];
