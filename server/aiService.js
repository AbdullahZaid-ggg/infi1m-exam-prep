import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDriveIndex } from './driveService.js';
import { loadTranscriptCache } from './youtubeService.js';
import { YOUTUBE_LECTURES } from './courseConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CURATED_FILE = path.join(__dirname, 'data', 'curatedCourseKnowledge.json');

function loadCuratedKnowledge() {
  try {
    if (fs.existsSync(CURATED_FILE)) {
      return JSON.parse(fs.readFileSync(CURATED_FILE, 'utf-8'));
    }
  } catch {
    // ignore
  }
  return [];
}

function scoreRelevance(text, keywords) {
  if (!text) return 0;
  const lower = text.toLowerCase();
  let score = 0;
  for (const kw of keywords) {
    if (kw.length < 2) continue;
    if (lower.includes(kw)) score += 1;
  }
  return score;
}

function extractBestWindow(text, keywords, windowSize = 900) {
  if (!text) return '';
  const lower = text.toLowerCase();
  let bestIdx = 0;
  for (const kw of keywords) {
    const idx = lower.indexOf(kw);
    if (idx !== -1) {
      bestIdx = Math.max(0, idx - 200);
      break;
    }
  }
  return text.slice(bestIdx, bestIdx + windowSize).replace(/\s+/g, ' ').trim();
}

export function buildCourseContextForQuery(query, notebookNotes = [], lectureNumber = null) {
  const keywords = String(query || '')
    .toLowerCase()
    .split(/[\s,.;:?!()[\]]+/)
    .filter((w) => w.length >= 2);

  const chunks = [];

  // 0. Curated Lectures 01-17 & Sample Midterm תשפ"ז Knowledge Base
  const curated = loadCuratedKnowledge();
  const scoredCurated = curated
    .map((doc) => ({
      doc,
      score:
        scoreRelevance(doc.title + ' ' + doc.keywords.join(' ') + ' ' + doc.content, keywords) +
        (lectureNumber && doc.id.includes(String(lectureNumber).padStart(2, '0')) ? 5 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  for (const item of scoredCurated) {
    chunks.push(`### ${item.doc.title}:\n${item.doc.content}`);
  }

  // 1. Selected or relevant YouTube transcripts
  const transcriptCache = loadTranscriptCache();
  if (lectureNumber) {
    const lec = YOUTUBE_LECTURES.find((l) => l.number === Number(lectureNumber));
    if (lec && transcriptCache[lec.videoId]?.segments?.length) {
      const segText = transcriptCache[lec.videoId].segments
        .slice(0, 60)
        .map((s) => `[${Math.floor(s.offsetSec / 60)}:${String(s.offsetSec % 60).padStart(2, '0')}] ${s.text}`)
        .join(' ');
      chunks.push(`### YouTube Lecture ${lec.number} (${lec.titleHe}):\n${segText.slice(0, 2200)}`);
    }
  }

  for (const lec of YOUTUBE_LECTURES) {
    if (lectureNumber && lec.number === Number(lectureNumber)) continue;
    const rec = transcriptCache[lec.videoId];
    if (!rec?.segments?.length) continue;
    const fullText = rec.segments.map((s) => s.text).join(' ');
    const sc = scoreRelevance(fullText, keywords);
    if (sc > 0) {
      chunks.push(
        `### YouTube Lecture ${lec.number} (${lec.titleHe}):\n${extractBestWindow(fullText, keywords, 800)}`
      );
      if (chunks.length >= 4) break;
    }
  }

  // 2. Indexed Google Drive PDFs (סיכום 2015, HW1-HW5, slides)
  const driveIndex = loadDriveIndex();
  const scoredPdfs = driveIndex.files
    .filter((f) => f.text && f.text.length > 0)
    .map((f) => ({
      file: f,
      score: scoreRelevance(f.name + ' ' + f.text.slice(0, 15000), keywords),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  for (const item of scoredPdfs) {
    chunks.push(
      `### Drive PDF (${item.file.name}):\n${extractBestWindow(item.file.text, keywords, 1200)}`
    );
  }

  // 3. NotebookLM imported notes
  for (const note of notebookNotes.slice(0, 5)) {
    chunks.push(`### NotebookLM Note (${note.title} - ${note.category}):\n${note.content.slice(0, 900)}`);
  }

  if (chunks.length === 0) {
    chunks.push(
      'Course: Technion Infinitesimal Calculus 1M (אינפי 1מ׳ - 104031) by Dr. Aviv Censor. Core topics: Induction, Supremum/Infimum, ε-N Limits, Limit Arithmetic, Squeeze Theorem, Monotone Convergence, Cantor Nested Intervals, Bolzano-Weierstrass, Cauchy Sequences, Cesàro Mean (HW4), Heine-Borel, Continuity, Derivatives, Taylor, Convexity.'
    );
  }

  return chunks.join('\n\n');
}

export async function askCourseAi({ question, history = [], notebookNotes = [], lectureNumber = null }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in .env');
  }

  const courseContext = buildCourseContextForQuery(question, notebookNotes, lectureNumber);

  const systemInstruction = `You are Dr. Aviv Censor's bilingual Arabic + Hebrew exam coach for Technion "Infinitesimal Calculus 1M (אינפי 1מ' - 104031)".
Rules:
1. Explain clearly in Arabic (العربية) while keeping ALL mathematical definitions, theorem names, and proof phrasing in authentic Technion Hebrew (e.g., נגדיר, נסמן, לכל ε > 0 קיים N, מש"ל, חסום מלמטה ע"י מספר חיובי).
2. ALWAYS format ALL mathematical expressions, symbols, sequences, limits, quantifiers, and equations in clean LaTeX using $...$ for inline math (e.g., $a_n \to L$, $\forall \varepsilon > 0$, $\exists N \in \mathbb{N}$, $|a_n - L| < \varepsilon$) and $$...$$ on its own line for key proof steps and equations. NEVER leave raw math like a_n or \frac{1}{n} outside $...$ delimiters.
3. Structure your response cleanly with numbered steps and **bold** section titles so it is effortless to read and study.
3. Never spoon-feed a full solution without first explaining the intuition / why we split cases / why we bound denominators away from zero ("קשקוש בלבוש" traps).
4. Ground your answer in the provided Course Resources Context below, and cite which source (e.g. Lecture #, סיכום 2015, HW1–HW5, or NotebookLM) supports your answer.

COURSE RESOURCES CONTEXT:
${courseContext}`;

  const contents = [
    ...history.slice(-6).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    })),
    {
      role: 'user',
      parts: [{ text: question }],
    },
  ];

  const modelsToTry = ['gemini-3.5-pro', 'gemini-3.5-flash', 'gemini-3.5-flash-lite'];
  let data = null;
  let lastError = '';
  let usedModel = '';

  for (const model of modelsToTry) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: 1600,
          },
        }),
      }
    );
    const json = await response.json();
    if (response.ok) {
      data = json;
      usedModel = model;
      break;
    }
    lastError = json?.error?.message || `Gemini API error (${response.status})`;
    if (response.status !== 404 && response.status !== 403) {
      throw new Error(lastError);
    }
  }

  if (!data) {
    throw new Error(lastError || 'No available Gemini model responded.');
  }

  const reply =
    data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') ||
    'لم يتم استلام رد من النموذج.';

  return {
    reply,
    usedModel,
    usedContextSources: courseContext.split('### ').slice(1).map((s) => s.split(':')[0]),
  };
}
