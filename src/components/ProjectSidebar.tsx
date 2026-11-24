import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  PanelLeftClose,
  Sun,
  Moon,
  MessageSquare,
} from 'lucide-react';
import { ResearchProject } from '../types/research';

interface ProjectSidebarProps {
  projects: ResearchProject[];
  activeProjectId: string | null;
  isOpen: boolean;
  onCloseMobile: () => void;
  onToggleSidebar: () => void;
  onSelectProject: (id: string) => void;
  onNewProject: () => void;
  onRenameProject: (id: string, newTitle: string) => void;
  onDeleteProject: (id: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const ProjectSidebar: React.FC<ProjectSidebarProps> = ({
  projects,
  activeProjectId,
  isOpen,
  onCloseMobile,
  onToggleSidebar,
  onSelectProject,
  onNewProject,
  onRenameProject,
  onDeleteProject,
  darkMode,
  onToggleDarkMode,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  // Sort newest first
  const sortedProjects = [...projects].sort((a, b) => b.updatedAt - a.updatedAt);

  const startEditing = (proj: ResearchProject, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(proj.id);
    setEditTitle(proj.title);
  };

  const commitRename = (id: string, e?: React.MouseEvent | React.FormEvent) => {
    if (e) e.stopPropagation();
    if (editTitle.trim()) {
      onRenameProject(id, editTitle.trim());
    }
    setEditingId(null);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-2xs md:hidden"
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 flex flex-col bg-[#F1EFEA] dark:bg-neutral-900 border-r border-stone-200/80 dark:border-neutral-800 transition-all duration-200 shrink-0 ${
          isOpen
            ? 'w-72 translate-x-0'
            : 'w-0 -translate-x-full md:w-0 md:overflow-hidden md:border-r-0'
        }`}
      >
        <div className="w-72 flex flex-col h-full">
          {/* Top Bar */}
          <div className="p-3.5 flex items-center justify-between border-b border-stone-200/70 dark:border-neutral-800">
            <span className="text-sm font-serif font-bold tracking-tight text-stone-900 dark:text-stone-100 pl-1">
              Research Projects
            </span>
            <button
              onClick={onToggleSidebar}
              title="Close sidebar"
              className="p-1.5 text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-white rounded-lg hover:bg-stone-200/60 dark:hover:bg-neutral-800 transition-colors"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>

          {/* New Research Button */}
          <div className="p-3">
            <button
              onClick={() => {
                onNewProject();
                onCloseMobile();
              }}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-neutral-800 hover:bg-stone-50 dark:hover:bg-neutral-750 border border-stone-200/90 dark:border-neutral-700 text-xs font-semibold text-stone-900 dark:text-stone-100 shadow-2xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New research</span>
            </button>
          </div>

          {/* Saved Projects List (Newest First) */}
          <div className="flex-1 overflow-y-auto px-3 py-1 space-y-1">
            {sortedProjects.length === 0 ? (
              <div className="px-3 py-8 text-center text-xs text-stone-500 dark:text-stone-400">
                Your saved research conversations will appear here.
              </div>
            ) : (
              sortedProjects.map((proj) => {
                const isActive = proj.id === activeProjectId;
                const isEditing = editingId === proj.id;

                return (
                  <div
                    key={proj.id}
                    onClick={() => {
                      if (!isEditing) {
                        onSelectProject(proj.id);
                        onCloseMobile();
                      }
                    }}
                    className={`group rounded-xl px-3 py-2.5 cursor-pointer transition-colors flex items-start justify-between gap-2 ${
                      isActive
                        ? 'bg-stone-200/85 dark:bg-neutral-800 text-stone-950 dark:text-white'
                        : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/50 dark:hover:bg-neutral-800/60'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      {isEditing ? (
                        <form
                          onSubmit={(e) => commitRename(proj.id, e)}
                          className="flex items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="text"
                            autoFocus
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full bg-white dark:bg-neutral-900 border border-stone-300 dark:border-neutral-700 rounded px-2 py-0.5 text-xs text-stone-900 dark:text-stone-100 focus:outline-hidden"
                          />
                          <button
                            type="submit"
                            className="p-1 text-emerald-600 hover:text-emerald-700"
                            title="Save title"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="p-1 text-stone-400 hover:text-stone-600"
                            title="Cancel"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      ) : (
                        <>
                          <div className="flex items-center gap-2">
                            <MessageSquare className="w-3.5 h-3.5 opacity-60 shrink-0" />
                            <div className="text-xs font-medium truncate">
                              {proj.title}
                            </div>
                          </div>
                          <div className="text-[11px] font-mono text-stone-500 dark:text-stone-400 pl-5.5 mt-0.5 tabular-nums">
                            {proj.dateLabel}
                          </div>
                        </>
                      )}
                    </div>

                    {!isEditing && (
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
                        <button
                          onClick={(e) => startEditing(proj, e)}
                          title="Rename project"
                          className="p-1 text-stone-400 hover:text-stone-900 dark:hover:text-white rounded"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteProject(proj.id);
                          }}
                          title="Delete project"
                          className="p-1 text-stone-400 hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Bar: Light / Dark Mode Toggle */}
          <div className="p-3 border-t border-stone-200/70 dark:border-neutral-800 flex items-center justify-between text-xs text-stone-600 dark:text-stone-400">
            <span>Appearance</span>
            <button
              onClick={onToggleDarkMode}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-neutral-800 border border-stone-200 dark:border-neutral-700 text-stone-800 dark:text-stone-200 font-medium hover:bg-stone-50 transition-colors"
            >
              {darkMode ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-stone-600" />
                  <span>Dark mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
