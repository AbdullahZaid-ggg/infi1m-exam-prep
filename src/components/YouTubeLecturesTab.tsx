import React, { useEffect, useRef, useState } from 'react';
import { Captions, ExternalLink, Loader2, RefreshCw, Search, Sparkles } from 'lucide-react';
import { type LexiconEntry } from '../data/hebrewArabicLexicon';
import { MathText } from './MathText';

interface LectureItem {
  number: number;
  titleHe: string;
  topicEn: string;
  videoId: string;
  url?: string;
  core48h: boolean;
  hasTranscript?: boolean;
  segmentCount?: number;
}

interface TranscriptSegment {
  text: string;
  offsetSec: number;
  durationSec: number;
}

interface Props {
  initialLectureNumber?: number | null;
  onSelectWord: (word: string, entry: LexiconEntry | null, prefix?: string) => void;
  onAskAiAboutLecture?: (lectureNumber: number, titleHe: string) => void;
}

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const YouTubeLecturesTab: React.FC<Props> = ({
  initialLectureNumber,
  onSelectWord,
  onAskAiAboutLecture,
}) => {
  const [lectures, setLectures] = useState<LectureItem[]>([]);
  const [filterMode, setFilterMode] = useState<'all' | 'core'>('all');
  const [selectedLecture, setSelectedLecture] = useState<LectureItem | null>(null);
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [transcriptError, setTranscriptError] = useState<string | null>(null);
  const [loadingTranscript, setLoadingTranscript] = useState(false);
  const [indexingAll, setIndexingAll] = useState(false);
  const [transcriptSearch, setTranscriptSearch] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [autoFollow, setAutoFollow] = useState(true);

  const playerRef = useRef<any>(null);
  const playerContainerRef = useRef<HTMLDivElement | null>(null);
  const activeSegmentRef = useRef<HTMLDivElement | null>(null);

  const loadLectures = async () => {
    try {
      const res = await fetch('/api/youtube/lectures');
      if (!res.ok) return;
      const data = await res.json();
      const all: LectureItem[] = [...(data.coreLectures || []), ...(data.extendedLectures || [])];
      setLectures(all);
      if (!selectedLecture && all.length > 0) {
        const target =
          all.find((l) => l.number === initialLectureNumber) || all[0];
        setSelectedLecture(target);
      }
    } catch {
      // backend starting
    }
  };

  useEffect(() => {
    loadLectures();
  }, []);

  useEffect(() => {
    if (initialLectureNumber && lectures.length > 0) {
      const found = lectures.find((l) => l.number === initialLectureNumber);
      if (found) setSelectedLecture(found);
    }
  }, [initialLectureNumber, lectures]);

  // Load YouTube IFrame API once and mount/update player
  useEffect(() => {
    if (!selectedLecture?.videoId) return;

    const createPlayer = () => {
      if (!window.YT || !window.YT.Player || !playerContainerRef.current) return;
      if (playerRef.current) {
        try {
          playerRef.current.loadVideoById(selectedLecture.videoId);
          return;
        } catch {
          playerRef.current.destroy();
          playerRef.current = null;
        }
      }
      playerRef.current = new window.YT.Player(playerContainerRef.current, {
        videoId: selectedLecture.videoId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          cc_load_policy: 1,
          hl: 'iw',
        },
      });
    };

    if (window.YT && window.YT.Player) {
      createPlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        createPlayer();
      };
      if (!document.getElementById('yt-iframe-api')) {
        const tag = document.createElement('script');
        tag.id = 'yt-iframe-api';
        tag.src = 'https://www.youtube.com/iframe_api';
        document.body.appendChild(tag);
      }
    }
  }, [selectedLecture?.videoId]);

  // Poll YouTube player currentTime every 250ms for live word/caption sync
  useEffect(() => {
    const interval = setInterval(() => {
      if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
        const t = playerRef.current.getCurrentTime();
        if (typeof t === 'number' && !Number.isNaN(t)) {
          setCurrentTime(t);
        }
      }
    }, 250);
    return () => clearInterval(interval);
  }, []);

  // Fetch Hebrew transcript when lecture changes
  useEffect(() => {
    if (!selectedLecture?.videoId) {
      setSegments([]);
      setTranscriptError(null);
      return;
    }

    let cancelled = false;
    setLoadingTranscript(true);
    setTranscriptError(null);
    setCurrentTime(0);

    fetch(`/api/youtube/transcript/${selectedLecture.videoId}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setSegments(data.segments || []);
        setTranscriptError(data.error || null);
      })
      .catch((err) => {
        if (!cancelled) setTranscriptError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoadingTranscript(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedLecture?.videoId]);

  // Find currently active segment index based on currentTime
  let activeSegIdx = -1;
  for (let i = 0; i < segments.length; i++) {
    if (segments[i].offsetSec <= currentTime + 0.4) {
      activeSegIdx = i;
    } else {
      break;
    }
  }

  // Auto-scroll active transcript line into view
  useEffect(() => {
    if (autoFollow && activeSegmentRef.current) {
      activeSegmentRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [activeSegIdx, autoFollow]);

  const seekTo = (sec: number) => {
    setCurrentTime(sec);
    if (playerRef.current && typeof playerRef.current.seekTo === 'function') {
      playerRef.current.seekTo(sec, true);
      playerRef.current.playVideo?.();
    }
  };

  const handleIndexAll = async () => {
    setIndexingAll(true);
    try {
      await fetch('/api/youtube/index-all', { method: 'POST' });
      await loadLectures();
    } finally {
      setIndexingAll(false);
    }
  };

  const visibleLectures =
    filterMode === 'core' ? lectures.filter((l) => l.core48h) : lectures;

  const filteredSegments = transcriptSearch.trim()
    ? segments.filter((s) => s.text.toLowerCase().includes(transcriptSearch.trim().toLowerCase()))
    : segments;

  return (
    <div dir="rtl" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Column: All 56 Lectures */}
      <div className="space-y-3 lg:col-span-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-arabic text-sm font-bold text-cyan-300">
              محاضرات د. تسينزور ({lectures.length} محاضرة)
            </h2>
            <button
              onClick={handleIndexAll}
              disabled={indexingAll}
              className="font-arabic flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 hover:bg-cyan-500/20 disabled:opacity-50"
            >
              {indexingAll ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <RefreshCw className="h-3 w-3" />
              )}
              فهرسة النصوص
            </button>
          </div>

          <div className="mt-2.5 flex gap-1.5 text-xs">
            <button
              onClick={() => setFilterMode('all')}
              className={`font-arabic rounded-lg px-2.5 py-1 font-semibold ${
                filterMode === 'all'
                  ? 'bg-cyan-500/20 text-cyan-200'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              كل المحاضرات (01–56)
            </button>
            <button
              onClick={() => setFilterMode('core')}
              className={`font-arabic rounded-lg px-2.5 py-1 font-semibold ${
                filterMode === 'core'
                  ? 'bg-cyan-500/20 text-cyan-200'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              أساس 48 ساعة (01–17)
            </button>
          </div>

          <div className="mt-3 max-h-[540px] space-y-2 overflow-y-auto pl-1">
            {visibleLectures.map((lec) => {
              const active = selectedLecture?.number === lec.number;
              return (
                <button
                  key={lec.number}
                  onClick={() => setSelectedLecture(lec)}
                  className={`w-full rounded-xl border p-2.5 text-right transition ${
                    active
                      ? 'border-cyan-500/60 bg-cyan-500/10 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-arabic text-xs font-bold text-cyan-400">
                      محاضرة {String(lec.number).padStart(2, '0')}
                    </span>
                    {lec.hasTranscript && (
                      <span className="flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">
                        <Captions className="h-3 w-3" /> {lec.segmentCount}
                      </span>
                    )}
                  </div>
                  <div className="font-hebrew mt-1 text-sm font-semibold text-slate-100">
                    {lec.titleHe}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Column: Live Synced YouTube Player + Auto-Following Transcript */}
      <div className="space-y-4 lg:col-span-8">
        {selectedLecture && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-arabic text-xs font-bold text-cyan-400">
                  محاضرة {String(selectedLecture.number).padStart(2, '0')} · {selectedLecture.topicEn}
                </span>
                <h3 className="font-hebrew text-lg font-bold text-white">
                  {selectedLecture.titleHe}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {onAskAiAboutLecture && (
                  <button
                    onClick={() =>
                      onAskAiAboutLecture(selectedLecture.number, selectedLecture.titleHe)
                    }
                    className="font-arabic flex items-center gap-1 rounded-lg bg-emerald-600/25 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-600/40"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    اسأل المساعد الذكي عن المحاضرة
                  </button>
                )}
                {selectedLecture.url && (
                  <a
                    href={selectedLecture.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-arabic flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-200 hover:border-cyan-500/50"
                  >
                    YouTube <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>

            <div className="mt-3 aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-black">
              <div ref={playerContainerRef} className="h-full w-full" />
            </div>
          </div>
        )}

        {/* Live Auto-Following Transcript Panel */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h4 className="font-arabic flex items-center gap-2 text-sm font-bold text-white">
                <Captions className="h-4 w-4 text-cyan-400" />
                متابعة النص العبري مع الفيديو (اضغط على أي كلمة للترجمة)
              </h4>
              <button
                onClick={() => setAutoFollow((v) => !v)}
                className={`font-arabic rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                  autoFollow
                    ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {autoFollow ? 'تتبع تلقائي: شغّال' : 'تتبع تلقائي: متوقف'}
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute right-2.5 top-2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={transcriptSearch}
                onChange={(e) => setTranscriptSearch(e.target.value)}
                placeholder="ابحث داخل المحاضرة..."
                className="rounded-lg border border-slate-700 bg-slate-950 py-1 pl-3 pr-8 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          {loadingTranscript && (
            <div className="font-arabic flex items-center gap-2 py-8 text-sm text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
              جاري جلب النص العبري للمحاضرة...
            </div>
          )}

          {!loadingTranscript && transcriptError && (
            <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              {transcriptError}
            </div>
          )}

          {!loadingTranscript && filteredSegments.length > 0 && (
            <div className="mt-3 max-h-80 space-y-1.5 overflow-y-auto pl-1">
              {filteredSegments.map((seg, idx) => {
                const isActive =
                  !transcriptSearch.trim() && idx === activeSegIdx;
                return (
                  <div
                    key={idx}
                    ref={isActive ? activeSegmentRef : null}
                    className={`flex items-start gap-3 rounded-xl border p-2.5 transition ${
                      isActive
                        ? 'border-cyan-400/70 bg-cyan-500/15 shadow-sm shadow-cyan-500/10'
                        : 'border-slate-800/80 bg-slate-950/60 hover:border-cyan-500/30'
                    }`}
                  >
                    <button
                      onClick={() => seekTo(seg.offsetSec)}
                      className={`shrink-0 rounded px-2 py-0.5 font-mono-code text-xs font-semibold ${
                        isActive
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/30'
                      }`}
                    >
                      {formatTime(seg.offsetSec)}
                    </button>
                    <div
                      className={`flex-1 text-right text-sm ${
                        isActive ? 'font-semibold text-white' : 'text-slate-200'
                      }`}
                    >
                      <MathText text={seg.text} onSelectWord={onSelectWord} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
