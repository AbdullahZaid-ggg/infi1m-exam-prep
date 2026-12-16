import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { COURSE_DRIVE_CONFIG, YOUTUBE_LECTURES, EXTENDED_LECTURES_CATALOG } from './courseConfig.js';
import {
  getOAuthClient,
  loadSavedTokens,
  saveTokens,
  clearTokens,
  loadDriveIndex,
  syncCourseDrive,
} from './driveService.js';
import {
  loadTranscriptCache,
  fetchTranscriptForVideo,
  indexAllCoreLectures,
} from './youtubeService.js';
import { askCourseAi } from './aiService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.join(__dirname, '..');
const ENV_PATH = path.join(ROOT_DIR, '.env');
const CACHE_DIR = path.join(ROOT_DIR, '.cache');
const NOTEBOOKLM_FILE = path.join(CACHE_DIR, 'notebooklm_notes.json');

dotenv.config({ path: ENV_PATH });

const app = express();
const PORT = Number(process.env.PORT || 4100);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5175';

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function loadNotebookNotes() {
  try {
    if (fs.existsSync(NOTEBOOKLM_FILE)) {
      return JSON.parse(fs.readFileSync(NOTEBOOKLM_FILE, 'utf-8'));
    }
  } catch {
    // ignore
  }
  return [];
}

function saveNotebookNotes(notes) {
  ensureCacheDir();
  fs.writeFileSync(NOTEBOOKLM_FILE, JSON.stringify(notes, null, 2), 'utf-8');
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'infi1m-exam-prep-backend', timestamp: new Date().toISOString() });
});

app.get('/api/config/status', (_req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
  const hasOAuthCredentials =
    Boolean(clientId) &&
    Boolean(clientSecret) &&
    !clientId.includes('your_google_client_id') &&
    !clientSecret.includes('your_google_client_secret');

  const tokens = loadSavedTokens();
  const driveIndex = loadDriveIndex();
  const transcriptCache = loadTranscriptCache();

  res.json({
    hasOAuthCredentials,
    isGoogleConnected: Boolean(tokens && (tokens.access_token || tokens.refresh_token)),
    hasYoutubeApiKey: Boolean(process.env.YOUTUBE_API_KEY),
    hasGeminiApiKey: Boolean(process.env.GEMINI_API_KEY),
    redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:4100/api/auth/google/callback',
    courseConfig: COURSE_DRIVE_CONFIG,
    indexedDriveFilesCount: driveIndex.files.length,
    lastDriveSync: driveIndex.syncedAt,
    cachedTranscriptsCount: Object.keys(transcriptCache).length,
  });
});

app.post('/api/config/env', (req, res) => {
  const { googleClientId, googleClientSecret, youtubeApiKey } = req.body || {};
  if (!googleClientId || !googleClientSecret) {
    return res.status(400).json({ error: 'Both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are required.' });
  }

  const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:4100/api/auth/google/callback';
  const envContent = [
    `GOOGLE_CLIENT_ID=${googleClientId.trim()}`,
    `GOOGLE_CLIENT_SECRET=${googleClientSecret.trim()}`,
    `GOOGLE_REDIRECT_URI=${redirectUri}`,
    `YOUTUBE_API_KEY=${(youtubeApiKey || '').trim()}`,
    `PORT=${PORT}`,
    `FRONTEND_URL=${FRONTEND_URL}`,
    '',
  ].join('\n');

  fs.writeFileSync(ENV_PATH, envContent, 'utf-8');
  process.env.GOOGLE_CLIENT_ID = googleClientId.trim();
  process.env.GOOGLE_CLIENT_SECRET = googleClientSecret.trim();
  if (youtubeApiKey !== undefined) {
    process.env.YOUTUBE_API_KEY = youtubeApiKey.trim();
  }

  res.json({ ok: true, message: '.env updated successfully. You can now connect Google Drive.' });
});

app.get('/api/auth/google', (_req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
  if (!clientId || !clientSecret || clientId.includes('your_google_client_id')) {
    return res.status(400).json({
      error: 'GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be configured in .env before signing in.',
    });
  }

  const oauth2Client = getOAuthClient();
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: ['https://www.googleapis.com/auth/drive.readonly'],
  });
  res.redirect(url);
});

app.get('/api/auth/google/callback', async (req, res) => {
  const code = req.query.code;
  if (!code || typeof code !== 'string') {
    return res.redirect(`${FRONTEND_URL}/?auth=error&reason=missing_code`);
  }

  try {
    const oauth2Client = getOAuthClient();
    const { tokens } = await oauth2Client.getToken(code);
    saveTokens(tokens);
    res.redirect(`${FRONTEND_URL}/?auth=success`);
  } catch (err) {
    console.error('OAuth callback error:', err);
    res.redirect(`${FRONTEND_URL}/?auth=error&reason=${encodeURIComponent(err.message)}`);
  }
});

app.post('/api/auth/logout', (_req, res) => {
  clearTokens();
  res.json({ ok: true });
});

