import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { google } from 'googleapis';
import { createRequire } from 'node:module';
import { COURSE_DRIVE_CONFIG } from './courseConfig.js';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = path.join(__dirname, '..', '.cache');
const TOKEN_FILE = path.join(CACHE_DIR, 'oauth_tokens.json');
const INDEX_FILE = path.join(CACHE_DIR, 'drive_index.json');

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

export function getOAuthClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:4100/api/auth/google/callback';

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

export function loadSavedTokens() {
  try {
    if (fs.existsSync(TOKEN_FILE)) {
      return JSON.parse(fs.readFileSync(TOKEN_FILE, 'utf-8'));
    }
  } catch {
    // ignore corrupt token cache
  }
  return null;
}

export function saveTokens(tokens) {
  ensureCacheDir();
  fs.writeFileSync(TOKEN_FILE, JSON.stringify(tokens, null, 2), 'utf-8');
}

export function clearTokens() {
  if (fs.existsSync(TOKEN_FILE)) {
    fs.unlinkSync(TOKEN_FILE);
  }
}

export function getAuthenticatedDriveClient() {
  const tokens = loadSavedTokens();
  if (!tokens) return null;
  const oauth2Client = getOAuthClient();
  oauth2Client.setCredentials(tokens);

  oauth2Client.on('tokens', (newTokens) => {
    const merged = { ...tokens, ...newTokens };
    saveTokens(merged);
  });

  return google.drive({ version: 'v3', auth: oauth2Client });
}

export function loadDriveIndex() {
  try {
    if (fs.existsSync(INDEX_FILE)) {
      return JSON.parse(fs.readFileSync(INDEX_FILE, 'utf-8'));
    }
  } catch {
    // ignore
  }
  return { syncedAt: null, files: [] };
}

function saveDriveIndex(indexData) {
  ensureCacheDir();
  fs.writeFileSync(INDEX_FILE, JSON.stringify(indexData, null, 2), 'utf-8');
}

async function listFolderRecursive(drive, folderId, folderPath = '') {
  const results = [];
  let pageToken = undefined;

  do {
    const res = await drive.files.list({
      q: `'${folderId}' in parents and trashed = false`,
      fields: 'nextPageToken, files(id, name, mimeType, size, modifiedTime, webViewLink)',
      pageSize: 100,
      pageToken,
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
    });

    const files = res.data.files || [];
    for (const file of files) {
      const currentPath = folderPath ? `${folderPath}/${file.name}` : file.name;
      if (file.mimeType === 'application/vnd.google-apps.folder') {
        const subFiles = await listFolderRecursive(drive, file.id, currentPath);
        results.push(...subFiles);
      } else {
        results.push({
          ...file,
          folderPath: folderPath || COURSE_DRIVE_CONFIG.mainFolderName,
          fullPath: currentPath,
        });
      }
    }
    pageToken = res.data.nextPageToken;
  } while (pageToken);

  return results;
}

async function fetchAndParsePdf(drive, fileId) {
  const response = await drive.files.get(
    { fileId, alt: 'media', supportsAllDrives: true },
    { responseType: 'arraybuffer' }
  );
  const buffer = Buffer.from(response.data);
  const parsed = await pdfParse(buffer);
  return {
    numpages: parsed.numpages || 0,
    text: parsed.text || '',
  };
}

export async function syncCourseDrive() {
  const drive = getAuthenticatedDriveClient();
  if (!drive) {
    throw new Error('Not authenticated with Google Drive. Please sign in first.');
  }

  const discoveredMap = new Map();

  // 1. Crawl main course folder & subfolders (including מצגות הרצאות 09-17)
  try {
    const mainFiles = await listFolderRecursive(
      drive,
      COURSE_DRIVE_CONFIG.mainFolderId,
      COURSE_DRIVE_CONFIG.mainFolderName
    );
    for (const f of mainFiles) {
      discoveredMap.set(f.id, f);
    }
  } catch (err) {
    console.warn('Warning listing main folder:', err.message);
  }

  // 2. Explicitly ensure slides folder is crawled if outside or shared separately
  try {
    const slideFiles = await listFolderRecursive(
      drive,
      COURSE_DRIVE_CONFIG.slidesFolderId,
      COURSE_DRIVE_CONFIG.slidesFolderName
    );
    for (const f of slideFiles) {
      if (!discoveredMap.has(f.id)) {
        discoveredMap.set(f.id, f);
      }
    }
  } catch (err) {
    console.warn('Warning listing slides folder:', err.message);
  }

  // 3. Ensure all pinned files (סיכום 2015, HW1-HW5) are included
  for (const pinned of COURSE_DRIVE_CONFIG.pinnedFiles) {
    if (!discoveredMap.has(pinned.id)) {
      try {
        const meta = await drive.files.get({
          fileId: pinned.id,
          fields: 'id, name, mimeType, size, modifiedTime, webViewLink',
          supportsAllDrives: true,
        });
        discoveredMap.set(pinned.id, {
          ...meta.data,
          folderPath: 'Pinned Course Resource',
          fullPath: meta.data.name || pinned.name,
          category: pinned.category,
        });
      } catch (err) {
        console.warn(`Warning fetching pinned file ${pinned.id}:`, err.message);
      }
    }
  }

  const existingIndex = loadDriveIndex();
  const existingById = new Map(existingIndex.files.map((f) => [f.id, f]));
  const indexedFiles = [];

  for (const file of discoveredMap.values()) {
    const isPdf =
      file.mimeType === 'application/pdf' ||
      (file.name && file.name.toLowerCase().endsWith('.pdf'));

    const prev = existingById.get(file.id);
    if (prev && prev.modifiedTime === file.modifiedTime && prev.text) {
      indexedFiles.push({
        ...prev,
        folderPath: file.folderPath,
        fullPath: file.fullPath,
      });
      continue;
    }

    let text = '';
    let numpages = 0;
    let parseError = null;

    if (isPdf) {
      try {
        const parsed = await fetchAndParsePdf(drive, file.id);
        text = parsed.text;
        numpages = parsed.numpages;
      } catch (err) {
        parseError = err.message;
      }
    }

    indexedFiles.push({
      id: file.id,
      name: file.name,
      mimeType: file.mimeType,
      size: file.size || null,
      modifiedTime: file.modifiedTime || null,
      webViewLink: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
      folderPath: file.folderPath,
      fullPath: file.fullPath,
      isPdf,
      numpages,
      text,
      parseError,
    });
  }

  const indexData = {
    syncedAt: new Date().toISOString(),
    files: indexedFiles,
  };
  saveDriveIndex(indexData);
  return indexData;
}
