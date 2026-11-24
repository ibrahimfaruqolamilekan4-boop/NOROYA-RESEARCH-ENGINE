import React, { useState } from 'react';
import { Download, Printer, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { CompiledResearchPdf } from '../types/research';

interface ResearchPdfCardProps {
  pdf: CompiledResearchPdf;
  projectId?: string;
}

export const ResearchPdfCard: React.FC<ResearchPdfCardProps> = ({ pdf, projectId }) => {
  const [expanded, setExpanded] = useState(true);

  const tocItems =
    pdf.tableOfContents && pdf.tableOfContents.length > 0
      ? pdf.tableOfContents
      : [
          { sectionNumber: 'Abstract', title: 'Executive Abstract & Keywords', pageEstimate: 2 },
          { sectionNumber: '1.0', title: 'Introduction', pageEstimate: 2 },
          ...(pdf.sections || []).map((s, idx) => ({
            sectionNumber: s.number || `${idx + 2}.0`,
            title: s.heading,
            pageEstimate: idx + 3,
          })),
          {
            sectionNumber: `${(pdf.sections?.length || 3) + 2}.0`,
            title: 'Conclusion',
            pageEstimate: (pdf.sections?.length || 3) + 3,
          },
          {
            sectionNumber: 'References',
            title: 'Verified Grounded Bibliography',
            pageEstimate: (pdf.sections?.length || 3) + 4,
          },
        ];

  const buildPrintHtml = () => {
    const tocHtml = tocItems
      .map(
        (item) => `
      <div class="toc-row">
        <span class="toc-num">${item.sectionNumber}</span>
        <span class="toc-title">${item.title}</span>
        <span class="toc-page">p. ${item.pageEstimate}</span>
      </div>`
      )
      .join('\n');

    const sectionsHtml = (pdf.sections || [])
      .map(
        (sec, idx) => `
      <section class="doc-section">
        <h2>${sec.number || `${idx + 2}.0`} ${sec.heading}</h2>
        ${(sec.paragraphs || []).map((p) => `<p>${p}</p>`).join('\n')}
      </section>`
      )
      .join('\n');

    const referencesHtml = (pdf.references || [])
      .map(
        (ref) => `
      <div class="ref-item">
        <span class="ref-num">[${ref.number}]</span>
        <span>${ref.citation}${
          ref.url ? ` <a href="${ref.url}">${ref.url}</a>` : ''
        }</span>
      </div>`
      )
      .join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${pdf.title || 'Research Paper'}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,400;0,600;0,700;1,400&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <style>
    @page {
      size: A4 portrait;
      margin: 25mm 25mm 25mm 32mm;
      @bottom-right {
        content: "Page " counter(page) " of " counter(pages);
        font-family: 'Crimson Pro', Georgia, serif;
        font-size: 10pt;
        color: #555;
      }
    }
    * { box-sizing: border-box; }
    body {
      font-family: 'Crimson Pro', Georgia, serif;
      font-size: 12pt;
      line-height: 1.75;
      color: #111111;
      background: #FFFFFF;
      margin: 0;
      padding: 0;
    }
    .title-page {
      min-height: 235mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      text-align: center;
      padding: 20mm 10mm;
      page-break-after: always;
      break-after: page;
      border-bottom: 1px solid #eee;
    }
    .inst-header {
      font-size: 11pt;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #333;
      font-weight: 600;
    }
    .title-block h1 {
      font-size: 24pt;
      line-height: 1.25;
      margin-bottom: 14px;
      color: #000;
    }
    .title-block .subtitle {
      font-size: 13pt;
      font-style: italic;
      color: #444;
      margin-bottom: 28px;
    }
    .meta-footer {
      font-size: 11pt;
      color: #333;
      border-top: 1px solid #ccc;
      padding-top: 16px;
      display: flex;
      justify-content: space-between;
    }
    .toc-box {
      margin-bottom: 28px;
      padding-bottom: 18px;
      border-bottom: 1px solid #ddd;
    }
    .toc-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-size: 11pt;
      padding: 4px 0;
      border-bottom: 1px dotted #e5e5e5;
    }
    .toc-num {
      font-weight: 700;
      min-width: 70px;
    }
    .toc-title {
      flex: 1;
    }
    .toc-page {
      font-family: 'JetBrains Mono', monospace;
      font-size: 9.5pt;
      color: #555;
    }
    .abstract-box {
      background: #FAF9F6;
      border: 1px solid #E5E0D8;
      padding: 18px 22px;
      margin-bottom: 28px;
      page-break-inside: avoid;
    }
    .abstract-box h2 {
      font-size: 12pt;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-top: 0;
      margin-bottom: 8px;
      text-align: center;
    }
    .keywords {
      margin-top: 10px;
      font-size: 10.5pt;
      color: #333;
    }
    .doc-section {
      margin-bottom: 24px;
    }
    h2 {
      font-size: 15pt;
      border-bottom: 1px solid #ddd;
      padding-bottom: 4px;
      margin-top: 24px;
      margin-bottom: 12px;
      color: #000;
    }
    p {
      margin: 0 0 12px 0;
      text-align: justify;
    }
    .references-section {
      page-break-before: always;
      break-before: page;
      padding-top: 10px;
    }
    .ref-item {
      display: flex;
      gap: 10px;
      margin-bottom: 10px;
      font-size: 11pt;
      line-height: 1.55;
      text-align: left;
    }
    .ref-num {
      font-family: 'JetBrains Mono', monospace;
      font-size: 10pt;
      font-weight: 600;
      min-width: 28px;
    }
    a {
      color: #1E3A8A;
      text-decoration: none;
      word-break: break-all;
    }
  </style>
</head>
<body>
  <!-- Title Page -->
  <div class="title-page">
    <div class="inst-header">
      FINAL-YEAR UNIVERSITY RESEARCH PAPER · ${pdf.discipline || 'ACADEMIC RESEARCH DIVISION'}
    </div>
    <div class="title-block">
      <h1>${pdf.title}</h1>
      <div class="subtitle">${pdf.subtitle || 'A Structured Academic Synthesis & Literature Analysis'}</div>
    </div>
    <div class="meta-footer">
      <span>Prepared via ScholarForge Research Engine</span>
      <span>Date: ${pdf.createdAt}</span>
    </div>
  </div>

  <!-- Table of Contents -->
  <div class="toc-box">
    <h2>Table of Contents</h2>
    ${tocHtml}
  </div>

  <!-- Abstract & Body -->
  <div class="abstract-box">
    <h2>Abstract</h2>
    <p>${pdf.abstract}</p>
    ${
      pdf.keywords && pdf.keywords.length > 0
        ? `<div class="keywords"><strong>Keywords:</strong> ${pdf.keywords.join(', ')}</div>`
        : ''
    }
  </div>

  <section class="doc-section">
    <h2>1.0 Introduction</h2>
    ${String(pdf.introduction || '')
      .split(/\n\n+/)
      .map((p) => `<p>${p}</p>`)
      .join('\n')}
  </section>

  ${sectionsHtml}

  <section class="doc-section">
    <h2>${(pdf.sections?.length || 3) + 2}.0 Conclusion</h2>
    ${String(pdf.conclusion || '')
      .split(/\n\n+/)
      .map((p) => `<p>${p}</p>`)
      .join('\n')}
  </section>

  <section class="references-section">
    <h2>References</h2>
    ${referencesHtml}
  </section>
</body>
</html>`;
  };

  // Download binary A4 PDF generated by the backend PDFKit endpoint
  const handleDownloadPdf = () => {
    const targetProjId = pdf.projectId || projectId;
    const downloadUrl =
      pdf.downloadUrl ||
      (targetProjId && pdf.id
        ? `/api/projects/${encodeURIComponent(targetProjId)}/pdf/${encodeURIComponent(
            pdf.id
          )}/download`
        : null);

    if (downloadUrl) {
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `${(pdf.title || 'research-paper')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .slice(0, 60)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    handlePrintPdf();
  };

  const handlePrintPdf = () => {
    const htmlContent = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(iframe);
        }, 2000);
      }, 450);
    }
  };

  return (
    <div className="mt-5 rounded-xl border border-stone-200 dark:border-neutral-800 bg-[#FAF9F6] dark:bg-neutral-900 overflow-hidden shadow-xs">
      {/* Top Bar of PDF Preview Card */}
      <div className="px-4 py-3 bg-stone-100/90 dark:bg-neutral-800/80 border-b border-stone-200 dark:border-neutral-700 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileText className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
          <div className="truncate">
            <span className="text-xs font-semibold text-stone-900 dark:text-stone-100 block truncate">
              {pdf.title}
            </span>
            <span className="text-[11px] font-mono text-stone-500 dark:text-stone-400 tabular-nums">
              A4 Print-Ready PDF · Title Page, Table of Contents, Abstract, Body & References
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setExpanded(!expanded)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white rounded-md transition-colors"
          >
            <span>{expanded ? 'Collapse Preview' : 'Expand Preview'}</span>
            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            onClick={handlePrintPdf}
            title="Print A4 formatted document"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-700 dark:text-stone-200 bg-stone-200/70 dark:bg-neutral-700 hover:bg-stone-300/70 dark:hover:bg-neutral-600 rounded-lg transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Print</span>
          </button>

          <button
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg transition-colors shadow-2xs whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Interactive A4 Manuscript Preview inside Chat */}
      {expanded && (
        <div className="p-4 sm:p-6 max-h-[560px] overflow-y-auto space-y-6 bg-stone-200/50 dark:bg-neutral-950/60">
          {/* Simulated Page 1: Title Page, Table of Contents & Abstract */}
          <div className="bg-white text-stone-900 rounded-sm shadow-sm border border-stone-300 p-6 sm:p-10 max-w-2xl mx-auto font-serif space-y-6">
            <div className="text-center border-b border-stone-200 pb-6 space-y-2">
              <div className="text-[11px] font-sans uppercase tracking-widest text-stone-500 font-semibold">
                {pdf.discipline || 'Final-Year University Research Paper'}
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-950 leading-snug pt-2">
                {pdf.title}
              </h2>
              {pdf.subtitle && (
                <p className="text-sm italic text-stone-600">{pdf.subtitle}</p>
              )}
              <div className="text-xs font-mono text-stone-500 pt-2 tabular-nums">
                Compiled: {pdf.createdAt} · Format: A4 Print-Ready
              </div>
            </div>

            {/* Table of Contents */}
            <div className="border-b border-stone-200 pb-4 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800">
                Table of Contents
              </h3>
              <div className="space-y-1 text-xs">
                {tocItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-baseline justify-between gap-2 border-b border-dotted border-stone-200 py-0.5"
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono font-semibold text-stone-600 min-w-[60px]">
                        {item.sectionNumber}
                      </span>
                      <span className="text-stone-800">{item.title}</span>
                    </div>
                    <span className="font-mono text-[11px] text-stone-400 tabular-nums">
                      p. {item.pageEstimate}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Abstract */}
            <div className="bg-stone-50 border border-stone-200 p-4 rounded-xs space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-center text-stone-800">
                Abstract
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-justify text-stone-800">
                {pdf.abstract}
              </p>
              {pdf.keywords && pdf.keywords.length > 0 && (
                <div className="text-xs text-stone-600 pt-1">
                  <strong>Keywords:</strong> {pdf.keywords.join(' · ')}
                </div>
              )}
            </div>

            {/* Introduction */}
            <div className="space-y-2.5">
              <h3 className="text-base font-bold text-stone-950 border-b border-stone-200 pb-1">
                1.0 Introduction
              </h3>
              {String(pdf.introduction || '')
                .split(/\n\n+/)
                .map((p, idx) => (
                  <p
                    key={idx}
                    className="text-xs sm:text-sm leading-relaxed text-justify text-stone-800"
                  >
                    {p}
                  </p>
                ))}
            </div>

            <div className="pt-4 border-t border-stone-200 flex justify-between text-[11px] font-mono text-stone-400 tabular-nums">
              <span>{pdf.title.slice(0, 42)}...</span>
              <span>Page 1 of 2</span>
            </div>
          </div>

          {/* Simulated Page 2: Body Sections, Conclusion & References */}
          <div className="bg-white text-stone-900 rounded-sm shadow-sm border border-stone-300 p-6 sm:p-10 max-w-2xl mx-auto font-serif space-y-6">
            {(pdf.sections || []).map((sec, idx) => (
              <div key={idx} className="space-y-2.5">
                <h3 className="text-base font-bold text-stone-950 border-b border-stone-200 pb-1">
                  {sec.number || `${idx + 2}.0`} {sec.heading}
                </h3>
                {(sec.paragraphs || []).map((para, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-xs sm:text-sm leading-relaxed text-justify text-stone-800"
                  >
                    {para}
                  </p>
                ))}
              </div>
            ))}

            {/* Conclusion */}
            <div className="space-y-2.5">
              <h3 className="text-base font-bold text-stone-950 border-b border-stone-200 pb-1">
                {(pdf.sections?.length || 3) + 2}.0 Conclusion
              </h3>
              {String(pdf.conclusion || '')
                .split(/\n\n+/)
                .map((p, idx) => (
                  <p
                    key={idx}
                    className="text-xs sm:text-sm leading-relaxed text-justify text-stone-800"
                  >
                    {p}
                  </p>
                ))}
            </div>

            {/* References */}
            {pdf.references && pdf.references.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <h3 className="text-base font-bold text-stone-950 border-b border-stone-200 pb-1">
                  References
                </h3>
                <div className="space-y-2 text-xs text-stone-800">
                  {pdf.references.map((ref, rIdx) => (
                    <div key={rIdx} className="flex items-start gap-2">
                      <span className="font-mono font-semibold text-stone-500 tabular-nums shrink-0">
                        [{ref.number || rIdx + 1}]
                      </span>
                      <div>
                        <span>{ref.citation} </span>
                        {ref.url && (
                          <a
                            href={ref.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-700 underline break-all"
                          >
                            {ref.url}
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-stone-200 flex justify-between text-[11px] font-mono text-stone-400 tabular-nums">
              <span>{pdf.title.slice(0, 42)}...</span>
              <span>Page 2 of 2</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