app.get('/api/drive/status', (_req, res) => {
  const index = loadDriveIndex();
  res.json({
    syncedAt: index.syncedAt,
    totalFiles: index.files.length,
    pdfCount: index.files.filter((f) => f.isPdf).length,
    files: index.files.map((f) => ({
      id: f.id,
      name: f.name,
      mimeType: f.mimeType,
      folderPath: f.folderPath,
      fullPath: f.fullPath,
      webViewLink: f.webViewLink,
      isPdf: f.isPdf,
      numpages: f.numpages,
      hasText: Boolean(f.text && f.text.length > 0),
      textLength: f.text ? f.text.length : 0,
      parseError: f.parseError,
    })),
  });
});

app.post('/api/drive/sync', async (_req, res) => {
  try {
    const index = await syncCourseDrive();
    res.json({
      ok: true,
      syncedAt: index.syncedAt,
      totalFiles: index.files.length,
      pdfCount: index.files.filter((f) => f.isPdf).length,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/drive/files', (_req, res) => {
  const index = loadDriveIndex();
  res.json({
    syncedAt: index.syncedAt,
    files: index.files.map(({ text, ...meta }) => ({
      ...meta,
      textPreview: text ? text.slice(0, 300) : '',
    })),
  });
});

app.get('/api/drive/file/:fileId', (req, res) => {
  const index = loadDriveIndex();
  const file = index.files.find((f) => f.id === req.params.fileId);
  if (!file) {
    return res.status(404).json({ error: 'File not found in Drive index. Run Drive Sync first.' });
  }
  res.json(file);
});

app.get('/api/youtube/lectures', (_req, res) => {
  const cache = loadTranscriptCache();
  const enrich = (lec) => ({
    ...lec,
    hasTranscript: Boolean(lec.videoId && cache[lec.videoId]?.segments?.length > 0),
    segmentCount: lec.videoId && cache[lec.videoId]?.segments ? cache[lec.videoId].segments.length : 0,
  });

  res.json({
    coreLectures: YOUTUBE_LECTURES.map(enrich),
    extendedLectures: EXTENDED_LECTURES_CATALOG.map(enrich),
  });
});

app.get('/api/youtube/transcript/:videoId', async (req, res) => {
  try {
    const record = await fetchTranscriptForVideo(req.params.videoId);
    res.json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/youtube/index-all', async (_req, res) => {
  try {
    const summary = await indexAllCoreLectures();
    res.json({ ok: true, results: summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/notebooklm/notes', (_req, res) => {
  res.json({ notes: loadNotebookNotes() });
});

app.post('/api/notebooklm/notes', (req, res) => {
  const { title, category, lectureRef, content } = req.body || {};
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }
  const notes = loadNotebookNotes();
  const newNote = {
    id: `nlm_${Date.now()}`,
    title: title.trim(),
    category: category || 'Study Guide',
    lectureRef: lectureRef || '',
    content: content.trim(),
    createdAt: new Date().toISOString(),
  };
  notes.unshift(newNote);
  saveNotebookNotes(notes);
  res.json({ ok: true, note: newNote });
});

app.delete('/api/notebooklm/notes/:id', (req, res) => {
  const notes = loadNotebookNotes();
  const filtered = notes.filter((n) => n.id !== req.params.id);
  saveNotebookNotes(filtered);
  res.json({ ok: true });
});

app.get('/api/search', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) {
    return res.json({ query: q, driveMatches: [], youtubeMatches: [], notebookMatches: [] });
  }

  const driveIndex = loadDriveIndex();
  const driveMatches = [];
  for (const f of driveIndex.files) {
    if (!f.text) continue;
    const idx = f.text.toLowerCase().indexOf(q);
    if (idx !== -1 || f.name.toLowerCase().includes(q)) {
      const start = Math.max(0, idx - 90);
      const end = Math.min(f.text.length, (idx === -1 ? 0 : idx) + 180);
      driveMatches.push({
        id: f.id,
        name: f.name,
        folderPath: f.folderPath,
        webViewLink: f.webViewLink,
        snippet: f.text.slice(start, end).replace(/\s+/g, ' '),
      });
    }
  }

  const transcriptCache = loadTranscriptCache();
  const youtubeMatches = [];
  for (const lec of YOUTUBE_LECTURES) {
    const rec = transcriptCache[lec.videoId];
    if (!rec?.segments) continue;
    for (const seg of rec.segments) {
      if (seg.text.toLowerCase().includes(q)) {
        youtubeMatches.push({
          lectureNumber: lec.number,
          titleHe: lec.titleHe,
          videoId: lec.videoId,
          offsetSec: seg.offsetSec,
          text: seg.text,
        });
        if (youtubeMatches.length >= 30) break;
      }
    }
  }

  const notes = loadNotebookNotes();
  const notebookMatches = notes
    .filter((n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q))
    .map((n) => ({
      id: n.id,
      title: n.title,
      category: n.category,
      snippet: n.content.slice(0, 200),
    }));

  res.json({ query: q, driveMatches, youtubeMatches, notebookMatches });
});

app.post('/api/ai/ask', async (req, res) => {
  try {
    const { question, history, lectureNumber } = req.body || {};
    if (!question || !String(question).trim()) {
      return res.status(400).json({ error: 'Question is required.' });
    }
    const notebookNotes = loadNotebookNotes();
    const result = await askCourseAi({
      question: String(question).trim(),
      history: Array.isArray(history) ? history : [],
      notebookNotes,
      lectureNumber: lectureNumber || null,
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`[infi1m-backend] Running on http://localhost:${PORT}`);
});
