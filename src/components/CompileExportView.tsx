import React, { useState } from 'react';
import {
  Printer,
  Download,
  FileText,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import {
  AcademicProject,
  CitationStyle,
  ManuscriptFigureOrTable,
} from '../types/project';
import {
  countWords,
  formatBibliographyEntry,
} from '../utils/citationFormatter';

interface CompileExportViewProps {
  project: AcademicProject;
  onUpdateProject: (updates: Partial<AcademicProject>) => void;
}

export const CompileExportView: React.FC<CompileExportViewProps> = ({
  project,
  onUpdateProject,
}) => {
  const [onlyApproved, setOnlyApproved] = useState(false);

  const abstractSection = project.sections.find(
    (s) =>
      s.id === 'sec-abstract' || s.title.toLowerCase().includes('abstract')
  );

  const bodySections = project.sections.filter((s) => {
    if (s.id === abstractSection?.id) return false;
    if (onlyApproved) return s.status === 'Approved';
    return countWords(s.content) > 0 || s.outlinePoints.length > 0;
  });

  // Collect all figures and tables across compiled sections
  const allTablesAndFigures: {
    item: ManuscriptFigureOrTable;
    sectionNumber: string;
    sectionTitle: string;
  }[] = [];

  bodySections.forEach((sec) => {
    (sec.figuresAndTables || []).forEach((ft) => {
      allTablesAndFigures.push({
        item: ft,
        sectionNumber: sec.number,
        sectionTitle: sec.title,
      });
    });
  });

  // Sort bibliography alphabetically for APA/MLA/Harvard/Chicago, or preserve order for IEEE
  const sortedSources =
    project.citationStyle === 'IEEE'
      ? [...project.sources]
      : [...project.sources].sort((a, b) =>
          (a.authors || '').localeCompare(b.authors || '')
        );

  const totalManuscriptWords = project.sections.reduce(
    (acc, s) => acc + countWords(s.content),
    0
  );

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadPrintableDocument = () => {
    const printEl = document.getElementById('compiled-manuscript-root');
    if (!printEl) return;

    const pageSizeCss =
      project.pageSize === 'Letter' ? 'letter portrait' : 'A4 portrait';
    const marginCss =
      project.bindingMargin === 'Binding Gutter (35mm Left)'
        ? '25mm 25mm 25mm 35mm'
        : '25mm 25mm 25mm 25mm';

    const htmlDocument = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${project.title || 'Final Year Project'}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,400;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: ${pageSizeCss};
      margin: ${marginCss};
    }
    body {
      font-family: 'Crimson Pro', Georgia, serif;
      font-size: 12pt;
      line-height: 1.8;
      color: #000000;
      background: #FFFFFF;
      max-width: 780px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    h1, h2, h3, h4 {
      font-family: 'Crimson Pro', Georgia, serif;
      color: #000000;
    }
    .print-page-break {
      page-break-after: always;
      break-after: page;
      margin-bottom: 48px;
      padding-bottom: 32px;
      border-bottom: 1px solid #e5e5e5;
    }
    @media print {
      body { max-width: 100%; padding: 0; }
      .print-page-break { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
      .no-print-banner { display: none !important; }
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 18px 0;
      font-size: 10.5pt;
    }
    th, td {
      border: 1px solid #333;
      padding: 8px 10px;
      text-align: left;
    }
    th {
      background-color: #f4f4f4;
      font-weight: 600;
    }
    .bib-entry {
      padding-left: 2rem;
      text-indent: -2rem;
      margin-bottom: 12px;
    }
  </style>
</head>
<body>
  <div class="no-print-banner" style="background:#1E3A8A;color:#fff;padding:12px 20px;border-radius:8px;margin-bottom:30px;font-family:sans-serif;font-size:13px;display:flex;justify-content:space-between;align-items:center;">
    <span><strong>Print-Ready Dissertation View:</strong> Press <strong>Ctrl+P</strong> (or <strong>Cmd+P</strong>) and choose <strong>"Save as PDF"</strong> for binding-ready ${project.pageSize} output.</span>
    <button onclick="window.print()" style="background:#fff;color:#1E3A8A;border:none;padding:6px 14px;border-radius:5px;font-weight:bold;cursor:pointer;">Save as PDF / Print</button>
  </div>
  ${printEl.innerHTML}
</body>
</html>`;

    const blob = new Blob([htmlDocument], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (project.title || 'final-year-thesis')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 50);
    a.href = url;
    a.download = `${safeName}-print-ready.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Estimate page numbers for Table of Contents (~300 words per printed page)
  let runningPage = 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Control Bar (Hidden during print) */}
      <div className="no-print bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-4">
          <div>
            <div className="text-xs font-mono text-stone-500 mb-1">
              STAGE 06 · MERGING, COMPILATION & PRINT-READY PDF EXPORT
            </div>
            <h1 className="text-2xl font-serif font-bold text-slate-900">
              Compiled Dissertation & Print-Ready PDF Studio
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              All chapters, tables, cover page, table of contents, and {project.citationStyle} references merged into a single binding-ready {project.pageSize} layout ({totalManuscriptWords.toLocaleString()} total words).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleDownloadPrintableDocument}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-stone-300 hover:border-slate-900 text-slate-900 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-[#1E3A8A]" />
              <span>Download Print File</span>
            </button>

            <button
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E3A8A] hover:bg-[#172E6E] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save as PDF ({project.pageSize})</span>
            </button>
          </div>
        </div>

        {/* Print & Compilation Settings Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-stone-600">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyApproved}
                onChange={(e) => setOnlyApproved(e.target.checked)}
                className="rounded border-stone-300 text-[#1E3A8A]"
              />
              <span className="font-medium text-slate-800">
                Include only "Approved" chapters
              </span>
            </label>

            <div className="flex items-center gap-1.5">
              <span>Citation Style:</span>
              <select
                value={project.citationStyle}
                onChange={(e) =>
                  onUpdateProject({
                    citationStyle: e.target.value as CitationStyle,
                  })
                }
                className="bg-[#F8F7F4] border border-stone-300 rounded px-2 py-1 font-semibold text-slate-900"
              >
                <option value="APA 7th">APA 7th</option>
                <option value="MLA 9th">MLA 9th</option>
                <option value="Harvard">Harvard</option>
                <option value="Chicago 17th">Chicago 17th</option>
                <option value="IEEE">IEEE</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span>Paper Size:</span>
              <select
                value={project.pageSize}
                onChange={(e) =>
                  onUpdateProject({
                    pageSize: e.target.value as 'A4' | 'Letter',
                  })
                }
                className="bg-[#F8F7F4] border border-stone-300 rounded px-2 py-1 font-semibold text-slate-900"
              >
                <option value="A4">A4 (210 × 297 mm)</option>
                <option value="Letter">Letter (8.5 × 11 in)</option>
              </select>
            </div>
          </div>

          <div className="text-stone-500 font-mono tabular-nums">
            Binding Margin: {project.bindingMargin} · Zero UI Elements in Print
          </div>
        </div>
      </div>

      {/* PRINT-READY MANUSCRIPT SHEET */}
      <div
        id="compiled-manuscript-root"
        className={`manuscript-container mx-auto bg-white border border-stone-300 shadow-sm font-serif text-black leading-relaxed ${
          project.pageSize === 'A4' ? 'max-w-[210mm]' : 'max-w-[8.5in]'
        } ${
          project.bindingMargin === 'Binding Gutter (35mm Left)'
            ? 'p-8 sm:pt-[25mm] sm:pb-[25mm] sm:pr-[25mm] sm:pl-[35mm]'
            : 'p-8 sm:p-[25mm]'
        }`}
      >
        {/* 1. FORMAL UNIVERSITY COVER PAGE */}
        <section className="print-page-break min-h-[230mm] flex flex-col justify-between text-center py-8 border-b border-stone-200 print:border-none mb-12">
          <div className="space-y-2">
            <div className="text-sm sm:text-base font-bold uppercase tracking-widest text-black">
              {project.institution || 'UNIVERSITY INSTITUTION'}
            </div>
            <div className="text-xs sm:text-sm uppercase tracking-wider text-stone-700">
              {project.department || 'FACULTY OF ACADEMIC STUDIES'}
            </div>
          </div>

          <div className="my-auto py-12 space-y-6">
            <h1 className="text-2xl sm:text-3xl font-bold leading-snug text-black max-w-2xl mx-auto">
              {project.title || 'UNTITLED FINAL-YEAR RESEARCH DISSERTATION'}
            </h1>

            {project.researchQuestion && (
              <p className="text-sm sm:text-base italic text-stone-800 max-w-xl mx-auto">
                Research Question: "{project.researchQuestion}"
              </p>
            )}

            <div className="pt-6 text-xs sm:text-sm text-stone-700 max-w-md mx-auto leading-relaxed">
              A Final-Year Research Project Submitted in Partial Fulfillment of
              the Requirements for the Degree of
              <div className="font-bold text-black mt-1">
                {project.degreeLevel || 'Bachelor of Arts / Science (Honours)'}
              </div>
              in {project.field}
            </div>
          </div>

          <div className="space-y-4 pt-8 border-t border-stone-300 max-w-lg mx-auto w-full text-xs sm:text-sm">
            <div className="grid grid-cols-2 gap-4 text-left">
              <div>
                <div className="text-stone-500 uppercase text-[10px] tracking-wider font-sans">
                  Submitted By:
                </div>
                <div className="font-bold text-black">
                  {project.studentName || '[Student Full Name]'}
                </div>
                <div className="font-mono text-xs text-stone-700 tabular-nums">
                  ID: {project.studentId || '[Student ID]'}
                </div>
              </div>

              <div className="text-right">
                <div className="text-stone-500 uppercase text-[10px] tracking-wider font-sans">
                  Project Supervisor:
                </div>
                <div className="font-bold text-black">
                  {project.supervisorName || '[Supervisor Name]'}
                </div>
                <div className="font-mono text-xs text-stone-700 tabular-nums">
                  Date: {project.submissionDate}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. DECLARATION OF ACADEMIC INTEGRITY */}
        <section className="print-page-break py-8 border-b border-stone-200 print:border-none mb-12 space-y-6">
          <h2 className="text-lg font-bold uppercase tracking-wider text-center mb-6">
            Declaration of Originality & Academic Integrity
          </h2>
          <p className="text-sm sm:text-base leading-loose text-justify">
            I, <strong>{project.studentName || '________________________'}</strong>{' '}
            (Student Identification Number:{' '}
            <span className="font-mono tabular-nums">
              {project.studentId || '____________'}
            </span>
            ), hereby declare that this final-year research project entitled{' '}
            <em>"{project.title}"</em> is my own original academic work and that,
            to the best of my knowledge and belief, it contains no material
            previously published or written by another person nor material which
            to a substantial extent has been accepted for the award of any other
            degree or diploma of a university or other institute of higher
            learning, except where due acknowledgment and attribution have been
            made in the text and reference list in accordance with{' '}
            <strong>{project.citationStyle}</strong> conventions.
          </p>

          <div className="grid grid-cols-2 gap-8 pt-12 text-xs sm:text-sm">
            <div className="border-t border-black pt-2">
              Candidate Signature:{' '}
              <strong>{project.studentName || 'Student Scholar'}</strong>
            </div>
            <div className="border-t border-black pt-2 text-right font-mono tabular-nums">
              Date: {project.submissionDate}
            </div>
          </div>
        </section>

        {/* 3. ABSTRACT */}
        {abstractSection && (
          <section className="print-page-break py-8 border-b border-stone-200 print:border-none mb-12 space-y-4">
            <h2 className="text-lg font-bold uppercase tracking-wider text-center mb-4">
              Abstract
            </h2>
            <div className="text-sm sm:text-base leading-loose text-justify whitespace-pre-wrap">
              {abstractSection.content ||
                abstractSection.outlinePoints.join(' ')}
            </div>
            <div className="pt-4 text-xs sm:text-sm">
              <strong>Field of Study:</strong> {project.field} ·{' '}
              <strong>Methodology:</strong> {project.methodology}
            </div>
          </section>
        )}

        {/* 4. TABLE OF CONTENTS & LIST OF TABLES */}
        <section className="print-page-break py-8 border-b border-stone-200 print:border-none mb-12 space-y-8">
          <div>
            <h2 className="text-lg font-bold uppercase tracking-wider text-center mb-6">
              Table of Contents
            </h2>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-baseline justify-between border-b border-dotted border-stone-300 pb-1">
                <span>Declaration of Originality</span>
                <span className="font-mono text-xs tabular-nums">ii</span>
              </div>
              {abstractSection && (
                <div className="flex items-baseline justify-between border-b border-dotted border-stone-300 pb-1">
                  <span>Abstract</span>
                  <span className="font-mono text-xs tabular-nums">iii</span>
                </div>
              )}
              {bodySections.map((sec) => {
                const startPage = runningPage;
                const words = countWords(sec.content);
                runningPage += Math.max(1, Math.ceil(words / 280));
                return (
                  <div
                    key={sec.id}
                    className="flex items-baseline justify-between border-b border-dotted border-stone-300 pb-1"
                  >
                    <span className="font-semibold">
                      <span className="font-mono mr-2 tabular-nums">
                        {sec.number}
                      </span>
                      {sec.title}
                    </span>
                    <span className="font-mono text-xs tabular-nums">
                      p. {startPage}
                    </span>
                  </div>
                );
              })}
              <div className="flex items-baseline justify-between border-b border-dotted border-stone-300 pb-1">
                <span className="font-semibold">
                  References / Bibliography ({project.citationStyle})
                </span>
                <span className="font-mono text-xs tabular-nums">
                  p. {runningPage}
                </span>
              </div>
            </div>
          </div>

          {allTablesAndFigures.length > 0 && (
            <div className="pt-4">
              <h3 className="text-base font-bold uppercase tracking-wider text-center mb-4">
                List of Tables & Figures
              </h3>
              <div className="space-y-2 text-sm">
                {allTablesAndFigures.map((entry, idx) => (
                  <div
                    key={idx}
                    className="flex items-baseline justify-between border-b border-dotted border-stone-300 pb-1"
                  >
                    <span>
                      <strong>{entry.item.number}:</strong> {entry.item.caption}
                    </span>
                    <span className="font-mono text-xs text-stone-600 tabular-nums">
                      Section {entry.sectionNumber}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 5. MAIN BODY CHAPTERS */}
        {bodySections.map((sec) => (
          <section
            key={sec.id}
            className="print-page-break py-8 border-b border-stone-200 print:border-none mb-12 space-y-5"
          >
            <div className="border-b border-stone-300 pb-3 mb-6">
              <div className="font-mono text-xs uppercase tracking-widest text-stone-500 tabular-nums">
                Section {sec.number}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-black mt-0.5">
                {sec.title}
              </h2>
            </div>

            {sec.content ? (
              <div className="space-y-4 text-sm sm:text-base leading-loose text-justify">
                {sec.content
                  .split('\n\n')
                  .filter(Boolean)
                  .map((para, pIdx) => (
                    <p key={pIdx} className="indent-6 first:indent-0">
                      {para}
                    </p>
                  ))}
              </div>
            ) : (
              <div className="p-4 bg-stone-50 border border-stone-200 rounded text-xs text-stone-600 italic">
                [Section Outline Planned: {sec.outlinePoints.join(' · ')}]
              </div>
            )}

            {/* Embedded Tables & Figures */}
            {sec.figuresAndTables?.map((tbl) => (
              <div
                key={tbl.id}
                className="print-avoid-break my-6 space-y-2 text-xs sm:text-sm"
              >
                <div className="font-bold text-black">
                  {tbl.number}: <span className="font-normal italic">{tbl.caption}</span>
                </div>
                {tbl.headers && tbl.rows && (
                  <table className="w-full border-collapse border border-black text-left text-xs">
                    <thead>
                      <tr className="bg-stone-100">
                        {tbl.headers.map((h, i) => (
                          <th
                            key={i}
                            className="border border-black px-3 py-2 font-bold"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((r, rIdx) => (
                        <tr key={rIdx}>
                          {r.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className="border border-black px-3 py-2 align-top"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                {tbl.sourceNote && (
                  <div className="text-xs text-stone-600 italic">
                    {tbl.sourceNote}
                  </div>
                )}
              </div>
            ))}
          </section>
        ))}

        {/* 6. AUTOMATICALLY COMPILED BIBLIOGRAPHY */}
        <section className="py-8 space-y-6">
          <div className="border-b border-stone-300 pb-3 mb-6">
            <div className="font-mono text-xs uppercase tracking-widest text-stone-500">
              Bibliography · {project.citationStyle} Standard
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-black mt-0.5">
              References
            </h2>
          </div>

          {sortedSources.length === 0 ? (
            <p className="text-sm italic text-stone-500">
              No bibliography sources recorded yet.
            </p>
          ) : (
            <div className="space-y-4 text-sm sm:text-base leading-relaxed">
              {sortedSources.map((src, idx) => {
                const rawBib = formatBibliographyEntry(
                  src,
                  project.citationStyle,
                  idx + 1
                );
                // Render italicized publication title nicely
                const parts = rawBib.split('*');
                return (
                  <div key={src.id} className="pl-8 -indent-8 text-justify">
                    {parts.map((part, i) =>
                      i % 2 === 1 ? <em key={i}>{part}</em> : <span key={i}>{part}</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
