import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  GraduationCap,
} from 'lucide-react';
import {
  AcademicProject,
  SectionStatus,
  WorkflowStage,
} from '../types/project';
import { countWords } from '../utils/citationFormatter';

interface ReviewStageViewProps {
  project: AcademicProject;
  onUpdateProject: (updates: Partial<AcademicProject>) => void;
  onNavigateStage: (stage: WorkflowStage, sectionId?: string) => void;
}

export const ReviewStageView: React.FC<ReviewStageViewProps> = ({
  project,
  onUpdateProject,
  onNavigateStage,
}) => {
  const [reviewing, setReviewing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRunManuscriptReview = async () => {
    setReviewing(true);
    setError(null);
    try {
      const res = await fetch('/api/research/review-manuscript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: project.title,
          researchQuestion: project.researchQuestion,
          field: project.field,
          citationStyle: project.citationStyle,
          sources: project.sources,
          sections: project.sections,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Review failed');
      onUpdateProject({ reviewReport: data });
    } catch (err: any) {
      setError(err.message || 'Could not complete manuscript review.');
    } finally {
      setReviewing(false);
    }
  };

  const handleApproveAllDrafted = () => {
    onUpdateProject({
      sections: project.sections.map((s) =>
        countWords(s.content) > 0 ? { ...s, status: 'Approved' } : s
      ),
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="text-xs font-mono text-stone-500 mb-1">
            STAGE 05 · ACADEMIC PEER REVIEW, CITATION AUDIT & VIVA DEFENSE PREP
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            Manuscript Review & Oral Defense Readiness
          </h1>
          <p className="text-sm text-stone-600 mt-1 max-w-2xl">
            Evaluate argument flow, scholarly tone, and attribution integrity across all chapters, and practice defending your thesis findings.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            onClick={handleRunManuscriptReview}
            disabled={reviewing}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-stone-300 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            {reviewing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Auditing Manuscript...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Run Full AI Peer Review</span>
              </>
            )}
          </button>

          <button
            onClick={() => onNavigateStage('compile')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172E6E] transition-colors whitespace-nowrap"
          >
            <span>Compile & Export PDF</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Chapter Completion & Approval Matrix */}
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div>
            <h2 className="text-base font-serif font-bold text-slate-900">
              5.1 Chapter Readiness & Compilation Approval Checklist
            </h2>
            <p className="text-xs text-stone-500">
              Verify word counts, in-text citations, and approve chapters before final compilation.
            </p>
          </div>

          <button
            onClick={handleApproveAllDrafted}
            className="px-3 py-1.5 bg-[#F8F7F4] border border-stone-300 hover:border-slate-900 text-xs font-semibold text-slate-900 rounded-lg transition-colors"
          >
            Approve All Drafted Chapters
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 font-semibold">
                <th className="py-2.5 pr-4">Chapter</th>
                <th className="py-2.5 px-4 text-right">Drafted Words</th>
                <th className="py-2.5 px-4 text-right">Target Words</th>
                <th className="py-2.5 px-4 text-right">Cited Sources</th>
                <th className="py-2.5 px-4">Approval Status</th>
                <th className="py-2.5 pl-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              {project.sections.map((sec) => {
                const words = countWords(sec.content);
                return (
                  <tr key={sec.id} className="hover:bg-[#F8F7F4]">
                    <td className="py-3 pr-4 font-serif font-bold text-sm text-slate-900">
                      <span className="font-mono text-xs text-stone-400 mr-2 tabular-nums">
                        {sec.number}
                      </span>
                      {sec.title}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900">
                      {words.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-stone-500">
                      {sec.targetWords.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-stone-700">
                      {sec.citedSourceIds.length}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={sec.status}
                        onChange={(e) =>
                          onUpdateProject({
                            sections: project.sections.map((s) =>
                              s.id === sec.id
                                ? {
                                    ...s,
                                    status: e.target.value as SectionStatus,
                                  }
                                : s
                            ),
                          })
                        }
                        className="bg-white border border-stone-300 rounded px-2 py-1 text-xs font-semibold text-slate-900"
                      >
                        <option value="Not Started">Not Started</option>
                        <option value="Outlining">Outlining</option>
                        <option value="Drafting">Drafting</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Approved">Approved</option>
                      </select>
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <button
                        onClick={() => onNavigateStage('draft', sec.id)}
                        className="text-[#1E3A8A] font-semibold hover:underline"
                      >
                        Edit Draft
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Peer Review Report & Viva Defense Prep */}
      {project.reviewReport ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left 6 cols: Dimensional Evaluation */}
          <div className="lg:col-span-6 bg-white border border-stone-200 rounded-xl p-6 space-y-5">
            <h2 className="text-base font-serif font-bold text-slate-900 border-b border-stone-100 pb-3">
              5.2 Peer Review & Academic Integrity Evaluation
            </h2>

            <p className="text-sm text-slate-800 font-serif leading-relaxed bg-[#F8F7F4] p-4 rounded-lg border border-stone-200">
              {project.reviewReport.overallFeedback}
            </p>

            <div className="space-y-3 text-xs">
              {Object.entries(project.reviewReport.dimensions || {}).map(
                ([key, dim]: [string, any]) => (
                  <div
                    key={key}
                    className="p-3.5 rounded-lg border border-stone-200 space-y-1"
                  >
                    <div className="flex items-center justify-between font-semibold text-slate-900">
                      <span className="capitalize">
                        {key.replace(/([A-Z])/g, ' $1')}
                      </span>
                      <span className="text-emerald-800">{dim.status}</span>
                    </div>
                    <p className="text-stone-600 leading-relaxed">
                      {dim.feedback}
                    </p>
                  </div>
                )
              )}
            </div>

            {project.reviewReport.actionItems?.length > 0 && (
              <div className="pt-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
                  Recommended Revision Priorities
                </h3>
                <ul className="list-disc pl-4 space-y-1.5 text-xs text-stone-700">
                  {project.reviewReport.actionItems.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right 6 cols: Viva Voce / Oral Defense Preparation */}
          <div className="lg:col-span-6 bg-white border border-stone-200 rounded-xl p-6 space-y-5">
            <div className="border-b border-stone-100 pb-3">
              <h2 className="text-base font-serif font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#1E3A8A]" />
                <span>5.3 Viva Voce / Oral Defense Preparation</span>
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Practice answering these examiner questions in your own words so you can confidently defend your methodology and conclusions.
              </p>
            </div>

            <div className="space-y-4">
              {project.reviewReport.defenseQuestions?.map((dq, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#F8F7F4] border border-stone-200 space-y-2.5 text-xs"
                >
                  <div className="font-serif font-bold text-sm text-slate-900">
                    Examiner Question {idx + 1}: "{dq.question}"
                  </div>
                  <p className="text-stone-600">
                    <strong>What this tests:</strong> {dq.whyAsked}
                  </p>
                  <p className="text-stone-600">
                    <strong>Points to consider:</strong> {dq.keyPointsToCover}
                  </p>
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Your Practice Defense Response:
                    </label>
                    <textarea
                      rows={2}
                      value={project.defenseNotes?.[idx] || ''}
                      onChange={(e) =>
                        onUpdateProject({
                          defenseNotes: {
                            ...(project.defenseNotes || {}),
                            [idx]: e.target.value,
                          },
                        })
                      }
                      placeholder="Write how you will explain and defend this point to your committee..."
                      className="w-full bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl p-8 text-center space-y-3">
          <ShieldCheck className="w-8 h-8 text-[#1E3A8A] mx-auto" />
          <h3 className="text-base font-serif font-bold text-slate-900">
            Ready for Academic Peer Review & Defense Prep
          </h3>
          <p className="text-xs text-stone-600 max-w-lg mx-auto leading-relaxed">
            Click "Run Full AI Peer Review" above to evaluate your chapters for clarity, academic tone, citation attribution, and to generate custom Viva Voce defense questions tailored to your thesis.
          </p>
        </div>
      )}
    </div>
  );
};
