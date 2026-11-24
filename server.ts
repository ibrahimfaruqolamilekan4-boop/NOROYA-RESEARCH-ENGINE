import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import PDFDocument from 'pdfkit';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

// Initialize GoogleGenAI lazily on the server only (API key is never exposed to the browser)
function getGenAI(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || 'missing-api-key',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface SourceItem {
  number: number;
  title: string;
  authors: string;
  year: string;
  venue: string;
  url: string;
}

export interface CompiledPdfRecord {
  id: string;
  projectId: string;
  createdAt: string;
  title: string;
  subtitle: string;
  discipline: string;
  tableOfContents: {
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

export interface StoredMessage {
  id: string;
  projectId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  timestamp: number;
  field?: string;
  canOfferPdf?: boolean;
  sources?: SourceItem[];
  pdfOfferState?: 'offered' | 'dismissed' | 'generating' | 'generated';
  pdfDocument?: CompiledPdfRecord;
}

export interface StoredProject {
  id: string;
  title: string;
  field?: string;
  createdAt: string;
  updatedAt: number;
  dateLabel: string;
  messages: StoredMessage[];
}

// ============================================================================
// Persistent Project Database Store (File-backed JSON database)
// ============================================================================
const DATA_DIR = path.resolve(__dirname, '.data');
const DB_FILE = path.join(DATA_DIR, 'projects-db.json');

interface DatabaseSchema {
  projects: Record<string, StoredProject>;
  pdfs: Record<string, CompiledPdfRecord>;
}

function loadDatabase(): DatabaseSchema {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          projects: parsed.projects || {},
          pdfs: parsed.pdfs || {},
        };
      }
    }
  } catch (err: any) {
    logSafeError('Database load warning', err);
  }
  return { projects: {}, pdfs: {} };
}

let dbState: DatabaseSchema = loadDatabase();

function saveDatabase(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(dbState, null, 2), 'utf-8');
  } catch (err: any) {
    logSafeError('Database save warning', err);
  }
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// ============================================================================
// Privacy-Safe Error Logging & Single-Retry / Rate-Limit Wrapper
// ============================================================================
function logSafeError(context: string, err: any): void {
  // Never log user prompts, personal information, or full request payloads
  const status = err?.status || err?.statusCode || err?.code || 'UNKNOWN';
  const name = err?.name || 'Error';
  console.error(`[${new Date().toISOString()}] ${context}: type=${name} code=${status}`);
}

function isRateLimitError(err: any): boolean {
  const msg = String(err?.message || '').toLowerCase();
  const status = err?.status || err?.statusCode || err?.code;
  return (
    status === 429 ||
    status === 'RESOURCE_EXHAUSTED' ||
    msg.includes('429') ||
    msg.includes('rate limit') ||
    msg.includes('quota') ||
    msg.includes('resource_exhausted')
  );
}

function isTemporaryError(err: any): boolean {
  if (isRateLimitError(err)) return false;
  const status = Number(err?.status || err?.statusCode || 0);
  const msg = String(err?.message || '').toLowerCase();
  return (
    status >= 500 ||
    msg.includes('timeout') ||
    msg.includes('network') ||
    msg.includes('econnreset') ||
    msg.includes('fetch failed') ||
    msg.includes('temporarily unavailable')
  );
}

/**
 * Retries temporary Gemini API failures once before reporting an error.
 */
async function withRetryOnce<T>(operation: () => Promise<T>, label: string): Promise<T> {
  try {
    return await operation();
  } catch (firstErr: any) {
    if (isRateLimitError(firstErr)) {
      logSafeError(`${label} rate limited`, firstErr);
      const rateErr = new Error(
        'The research engine has reached its rate limit. Please wait about 30 seconds and try again.'
      );
      (rateErr as any).statusCode = 429;
      throw rateErr;
    }

    if (isTemporaryError(firstErr)) {
      logSafeError(`${label} temporary failure (retrying once)`, firstErr);
      await new Promise((resolve) => setTimeout(resolve, 900));
      try {
        return await operation();
      } catch (retryErr: any) {
        if (isRateLimitError(retryErr)) {
          const rateErr = new Error(
            'The research engine has reached its rate limit. Please wait about 30 seconds and try again.'
          );
          (rateErr as any).statusCode = 429;
          throw rateErr;
        }
        logSafeError(`${label} failed after retry`, retryErr);
        throw retryErr;
      }
    }

    logSafeError(`${label} failed`, firstErr);
    throw firstErr;
  }
}

