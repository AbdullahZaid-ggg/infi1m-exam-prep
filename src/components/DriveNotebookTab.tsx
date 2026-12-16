import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  ExternalLink,
  FileText,
  FolderOpen,
  KeyRound,
  Loader2,
  NotebookPen,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { type LexiconEntry } from '../data/hebrewArabicLexicon';
import { MathText } from './MathText';

interface ConfigStatus {
  hasOAuthCredentials: boolean;
  isGoogleConnected: boolean;
  hasYoutubeApiKey: boolean;
  redirectUri: string;
  indexedDriveFilesCount: number;
  lastDriveSync: string | null;
  cachedTranscriptsCount: number;
  courseConfig: {
    mainFolderId: string;
    mainFolderName: string;
    slidesFolderId: string;
    slidesFolderName: string;
    notebookLmUrl: string;
    pinnedFiles: {
      id: string;
      name: string;
      category: string;
      label: string;
      url: string;
    }[];
  };
}

interface DriveFileMeta {
  id: string;
  name: string;
  folderPath: string;
  webViewLink: string;
  isPdf: boolean;
  numpages: number;
  hasText: boolean;
  textLength: number;
  parseError?: string | null;
}

interface NotebookNote {
  id: string;
  title: string;
  category: string;
  lectureRef: string;
  content: string;
  createdAt: string;
}

interface Props {
  onSelectWord: (word: string, entry: LexiconEntry | null, prefix?: string) => void;
}

