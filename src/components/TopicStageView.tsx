import React, { useState } from 'react';
import {
  Sparkles,
  Check,
  AlertTriangle,
  ArrowRight,
  Compass,
  HelpCircle,
  BookOpen,
  RefreshCw,
} from 'lucide-react';
import {
  AcademicField,
  AcademicProject,
  CitationStyle,
  WorkflowStage,
} from '../types/project';

interface TopicStageViewProps {
  project: AcademicProject;
  onUpdateProject: (updates: Partial<AcademicProject>) => void;
  onNavigateStage: (stage: WorkflowStage) => void;
}

const ACADEMIC_FIELDS: AcademicField[] = [
  'History & Archival Studies',
  'Biological & Environmental Sciences',
  'Religion, Theology & Philosophy',
  'Education & Pedagogy',
  'Computer Science & Engineering',
  'Social Sciences & Economics',
  'Literature & Cultural Studies',
  'Interdisciplinary Studies',
];

const CITATION_STYLES: CitationStyle[] = [
  'APA 7th',
  'MLA 9th',
  'Harvard',
  'Chicago 17th',
  'IEEE',
];

export const TopicStageView: React.FC<TopicStageViewProps> = ({
  project,
  onUpdateProject,
  onNavigateStage,
}) => {
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adoptedNotice, setAdoptedNotice] = useState<string | null>(null);

  const handleRunTopicAnalysis = async () => {
    const interest = project.broadInterest.trim() || project.title.trim();
    if (!interest) {
      setError('Please enter your broad interest or initial topic idea first.');
      return;
    }

    setLoadingAnalysis(true);
    setError(null);
    try {
      const res = await fetch('/api/research/topic-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          broadInterest: interest,
          field: project.field,
          degreeLevel: project.degreeLevel,
          timeframeWeeks: project.timeframeWeeks,
          availableResources: project.availableResources,
          currentResearchQuestion: project.researchQuestion,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze topic.');
      onUpdateProject({ topicAnalysis: data });
    } catch (err: any) {
      setError(err.message || 'Could not complete topic feasibility check.');
    } finally {
      setLoadingAnalysis(false);
    }
  };

  const showQuickNotice = (msg: string) => {
    setAdoptedNotice(msg);
    setTimeout(() => setAdoptedNotice(null), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Stage Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="text-xs font-mono text-stone-500 mb-1">
            STAGE 01 · TOPIC SELECTION, RESEARCH DESIGN & COVER DETAILS
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            Topic Refinement & Research Charter
          </h1>
          <p className="text-sm text-stone-600 mt-1 max-w-2xl">
            Narrow a broad academic interest into a defensible final-year research question, evaluate methodological feasibility, and configure your university cover page and citation standard.
          </p>
        </div>

        <button
          onClick={() => onNavigateStage('research')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172E6E] transition-colors whitespace-nowrap self-start md:self-auto"
        >
          <span>Continue to Literature Research</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {adoptedNotice && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900 font-medium flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-700" />
          <span>{adoptedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (7 cols): Research Question & AI Feasibility Analyzer */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
            <h2 className="text-base font-serif font-bold text-slate-900 border-b border-stone-100 pb-3">
              1.1 Research Scope & Feasibility Input
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Academic Discipline / Field
                </label>
                <select
                  value={project.field}
                  onChange={(e) =>
                    onUpdateProject({ field: e.target.value as AcademicField })
                  }
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                >
                  {ACADEMIC_FIELDS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Degree Level
                </label>
                <input
                  type="text"
                  value={project.degreeLevel}
                  onChange={(e) => onUpdateProject({ degreeLevel: e.target.value })}
                  placeholder="e.g., BA / BSc (Honours) Final Year"
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Broad Interest or Initial Idea
              </label>
              <textarea
                rows={2}
                value={project.broadInterest}
                onChange={(e) => onUpdateProject({ broadInterest: e.target.value })}
                placeholder="Describe what fascinates you (e.g., 'How medieval Islamic optics influenced European universities', 'Ethics of AI in religious education', 'Microplastic accumulation in coastal mangroves')..."
                className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Timeframe (Weeks)
                </label>
                <input
                  type="number"
                  min={2}
                  max={52}
                  value={project.timeframeWeeks}
                  onChange={(e) =>
                    onUpdateProject({
                      timeframeWeeks: parseInt(e.target.value || '12', 10),
                    })
                  }
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm font-mono tabular-nums text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Available Resources, Labs, or Archives
                </label>
                <input
                  type="text"
                  value={project.availableResources}
                  onChange={(e) =>
                    onUpdateProject({ availableResources: e.target.value })
                  }
                  placeholder="e.g., University library, JSTOR, translated primary texts, survey access"
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100">
              <span className="text-xs text-stone-500">
                AI Advisor evaluates scope feasibility, methodology fit, and narrows your question.
              </span>

              <button
                onClick={handleRunTopicAnalysis}
                disabled={loadingAnalysis}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-stone-300 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
              >
                {loadingAnalysis ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing Scope & Feasibility...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Refine Topic & Check Feasibility</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Active Working Research Question & Methodology */}
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-serif font-bold text-slate-900 border-b border-stone-100 pb-3">
              1.2 Finalized Research Question & Methodology
            </h2>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Dissertation / Final Project Title
              </label>
              <input
                type="text"
                value={project.title}
                onChange={(e) => onUpdateProject({ title: e.target.value })}
                placeholder="Enter your formal academic project title..."
                className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-sm font-serif font-semibold text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Focused Primary Research Question
              </label>
              <textarea
                rows={2}
                value={project.researchQuestion}
                onChange={(e) =>
                  onUpdateProject({ researchQuestion: e.target.value })
                }
                placeholder="State your focused central research question..."
                className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Selected Research Methodology
              </label>
              <input
                type="text"
                value={project.methodology}
                onChange={(e) => onUpdateProject({ methodology: e.target.value })}
                placeholder="e.g., Comparative Historical Analysis, Qualitative Case Study, Mixed-Methods..."
                className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
              />
            </div>
          </div>

          {/* AI Feasibility & Refined Questions Results */}
          {project.topicAnalysis && (
            <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="text-base font-serif font-bold text-slate-900">
                  AI Research Design & Feasibility Report
                </h3>
                <span className="text-xs font-medium text-emerald-800">
                  {project.topicAnalysis.feasibility?.status}
                </span>
              </div>

              {/* Feasibility Assessment */}
              {project.topicAnalysis.feasibility && (
                <div className="bg-[#F8F7F4] border border-stone-200 rounded-lg p-4 space-y-2 text-xs">
                  <p className="font-medium text-slate-900 leading-relaxed">
                    {project.topicAnalysis.feasibility.scoreSummary}
                  </p>
                  {project.topicAnalysis.feasibility.risks?.length > 0 && (
                    <div className="pt-2">
                      <span className="font-semibold text-amber-800 block mb-1">
                        Scope Risks to Watch:
                      </span>
                      <ul className="list-disc pl-4 space-y-1 text-stone-600">
                        {project.topicAnalysis.feasibility.risks.map((r, idx) => (
                          <li key={idx}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {project.topicAnalysis.feasibility.recommendations?.length > 0 && (
                    <div className="pt-2">
                      <span className="font-semibold text-emerald-800 block mb-1">
                        Advisor Recommendations:
                      </span>
                      <ul className="list-disc pl-4 space-y-1 text-stone-600">
                        {project.topicAnalysis.feasibility.recommendations.map(
                          (rec, idx) => (
                            <li key={idx}>{rec}</li>
                          )
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Candidate Research Questions */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
                  Suggested Focused Research Questions (Click to Adopt)
                </h4>
                <div className="space-y-3">
                  {project.topicAnalysis.refinedQuestions?.map((rq, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg border border-stone-200 hover:border-[#1E3A8A] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="text-xs text-stone-500 font-medium">
                          Angle: {rq.angle}
                        </div>
                        <p className="text-sm font-serif font-semibold text-slate-900">
                          "{rq.question}"
                        </p>
                        <p className="text-xs text-stone-600">{rq.rationale}</p>
                      </div>
                      <button
                        onClick={() => {
                          onUpdateProject({ researchQuestion: rq.question });
                          showQuickNotice('Adopted focused research question.');
                        }}
                        className="px-3 py-1.5 bg-[#1E3A8A] text-white text-xs font-semibold rounded-md hover:bg-[#172E6E] whitespace-nowrap shrink-0 self-start sm:self-center"
                      >
                        Use Question
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Candidate Methodologies */}
              {project.topicAnalysis.methodologies?.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">
                    Recommended Methodologies
                  </h4>
                  <div className="space-y-3">
                    {project.topicAnalysis.methodologies.map((m, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-lg border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 text-xs">
                          <div className="font-semibold text-slate-900 text-sm">
                            {m.name}
                          </div>
                          <p className="text-stone-600">{m.suitability}</p>
                          <p className="text-stone-500">
                            <strong>Data/Sources:</strong> {m.dataSources} ·{' '}
                            <strong>Limitation:</strong> {m.limitations}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            onUpdateProject({ methodology: m.name });
                            showQuickNotice(`Adopted methodology: ${m.name}`);
                          }}
                          className="px-3 py-1.5 border border-stone-300 hover:border-slate-900 text-slate-800 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 self-start sm:self-center"
                        >
                          Select Method
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Clarifying Questions for Original Thinking */}
              {project.topicAnalysis.clarifyingQuestions?.length > 0 && (
                <div className="border-t border-stone-100 pt-4">
                  <h4 className="text-xs font-semibold text-slate-900 flex items-center gap-1.5 mb-2">
                    <HelpCircle className="w-3.5 h-3.5 text-[#1E3A8A]" />
                    <span>Clarifying Questions to Sharpen Your Thesis</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-stone-600 list-disc pl-4">
                    {project.topicAnalysis.clarifyingQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column (5 cols): Cover Page & Print Specification */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-serif font-bold text-slate-900 border-b border-stone-100 pb-3">
              1.3 University Cover Page & Submission Metadata
            </h2>
            <p className="text-xs text-stone-500">
              These details populate the formal title page of your compiled dissertation and print-ready PDF.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  University / Institution Name
                </label>
                <input
                  type="text"
                  value={project.institution}
                  onChange={(e) => onUpdateProject({ institution: e.target.value })}
                  placeholder="e.g., University of Lagos / University of Oxford"
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Faculty / Department
                </label>
                <input
                  type="text"
                  value={project.department}
                  onChange={(e) => onUpdateProject({ department: e.target.value })}
                  placeholder="e.g., Department of History & International Studies"
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Student Full Name
                </label>
                <input
                  type="text"
                  value={project.studentName}
                  onChange={(e) => onUpdateProject({ studentName: e.target.value })}
                  placeholder="Your full name"
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Student ID / Matric Number
                </label>
                <input
                  type="text"
                  value={project.studentId}
                  onChange={(e) => onUpdateProject({ studentId: e.target.value })}
                  placeholder="e.g., STU-2026-8492"
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm font-mono tabular-nums text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Project Supervisor Name
                </label>
                <input
                  type="text"
                  value={project.supervisorName}
                  onChange={(e) =>
                    onUpdateProject({ supervisorName: e.target.value })
                  }
                  placeholder="e.g., Prof. Eleanor Vance"
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Submission Date
                </label>
                <input
                  type="date"
                  value={project.submissionDate}
                  onChange={(e) =>
                    onUpdateProject({ submissionDate: e.target.value })
                  }
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs sm:text-sm font-mono tabular-nums text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                />
              </div>
            </div>

            <div className="border-t border-stone-100 pt-4 mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Citation Style
                </label>
                <select
                  value={project.citationStyle}
                  onChange={(e) =>
                    onUpdateProject({
                      citationStyle: e.target.value as CitationStyle,
                    })
                  }
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                >
                  {CITATION_STYLES.map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  PDF Page Format
                </label>
                <select
                  value={project.pageSize}
                  onChange={(e) =>
                    onUpdateProject({
                      pageSize: e.target.value as 'A4' | 'Letter',
                    })
                  }
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                >
                  <option value="A4">A4 (210 × 297 mm)</option>
                  <option value="Letter">US Letter (8.5 × 11 in)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Binding Margins
                </label>
                <select
                  value={project.bindingMargin}
                  onChange={(e) =>
                    onUpdateProject({
                      bindingMargin: e.target.value as
                        | 'Standard (25mm)'
                        | 'Binding Gutter (35mm Left)',
                    })
                  }
                  className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                >
                  <option value="Binding Gutter (35mm Left)">
                    Binding Gutter (35mm)
                  </option>
                  <option value="Standard (25mm)">Standard (25mm)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Academic Integrity Statement Box */}
          <div className="bg-[#F1EFEA] border border-stone-200 rounded-xl p-5 text-xs text-stone-600 space-y-2">
            <div className="font-serif font-bold text-slate-900 text-sm">
              Academic Integrity & Original Authorship
            </div>
            <p className="leading-relaxed">
              ScholarForge AI is an educational guidance tool designed to assist with research design, source verification, outlining, and formatting. You remain the primary author responsible for verifying all citations, interpreting data honestly, and defending the final manuscript.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