// ============================================================================
// Academic Field Detection & Research Engine Prompt
// ============================================================================
function detectAcademicField(query: string): string {
  const q = query.toLowerCase();
  if (
    /\b(history|historical|empire|war|dynasty|century|colonial|ancient|medieval|revolution|trade route|historian|chronology)\b/.test(
      q
    )
  ) {
    return 'History';
  }
  if (
    /\b(islam|quran|hadith|sunnah|fiqh|christianity|bible|theology|religion|religious|buddhism|judaism|hinduism|faith|scholar|tafsir|seerah)\b/.test(
      q
    )
  ) {
    return 'Religion & Theology';
  }
  if (
    /\b(education|pedagogy|curriculum|student|university|teaching|classroom|learning|literacy|school)\b/.test(
      q
    )
  ) {
    return 'Education';
  }
  if (
    /\b(climate|coral|biology|physics|chemistry|quantum|genetics|medicine|neuroscience|ecology|algorithm|software|computer|artificial intelligence|engineering|science)\b/.test(
      q
    )
  ) {
    return 'Science & Technology';
  }
  return 'Interdisciplinary Studies';
}

const RESEARCH_SYSTEM_INSTRUCTION = `You are a rigorous, supportive academic research assistant for final-year university students across all fields (history, science, religion, education, humanities, social sciences, and technology).

RESEARCH WORKFLOW & CORE RULES:
1. Understand the user's question and identify the academic field (History, Science, Religion, Education, or other).
2. Clarify the question ONLY if it is far too vague to research (e.g., a single ambiguous word like "stuff" or "help"). Otherwise, proceed immediately with a comprehensive research answer.
3. Ground every answer in live web search results via Google Search grounding:
   - Never invent sources, quotes, verses, Hadith, or statistics.
   - If Google Search grounding returns no verified sources for a specific claim, explicitly state that the claim is unverified.
   - Cite every major fact inline with numbered brackets like [1], [2], [3] that correspond to the grounded sources.
4. Separate verified facts from scholarly opinion or interpretation.
5. Field-Specific Standards:
   - For RELIGIOUS topics: cite primary texts accurately (e.g., Quran Surah and ayah number, or Hadith collection and grading; or canonical chapter/verse) and note differences between schools of thought (madhahib or theological traditions) with warmth, objectivity, and respect.
   - For HISTORICAL topics: include key dates, chronological context, primary and secondary sources, and explain where historians disagree.
   - For SCIENTIFIC or TECHNICAL topics: prioritize peer-reviewed studies, empirical data, and official documentation.
6. Structure every full research response clearly using Markdown headings:
   - **Direct Summary** (concise synthesis answering the question directly, noting the academic field)
   - **Key Facts & Background** (foundational context, empirical evidence, and primary concepts)
   - **Important Dates & Timeline** (include where relevant to historical, evolutionary, or developmental topics)
   - **Scholarly Perspectives & Debates** (compare mainstream views, competing hypotheses, or schools of thought, separating verified facts from interpretation)
   - **Limitations & Gaps in the Evidence** (methodological constraints, open questions, or areas requiring further verification)`;

