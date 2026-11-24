export interface DuaItem {
  id: string;
  category: 'anxiety' | 'morning_evening' | 'forgiveness' | 'guidance' | 'protection' | 'gratitude' | 'parents';
  title: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
  grading?: string;
  context?: string;
}

export const AUTHENTIC_DUAS: DuaItem[] = [
  {
    id: 'dua-1',
    category: 'anxiety',
    title: 'Dua for Anxiety, Sorrow & Grief',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ',
    transliteration: "Allahumma inni a'udhu bika minal-hammi wal-hazan, wal-'ajzi wal-kasal, wal-bukhli wal-jubn, wa dala'id-dayni wa ghalabatir-rijal",
    translation: "O Allah, I seek refuge in You from anxiety and grief, helplessness and laziness, stinginess and cowardice, the burden of debt, and the subjugation of men.",
    source: "Sahih al-Bukhari 6363",
    grading: "Sahih",
    context: "Narrated by Anas ibn Malik (may Allah be pleased with him): The Prophet ﷺ used to make this supplication frequently to relieve distress and sorrow."
  },
  {
    id: 'dua-2',
    category: 'anxiety',
    title: "Dua of Prophet Yunus (In Hardship & Distress)",
    arabic: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ',
    transliteration: "La ilaha illa Anta subhanaka inni kuntu minaz-zalimin",
    translation: "There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.",
    source: "Surah Al-Anbiya 21:87 · Jami' at-Tirmidhi 3505",
    grading: "Sahih",
    context: "The Prophet ﷺ said: 'No Muslim supplicates with this Dua for any need whatsoever, except that Allah answers him.' (Tirmidhi 3505)"
  },
  {
    id: 'dua-3',
    category: 'forgiveness',
    title: 'Sayyid al-Istighfar (The Chief of Supplications for Forgiveness)',
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ',
    transliteration: "Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika ma stata't, a'udhu bika min sharri ma sana't, abu'u laka bini'matika 'alayya, wa abu'u bidhanbi faghfir li, fa'innahu la yaghfirudh-dhunuba illa Anta",
    translation: "O Allah, You are my Lord; none has the right to be worshipped but You. You created me and I am Your servant, and I remain upon Your covenant and promise as much as I am able. I seek refuge in You from the evil of what I have done. I acknowledge Your favors upon me, and I acknowledge my sin, so forgive me, for none can forgive sins except You.",
    source: "Sahih al-Bukhari 6306",
    grading: "Sahih",
    context: "The Prophet ﷺ said whoever recites this during the day with conviction and dies before evening, or at night and dies before morning, will be among the people of Paradise."
  },
  {
    id: 'dua-4',
    category: 'guidance',
    title: 'Dua for Steadfastness in Faith (Al-Istiqaamah)',
    arabic: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ',
    transliteration: "Ya Muqallibal-qulubi thabbit qalbi 'ala deenik",
    translation: "O Turner of the hearts, make my heart firm upon Your religion.",
    source: "Jami' at-Tirmidhi 2140",
    grading: "Sahih",
    context: "Umm Salamah (may Allah be pleased with her) reported that this was among the most frequent supplications of the Messenger of Allah ﷺ."
  },
  {
    id: 'dua-5',
    category: 'protection',
    title: 'Dua for Protection from Evil and Harm',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: "Bismillahil-ladhi la yadurru ma'as-mihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-'Alim",
    translation: "In the Name of Allah, with Whose Name nothing can cause harm in the earth nor in the heavens, and He is the All-Hearing, the All-Knowing.",
    source: "Sunan Abi Dawud 5088 · Jami' at-Tirmidhi 3388",
    grading: "Sahih",
    context: "Recited three times in the morning and three times in the evening for comprehensive protection from unexpected harm."
  },
  {
    id: 'dua-6',
    category: 'parents',
    title: 'Quranic Dua for Parents (Rahmah & Mercy)',
    arabic: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    transliteration: "Rabbi-rhamhuma kama rabbayani saghira",
    translation: "My Lord, have mercy upon them both as they brought me up when I was small.",
    source: "Surah Al-Isra 17:24",
    grading: "Quranic Verse",
    context: "Divine command to show utter humility, gentle wings of mercy, and continuous prayer for one's parents."
  },
  {
    id: 'dua-7',
    category: 'gratitude',
    title: 'Dua for Ease in Every Matter',
    arabic: 'اللَّهُمَّ لاَ سَهْلَ إِلاَّ مَا جَعَلْتَهُ سَهْلاً، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلاً',
    transliteration: "Allahumma la sahla illa ma ja'altahu sahla, wa Anta taj'alul-hazna idha shi'ta sahla",
    translation: "O Allah, there is no ease except in that which You have made easy, and You make the difficulty, when You wish, easy.",
    source: "Sahih Ibn Hibban 974",
    grading: "Sahih",
    context: "Recited when facing a difficult task, an exam, a tough conversation, or emotional turbulence."
  },
  {
    id: 'dua-8',
    category: 'morning_evening',
    title: 'Morning & Evening Assurance of Contentment',
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالإِسْلاَمِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ رَسُولاً',
    transliteration: "Raditu billahi Rabba, wa bil-Islami deena, wa bi Muhammadin sallallahu 'alayhi wa sallama Rasula",
    translation: "I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (peace and blessings of Allah be upon him) as my Messenger.",
    source: "Sunan Abi Dawud 5072",
    grading: "Sahih",
    context: "Recited three times every morning and evening. The Prophet ﷺ promised that Allah will surely satisfy and please whoever recites this."
  }
];
