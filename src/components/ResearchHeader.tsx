import React from 'react';
import {
  Printer,
  MessageSquare,
  Plus,
  Trash2,
  CheckCircle2,
  FolderOpen,
  ShieldCheck,
} from 'lucide-react';
import { AcademicProject, WorkflowStage } from '../types/project';
import { countWords } from '../utils/citationFormatter';

interface ResearchHeaderProps {
  activeStage: WorkflowStage;
  setActiveStage: (stage: WorkflowStage) => void;
  currentProject: AcademicProject;
  allProjects: AcademicProject[];
  onSelectProject: (id: string) => void;
  onCreateBlankProject: () => void;
  onDeleteProject: (id: string) => void;
  onOpenAdvisor: () => void;
  onTriggerPrintPdf: () => void;
}

export const ResearchHeader: React.FC<ResearchHeaderProps> = ({
  activeStage,
  setActiveStage,
  currentProject,
  allProjects,
  onSelectProject,
  onCreateBlankProject,
  onDeleteProject,
  onOpenAdvisor,
  onTriggerPrintPdf,
}) => {
  const stages: { id: WorkflowStage; label: string; step: string }[] = [
    { id: 'topic', step: '01', label: 'Topic & Design' },
    { id: 'research', step: '02', label: 'Research & Sources' },
    { id: 'outline', step: '03', label: 'Outline' },
    { id: 'draft', step: '04', label: 'Drafting Studio' },
    { id: 'review', step: '05', label: 'Review & Defense' },
    { id: 'compile', step: '06', label: 'Compile & PDF' },
  ];

  const totalWords = currentProject.sections.reduce(
    (acc, sec) => acc + countWords(sec.content),
    0
  );
  const completedSections = currentProject.sections.filter(
    (s) => s.status === 'Approved' || s.status === 'Reviewed'
  ).length;
  const totalSections = currentProject.sections.length;
  const completionPct =
    totalSections > 0 ? Math.round((completedSections / totalSections) * 100) : 0;

  return (
    <div className="no-print sticky top-0 z-30 bg-[#F8F7F4]/95 backdrop-blur-md border-b border-stone-200">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveStage('topic');
          }}
          className="text-lg sm:text-xl font-serif font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          ScholarForge
        </a>

        {/* Zone 2: 6 clean text workflow navigation links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-stone-600">
          {stages.map((st) => {
            const isActive = activeStage === st.id;
            return (
              <button
                key={st.id}
                onClick={() => setActiveStage(st.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  isActive
                    ? 'text-[#1E3A8A] font-semibold border-[#1E3A8A]'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                <span className="font-mono text-xs text-stone-400 mr-1.5 tabular-nums">
                  {st.step}.
                </span>
                {st.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 2 primary actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onOpenAdvisor}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-3.5 h-3.5 text-[#1E3A8A]" />
            <span>AI Research Advisor</span>
          </button>

          <button
            onClick={() => {
              if (activeStage !== 'compile') {
                setActiveStage('compile');
              } else {
                onTriggerPrintPdf();
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1E3A8A] rounded-lg hover:bg-[#172E6E] transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Export Print PDF</span>
          </button>
        </div>
      </header>

      {/* Secondary Project Progress & Session Bar */}
      <div className="border-t border-stone-200/80 bg-[#F1EFEA] px-4 sm:px-6 lg:px-8 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600">
          {/* Left: Project Selector & Session Management */}
          <div className="flex items-center gap-2 flex-wrap">
            <FolderOpen className="w-3.5 h-3.5 text-stone-500 shrink-0" />
            <select
              aria-label="Select active research project"
              value={currentProject.id}
              onChange={(e) => onSelectProject(e.target.value)}
              className="bg-white border border-stone-300 rounded-md px-2.5 py-1 text-xs font-medium text-slate-900 max-w-[240px] sm:max-w-[340px] truncate focus:outline-hidden focus:border-[#1E3A8A]"
            >
              {allProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title || 'Untitled Research Project'} ({p.field})
                </option>
              ))}
            </select>

            <button
              onClick={onCreateBlankProject}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-stone-300 hover:border-slate-800 text-slate-800 rounded-md font-medium transition-colors whitespace-nowrap"
              title="Start a brand-new project from a blank page"
            >
              <Plus className="w-3 h-3" />
              <span>New Blank Project</span>
            </button>

            <button
              onClick={() => onDeleteProject(currentProject.id)}
              className="inline-flex items-center gap-1 px-2 py-1 text-stone-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap"
              title="Delete current project and clear stored data"
            >
              <Trash2 className="w-3 h-3" />
              <span className="hidden sm:inline">Delete Data</span>
            </button>
          </div>

          {/* Right: Clean Unboxed Metadata & Progress Tracker */}
          <div className="flex items-center gap-2 text-xs text-stone-600 font-mono tabular-nums">
            <span className="inline-flex items-center gap-1 font-sans text-stone-600">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden md:inline">Auto-saved locally</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{currentProject.citationStyle}</span>
            <span aria-hidden="true">·</span>
            <span>{currentProject.sources.length} Sources</span>
            <span aria-hidden="true">·</span>
            <span>{totalWords.toLocaleString()} Words</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#1E3A8A]" />
              {completedSections}/{totalSections} Sections ({completionPct}%)
            </span>
          </div>
        </div>

        {/* Mobile Step Navigation Bar */}
        <div className="lg:hidden flex items-center gap-1.5 mt-2 pt-2 border-t border-stone-200 overflow-x-auto">
          {stages.map((st) => (
            <button
              key={st.id}
              onClick={() => setActiveStage(st.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                activeStage === st.id
                  ? 'bg-[#1E3A8A] text-white'
                  : 'bg-white text-stone-600 border border-stone-200'
              }`}
            >
              {st.step}. {st.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
