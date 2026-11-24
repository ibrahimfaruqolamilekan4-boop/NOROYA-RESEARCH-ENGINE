import React, { useState } from 'react';
import {
  Copy,
  Check,
  RotateCcw,
  ExternalLink,
  FileText,
  Loader2,
} from 'lucide-react';
import { ResearchMessage } from '../types/research';
import { MarkdownRenderer } from './MarkdownRenderer';
import { ResearchPdfCard } from './ResearchPdfCard';

interface ChatMessageItemProps {
  message: ResearchMessage;
  projectId?: string;
  isStreamingThisMessage: boolean;
  onRegenerate: (assistantMsgId: string) => void;
  onAcceptPdfOffer: (assistantMsgId: string) => void;
  onDismissPdfOffer: (assistantMsgId: string) => void;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  projectId,
  isStreamingThisMessage,
  onRegenerate,
  onAcceptPdfOffer,
  onDismissPdfOffer,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const sourcesText =
      message.sources && message.sources.length > 0
        ? '\n\nSources:\n' +
          message.sources
            .map(
              (s) =>
                `[${s.number}] ${s.title} — ${s.authors}. ${s.url}`
            )
            .join('\n')
        : '';

    navigator.clipboard.writeText(`${message.content}${sourcesText}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (message.role === 'user') {
    return (
      <div className="flex justify-end py-3">
        <div className="max-w-[85%] sm:max-w-xl rounded-2xl px-4 py-3 bg-stone-200/80 dark:bg-neutral-800 text-stone-900 dark:text-stone-100 text-[15px] leading-relaxed whitespace-pre-wrap">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="py-5 border-b border-stone-200/60 dark:border-neutral-800/70 last:border-none">
      <div className="space-y-4">
        {/* Streamed Markdown Content */}
        {message.content ? (
          <div className="text-stone-900 dark:text-stone-100">
            <MarkdownRenderer
              content={message.content}
              sources={message.sources}
            />
          </div>
        ) : null}

        {/* Numbered Grounded Sources List at the End of Assistant Response */}
        {!isStreamingThisMessage &&
          message.sources &&
          message.sources.length > 0 && (
            <div className="pt-3 mt-3 border-t border-stone-200/80 dark:border-neutral-800">
              <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">
                Grounded Web Sources ({message.sources.length})
              </div>
              <ol className="space-y-1.5 text-xs">
                {message.sources.map((src) => (
                  <li key={src.number} className="flex items-start gap-2">
                    <span className="font-mono font-semibold text-stone-500 dark:text-stone-400 tabular-nums shrink-0">
                      [{src.number}]
                    </span>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-baseline gap-1 leading-relaxed break-all"
                    >
                      <span>
                        <strong className="font-medium text-stone-800 dark:text-stone-200">
                          {src.title}
                        </strong>{' '}
                        <span className="text-stone-500 dark:text-stone-400">
                          — {src.authors}
                        </span>
                      </span>
                      <ExternalLink className="w-3 h-3 shrink-0 self-center opacity-75" />
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          )}

        {/* Copy & Regenerate Action Buttons under Assistant Message */}
        {!isStreamingThisMessage && message.content && (
          <div className="flex items-center gap-3 pt-1 text-xs text-stone-500 dark:text-stone-400">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md hover:bg-stone-200/60 dark:hover:bg-neutral-800 hover:text-stone-900 dark:hover:text-stone-200 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              onClick={() => onRegenerate(message.id)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md hover:bg-stone-200/60 dark:hover:bg-neutral-800 hover:text-stone-900 dark:hover:text-stone-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Regenerate</span>
            </button>
          </div>
        )}

        {/* PDF OFFER PROMPT (Appears after assistant finishes a research answer when canOfferPdf is true) */}
        {!isStreamingThisMessage &&
          message.content &&
          message.pdfOfferState === 'offered' && (
            <div className="mt-4 p-4 rounded-xl bg-stone-100/90 dark:bg-neutral-900 border border-stone-200/90 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-stone-800 dark:text-stone-200 font-medium">
                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>
                  Would you like me to turn this into a detailed research PDF?
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onAcceptPdfOffer(message.id)}
                  className="px-3.5 py-1.5 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  Yes, create PDF
                </button>
                <button
                  onClick={() => onDismissPdfOffer(message.id)}
                  className="px-3 py-1.5 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 rounded-lg hover:bg-stone-200/60 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
                >
                  Not now
                </button>
              </div>
            </div>
          )}

        {/* PDF Generating Status Indicator */}
        {message.pdfOfferState === 'generating' && (
          <div className="mt-4 p-4 rounded-xl bg-stone-100/90 dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 flex items-center gap-3 text-xs sm:text-sm text-stone-700 dark:text-stone-300">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-blue-400 shrink-0" />
            <div>
              <span className="font-semibold">Compiling Research PDF... </span>
              <span className="text-stone-500 dark:text-stone-400">
                {message.pdfGeneratingStep ||
                  'Formatting title page, table of contents, abstract, sections & references'}
              </span>
            </div>
          </div>
        )}

        {/* Generated PDF Preview & Download Button */}
        {message.pdfOfferState === 'generated' && message.pdfDocument && (
          <ResearchPdfCard pdf={message.pdfDocument} projectId={projectId} />
        )}
      </div>
    </div>
  );
};
