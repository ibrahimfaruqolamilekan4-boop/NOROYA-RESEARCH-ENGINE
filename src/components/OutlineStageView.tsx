import React, { useState } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  ListOrdered,
} from 'lucide-react';
import {
  AcademicProject,
  ProjectSection,
  SectionStatus,
  WorkflowStage,
} from '../types/project';
import { countWords, getPrimarySurname } from '../utils/citationFormatter';

interface OutlineStageViewProps {
  project: AcademicProject;
  onUpdateProject: (updates: Partial<AcademicProject>) => void;
  onNavigateStage: (stage: WorkflowStage, sectionId?: string) => void;
}

export const OutlineStageView: React.FC<OutlineStageViewProps> = ({
  project,
  onUpdateProject,
  onNavigateStage,
}) => {
  const [generatingOutline, setGeneratingOutline] = useState(false);
  const [newPointInputs, setNewPointInputs] = useState<{ [secId: string]: string }>({});

  const handleGenerateAiOutline = async () => {
    setGeneratingOutline(true);
    try {
      const res = await fetch('/api/research/generate-outline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: project.title,
          researchQuestion: project.researchQuestion,
          field: project.field,
          methodology: project.methodology,
          sources: project.sources,
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.sections) && data.sections.length > 0) {
        const mergedSections: ProjectSection[] = data.sections.map(
          (aiSec: any, idx: number) => {
            const existing =
              project.sections[idx] ||
              project.sections.find((s) => s.number === aiSec.number);
            return {
              id: existing?.id || `sec-${Date.now()}-${idx}`,
              number: aiSec.number || `${idx}.0`,
              title: aiSec.title || existing?.title || `Section ${idx}`,
              targetWords: aiSec.targetWords || existing?.targetWords || 1000,
              outlinePoints: Array.isArray(aiSec.outlinePoints)
                ? aiSec.outlinePoints
                : existing?.outlinePoints || [],
              studentNotes:
                existing?.studentNotes || aiSec.writingGuidance || '',
              content: existing?.content || '',
              citedSourceIds: existing?.citedSourceIds || [],
              figuresAndTables: existing?.figuresAndTables || [],
              status:
                existing?.status === 'Not Started'
                  ? 'Outlining'
                  : existing?.status || 'Outlining',
            };
          }
        );
        onUpdateProject({ sections: mergedSections });
      }
    } catch (err) {
      console.error('Failed to generate outline:', err);
    } finally {
      setGeneratingOutline(false);
    }
  };

  const handleAddOutlinePoint = (secId: string) => {
    const val = (newPointInputs[secId] || '').trim();
    if (!val) return;
    onUpdateProject({
      sections: project.sections.map((s) =>
        s.id === secId
          ? {
              ...s,
              outlinePoints: [...s.outlinePoints, val],
              status: s.status === 'Not Started' ? 'Outlining' : s.status,
            }
          : s
      ),
    });
    setNewPointInputs({ ...newPointInputs, [secId]: '' });
  };

  const handleRemoveOutlinePoint = (secId: string, ptIdx: number) => {
    onUpdateProject({
      sections: project.sections.map((s) =>
        s.id === secId
          ? {
              ...s,
              outlinePoints: s.outlinePoints.filter((_, i) => i !== ptIdx),
            }
          : s
      ),
    });
  };

  const handleToggleSourceInSection = (secId: string, sourceId: string) => {
    onUpdateProject({
      sections: project.sections.map((s) => {
        if (s.id !== secId) return s;
        const exists = s.citedSourceIds.includes(sourceId);
        return {
          ...s,
          citedSourceIds: exists
            ? s.citedSourceIds.filter((id) => id !== sourceId)
            : [...s.citedSourceIds, sourceId],
        };
      }),
    });
  };

  const handleAddCustomSection = () => {
    const nextNum = `${project.sections.length}.0`;
    const newSec: ProjectSection = {
      id: `sec-${Date.now()}`,
      number: nextNum,
      title: `Chapter ${project.sections.length}: Additional Analysis`,
      targetWords: 1000,
      outlinePoints: [
        'Define the key sub-question addressed in this chapter',
        'Synthesize supporting evidence and scholarly perspectives',
      ],
      studentNotes: '',
      content: '',
      citedSourceIds: [],
      figuresAndTables: [],
      status: 'Outlining',
    };
    onUpdateProject({
      sections: [...project.sections, newSec],
    });
  };

  const totalTargetWords = project.sections.reduce(
    (acc, s) => acc + (s.targetWords || 0),
    0
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <div className="text-xs font-mono text-stone-500 mb-1">
            STAGE 03 · STRUCTURING & ARCHITECTURAL OUTLINING
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
            Dissertation Structure & Chapter Outline
          </h1>
          <p className="text-sm text-stone-600 mt-1 max-w-2xl">
            Organize your argument across university-standard chapters, map collected sources to specific sections, and set target word budgets ({totalTargetWords.toLocaleString()} words planned).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <button
            onClick={handleGenerateAiOutline}
            disabled={generatingOutline}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-stone-300 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
          >
            {generatingOutline ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Tailoring Outline...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Tailor Outline to My Topic</span>
              </>
            )}
          </button>

          <button
            onClick={() => onNavigateStage('draft')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172E6E] transition-colors whitespace-nowrap"
          >
            <span>Open Drafting Studio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Sections List */}
      <div className="space-y-5">
        {project.sections.map((sec) => {
          const currentWords = countWords(sec.content);
          return (
            <div
              key={sec.id}
              className="bg-white border border-stone-200 rounded-xl p-6 space-y-4"
            >
              {/* Section Header Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-3">
                <div className="flex items-center gap-3 flex-1 min-w-[260px]">
                  <span className="font-mono text-sm font-bold text-[#1E3A8A] tabular-nums">
                    {sec.number}
                  </span>
                  <input
                    type="text"
                    value={sec.title}
                    onChange={(e) =>
                      onUpdateProject({
                        sections: project.sections.map((s) =>
                          s.id === sec.id ? { ...s, title: e.target.value } : s
                        ),
                      })
                    }
                    className="flex-1 font-serif font-bold text-base sm:text-lg text-slate-900 bg-transparent border-b border-transparent hover:border-stone-300 focus:border-[#1E3A8A] focus:outline-hidden"
                  />
                </div>

                {/* Unboxed Metadata & Status Controls */}
                <div className="flex items-center gap-3 text-xs text-stone-600 font-mono tabular-nums">
                  <div>
                    <label className="mr-1.5 font-sans text-stone-500">
                      Target Words:
                    </label>
                    <input
                      type="number"
                      step={50}
                      value={sec.targetWords}
                      onChange={(e) =>
                        onUpdateProject({
                          sections: project.sections.map((s) =>
                            s.id === sec.id
                              ? {
                                  ...s,
                                  targetWords: parseInt(
                                    e.target.value || '500',
                                    10
                                  ),
                                }
                              : s
                          ),
                        })
                      }
                      className="w-20 bg-[#F8F7F4] border border-stone-300 rounded px-2 py-1 text-right font-mono tabular-nums text-slate-900"
                    />
                  </div>
                  <span aria-hidden="true">·</span>
                  <span>{currentWords} drafted</span>
                  <span aria-hidden="true">·</span>
                  <select
                    value={sec.status}
                    onChange={(e) =>
                      onUpdateProject({
                        sections: project.sections.map((s) =>
                          s.id === sec.id
                            ? { ...s, status: e.target.value as SectionStatus }
                            : s
                        ),
                      })
                    }
                    className="font-sans font-semibold bg-[#F8F7F4] border border-stone-300 rounded px-2 py-1 text-slate-900"
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="Outlining">Outlining</option>
                    <option value="Drafting">Drafting</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="Approved">Approved</option>
                  </select>

                  <button
                    onClick={() => onNavigateStage('draft', sec.id)}
                    className="font-sans px-3 py-1 bg-[#1E3A8A] text-white font-semibold rounded hover:bg-[#172E6E] transition-colors whitespace-nowrap"
                  >
                    Draft Section
                  </button>
                </div>
              </div>

              {/* Two-column layout: Sub-points on Left, Assigned Sources on Right */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Sub-points (7 cols) */}
                <div className="lg:col-span-7 space-y-2.5">
                  <div className="text-xs font-semibold text-stone-700">
                    Key Structural Sub-Points & Argument Flow
                  </div>
                  <ul className="space-y-2">
                    {sec.outlinePoints.map((pt, ptIdx) => (
                      <li
                        key={ptIdx}
                        className="flex items-start justify-between gap-2 p-2.5 rounded-lg bg-[#F8F7F4] border border-stone-200/80 text-xs text-slate-800"
                      >
                        <div className="flex items-start gap-2">
                          <span className="font-mono text-stone-400 tabular-nums">
                            {sec.number.split('.')[0]}.{ptIdx + 1}
                          </span>
                          <span>{pt}</span>
                        </div>
                        <button
                          onClick={() => handleRemoveOutlinePoint(sec.id, ptIdx)}
                          className="text-stone-400 hover:text-red-700 shrink-0"
                          title="Remove sub-point"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={newPointInputs[sec.id] || ''}
                      onChange={(e) =>
                        setNewPointInputs({
                          ...newPointInputs,
                          [sec.id]: e.target.value,
                        })
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddOutlinePoint(sec.id);
                        }
                      }}
                      placeholder="Add a sub-heading or argument point..."
                      className="flex-1 bg-[#F8F7F4] border border-stone-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:outline-hidden focus:border-[#1E3A8A]"
                    />
                    <button
                      onClick={() => handleAddOutlinePoint(sec.id)}
                      className="px-3 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 whitespace-nowrap"
                    >
                      Add Point
                    </button>
                  </div>
                </div>

                {/* Assigned Literature Sources for this Chapter (5 cols) */}
                <div className="lg:col-span-5 space-y-2.5">
                  <div className="text-xs font-semibold text-stone-700">
                    Sources Mapped to This Chapter ({sec.citedSourceIds.length})
                  </div>
                  {project.sources.length === 0 ? (
                    <p className="text-xs text-stone-500">
                      Add sources in Stage 02 to map them to your chapters.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {project.sources.map((src) => {
                        const isMapped = sec.citedSourceIds.includes(src.id);
                        return (
                          <button
                            key={src.id}
                            onClick={() =>
                              handleToggleSourceInSection(sec.id, src.id)
                            }
                            className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                              isMapped
                                ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                                : 'bg-[#F8F7F4] text-stone-700 border-stone-200 hover:border-slate-800'
                            }`}
                            title={src.title}
                          >
                            {getPrimarySurname(src.authors)} ({src.year})
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-center pt-2">
        <button
          onClick={handleAddCustomSection}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-stone-300 hover:border-slate-900 text-xs font-semibold text-slate-900 rounded-lg transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Additional Chapter / Appendix Section</span>
        </button>
      </div>
    </div>
  );
};