function cleanJson(raw: string): string {
  return raw
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

/**
 * Extract deduplicated sources from Gemini Google Search groundingMetadata
 */
function extractGroundingSources(groundingChunks: any[]): SourceItem[] {
  const seenUrls = new Set<string>();
  const sources: SourceItem[] = [];

  for (const chunk of groundingChunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (uri && typeof uri === 'string' && !seenUrls.has(uri)) {
      seenUrls.add(uri);
      let domain = 'Web Source';
      try {
        const parsedUrl = new URL(uri);
        domain = parsedUrl.hostname.replace(/^www\./, '');
      } catch {
        // keep default
      }
      sources.push({
        number: sources.length + 1,
        title: (title && String(title).trim()) || domain,
        authors: domain,
        year: 'Live Grounded Source',
        venue: 'Google Search Grounding',
        url: uri,
      });
    }
  }

  return sources;
}

// ============================================================================
// REST ENDPOINTS FOR PROJECT MEMORY & DATABASE
// ============================================================================

/**
 * 1. List projects (newest first)
 */
app.get('/api/projects', (_req, res) => {
  try {
    const list = Object.values(dbState.projects).sort(
      (a, b) => b.updatedAt - a.updatedAt
    );
    res.json({ projects: list });
  } catch (err: any) {
    logSafeError('GET /api/projects', err);
    res.status(500).json({ error: 'Failed to list research projects.' });
  }
});

/**
 * 2. Create a new project
 */
app.post('/api/projects', (req, res) => {
  try {
    const { id, title, field } = req.body || {};
    const now = new Date();
    const projectId = id || `proj-${Date.now()}`;
    const cleanTitle =
      (title && String(title).trim()) || 'Untitled Research Project';

    const newProject: StoredProject = {
      id: projectId,
      title: cleanTitle.slice(0, 180),
      field: field || detectAcademicField(cleanTitle),
      createdAt: now.toISOString(),
      updatedAt: Date.now(),
      dateLabel: formatShortDate(now),
      messages: [],
    };

    dbState.projects[projectId] = newProject;
    saveDatabase();

    res.status(201).json({ project: newProject });
  } catch (err: any) {
    logSafeError('POST /api/projects', err);
    res.status(500).json({ error: 'Failed to create project.' });
  }
});

/**
 * 3. Load a project's full history in chronological order
 */
app.get('/api/projects/:id', (req, res) => {
  try {
    const project = dbState.projects[req.params.id];
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    const orderedMessages = [...(project.messages || [])].sort(
      (a, b) => (a.timestamp || 0) - (b.timestamp || 0)
    );
    res.json({
      project: {
        ...project,
        messages: orderedMessages,
      },
    });
  } catch (err: any) {
    logSafeError('GET /api/projects/:id', err);
    res.status(500).json({ error: 'Failed to load project history.' });
  }
});

/**
 * 4. Rename a project
 */
app.patch('/api/projects/:id', (req, res) => {
  try {
    const project = dbState.projects[req.params.id];
    if (!project) {
      return res.status(404).json({ error: 'Project not found.' });
    }
    const { title } = req.body || {};
    if (!title || !String(title).trim()) {
      return res.status(400).json({ error: 'A valid project title is required.' });
    }
    project.title = String(title).trim().slice(0, 180);
    project.updatedAt = Date.now();
    project.dateLabel = formatShortDate(new Date());
    saveDatabase();

    res.json({ project });
  } catch (err: any) {
    logSafeError('PATCH /api/projects/:id', err);
    res.status(500).json({ error: 'Failed to rename project.' });
  }
});

/**
 * 5. Delete a project and all its messages and generated PDFs
 */
app.delete('/api/projects/:id', (req, res) => {
  try {
    const projectId = req.params.id;
    if (dbState.projects[projectId]) {
      delete dbState.projects[projectId];
    }
    for (const [pdfId, pdfRec] of Object.entries(dbState.pdfs)) {
      if (pdfRec.projectId === projectId) {
        delete dbState.pdfs[pdfId];
      }
    }
    saveDatabase();
    res.json({ deleted: true, projectId });
  } catch (err: any) {
    logSafeError('DELETE /api/projects/:id', err);
    res.status(500).json({ error: 'Failed to delete project.' });
  }
});

/**
 * 6. Save or update messages in a project
 */
app.post('/api/projects/:id/messages', (req, res) => {
  try {
    const projectId = req.params.id;
    const { message, messages, title } = req.body || {};
    const now = new Date();

    if (!dbState.projects[projectId]) {
      dbState.projects[projectId] = {
        id: projectId,
        title: (title && String(title).trim()) || 'Research Project',
        field: detectAcademicField(title || ''),
        createdAt: now.toISOString(),
        updatedAt: Date.now(),
        dateLabel: formatShortDate(now),
        messages: [],
      };
    }

    const project = dbState.projects[projectId];

    if (Array.isArray(messages)) {
      project.messages = messages.map((m: any, idx: number) => ({
        id: m.id || `msg-${Date.now()}-${idx}`,
        projectId,
        role: m.role === 'user' ? 'user' : 'assistant',
        content: String(m.content || ''),
        createdAt: m.createdAt || now.toISOString(),
        timestamp: m.timestamp || Date.now() + idx,
        field: m.field,
        canOfferPdf: m.canOfferPdf,
        sources: m.sources,
        pdfOfferState: m.pdfOfferState,
        pdfDocument: m.pdfDocument,
      }));
    } else if (message && typeof message === 'object') {
      const existingIdx = project.messages.findIndex((m) => m.id === message.id);
      const normalizedMsg: StoredMessage = {
        id: message.id || `msg-${Date.now()}`,
        projectId,
        role: message.role === 'user' ? 'user' : 'assistant',
        content: String(message.content || ''),
        createdAt: message.createdAt || now.toISOString(),
        timestamp: message.timestamp || Date.now(),
        field: message.field,
        canOfferPdf: message.canOfferPdf,
        sources: message.sources,
        pdfOfferState: message.pdfOfferState,
        pdfDocument: message.pdfDocument,
      };
      if (existingIdx >= 0) {
        project.messages[existingIdx] = {
          ...project.messages[existingIdx],
          ...normalizedMsg,
        };
      } else {
        project.messages.push(normalizedMsg);
      }
    }

    project.updatedAt = Date.now();
    project.dateLabel = formatShortDate(now);
    saveDatabase();

    res.json({ project });
  } catch (err: any) {
    logSafeError('POST /api/projects/:id/messages', err);
    res.status(500).json({ error: 'Failed to save project messages.' });
  }
});

// ============================================================================
// REAL A4 PDF BINARY GENERATION & DOWNLOAD ENDPOINT (PDFKit)
// ============================================================================
app.get('/api/projects/:projectId/pdf/:pdfId/download', (req, res) => {
  try {
    const { projectId, pdfId } = req.params;
    let pdfRecord: CompiledPdfRecord | undefined = dbState.pdfs[pdfId];

    if (!pdfRecord && dbState.projects[projectId]) {
      for (const msg of dbState.projects[projectId].messages) {
        if (msg.pdfDocument && msg.pdfDocument.id === pdfId) {
          pdfRecord = msg.pdfDocument;
          break;
        }
      }
    }

    if (!pdfRecord) {
      return res.status(404).json({ error: 'Requested PDF document not found.' });
    }

    const safeFilename =
      (pdfRecord.title || 'research-paper')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 60) || 'research-paper';

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeFilename}.pdf"`
    );

    // Create A4 PDF with proper academic margins (72pt = 1 inch / 25.4mm)
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 72, bottom: 72, left: 72, right: 72 },
      bufferPages: true,
      info: {
        Title: pdfRecord.title,
        Subject: pdfRecord.discipline || 'University Research Paper',
        Keywords: (pdfRecord.keywords || []).join(', '),
      },
    });

    doc.pipe(res);

    // ---------------- PAGE 1: TITLE PAGE ----------------
    doc.moveDown(3);
    doc
      .font('Times-Bold')
      .fontSize(11)
      .fillColor('#333333')
      .text(
        `FINAL-YEAR UNIVERSITY RESEARCH PAPER · ${(
          pdfRecord.discipline || 'ACADEMIC RESEARCH'
        ).toUpperCase()}`,
        { align: 'center' }
      );

    doc.moveDown(4);
    doc
      .font('Times-Bold')
      .fontSize(22)
      .fillColor('#000000')
      .text(pdfRecord.title, { align: 'center', lineGap: 6 });

    if (pdfRecord.subtitle) {
      doc.moveDown(1);
      doc
        .font('Times-Italic')
        .fontSize(13)
        .fillColor('#444444')
        .text(pdfRecord.subtitle, { align: 'center' });
    }

    doc.moveDown(10);
    doc
      .font('Times-Roman')
      .fontSize(11)
      .fillColor('#333333')
      .text(`Date Compiled: ${pdfRecord.createdAt}`, { align: 'center' });
    doc.moveDown(0.5);
    doc.text('Format: A4 Standard Academic Manuscript', { align: 'center' });

    // ---------------- PAGE 2: TABLE OF CONTENTS & ABSTRACT ----------------
    doc.addPage();

    doc
      .font('Times-Bold')
      .fontSize(15)
      .fillColor('#000000')
      .text('Table of Contents', { align: 'left' });
    doc.moveDown(0.75);

    const tocEntries =
      pdfRecord.tableOfContents && pdfRecord.tableOfContents.length > 0
        ? pdfRecord.tableOfContents
        : [
            { sectionNumber: 'Abstract', title: 'Executive Abstract & Keywords', pageEstimate: 2 },
            { sectionNumber: '1.0', title: 'Introduction', pageEstimate: 2 },
            ...(pdfRecord.sections || []).map((s, idx) => ({
              sectionNumber: s.number || `${idx + 2}.0`,
              title: s.heading,
              pageEstimate: idx + 3,
            })),
            {
              sectionNumber: `${(pdfRecord.sections?.length || 3) + 2}.0`,
              title: 'Conclusion',
              pageEstimate: (pdfRecord.sections?.length || 3) + 3,
            },
            {
              sectionNumber: 'References',
              title: 'Verified Grounded Bibliography',
              pageEstimate: (pdfRecord.sections?.length || 3) + 4,
            },
          ];

    for (const item of tocEntries) {
      doc
        .font('Times-Bold')
        .fontSize(11)
        .fillColor('#111111')
        .text(`${item.sectionNumber}  `, { continued: true })
        .font('Times-Roman')
        .text(`${item.title}`);
      doc.moveDown(0.35);
    }

    doc.moveDown(1.5);
    doc
      .font('Times-Bold')
      .fontSize(14)
      .fillColor('#000000')
      .text('Abstract', { align: 'center' });
    doc.moveDown(0.5);
    doc
      .font('Times-Roman')
      .fontSize(11)
      .fillColor('#111111')
      .text(pdfRecord.abstract || '', {
        align: 'justify',
        lineGap: 4,
      });

    if (pdfRecord.keywords && pdfRecord.keywords.length > 0) {
      doc.moveDown(0.6);
      doc
        .font('Times-Bold')
        .fontSize(10.5)
        .text('Keywords: ', { continued: true })
        .font('Times-Italic')
        .text(pdfRecord.keywords.join(', '));
    }

    // ---------------- INTRODUCTION ----------------
    doc.moveDown(1.5);
    doc
      .font('Times-Bold')
      .fontSize(14)
      .fillColor('#000000')
      .text('1.0 Introduction');
    doc.moveDown(0.5);

    const introParagraphs = String(pdfRecord.introduction || '').split(/\n\n+/);
    for (const para of introParagraphs) {
      if (para.trim()) {
        doc
          .font('Times-Roman')
          .fontSize(11.5)
          .fillColor('#111111')
          .text(para.trim(), { align: 'justify', lineGap: 4 });
        doc.moveDown(0.75);
      }
    }

    // ---------------- BODY SECTIONS ----------------
    for (let i = 0; i < (pdfRecord.sections || []).length; i++) {
      const sec = pdfRecord.sections[i];
      doc.moveDown(1);
      doc
        .font('Times-Bold')
        .fontSize(14)
        .fillColor('#000000')
        .text(`${sec.number || `${i + 2}.0`} ${sec.heading}`);
      doc.moveDown(0.5);

      for (const para of sec.paragraphs || []) {
        if (para.trim()) {
          doc
            .font('Times-Roman')
            .fontSize(11.5)
            .fillColor('#111111')
            .text(para.trim(), { align: 'justify', lineGap: 4 });
          doc.moveDown(0.75);
        }
      }
    }

    // ---------------- CONCLUSION ----------------
    doc.moveDown(1);
    const conclusionNum = `${(pdfRecord.sections?.length || 3) + 2}.0`;
    doc
      .font('Times-Bold')
      .fontSize(14)
      .fillColor('#000000')
      .text(`${conclusionNum} Conclusion`);
    doc.moveDown(0.5);

    const conclusionParas = String(pdfRecord.conclusion || '').split(/\n\n+/);
    for (const para of conclusionParas) {
      if (para.trim()) {
        doc
          .font('Times-Roman')
          .fontSize(11.5)
          .fillColor('#111111')
          .text(para.trim(), { align: 'justify', lineGap: 4 });
        doc.moveDown(0.75);
      }
    }

    // ---------------- REFERENCES ----------------
    doc.addPage();
    doc
      .font('Times-Bold')
      .fontSize(15)
      .fillColor('#000000')
      .text('References');
    doc.moveDown(0.75);

    for (const ref of pdfRecord.references || []) {
      doc
        .font('Times-Bold')
        .fontSize(10.5)
        .fillColor('#111111')
        .text(`[${ref.number}] `, { continued: true })
        .font('Times-Roman')
        .text(`${ref.citation} `, { continued: Boolean(ref.url) });

      if (ref.url) {
        doc
          .fillColor('#1E3A8A')
          .text(ref.url, { link: ref.url, underline: true });
      }
      doc.moveDown(0.5);
    }

    // ---------------- ADD PAGE NUMBERS ON ALL PAGES ----------------
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      doc
        .font('Times-Roman')
        .fontSize(9.5)
        .fillColor('#555555')
        .text(
          `Page ${i + 1} of ${range.count}`,
          72,
          doc.page.height - 50,
          { align: 'right', width: doc.page.width - 144 }
        );
    }

    doc.end();
  } catch (err: any) {
    logSafeError('GET /api/projects/:projectId/pdf/:pdfId/download', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to generate downloadable PDF file.' });
    }
  }
});

