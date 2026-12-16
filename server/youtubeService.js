import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { YoutubeTranscript } from 'youtube-transcript';
import { YOUTUBE_LECTURES } from './courseConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = path.join(__dirname, '..', '.cache');
const TRANSCRIPT_CACHE_FILE = path.join(CACHE_DIR, 'transcripts.json');

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

export function loadTranscriptCache() {
  try {
    if (fs.existsSync(TRANSCRIPT_CACHE_FILE)) {
      return JSON.parse(fs.readFileSync(TRANSCRIPT_CACHE_FILE, 'utf-8'));
    }
  } catch {
    // ignore
  }
  return {};
}

function saveTranscriptCache(cache) {
  ensureCacheDir();
  fs.writeFileSync(TRANSCRIPT_CACHE_FILE, JSON.stringify(cache, null, 2), 'utf-8');
}

export async function fetchTranscriptForVideo(videoId) {
  const cache = loadTranscriptCache();
  if (cache[videoId] && Array.isArray(cache[videoId].segments) && cache[videoId].segments.length > 0) {
    return cache[videoId];
  }

  let segments = [];
  let language = 'iw';
  let error = null;

  // Try Hebrew ('iw', 'he') then default auto-caption
  const langsToTry = ['iw', 'he', undefined];
  for (const lang of langsToTry) {
    try {
      const raw = lang
        ? await YoutubeTranscript.fetchTranscript(videoId, { lang })
        : await YoutubeTranscript.fetchTranscript(videoId);
      if (raw && raw.length > 0) {
        segments = raw.map((item) => ({
          text: item.text,
          offsetSec: Math.floor((item.offset || 0) / 1000),
          durationSec: Math.ceil((item.duration || 0) / 1000),
        }));
        language = lang || 'auto';
        error = null;
        break;
      }
    } catch (err) {
      error = err.message;
    }
  }

  // Optional YouTube Data API v3 metadata enrichment if YOUTUBE_API_KEY is configured
  let videoTitle = null;
  const ytApiKey = process.env.YOUTUBE_API_KEY;
  if (ytApiKey) {
    try {
      const metaRes = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${encodeURIComponent(videoId)}&key=${encodeURIComponent(ytApiKey)}`
      );
      if (metaRes.ok) {
        const metaJson = await metaRes.json();
        videoTitle = metaJson?.items?.[0]?.snippet?.title || null;
      }
    } catch {
      // non-fatal
    }
  }

  const record = {
    videoId,
    language,
    videoTitle,
    fetchedAt: new Date().toISOString(),
    segments,
    error: segments.length === 0 ? error || 'No transcript available for this video' : null,
  };

  if (segments.length > 0) {
    cache[videoId] = record;
    saveTranscriptCache(cache);
  }

  return record;
}

export async function indexAllCoreLectures() {
  const results = [];
  for (const lec of YOUTUBE_LECTURES) {
    const rec = await fetchTranscriptForVideo(lec.videoId);
    results.push({
      number: lec.number,
      videoId: lec.videoId,
      segmentCount: rec.segments.length,
      error: rec.error,
    });
  }
  return results;
}
