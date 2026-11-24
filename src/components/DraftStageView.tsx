import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  BookOpen,
  Table,
  ArrowRight,
  RefreshCw,
  Check,
  Quote,
} from 'lucide-react';
import {
  AcademicProject,
  ManuscriptFigureOrTable,
  ProjectSection,
  SectionStatus,
  WorkflowStage,
} from '../types/project';
import {
  countWords,
  formatInTextCitation,
  getPrimarySurname,
} from '../utils/citationFormatter';

interface DraftStageViewProps {
  project: AcademicProject;
  initialSectionId?: string | null;
  onUpdateProject: (updates: Partial<AcademicProject>) => void;
  onNavigateStage: (stage: WorkflowStage) => void;
}

export const DraftStageView: React.FC<DraftStageViewProps> = ({
  project,
  initialSectionId,
  onUpdateProject,
  onNavigateStage,
}) => {
  const [activeSectionId, setActiveSectionId] = useState<string>(
    initialSectionId || project.sections[0]?.id || ''
  );

  useEffect(() => {
    if (initialSectionId) {
      setActiveSectionId(initialSectionId);
    }
  }, [initialSectionId]);

  const activeSection: ProjectSection | undefined =
    project.sections.find((s) => s.id === activeSectionId) ||
    project.sections[0];

  // AI Co-Pilot state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{
    suggestedText: string;
    mentorExplanation: string;
    citationReminders: string[];
  } | null>(null);

  // Add Table Modal / Inline Form state
  const [showTableBuilder, setShowTableBuilder] = useState(false);
  const [tableNumber, setTableNumber] = useState('Table 4.1');
  const [tableCaption, setTableCaption] = useState('');
  const [tableHeaders, setTableHeaders] = useState('Variable / Theme, Group A / Source 1, Group B / Source 2');
  const [tableRowsText, setTableRowsText] = useState(
    'Primary Finding, High Alignment (84%), Moderate Alignment (62%)\nMethodological Rigor, Controlled Trial, Archival Comparison'
  );
  const [tableSourceNote, setTableSourceNote] = useState('Source: Author’s primary analysis.');

  if (!activeSection) return null;

  const updateActiveSection = (updates: Partial<ProjectSection>) => {
    onUpdateProject({
      sections: project.sections.map((s) =>
        s.id === activeSection.id ? { ...s, ...updates } : s
      ),
    });
  };

  const handleInsertCitation = (sourceId: string) => {
    const idx = project.sources.findIndex((s) => s.id === sourceId);
    if (idx === -1) return;
    const src = project.sources[idx];
    const citationStr = formatInTextCitation(
      src,
      project.citationStyle,
      idx + 1
    );

    const newContent = activeSection.content
      ? `${activeSection.content.trimEnd()} ${citationStr} `
      : `${citationStr} `;

    const updatedCitedIds = activeSection.citedSourceIds.includes(sourceId)
      ? activeSection.citedSourceIds
      : [...activeSection.citedSourceIds, sourceId];

    updateActiveSection({
      content: newContent,
      citedSourceIds: updatedCitedIds,
      status:
        activeSection.status === 'Not Started' ||
        activeSection.status === 'Outlining'
          ? 'Drafting'
          : activeSection.status,
    });
  };

  const handleRunDraftAssist = async (
    mode: 'socratic_prompts' | 'expand_student_notes' | 'refine_academic_tone'
  ) => {
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await fetch('/api/research/draft-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          sectionTitle: `${activeSection.number} ${activeSection.title}`,
          outlinePoints: activeSection.outlinePoints,
          studentNotes: activeSection.studentNotes,
          currentDraft: activeSection.content,
          researchQuestion: project.researchQuestion,
          field: project.field,
          citationStyle: project.citationStyle,
          availableSources: project.sources,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiResult(data);
      }
    } catch (err) {
      console.error('Draft assist error:', err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddTableToSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableCaption.trim()) return;

    const headers = tableHeaders
      .split(',')
      .map((h) => h.trim())
      .filter(Boolean);
    const rows = tableRowsText
      .split('\n')
      .map((line) => line.split(',').map((cell) => cell.trim()))
      .filter((r) => r.length > 0 && r[0] !== '');

    const newTbl: ManuscriptFigureOrTable = {
      id: `tbl-${Date.now()}`,
      type: 'Table',
      number: tableNumber || `Table ${activeSection.number.split('.')[0]}.1`,
      caption: tableCaption.trim(),
      headers,
      rows,
      sourceNote: tableSourceNote,
    };

    updateActiveSection({
      figuresAndTables: [...(activeSection.figuresAndTables || []), newTbl],
    });
    setShowTableBuilder(false);
    setTableCaption('');
  };

  const handleRemoveTable = (tblId: string) => {
    updateActiveSection({
      figuresAndTables: (activeSection.figuresAndTables || []).filter(
        (t) => t.id !== tblId
      ),
    });
  };

  const currentWordCount = countWords(activeSection.content);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Stage Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="text-xs font-mono text-stone-500 mb-1">
            STAGE 04 · DRAFTING STUDIO, IN-TEXT CITATIONS & TABLES
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            Academic Drafting & Original Voice Studio
          </h1>
          <p className="text-sm text-stone-600 mt-1 max-w-2xl">
            Write each chapter guided by your outline and notes, insert formatted {project.citationStyle} citations with one click, and embed analytical data tables.
          </p>
        </div>

        <button
          onClick={() => onNavigateStage('review')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172E6E] transition-colors whitespace-nowrap self-start md:self-auto"
        >
          <span>Proceed to Peer Review & Defense</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar (3 cols): Chapter Navigation */}
        <div className="lg:col-span-3 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 px-1 mb-2">
            Manuscript Chapters
          </div>
          {project.sections.map((sec) => {
            const words = countWords(sec.content);
            const isSelected = sec.id === activeSection.id;
            return (
              <button
                key={sec.id}
                onClick={() => {
                  setActiveSectionId(sec.id);
                  setAiResult(null);
                }}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${
                  isSelected
                    ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                    : 'bg-white text-slate-900 border-stone-200 hover:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono tabular-nums mb-1">
                  <span className={isSelected ? 'text-blue-200' : 'text-stone-400'}>
                    {sec.number}
                  </span>
                  <span className={isSelected ? 'text-blue-100' : 'text-stone-500'}>
                    {words}/{sec.targetWords}w
                  </span>
                </div>
                <div className="text-xs font-serif font-bold truncate">
                  {sec.title}
                </div>
                <div
                  className={`text-[11px] mt-1 ${
                    isSelected ? 'text-blue-200' : 'text-stone-500'
                  }`}
                >
                  Status: {sec.status}
                </div>
              </button>
            );
          })}
        </div>

        {/* Center Main Editor (6 cols) */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
            {/* Chapter Title & Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
              <div>
                <span className="font-mono text-xs text-[#1E3A8A] font-semibold">
                  SECTION {activeSection.number}
                </span>
                <h2 className="text-lg font-serif font-bold text-slate-900">
                  {activeSection.title}
                </h2>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                <span className="text-stone-600">
                  {currentWordCount} / {activeSection.targetWords} words
                </span>
                <span aria-hidden="true">·</span>
                <select
                  value={activeSection.status}
                  onChange={(e) =>
                    updateActiveSection({
                      status: e.target.value as SectionStatus,
                    })
                  }
                  className="font-sans font-semibold bg-[#F8F7F4] border border-stone-300 rounded px-2.5 py-1 text-xs text-slate-900"
                >
                  <option value="Not Started">Not Started</option>
                  <option value="Outlining">Outlining</option>
                  <option value="Drafting">Drafting</option>
                  <option value="Reviewed">Reviewed</option>
                  <option value="Approved">Approved</option>
                </select>
              </div>
            </div>

            {/* Chapter Outline Points Reference */}
            {activeSection.outlinePoints.length > 0 && (
              <div className="bg-[#F8F7F4] border border-stone-200/80 rounded-lg p-3.5 text-xs space-y-1">
                <div className="font-semibold text-stone-700 mb-1">
                  Planned Outline Points for This Chapter:
                </div>
                <ul className="list-disc pl-4 space-y-1 text-stone-600">
                  {activeSection.outlinePoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Student's Rough Notes Input */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Your Rough Notes, Key Arguments & Evidence (Write Your Core Ideas First)
              </label>
              <textarea
                rows={2}
                value={activeSection.studentNotes}
                onChange={(e) =>
                  updateActiveSection({ studentNotes: e.target.value })
                }
                placeholder="Jot down your key arguments, data points, or how you want to connect your sources..."
                className="w-full bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
              />
            </div>

            {/* Quick In-Text Citation Toolbar */}
            <div className="border-t border-b border-stone-100 py-2.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-stone-600 flex items-center gap-1">
                  <Quote className="w-3.5 h-3.5 text-[#1E3A8A]" />
                  <span>Insert {project.citationStyle} In-Text Citation:</span>
                </span>
                <button
                  onClick={() => setShowTableBuilder(!showTableBuilder)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
                >
                  <Table className="w-3.5 h-3.5" />
                  <span>+ Add Data Table / Matrix</span>
                </button>
              </div>

              {project.sources.length === 0 ? (
                <p className="text-xs text-stone-400">
                  No sources in library yet. Add sources in Stage 02.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {project.sources.map((src, idx) => (
                    <button
                      key={src.id}
                      onClick={() => handleInsertCitation(src.id)}
                      className="px-2.5 py-1 bg-[#F8F7F4] hover:bg-stone-200 border border-stone-300 rounded text-xs font-mono text-slate-800 transition-colors"
                      title={`Insert citation for "${src.title}"`}
                    >
                      + {formatInTextCitation(src, project.citationStyle, idx + 1)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Inline Table Builder */}
            {showTableBuilder && (
              <form
                onSubmit={handleAddTableToSection}
                className="p-4 bg-[#F8F7F4] border border-stone-300 rounded-xl space-y-3 text-xs"
              >
                <div className="font-serif font-bold text-slate-900 text-sm">
                  Embed Academic Table in {activeSection.title}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-stone-700 mb-1">
                      Table Number
                    </label>
                    <input
                      type="text"
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      className="w-full bg-white border border-stone-300 rounded px-2.5 py-1.5 font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-stone-700 mb-1">
                      Table Caption / Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={tableCaption}
                      onChange={(e) => setTableCaption(e.target.value)}
                      placeholder="e.g., Summary of Empirical Findings Across Sample Groups"
                      className="w-full bg-white border border-stone-300 rounded px-2.5 py-1.5"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Column Headers (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={tableHeaders}
                    onChange={(e) => setTableHeaders(e.target.value)}
                    className="w-full bg-white border border-stone-300 rounded px-2.5 py-1.5"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Table Rows (one row per line, cells comma-separated)
                  </label>
                  <textarea
                    rows={3}
                    value={tableRowsText}
                    onChange={(e) => setTableRowsText(e.target.value)}
                    className="w-full bg-white border border-stone-300 rounded px-2.5 py-1.5 font-mono"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTableBuilder(false)}
                    className="px-3 py-1 text-stone-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 bg-[#1E3A8A] text-white font-semibold rounded"
                  >
                    Embed Table
                  </button>
                </div>
              </form>
            )}

            {/* Main Manuscript Textarea */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Section Manuscript Prose
              </label>
              <textarea
                rows={16}
                value={activeSection.content}
                onChange={(e) =>
                  updateActiveSection({
                    content: e.target.value,
                    status:
                      activeSection.status === 'Not Started' ||
                      activeSection.status === 'Outlining'
                        ? 'Drafting'
                        : activeSection.status,
                  })
                }
                placeholder={`Begin writing ${activeSection.title} in your academic voice...`}
                className="w-full bg-[#FAF9F6] border border-stone-300 rounded-xl p-4 font-serif text-base leading-relaxed text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
              />
            </div>

            {/* Embedded Tables Preview */}
            {activeSection.figuresAndTables?.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="text-xs font-semibold text-stone-600">
                  Embedded Tables & Figures in This Chapter:
                </div>
                {activeSection.figuresAndTables.map((tbl) => (
                  <div
                    key={tbl.id}
                    className="p-3.5 rounded-lg border border-stone-200 bg-[#F8F7F4] text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif font-bold text-slate-900">
                        {tbl.number}: {tbl.caption}
                      </span>
                      <button
                        onClick={() => handleRemoveTable(tbl.id)}
                        className="text-stone-400 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {tbl.headers && tbl.rows && (
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse border border-stone-300 text-left">
                          <thead>
                            <tr className="bg-stone-200/70">
                              {tbl.headers.map((h, i) => (
                                <th
                                  key={i}
                                  className="border border-stone-300 px-2.5 py-1.5 font-semibold"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {tbl.rows.map((r, rIdx) => (
                              <tr key={rIdx} className="bg-white">
                                {r.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className="border border-stone-300 px-2.5 py-1.5"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (3 cols): Ethical Academic Co-Pilot */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-serif font-bold text-slate-900 border-b border-stone-100 pb-2.5">
              Original Voice Co-Pilot
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Choose how you would like the AI mentor to support your writing of{' '}
              <strong>{activeSection.title}</strong>:
            </p>

            <div className="space-y-2">
              <button
                onClick={() => handleRunDraftAssist('socratic_prompts')}
                disabled={aiLoading}
                className="w-full text-left p-3 rounded-lg border border-stone-200 hover:border-[#1E3A8A] bg-[#F8F7F4] transition-colors text-xs space-y-0.5"
              >
                <div className="font-semibold text-slate-900 flex items-center justify-between">
                  <span>1. Socratic Prompts & Starters</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#1E3A8A]" />
                </div>
                <p className="text-stone-500">
                  Get topic sentences & guiding questions so you write independently.
                </p>
              </button>

              <button
                onClick={() => handleRunDraftAssist('expand_student_notes')}
                disabled={aiLoading}
                className="w-full text-left p-3 rounded-lg border border-stone-200 hover:border-[#1E3A8A] bg-[#F8F7F4] transition-colors text-xs space-y-0.5"
              >
                <div className="font-semibold text-slate-900 flex items-center justify-between">
                  <span>2. Scaffold from My Notes</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#1E3A8A]" />
                </div>
                <p className="text-stone-500">
                  Turn your rough notes & mapped sources into structured paragraphs.
                </p>
              </button>

              <button
                onClick={() => handleRunDraftAssist('refine_academic_tone')}
                disabled={aiLoading}
                className="w-full text-left p-3 rounded-lg border border-stone-200 hover:border-[#1E3A8A] bg-[#F8F7F4] transition-colors text-xs space-y-0.5"
              >
                <div className="font-semibold text-slate-900 flex items-center justify-between">
                  <span>3. Polish Tone & Check Flow</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#1E3A8A]" />
                </div>
                <p className="text-stone-500">
                  Improve scholarly clarity and flag claims needing citations.
                </p>
              </button>
            </div>

            {aiLoading && (
              <div className="py-6 text-center text-xs text-stone-500">
                <RefreshCw className="w-5 h-5 animate-spin text-[#1E3A8A] mx-auto mb-2" />
                <span>Preparing scholarly guidance...</span>
              </div>
            )}

            {aiResult && (
              <div className="space-y-3 pt-2 border-t border-stone-200 text-xs">
                <div className="p-3 bg-[#F8F7F4] border border-stone-200 rounded-lg space-y-2">
                  <div className="font-semibold text-slate-900">
                    Mentor Guidance:
                  </div>
                  <p className="text-stone-600 leading-relaxed">
                    {aiResult.mentorExplanation}
                  </p>
                </div>

                <div className="p-3 bg-white border border-stone-200 rounded-lg space-y-2 max-h-72 overflow-y-auto">
                  <div className="font-semibold text-slate-900">
                    Suggested Passage / Scaffold:
                  </div>
                  <p className="font-serif text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                    {aiResult.suggestedText}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const appended = activeSection.content
                        ? `${activeSection.content.trimEnd()}\n\n${aiResult.suggestedText}`
                        : aiResult.suggestedText;
                      updateActiveSection({
                        content: appended,
                        status: 'Drafting',
                      });
                    }}
                    className="flex-1 py-2 bg-[#1E3A8A] text-white font-semibold rounded-lg hover:bg-[#172E6E] transition-colors"
                  >
                    Append to Draft
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