export const DriveNotebookTab: React.FC<Props> = ({ onSelectWord }) => {
  const [status, setStatus] = useState<ConfigStatus | null>(null);
  const [driveFiles, setDriveFiles] = useState<DriveFileMeta[]>([]);
  const [selectedFileText, setSelectedFileText] = useState<{ name: string; text: string; url: string } | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  // .env setup form
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [ytKey, setYtKey] = useState('');
  const [savingEnv, setSavingEnv] = useState(false);

  // NotebookLM Importer
  const [notes, setNotes] = useState<NotebookNote[]>([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteCategory, setNoteCategory] = useState('Study Guide');
  const [noteLectureRef, setNoteLectureRef] = useState('');
  const [noteContent, setNoteContent] = useState('');

  // Unified search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);

  const loadAll = async () => {
    try {
      const [cfgRes, drvRes, nlmRes] = await Promise.all([
        fetch('/api/config/status'),
        fetch('/api/drive/status'),
        fetch('/api/notebooklm/notes'),
      ]);
      if (cfgRes.ok) setStatus(await cfgRes.json());
      if (drvRes.ok) {
        const d = await drvRes.json();
        setDriveFiles(d.files || []);
      }
      if (nlmRes.ok) {
        const n = await nlmRes.json();
        setNotes(n.notes || []);
      }
    } catch {
      // backend starting
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveEnv = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEnv(true);
    setSyncMsg(null);
    try {
      const res = await fetch('/api/config/env', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          googleClientId: clientId,
          googleClientSecret: clientSecret,
          youtubeApiKey: ytKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save .env');
      setSyncMsg(data.message);
      await loadAll();
    } catch (err: any) {
      setSyncMsg(err.message);
    } finally {
      setSavingEnv(false);
    }
  };

  const handleSyncDrive = async () => {
    setSyncing(true);
    setSyncMsg(null);
    try {
      const res = await fetch('/api/drive/sync', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sync failed');
      setSyncMsg(`Synced ${data.totalFiles} files (${data.pdfCount} PDFs parsed & indexed).`);
      await loadAll();
    } catch (err: any) {
      setSyncMsg(`Sync error: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  const handleOpenFile = async (fileId: string) => {
    const res = await fetch(`/api/drive/file/${fileId}`);
    if (!res.ok) return;
    const data = await res.json();
    setSelectedFileText({
      name: data.name,
      text: data.text || '(No extracted text available)',
      url: data.webViewLink,
    });
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    const res = await fetch('/api/notebooklm/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: noteTitle,
        category: noteCategory,
        lectureRef: noteLectureRef,
        content: noteContent,
      }),
    });
    if (res.ok) {
      setNoteTitle('');
      setNoteLectureRef('');
      setNoteContent('');
      await loadAll();
    }
  };

  const handleDeleteNote = async (id: string) => {
    await fetch(`/api/notebooklm/notes/${id}`, { method: 'DELETE' });
    await loadAll();
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery.trim())}`);
    if (res.ok) {
      setSearchResults(await res.json());
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Row: Google Drive OAuth & .env Config */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Cloud className="h-5 w-5 text-cyan-400" />
              Google Drive API (`drive.readonly`)
            </h2>
            {status?.isGoogleConnected ? (
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> Connected
              </span>
            ) : (
              <span className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
                Not Connected
              </span>
            )}
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Strictly reads your pre-configured Technion course Drive folders (`אינפי 1מ&apos; - 104031`, `מצגות הרצאות 09-17`, `סיכום - 2015`, `HW1–HW5`) via OAuth 2.0. Zero local PC scanning.
          </p>

          {!status?.hasOAuthCredentials && (
            <form onSubmit={handleSaveEnv} className="mt-4 space-y-2.5 rounded-lg border border-amber-500/30 bg-slate-950/80 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <KeyRound className="h-4 w-4" />
                Configure `.env` OAuth Credentials
              </div>
              <p className="text-[11px] text-slate-400">
                Authorized Redirect URI: <code className="text-cyan-300">{status?.redirectUri || 'http://localhost:4100/api/auth/google/callback'}</code>
              </p>
              <input
                type="text"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                placeholder="GOOGLE_CLIENT_ID"
                className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                required
              />
              <input
                type="password"
                value={clientSecret}
                onChange={(e) => setClientSecret(e.target.value)}
                placeholder="GOOGLE_CLIENT_SECRET"
                className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
                required
              />
              <input
                type="text"
                value={ytKey}
                onChange={(e) => setYtKey(e.target.value)}
                placeholder="YOUTUBE_API_KEY (optional)"
                className="w-full rounded border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white"
              />
              <button
                type="submit"
                disabled={savingEnv}
                className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-500"
              >
                {savingEnv ? 'Saving...' : 'Save to .env'}
              </button>
            </form>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {status?.hasOAuthCredentials && !status?.isGoogleConnected && (
              <a
                href="/api/auth/google"
                className="flex items-center gap-1.5 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500"
              >
                Connect Google Drive (OAuth 2.0)
              </a>
            )}
            <button
              onClick={handleSyncDrive}
              disabled={!status?.isGoogleConnected || syncing}
              className="flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 disabled:opacity-40"
            >
              {syncing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
              Fetch &amp; Index All Course PDFs
            </button>
            {status?.isGoogleConnected && (
              <button
                onClick={async () => {
                  await fetch('/api/auth/logout', { method: 'POST' });
                  await loadAll();
                }}
                className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-400 hover:text-white"
              >
                Disconnect
              </button>
            )}
          </div>

          {syncMsg && (
            <div className="mt-3 rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-2.5 text-xs text-cyan-200">
              {syncMsg}
            </div>
          )}

          {/* Pre-configured Drive Targets */}
          <div className="mt-4 space-y-1.5 border-t border-slate-800 pt-3">
            <div className="text-xs font-semibold text-slate-300">Pre-Configured Drive Resources:</div>
            <div className="flex flex-wrap gap-1.5">
              <a
                href={`https://drive.google.com/drive/folders/${status?.courseConfig.mainFolderId || '1DYKk65o7VLU6fO8dYVJUNsnM9s4mp-a2'}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[11px] text-cyan-300 hover:bg-slate-700"
              >
                <FolderOpen className="h-3 w-3" /> Main Folder (104031)
              </a>
              <a
                href={`https://drive.google.com/drive/folders/${status?.courseConfig.slidesFolderId || '1y4HOqnoy8DqzxwFx6gt2y_iJtoAXhIVD'}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[11px] text-cyan-300 hover:bg-slate-700"
              >
                <FolderOpen className="h-3 w-3" /> Slides 09–17
              </a>
              {status?.courseConfig.pinnedFiles.map((pf) => (
                <a
                  key={pf.id}
                  href={pf.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[11px] text-slate-300 hover:text-white"
                >
                  <FileText className="h-3 w-3 text-amber-400" /> {pf.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* NotebookLM Workspace Bridge */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <NotebookPen className="h-5 w-5 text-emerald-400" />
              NotebookLM Workspace Bridge (אינפי 1מ&apos;)
            </h2>
            <a
              href={status?.courseConfig.notebookLmUrl || 'https://notebook.google.com/notebook/3cb28901-79ef-446f-a389-4b67bb41853c'}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 rounded-lg bg-emerald-600/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-600/30"
            >
              Open NotebookLM <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Paste any NotebookLM study guide, audio overview notes, Lecture 01 Arabic/Hebrew deep-dive, or Q&amp;A summary to merge with your Drive &amp; YouTube index.
          </p>

          <form onSubmit={handleAddNote} className="mt-3 space-y-2.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note Title (e.g. Lec 06 Audio Summary)"
                className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white sm:col-span-2"
                required
              />
              <select
                value={noteCategory}
                onChange={(e) => setNoteCategory(e.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200"
              >
                <option value="Study Guide">Study Guide</option>
                <option value="Audio Overview">Audio Overview</option>
                <option value="Q&A Summary">Q&amp;A Summary</option>
                <option value="Arabic/Hebrew Notes">Arabic/Hebrew Notes</option>
              </select>
            </div>
            <input
              type="text"
              value={noteLectureRef}
              onChange={(e) => setNoteLectureRef(e.target.value)}
              placeholder="Lecture / HW Reference (optional, e.g. Lecture 06 / HW4)"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
            />
            <textarea
              rows={3}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Paste NotebookLM briefing, study guide, or Q&A text here..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-xs text-white"
              required
            />
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              Merge into Course Index
            </button>
          </form>

          {notes.length > 0 && (
            <div className="mt-4 max-h-48 space-y-2 overflow-y-auto pr-1">
              {notes.map((n) => (
                <div key={n.id} className="rounded-lg border border-slate-800 bg-slate-950/70 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-emerald-300">
                      {n.title} <span className="text-slate-500">({n.category})</span>
                    </span>
                    <button
                      onClick={() => handleDeleteNote(n.id)}
                      className="text-slate-500 hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div dir="auto" className="mt-1 whitespace-pre-line text-xs text-slate-300">
                    <MathText text={n.content} dir="auto" onSelectWord={onSelectWord} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Unified Cross-Source Search */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-5">
        <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search across all Drive PDFs (סיכום 2015, HW1–HW5), YouTube transcripts, and NotebookLM notes..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pl-9 pr-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-cyan-600 px-5 py-2 text-sm font-semibold text-white hover:bg-cyan-500"
          >
            Search All Sources
          </button>
        </form>

        {searchResults && (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-xs font-bold text-amber-300">
                Drive PDFs ({searchResults.driveMatches?.length || 0})
              </div>
              <div className="mt-2 space-y-2 text-xs">
                {searchResults.driveMatches?.map((m: any) => (
                  <div key={m.id} className="rounded bg-slate-900 p-2">
                    <button
                      onClick={() => handleOpenFile(m.id)}
                      className="font-semibold text-cyan-300 hover:underline"
                    >
                      {m.name}
                    </button>
                    <p className="mt-1 text-slate-400">...{m.snippet}...</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-xs font-bold text-cyan-300">
                YouTube Transcripts ({searchResults.youtubeMatches?.length || 0})
              </div>
              <div className="mt-2 space-y-2 text-xs">
                {searchResults.youtubeMatches?.map((m: any, idx: number) => (
                  <div key={idx} className="rounded bg-slate-900 p-2">
                    <div className="font-semibold text-cyan-300">
                      Lec {m.lectureNumber} @ {Math.floor(m.offsetSec / 60)}:{String(m.offsetSec % 60).padStart(2, '0')}
                    </div>
                    <p dir="rtl" className="mt-1 text-slate-300">{m.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <div className="text-xs font-bold text-emerald-300">
                NotebookLM Notes ({searchResults.notebookMatches?.length || 0})
              </div>
              <div className="mt-2 space-y-2 text-xs">
                {searchResults.notebookMatches?.map((m: any) => (
                  <div key={m.id} className="rounded bg-slate-900 p-2">
                    <div className="font-semibold text-emerald-300">{m.title}</div>
                    <p className="mt-1 text-slate-400">{m.snippet}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Indexed Drive Files Browser */}
      {driveFiles.length > 0 && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-5">
            <h3 className="text-sm font-bold text-white">
              Indexed Drive Files ({driveFiles.length})
            </h3>
            <div className="mt-3 max-h-80 space-y-1.5 overflow-y-auto pr-1">
              {driveFiles.map((f) => (
                <button
                  key={f.id}
                  onClick={() => handleOpenFile(f.id)}
                  className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 text-left text-xs hover:border-cyan-500/40"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-slate-200">{f.name}</div>
                    <div className="truncate text-[10px] text-slate-500">{f.folderPath}</div>
                  </div>
                  {f.hasText && (
                    <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                      {f.numpages}p
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/75 p-4 lg:col-span-7">
            {selectedFileText ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-cyan-300">{selectedFileText.name}</h3>
                  <a
                    href={selectedFileText.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 text-xs text-slate-300 hover:text-white"
                  >
                    Open PDF in Drive <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
                <pre
                  dir="auto"
                  className="mt-3 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-lg bg-slate-950 p-3 text-xs text-slate-200"
                >
                  {selectedFileText.text.slice(0, 15000)}
                </pre>
              </>
            ) : (
              <div className="flex h-48 items-center justify-center text-xs text-slate-500">
                Select any indexed Drive PDF on the left to inspect its extracted text.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
