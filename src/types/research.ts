export interface ResearchSource {
  number: number;
  title: string;
  authors: string;
  year: string;
  venue: string;
  url: string;
}

export interface CompiledResearchPdf {
  id: string;
  projectId?: string;
  createdAt: string;
  title: string;
  subtitle: string;
  discipline: string;
  tableOfContents?: {
    sectionNumber: string;
    title: string;
    pageEstimate: number;
  }[];
  abstract: string;
  keywords: string[];
  introduction: string;
  sections: {
    number: string;
    heading: string;
    paragraphs: string[];
  }[];
  conclusion: string;
  references: {
    number: number;
    citation: string;
    url?: string;
  }[];
  downloadUrl?: string;
}

export type PdfOfferState = 'offered' | 'dismissed' | 'generating' | 'generated';

export interface ResearchMessage {
  id: string;
  projectId?: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  timestamp?: number;
  field?: string;
  canOfferPdf?: boolean;
  sources?: ResearchSource[];
  pdfOfferState?: PdfOfferState;
  pdfGeneratingStep?: string;
  pdfDocument?: CompiledResearchPdf;
}

export interface ResearchProject {
  id: string;
  title: string;
  field?: string;
  createdAt: string;
  updatedAt: number;
  dateLabel: string;
  messages: ResearchMessage[];
}
