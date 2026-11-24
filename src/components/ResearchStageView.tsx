import React, { useState } from 'react';
import {
  Search,
  Plus,
  Trash2,
  BookOpen,
  ShieldAlert,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
  RefreshCw,
  HelpCircle,
} from 'lucide-react';
import {
  AcademicProject,
  AcademicSource,
  CitationStyle,
  WorkflowStage,
} from '../types/project';
import {
  formatBibliographyEntry,
  formatInTextCitation,
  getSectionsUsingSource,
} from '../utils/citationFormatter';

interface ResearchStageViewProps {
  project: AcademicProject;
  onUpdateProject: (updates: Partial<AcademicProject>) => void;
  onNavigateStage: (stage: WorkflowStage) => void;
}

export const ResearchStageView: React.FC<ResearchStageViewProps> = ({
  project,
  onUpdateProject,
  onNavigateStage,
}) => {
  // Literature search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [discoveredSources, setDiscoveredSources] = useState<any[]>([]);
  const [searchAdvice, setSearchAdvice] = useState<string>('');
  const [searchError, setSearchError] = useState<string | null>(null);

  // Concept explainer state
  const [conceptQuery, setConceptQuery] = useState('');
  const [explaining, setExplaining] = useState(false);
  const [conceptResult, setConceptResult] = useState<{
    concept: string;
    plainDefinition: string;
    scholarlyDebate: string;
    applicationTip: string;
    keyTerms: string[];
  } | null>(null);

  // Manual source addition state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSource, setNewSource] = useState<Partial<AcademicSource>>({
    title: '',
    authors: '',
    year: '2025',
    publication: '',
    volumeIssuePages: '',
    doiOrUrl: '',
    sourceType: 'Journal Article',
    summary: '',
    studentNotes: '',
    directQuote: '',
    quotePage: '',
    qualityFlag: 'Peer-Reviewed & Strong',
    qualityExplanation: 'Manually added by student scholar.',
  });
  const [auditingId, setAuditingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSearchLiterature = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = searchQuery.trim() || project.researchQuestion || project.title;
    if (!q) return;

    setSearching(true);
    setSearchError(null);
    try {
      const res = await fetch('/api/research/search-sources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          field: project.field,
          researchQuestion: project.researchQuestion,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Search failed');
      setDiscoveredSources(data.sources || []);
      setSearchAdvice(data.searchStrategyAdvice || '');
    } catch (err: any) {
      setSearchError(err.message || 'Could not search scholarly literature.');
    } finally {
      setSearching(false);
    }
  };

  const handleAddDiscoveredSource = (item: any) => {
    const mapped: AcademicSource = {
      id: `src-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: item.title || 'Untitled Scholarly Work',
      authors: item.authors || 'Unknown Author',
      year: String(item.year || 'n.d.'),
      publication: item.publication || 'Academic Venue',
      doiOrUrl: item.doiOrUrl || '',
      sourceType: item.sourceType || 'Journal Article',
      summary: item.summary || '',
      studentNotes: item.verificationNote ? `Note: ${item.verificationNote}` : '',
      qualityFlag: item.qualityFlag || 'Peer-Reviewed & Strong',
      qualityExplanation: item.qualityExplanation || '',
    };

    onUpdateProject({
      sources: [mapped, ...project.sources],
    });
  };

  const handleExplainConcept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conceptQuery.trim()) return;
    setExplaining(true);
    try {
      const res = await fetch('/api/research/explain-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          concept: conceptQuery,
          field: project.field,
          degreeLevel: project.degreeLevel,
        }),
      });
      const data = await res.json();
      if (res.ok) setConceptResult(data);
    } catch (err) {
      console.error('Concept explain error:', err);
    } finally {
      setExplaining(false);
    }
  };

  const handleSaveManualSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSource.title || !newSource.authors) return;

    const created: AcademicSource = {
      id: `src-${Date.now()}`,
      title: newSource.title.trim(),
      authors: newSource.authors.trim(),
      year: newSource.year || 'n.d.',
      publication: newSource.publication || 'Academic Press',
      volumeIssuePages: newSource.volumeIssuePages || '',
      doiOrUrl: newSource.doiOrUrl || '',
      sourceType: (newSource.sourceType as any) || 'Journal Article',
      summary: newSource.summary || '',
      studentNotes: newSource.studentNotes || '',
      directQuote: newSource.directQuote || '',
      quotePage: newSource.quotePage || '',
      qualityFlag: (newSource.qualityFlag as any) || 'Peer-Reviewed & Strong',
      qualityExplanation:
        newSource.qualityExplanation || 'Added by student researcher.',
    };

    onUpdateProject({
      sources: [created, ...project.sources],
    });
    setShowAddForm(false);
    setNewSource({
      title: '',
      authors: '',
      year: '2025',
      publication: '',
      volumeIssuePages: '',
      doiOrUrl: '',
      sourceType: 'Journal Article',
      summary: '',
      studentNotes: '',
      directQuote: '',
      quotePage: '',
      qualityFlag: 'Peer-Reviewed & Strong',
      qualityExplanation: '',
    });
  };

  const handleAuditSource = async (src: AcademicSource) => {
    setAuditingId(src.id);
    try {
      const res = await fetch('/api/research/evaluate-source', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: src.title,
          authors: src.authors,
          year: src.year,
          publication: src.publication,
          notes: src.studentNotes,
          field: project.field,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        onUpdateProject({
          sources: project.sources.map((s) =>
            s.id === src.id
              ? {
                  ...s,
                  qualityFlag: data.qualityFlag || s.qualityFlag,
                  qualityExplanation: `${data.evaluation || ''} ${data.howToUse || ''}`.trim(),
                }
              : s
          ),
        });
      }
    } catch (err) {
      console.error('Audit error:', err);
    } finally {
      setAuditingId(null);
    }
  };

  const handleDeleteSource = (id: string) => {
    onUpdateProject({
      sources: project.sources.filter((s) => s.id !== id),
    });
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="text-xs font-mono text-stone-500 mb-1">
            STAGE 02 · LITERATURE DISCOVERY, SOURCE VERIFICATION & CITATION MANAGER
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            Academic Literature & Citation Matrix
          </h1>
          <p className="text-sm text-stone-600 mt-1 max-w-2xl">
            Search verified scholarly works via OpenAlex, unpack complex theoretical concepts at your level, evaluate sources for bias or recency, and manage references in {project.citationStyle}.
          </p>
        </div>

        <button
          onClick={() => onNavigateStage('outline')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172E6E] transition-colors whitespace-nowrap self-start md:self-auto"
        >
          <span>Continue to Outlining</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Top Row: Real Literature Search + Concept Explainer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Literature Search Box (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-serif font-bold text-slate-900">
              2.1 Verified Literature Search (OpenAlex + AI Source Audit)
            </h2>
            <span className="text-xs text-stone-500">Zero fabricated citations</span>
          </div>

          <form onSubmit={handleSearchLiterature} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search peer-reviewed articles, books, or historical treatises..."
                className="w-full pl-9 pr-3 py-2 bg-[#F8F7F4] border border-stone-300 rounded-lg text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
              />
            </div>
            <button
              type="submit"
              disabled={searching}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-stone-300 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              {searching ? 'Searching...' : 'Search Literature'}
            </button>
          </form>

          {searchError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
              {searchError}
            </div>
          )}

          {discoveredSources.length > 0 && (
            <div className="space-y-3 pt-2 max-h-96 overflow-y-auto pr-1">
              {discoveredSources.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-lg border border-stone-200 bg-[#F8F7F4] flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1 text-xs">
                    <div className="font-serif font-bold text-sm text-slate-900">
                      {item.title}
                    </div>
                    <div className="text-stone-600">
                      {item.authors} ({item.year}) · <em>{item.publication}</em>
                    </div>
                    <p className="text-stone-700 leading-relaxed">{item.summary}</p>
                    <div className="text-stone-500 pt-1">
                      <strong className="text-slate-800">Quality Check:</strong>{' '}
                      {item.qualityFlag} — {item.qualityExplanation}
                    </div>
                  </div>
                  <button
                    onClick={() => handleAddDiscoveredSource(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#1E3A8A] text-white text-xs font-semibold rounded-md hover:bg-[#172E6E] whitespace-nowrap shrink-0 self-start"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Source</span>
                  </button>
                </div>
              ))}

              {searchAdvice && (
                <div className="p-3 rounded-lg bg-stone-100 text-xs text-stone-600">
                  <strong>Library Search Tip:</strong> {searchAdvice}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Concept Explainer (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-serif font-bold text-slate-900">
            2.2 Complex Concept & Theory Explainer
          </h2>
          <p className="text-xs text-stone-600">
            Ask for a clear, student-level breakdown of any theory, methodology, scientific model, or theological/historical debate.
          </p>

          <form onSubmit={handleExplainConcept} className="flex gap-2">
            <input
              type="text"
              value={conceptQuery}
              onChange={(e) => setConceptQuery(e.target.value)}
              placeholder="e.g., Intromission theory, Cognitive Load, Historiography..."
              className="flex-1 px-3 py-2 bg-[#F8F7F4] border border-stone-300 rounded-lg text-xs sm:text-sm text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
            />
            <button
              type="submit"
              disabled={explaining}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-stone-300 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              {explaining ? 'Explaining...' : 'Explain'}
            </button>
          </form>

          {conceptResult && (
            <div className="p-4 rounded-lg bg-[#F8F7F4] border border-stone-200 space-y-2.5 text-xs">
              <div className="font-serif font-bold text-sm text-slate-900">
                {conceptResult.concept}
              </div>
              <p className="text-stone-700 leading-relaxed">
                <strong>Core Meaning:</strong> {conceptResult.plainDefinition}
              </p>
              <p className="text-stone-700 leading-relaxed">
                <strong>Scholarly Perspectives:</strong>{' '}
                {conceptResult.scholarlyDebate}
              </p>
              <p className="text-stone-600 leading-relaxed">
                <strong>How to Apply in Your Project:</strong>{' '}
                {conceptResult.applicationTip}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Student's Active Literature Library & Citation Matrix */}
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <h2 className="text-lg font-serif font-bold text-slate-900">
              2.3 Your Project Literature Library ({project.sources.length} Sources)
            </h2>
            <p className="text-xs text-stone-500">
              All sources here automatically populate your in-text citation picker and compile into your final bibliography.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              aria-label="Citation formatting style"
              value={project.citationStyle}
              onChange={(e) =>
                onUpdateProject({
                  citationStyle: e.target.value as CitationStyle,
                })
              }
              className="bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-900"
            >
              <option value="APA 7th">Format: APA 7th</option>
              <option value="MLA 9th">Format: MLA 9th</option>
              <option value="Harvard">Format: Harvard</option>
              <option value="Chicago 17th">Format: Chicago 17th</option>
              <option value="IEEE">Format: IEEE</option>
            </select>

            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#1E3A8A] text-white text-xs font-semibold rounded-lg hover:bg-[#172E6E] transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showAddForm ? 'Close Form' : 'Add Custom Source'}</span>
            </button>
          </div>
        </div>

        {/* Add Custom Source Form */}
        {showAddForm && (
          <form
            onSubmit={handleSaveManualSource}
            className="bg-[#F8F7F4] border border-stone-200 rounded-xl p-5 space-y-4"
          >
            <h3 className="text-sm font-serif font-bold text-slate-900">
              Add Book, Journal Article, Primary Document, or Archival Source
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Title of Work *
                </label>
                <input
                  type="text"
                  required
                  value={newSource.title}
                  onChange={(e) =>
                    setNewSource({ ...newSource, title: e.target.value })
                  }
                  placeholder="Full title of article, book, or primary manuscript"
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Source Type
                </label>
                <select
                  value={newSource.sourceType}
                  onChange={(e) =>
                    setNewSource({
                      ...newSource,
                      sourceType: e.target.value as any,
                    })
                  }
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm"
                >
                  <option value="Journal Article">Journal Article</option>
                  <option value="Academic Book">Academic Book</option>
                  <option value="Primary Document">Primary Document</option>
                  <option value="Archival Record">Archival Record</option>
                  <option value="Report / Website">Report / Website</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Authors (Last, First) *
                </label>
                <input
                  type="text"
                  required
                  value={newSource.authors}
                  onChange={(e) =>
                    setNewSource({ ...newSource, authors: e.target.value })
                  }
                  placeholder="e.g., Sabra, A. I."
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Publication Year
                </label>
                <input
                  type="text"
                  value={newSource.year}
                  onChange={(e) =>
                    setNewSource({ ...newSource, year: e.target.value })
                  }
                  placeholder="e.g., 1989"
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Journal / Publisher / Archive
                </label>
                <input
                  type="text"
                  value={newSource.publication}
                  onChange={(e) =>
                    setNewSource({ ...newSource, publication: e.target.value })
                  }
                  placeholder="e.g., Cambridge University Press"
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Volume, Issue, Pages
                </label>
                <input
                  type="text"
                  value={newSource.volumeIssuePages}
                  onChange={(e) =>
                    setNewSource({
                      ...newSource,
                      volumeIssuePages: e.target.value,
                    })
                  }
                  placeholder="e.g., 15(2), 189–207"
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  DOI or Verification URL
                </label>
                <input
                  type="text"
                  value={newSource.doiOrUrl}
                  onChange={(e) =>
                    setNewSource({ ...newSource, doiOrUrl: e.target.value })
                  }
                  placeholder="https://doi.org/..."
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Direct Quote Page Number
                </label>
                <input
                  type="text"
                  value={newSource.quotePage}
                  onChange={(e) =>
                    setNewSource({ ...newSource, quotePage: e.target.value })
                  }
                  placeholder="e.g., p. 42"
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Your Research Notes & Key Findings (In Your Own Words)
                </label>
                <textarea
                  rows={2}
                  value={newSource.studentNotes}
                  onChange={(e) =>
                    setNewSource({ ...newSource, studentNotes: e.target.value })
                  }
                  placeholder="Summarize how this source supports or challenges your thesis..."
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-1.5 text-xs sm:text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3.5 py-1.5 text-xs font-medium text-stone-600 hover:text-slate-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#1E3A8A] text-white text-xs font-semibold rounded-lg hover:bg-[#172E6E]"
              >
                Save to Literature Library
              </button>
            </div>
          </form>
        )}

        {/* Source List */}
        {project.sources.length === 0 ? (
          <div className="text-center py-12 bg-[#F8F7F4] rounded-xl border border-stone-200 p-6">
            <BookOpen className="w-8 h-8 text-stone-400 mx-auto mb-2" />
            <h3 className="text-sm font-serif font-bold text-slate-900">
              No Sources Collected Yet
            </h3>
            <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
              Use the Verified Literature Search above or click "Add Custom Source" to start building your project bibliography.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-200">
            {project.sources.map((src, idx) => {
              const inText = formatInTextCitation(
                src,
                project.citationStyle,
                idx + 1
              );
              const bibEntry = formatBibliographyEntry(
                src,
                project.citationStyle,
                idx + 1
              );
              const usedInSections = getSectionsUsingSource(
                src,
                project.sections
              );
              const isWarningFlag =
                src.qualityFlag.includes('Bias') ||
                src.qualityFlag.includes('Recency') ||
                src.qualityFlag.includes('Unverified');

              return (
                <div key={src.id} className="py-5 first:pt-2 last:pb-2 space-y-3">
                  {/* Top Metadata Line (Unboxed clean text with · separators) */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        [{idx + 1}]
                      </span>
                      <span className="font-medium text-slate-800">
                        {src.sourceType}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          isWarningFlag ? 'text-amber-700' : 'text-emerald-800'
                        }`}
                      >
                        {isWarningFlag ? (
                          <ShieldAlert className="w-3.5 h-3.5" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        {src.qualityFlag}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        Used in {usedInSections.length} section
                        {usedInSections.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopyText(inText, `intext-${src.id}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F8F7F4] border border-stone-200 hover:border-slate-800 rounded text-xs font-mono text-slate-800 transition-colors"
                        title="Copy formatted in-text citation"
                      >
                        {copiedId === `intext-${src.id}` ? (
                          <Check className="w-3 h-3 text-emerald-700" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{inText}</span>
                      </button>

                      <button
                        onClick={() => handleAuditSource(src)}
                        disabled={auditingId === src.id}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-stone-200 hover:border-[#1E3A8A] text-stone-700 hover:text-[#1E3A8A] rounded text-xs font-medium transition-colors"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>
                          {auditingId === src.id
                            ? 'Auditing...'
                            : 'Audit Credibility'}
                        </span>
                      </button>

                      <button
                        onClick={() => handleDeleteSource(src.id)}
                        className="p-1 text-stone-400 hover:text-red-700 rounded transition-colors"
                        title="Remove source"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Formatted Bibliography Preview */}
                  <div className="p-3 bg-[#F8F7F4] rounded-lg border border-stone-200/80 font-serif text-sm text-slate-900 leading-relaxed">
                    {bibEntry.replace(/\*/g, '')}
                  </div>

                  {/* Quality Explanation & Student Notes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-semibold text-stone-600 mb-1">
                        Your Synthesis Notes & Page References:
                      </label>
                      <textarea
                        rows={2}
                        value={src.studentNotes}
                        onChange={(e) =>
                          onUpdateProject({
                            sources: project.sources.map((s) =>
                              s.id === src.id
                                ? { ...s, studentNotes: e.target.value }
                                : s
                            ),
                          })
                        }
                        placeholder="Add your critical notes, page numbers, or how this fits your argument..."
                        className="w-full bg-white border border-stone-200 rounded-md px-2.5 py-1.5 text-xs text-slate-800 focus:outline-hidden focus:border-[#1E3A8A]"
                      />
                    </div>

                    <div className="space-y-1 text-stone-600">
                      <div className="font-semibold text-stone-700">
                        Source Quality & Methodological Note:
                      </div>
                      <p className="leading-relaxed">
                        {src.qualityExplanation || src.summary}
                      </p>
                      {src.directQuote && (
                        <p className="italic text-stone-700 pt-1">
                          Key Quote ({src.quotePage || 'n.p.'}): "{src.directQuote}"
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
