import React from 'react';
import { ResearchSource } from '../types/research';

interface MarkdownRendererProps {
  content: string;
  sources?: ResearchSource[];
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  sources = [],
}) => {
  // Parse inline bold, italics, links, and [1] citation references
  const renderInline = (text: string): React.ReactNode[] => {
    // Split on markdown links [label](url), bold **text**, or citation [1]
    const tokenRegex = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\[\d+\])/g;
    const parts = text.split(tokenRegex);

    return parts.map((part, idx) => {
      if (!part) return null;

      // Bold **text**
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={idx} className="font-semibold text-current">
            {part.slice(2, -2)}
          </strong>
        );
      }

      // Markdown link [label](url)
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        return (
          <a
            key={idx}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 underline underline-offset-2 hover: opacity-90"
          >
            {linkMatch[1]}
          </a>
        );
      }

      // Inline numbered citation [1]
      const citeMatch = part.match(/^\[(\d+)\]$/);
      if (citeMatch) {
        const citeNum = parseInt(citeMatch[1], 10);
        const matchedSource = sources.find((s) => s.number === citeNum);
        if (matchedSource && matchedSource.url) {
          return (
            <a
              key={idx}
              href={matchedSource.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`${matchedSource.title} (${matchedSource.authors}, ${matchedSource.year})`}
              className="inline-flex items-center justify-center font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline mx-0.5 tabular-nums"
            >
              [{citeNum}]
            </a>
          );
        }
        return (
          <span
            key={idx}
            className="font-mono text-xs font-semibold text-stone-500 dark:text-stone-400 mx-0.5 tabular-nums"
          >
            [{citeNum}]
          </span>
        );
      }

      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const blocks = content.split(/\n\n+/);

  return (
    <div className="space-y-3.5 text-[15px] leading-relaxed">
      {blocks.map((block, bIdx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        // Headings
        if (trimmed.startsWith('### ')) {
          return (
            <h3
              key={bIdx}
              className="text-base sm:text-lg font-serif font-bold text-stone-900 dark:text-stone-100 pt-2"
            >
              {renderInline(trimmed.replace(/^###\s+/, ''))}
            </h3>
          );
        }

        if (trimmed.startsWith('## ')) {
          return (
            <h2
              key={bIdx}
              className="text-lg sm:text-xl font-serif font-bold text-stone-900 dark:text-stone-100 pt-3 border-b border-stone-200/70 dark:border-neutral-800 pb-1.5"
            >
              {renderInline(trimmed.replace(/^##\s+/, ''))}
            </h2>
          );
        }

        if (trimmed.startsWith('# ')) {
          return (
            <h1
              key={bIdx}
              className="text-xl sm:text-2xl font-serif font-bold text-stone-900 dark:text-stone-100 pt-3"
            >
              {renderInline(trimmed.replace(/^#\s+/, ''))}
            </h1>
          );
        }

        // Blockquote
        if (trimmed.startsWith('>')) {
          const quoteLines = trimmed
            .split('\n')
            .map((l) => l.replace(/^>\s?/, ''))
            .join('\n');
          return (
            <blockquote
              key={bIdx}
              className="border-l-2 border-stone-400 dark:border-neutral-600 pl-4 italic text-stone-700 dark:text-stone-300 my-2"
            >
              {renderInline(quoteLines)}
            </blockquote>
          );
        }

        // Unordered or Ordered Lists
        const lines = trimmed.split('\n');
        const isBulletList = lines.every((l) => /^(\s*[-*•]\s+)/.test(l));
        const isNumberedList = lines.every((l) => /^(\s*\d+\.\s+)/.test(l));

        if (isBulletList) {
          return (
            <ul key={bIdx} className="list-disc pl-5 space-y-1.5">
              {lines.map((line, lIdx) => (
                <li key={lIdx} className="leading-relaxed">
                  {renderInline(line.replace(/^\s*[-*•]\s+/, ''))}
                </li>
              ))}
            </ul>
          );
        }

        if (isNumberedList) {
          return (
            <ol key={bIdx} className="list-decimal pl-5 space-y-1.5">
              {lines.map((line, lIdx) => (
                <li key={lIdx} className="leading-relaxed">
                  {renderInline(line.replace(/^\s*\d+\.\s+/, ''))}
                </li>
              ))}
            </ol>
          );
        }

        // Mixed paragraph / line breaks
        return (
          <div key={bIdx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const lTrim = line.trim();
              if (lTrim.startsWith('- ') || lTrim.startsWith('* ')) {
                return (
                  <div key={lIdx} className="flex items-start gap-2 pl-2">
                    <span className="text-stone-400 select-none">•</span>
                    <span className="flex-1">
                      {renderInline(lTrim.slice(2))}
                    </span>
                  </div>
                );
              }
              return <p key={lIdx}>{renderInline(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
};