// ============================================================================
// UNIFIED RESEARCH ENGINE ENDPOINT (Google Search Grounding + On-Request PDF)
// ============================================================================
app.post('/api/research', async (req, res) => {
  const {
    projectId,
    message,
    history = [],
    action = 'chat',
    existingSources = [],
    userMessageId,
    assistantMessageId,
  } = req.body || {};

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const sendEvent = (payload: Record<string, any>) => {
    res.write(`data: ${JSON.stringify(payload)}\n\n`);
  };

  const now = new Date();
  const targetProjectId = projectId || `proj-${Date.now()}`;

  try {
    // ========================================================================
    // MODE A: ON-REQUEST PDF GENERATION (Only when user clicks "Yes, create PDF")
    // ========================================================================
    if (action === 'generate_pdf') {
      sendEvent({
        type: 'status',
        step: 'Structuring title page, table of contents & abstract',
      });

      const projectRecord = dbState.projects[targetProjectId];
      const conversationHistory =
        Array.isArray(history) && history.length > 0
          ? history
          : projectRecord?.messages || [];

      const conversationTranscript = conversationHistory
        .map(
          (m: any) =>
            `${m.role === 'user' ? 'Student' : 'Research Assistant'}: ${m.content}`
        )
        .join('\n\n');

      // Gather all grounded sources from the project conversation
      const collectedSources: SourceItem[] = Array.isArray(existingSources)
        ? [...existingSources]
        : [];
      if (collectedSources.length === 0 && projectRecord) {
        for (const msg of projectRecord.messages) {
          if (Array.isArray(msg.sources)) {
            for (const s of msg.sources) {
              if (!collectedSources.some((cs) => cs.url === s.url)) {
                collectedSources.push({
                  ...s,
                  number: collectedSources.length + 1,
                });
              }
            }
          }
        }
      }

      sendEvent({
        type: 'status',
        step: 'Compiling introduction, body sections, conclusion & references',
      });

      const sourcesContext =
        collectedSources.length > 0
          ? collectedSources
              .map(
                (s, idx) =>
                  `[${idx + 1}] ${s.title} (${s.authors}). URL: ${s.url}`
              )
              .join('\n')
          : 'No grounded web URLs were attached; explicitly note where claims require external verification.';

      const pdfPrompt = `Based on the following research conversation and grounded web sources, compile a complete, formal final-year university research document formatted for A4 publication.

Research Conversation Context:
${conversationTranscript || message}

Primary Topic:
${message || projectRecord?.title || 'University Research Synthesis'}

Grounded Sources From Google Search:
${sourcesContext}

STRICT RULES:
- Never invent or fabricate sources. Use ONLY the grounded sources listed above for the references array.
- Include a Title Page, Table of Contents, Abstract, Introduction, 3 detailed Body Sections, Conclusion, and References.

Return a valid JSON object matching this exact schema:
{
  "title": "Formal Academic Title of the Research Paper",
  "subtitle": "A Comprehensive Research Synthesis & Critical Analysis",
  "discipline": "Academic Field (e.g., Department of History / Environmental Science / Theology & Religious Studies / Education)",
  "tableOfContents": [
    { "sectionNumber": "Abstract", "title": "Executive Abstract & Keywords", "pageEstimate": 2 },
    { "sectionNumber": "1.0", "title": "Introduction & Research Scope", "pageEstimate": 2 },
    { "sectionNumber": "2.0", "title": "Historical & Empirical Background", "pageEstimate": 3 },
    { "sectionNumber": "3.0", "title": "Core Findings & Analytical Evidence", "pageEstimate": 4 },
    { "sectionNumber": "4.0", "title": "Scholarly Perspectives, Debates & Limitations", "pageEstimate": 5 },
    { "sectionNumber": "5.0", "title": "Conclusion & Future Directions", "pageEstimate": 6 },
    { "sectionNumber": "References", "title": "Verified Grounded Bibliography", "pageEstimate": 7 }
  ],
  "abstract": "A formal 150-220 word academic abstract summarizing the research question, methodology, core findings, scholarly perspectives, and limitations.",
  "keywords": ["Keyword 1", "Keyword 2", "Keyword 3", "Keyword 4"],
  "introduction": "2-3 formal academic paragraphs introducing the research problem, background, and analytical scope with inline numbered citations like [1], [2].",
  "sections": [
    {
      "number": "2.0",
      "heading": "Foundational Background & Key Facts",
      "paragraphs": [
        "Detailed academic paragraph 1 with inline citations...",
        "Detailed academic paragraph 2..."
      ]
    },
    {
      "number": "3.0",
      "heading": "Chronological Developments & Core Evidence",
      "paragraphs": [
        "Detailed academic paragraph 1...",
        "Detailed academic paragraph 2..."
      ]
    },
    {
      "number": "4.0",
      "heading": "Scholarly Perspectives, Debates & Limitations in Evidence",
      "paragraphs": [
        "Detailed academic paragraph comparing scholarly viewpoints and noting limitations...",
        "Detailed academic paragraph 2..."
      ]
    }
  ],
  "conclusion": "1-2 formal academic paragraphs synthesizing the core findings and implications for future study.",
  "references": [
    {
      "number": 1,
      "citation": "Formatted citation using the grounded source title and domain",
      "url": "https://..."
    }
  ]
}`;

      const response = await withRetryOnce(
        () =>
          getGenAI().models.generateContent({
            model: 'gemini-3.8-flash',
            contents: pdfPrompt,
            config: {
              systemInstruction: RESEARCH_SYSTEM_INSTRUCTION,
              responseMimeType: 'application/json',
              temperature: 0.3,
            },
          }),
        'generate_pdf'
      );

      const parsedPdf = JSON.parse(cleanJson(response.text || '{}'));

      // Ensure references strictly use the real grounded sources
      if (collectedSources.length > 0) {
        parsedPdf.references = collectedSources.map((s, i) => ({
          number: i + 1,
          citation: `${s.title} — ${s.authors}`,
          url: s.url,
        }));
      } else if (!Array.isArray(parsedPdf.references)) {
        parsedPdf.references = [];
      }

      const pdfId = `pdf-${Date.now()}`;
      const downloadUrl = `/api/projects/${encodeURIComponent(
        targetProjectId
      )}/pdf/${encodeURIComponent(pdfId)}/download`;

      const compiledPdf: CompiledPdfRecord = {
        id: pdfId,
        projectId: targetProjectId,
        createdAt: now.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }),
        title: parsedPdf.title || projectRecord?.title || 'University Research Paper',
        subtitle:
          parsedPdf.subtitle ||
          'A Structured Academic Synthesis & Literature Analysis',
        discipline:
          parsedPdf.discipline ||
          projectRecord?.field ||
          'Interdisciplinary Academic Research',
        tableOfContents: Array.isArray(parsedPdf.tableOfContents)
          ? parsedPdf.tableOfContents
          : [],
        abstract: parsedPdf.abstract || '',
        keywords: Array.isArray(parsedPdf.keywords) ? parsedPdf.keywords : [],
        introduction: parsedPdf.introduction || '',
        sections: Array.isArray(parsedPdf.sections) ? parsedPdf.sections : [],
        conclusion: parsedPdf.conclusion || '',
        references: parsedPdf.references || [],
        downloadUrl,
      };

      // Save PDF in database and attach to the target assistant message
      dbState.pdfs[pdfId] = compiledPdf;
      if (dbState.projects[targetProjectId]) {
        const proj = dbState.projects[targetProjectId];
        proj.updatedAt = Date.now();
        proj.messages = proj.messages.map((m) =>
          assistantMessageId && m.id === assistantMessageId
            ? { ...m, pdfOfferState: 'generated', pdfDocument: compiledPdf }
            : m
        );
      }
      saveDatabase();

      sendEvent({
        type: 'pdf_ready',
        projectId: targetProjectId,
        pdfDocument: compiledPdf,
      });

      res.write('data: [DONE]\n\n');
      return res.end();
    }

    // ========================================================================
    // MODE B: LIVE GOOGLE SEARCH GROUNDED RESEARCH ENGINE
    // ========================================================================
    if (!message || !String(message).trim()) {
      sendEvent({
        type: 'error',
        error: 'Please enter a research question or topic.',
      });
      res.write('data: [DONE]\n\n');
      return res.end();
    }

    const trimmedQuery = String(message).trim();
    const detectedField = detectAcademicField(trimmedQuery);

    // Step 1: Identify field & search live sources with Google Search grounding
    sendEvent({
      type: 'status',
      step: `Searching sources (${detectedField})`,
    });

    // Ensure project exists in database
    if (!dbState.projects[targetProjectId]) {
      const cleanTitle =
        trimmedQuery.length > 56
          ? `${trimmedQuery.slice(0, 56).trim()}...`
          : trimmedQuery;
      dbState.projects[targetProjectId] = {
        id: targetProjectId,
        title: cleanTitle,
        field: detectedField,
        createdAt: now.toISOString(),
        updatedAt: Date.now(),
        dateLabel: formatShortDate(now),
        messages: [],
      };
    }

    const projectRecord = dbState.projects[targetProjectId];

    // Load conversation history in order for context
    const priorMessages =
      Array.isArray(history) && history.length > 0
        ? history
        : projectRecord.messages.map((m) => ({
            role: m.role,
            content: m.content,
          }));

    const contents = [
      ...priorMessages
        .filter((m: any) => m.content && String(m.content).trim().length > 0)
        .map((m: any) => ({
          role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
          parts: [{ text: String(m.content) }],
        })),
      {
        role: 'user',
        parts: [
          {
            text: `Research Topic / Question (Field: ${detectedField}): ${trimmedQuery}

Follow the Research Workflow:
1. If this request is far too vague to research, ask a brief clarifying question.
2. Otherwise, use Google Search grounding to find current, reliable sources and produce a thorough, structured academic response covering:
   - **Direct Summary**
   - **Key Facts & Background**
   - **Important Dates & Timeline** (where relevant)
   - **Scholarly Perspectives & Debates** (separating verified facts from interpretation; for religion, cite primary texts accurately and note differences between schools of thought; for history, note primary/secondary sources and historian debates)
   - **Limitations & Gaps in the Evidence** (if grounding returns no sources for any claim, explicitly state that the claim is unverified).`,
          },
        ],
      },
    ];

    sendEvent({ type: 'status', step: 'Reading results' });

    // Call Gemini with Google Search grounding enabled, wrapped in single-retry handler
    const responseStream = await withRetryOnce(
      () =>
        getGenAI().models.generateContentStream({
          model: 'gemini-3.8-flash',
          contents,
          config: {
            systemInstruction: RESEARCH_SYSTEM_INSTRUCTION,
            tools: [{ googleSearch: {} }],
            temperature: 0.5,
          },
        }),
      'research_stream'
    );

    sendEvent({ type: 'status', step: 'Writing summary' });

    let fullAnswerText = '';
    const rawGroundingChunks: any[] = [];

    for await (const chunk of responseStream) {
      const text = chunk.text;
      if (text) {
        fullAnswerText += text;
        sendEvent({ type: 'text', delta: text });
      }

      // Extract grounding chunks returned by Google Search grounding
      const candidateChunks =
        chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (Array.isArray(candidateChunks)) {
        rawGroundingChunks.push(...candidateChunks);
      }
    }

    // Deduplicate grounded web sources
    const groundedSources = extractGroundingSources(rawGroundingChunks);

    // Determine whether a PDF can be offered (true for substantive research answers)
    const canOfferPdf = fullAnswerText.trim().length > 220;

    // Persist user message and assistant response + grounded sources to the database
    const userMsgRecord: StoredMessage = {
      id: userMessageId || `user-${Date.now()}`,
      projectId: targetProjectId,
      role: 'user',
      content: trimmedQuery,
      createdAt: now.toISOString(),
      timestamp: Date.now(),
      field: detectedField,
    };

    const asstMsgRecord: StoredMessage = {
      id: assistantMessageId || `asst-${Date.now() + 1}`,
      projectId: targetProjectId,
      role: 'assistant',
      content: fullAnswerText,
      createdAt: new Date().toISOString(),
      timestamp: Date.now() + 1,
      field: detectedField,
      canOfferPdf,
      sources: groundedSources,
      pdfOfferState: canOfferPdf ? 'offered' : undefined,
    };

    // If historyOverride was used (e.g. regenerate), sync messages cleanly
    if (
      Array.isArray(history) &&
      history.length < projectRecord.messages.length
    ) {
      projectRecord.messages = projectRecord.messages.slice(0, history.length);
    }

    projectRecord.messages.push(userMsgRecord, asstMsgRecord);
    projectRecord.updatedAt = Date.now();
    projectRecord.dateLabel = formatShortDate(new Date());
    saveDatabase();

    sendEvent({
      type: 'sources',
      projectId: targetProjectId,
      field: detectedField,
      canOfferPdf,
      sources: groundedSources,
    });

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error: any) {
    logSafeError('POST /api/research', error);
    const userFacingMessage = isRateLimitError(error)
      ? 'The research engine has reached its rate limit. Please wait a moment and try again.'
      : error?.message ||
        'The research engine encountered a temporary issue. Please try again.';

    sendEvent({
      type: 'error',
      error: userFacingMessage,
    });
    res.write('data: [DONE]\n\n');
    res.end();
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, watch: null },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Research Assistant server listening at http://0.0.0.0:${PORT}`);
  });
}

startServer();
