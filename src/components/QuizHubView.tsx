import React, { useState, useEffect } from 'react';
import { Award, CheckCircle, XCircle, RefreshCw, MessageSquare, BookOpen, ChevronRight } from 'lucide-react';

interface Question {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface QuizData {
  topic: string;
  questions: Question[];
}

interface QuizHubViewProps {
  kidsMode: boolean;
  onDiscussQuestion: (prompt: string) => void;
}

export const QuizHubView: React.FC<QuizHubViewProps> = ({ kidsMode, onDiscussQuestion }) => {
  const [selectedTopic, setSelectedTopic] = useState('General Islamic History & Wisdom');
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qId: number]: number }>({});
  const [score, setScore] = useState<number | null>(null);

  const topics = [
    'General Islamic History & Wisdom',
    'The Islamic Golden Age & Science',
    'Stories of the Prophets',
    'Inspiring Women in History',
    'Timbuktu & African Empires',
    'Wisdom for Daily Life & Akhlaq',
  ];

  const fetchQuiz = async (topicName: string) => {
    setLoading(true);
    setSelectedAnswers({});
    setScore(null);

    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topicName, kidsMode }),
      });
      const data = await res.json();
      setQuiz(data);
    } catch (err) {
      console.error('Quiz fetch failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuiz(selectedTopic);
  }, [kidsMode]);

  const handleSelectOption = (qId: number, optIndex: number) => {
    if (selectedAnswers[qId] !== undefined) return; // Answered already
    const updated = { ...selectedAnswers, [qId]: optIndex };
    setSelectedAnswers(updated);

    // Calculate score if all questions answered
    if (quiz && Object.keys(updated).length === quiz.questions.length) {
      let total = 0;
      quiz.questions.forEach((q) => {
        if (updated[q.id] === q.correctIndex) {
          total += 1;
        }
      });
      setScore(total);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Title */}
      <div className="text-center max-w-xl mx-auto mb-8">
        <span className="text-xs font-serif uppercase tracking-widest text-[#8C7A65]">
          Interactive Knowledge & Reflection
        </span>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#062A20] mt-1 mb-2">
          Quiz Hub · اِخْتَبِرْ مَعْلُومَاتِكَ
        </h1>
        <p className="text-xs sm:text-sm text-[#574E45] leading-relaxed">
          Friendly, educational quizzes to learn and reflect upon prophets, polymaths, sacred history, and enduring virtues.
        </p>
      </div>

      {/* Topics Selector */}
      <div className="flex items-center gap-1.5 p-1 bg-[#EFE9DF] rounded-xl overflow-x-auto mb-8">
        {topics.map((t) => (
          <button
            key={t}
            onClick={() => {
              setSelectedTopic(t);
              fetchQuiz(t);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-colors ${
              selectedTopic === t
                ? 'bg-white text-[#062A20] shadow-xs font-semibold'
                : 'text-[#6B5E52] hover:text-[#062A20]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 bg-white border border-[#E7DFD3] rounded-2xl p-8">
          <RefreshCw className="w-6 h-6 text-[#062A20] animate-spin mx-auto mb-3" />
          <p className="font-serif text-[#574E45] text-sm">Preparing educational questions...</p>
        </div>
      ) : quiz ? (
        <div className="space-y-6">
          {/* Score Banner if completed */}
          {score !== null && (
            <div className="bg-[#062A20] text-white rounded-2xl p-6 text-center shadow-md border border-[#C5A059]/40">
              <Award className="w-8 h-8 text-[#D4AF37] mx-auto mb-2" />
              <h3 className="text-xl font-serif font-bold">
                Quiz Completed: {score} / {quiz.questions.length} Correct
              </h3>
              <p className="text-xs text-[#D3C7B6] mt-1 max-w-sm mx-auto">
                {score === quiz.questions.length
                  ? 'Masha’Allah! Outstanding grasp of history and knowledge.'
                  : 'Well done! Every question is an open door to deeper learning.'}
              </p>
              <button
                onClick={() => fetchQuiz(selectedTopic)}
                className="mt-4 px-4 py-1.5 bg-[#C5A059] text-[#062A20] text-xs font-bold rounded-lg hover:bg-[#d6b168] transition-colors"
              >
                Try Another Quiz
              </button>
            </div>
          )}

          {/* Question Cards */}
          {quiz.questions.map((q, idx) => {
            const userAnswer = selectedAnswers[q.id];
            const isAnswered = userAnswer !== undefined;

            return (
              <div
                key={q.id}
                className="bg-white border border-[#E7DFD3] rounded-2xl p-6 shadow-xs space-y-4"
              >
                <div className="flex items-center justify-between text-xs text-[#8C7A65]">
                  <span className="font-serif font-semibold">Question {idx + 1} of {quiz.questions.length}</span>
                  <span className="font-medium">{quiz.topic}</span>
                </div>

                <h3 className="text-base sm:text-lg font-serif font-bold text-[#1C1917] leading-snug">
                  {q.question}
                </h3>

                {/* Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    let btnClass = 'bg-[#FAF7F2] text-[#1C1917] border-[#E7DFD3] hover:border-[#062A20]';
                    if (isAnswered) {
                      if (optIdx === q.correctIndex) {
                        btnClass = 'bg-emerald-50 text-emerald-900 border-emerald-500 font-semibold';
                      } else if (userAnswer === optIdx) {
                        btnClass = 'bg-red-50 text-red-900 border-red-400';
                      } else {
                        btnClass = 'bg-stone-50 text-stone-400 border-stone-200';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`p-3 rounded-xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between ${btnClass}`}
                      >
                        <span>{opt}</span>
                        {isAnswered && optIdx === q.correctIndex && (
                          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />
                        )}
                        {isAnswered && userAnswer === optIdx && optIdx !== q.correctIndex && (
                          <XCircle className="w-4 h-4 text-red-500 shrink-0 ml-2" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation once answered */}
                {isAnswered && (
                  <div className="bg-[#FAF7F2] border border-[#E7DFD3] rounded-xl p-3.5 text-xs text-[#574E45] space-y-2">
                    <p className="leading-relaxed">
                      <strong className="text-[#062A20]">Explanation: </strong>
                      {q.explanation}
                    </p>

                    <button
                      onClick={() =>
                        onDiscussQuestion(
                          `Can you explain the historical and Islamic context in more detail regarding this question: "${q.question}"? (Answer: ${q.options[q.correctIndex]}).`
                        )
                      }
                      className="inline-flex items-center gap-1 text-[#062A20] font-semibold hover:underline"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Explore this in Dialogue with NOROYA</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
