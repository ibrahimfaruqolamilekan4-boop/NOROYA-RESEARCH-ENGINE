export type CitationStyle = 'APA 7th' | 'MLA 9th' | 'Harvard' | 'Chicago 17th' | 'IEEE';

export type AcademicField =
  | 'History & Archival Studies'
  | 'Biological & Environmental Sciences'
  | 'Religion, Theology & Philosophy'
  | 'Education & Pedagogy'
  | 'Computer Science & Engineering'
  | 'Social Sciences & Economics'
  | 'Literature & Cultural Studies'
  | 'Interdisciplinary Studies';

export type WorkflowStage =
  | 'topic'
  | 'research'
  | 'outline'
  | 'draft'
  | 'review'
  | 'compile';

export type SectionStatus = 'Not Started' | 'Outlining' | 'Drafting' | 'Reviewed' | 'Approved';

export interface AcademicSource {
  id: string;
  title: string;
  authors: string; // e.g., "Al-Hassani, Salim T. S." or "Smith, Jane, & Doe, John"
  year: string;
  publication: string; // Journal name, Book publisher, or Archive
  volumeIssuePages?: string; // e.g., "14(2), 112–134"
  doiOrUrl?: string;
  sourceType: 'Journal Article' | 'Academic Book' | 'Primary Document' | 'Archival Record' | 'Report / Website';
  summary: string;
  studentNotes: string;
  directQuote?: string;
  quotePage?: string;
  qualityFlag:
    | 'Peer-Reviewed & Strong'
    | 'Primary Historical Source'
    | 'Foundational Classic'
    | 'Check Recency'
    | 'Potential Bias — Cross-Examine'
    | 'Unverified — Check Library';
  qualityExplanation: string;
}

export interface ManuscriptFigureOrTable {
  id: string;
  type: 'Table' | 'Figure';
  number: string; // e.g., "Table 3.1" or "Figure 4.1"
  caption: string;
  headers?: string[];
  rows?: string[][];
  sourceNote?: string;
}

export interface ProjectSection {
  id: string;
  number: string; // e.g., "1.0", "2.0"
  title: string;
  targetWords: number;
  outlinePoints: string[];
  studentNotes: string;
  content: string;
  citedSourceIds: string[];
  figuresAndTables: ManuscriptFigureOrTable[];
  status: SectionStatus;
}

export interface TopicDesignAnalysis {
  refinedQuestions: {
    question: string;
    angle: string;
    rationale: string;
  }[];
  methodologies: {
    name: string;
    suitability: string;
    dataSources: string;
    limitations: string;
  }[];
  feasibility: {
    status: string;
    scoreSummary: string;
    risks: string[];
    recommendations: string[];
  };
  clarifyingQuestions: string[];
}

export interface ManuscriptReviewReport {
  overallFeedback: string;
  dimensions: {
    clarityAndFlow: { status: string; feedback: string };
    academicTone: { status: string; feedback: string };
    citationAndIntegrity: { status: string; feedback: string };
    methodologyAlignment: { status: string; feedback: string };
  };
  actionItems: string[];
  defenseQuestions: {
    question: string;
    whyAsked: string;
    keyPointsToCover: string;
  }[];
}

export interface AcademicProject {
  id: string;
  lastUpdated: string;
  // Cover Page & Metadata
  title: string;
  broadInterest: string;
  researchQuestion: string;
  field: AcademicField;
  degreeLevel: string;
  methodology: string;
  timeframeWeeks: number;
  availableResources: string;
  studentName: string;
  studentId: string;
  supervisorName: string;
  department: string;
  institution: string;
  submissionDate: string;
  citationStyle: CitationStyle;
  pageSize: 'A4' | 'Letter';
  bindingMargin: 'Standard (25mm)' | 'Binding Gutter (35mm Left)';
  // Stored AI Design & Review
  topicAnalysis?: TopicDesignAnalysis;
  reviewReport?: ManuscriptReviewReport;
  // Core Content
  sources: AcademicSource[];
  sections: ProjectSection[];
  defenseNotes: { [questionIdx: number]: string };
}
