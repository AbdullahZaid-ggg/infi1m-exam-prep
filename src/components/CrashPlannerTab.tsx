import React, { useEffect, useState } from 'react';
import { BookOpen, Bot, CheckSquare, Clock, Eye, Play, Square } from 'lucide-react';
import { CRASH_48H_SCHEDULE } from '../data/crashSchedule';
import { type LexiconEntry } from '../data/hebrewArabicLexicon';
import { type UiLang } from '../data/uiStrings';
import { MathText } from './MathText';

interface Props {
  lang: UiLang;
  onSelectWord: (word: string, entry: LexiconEntry | null, prefix?: string) => void;
  onJumpToLecture: (lectureNumber: number) => void;
  onAskAi?: (prompt: string) => void;
}

const STORAGE_KEY = 'infi1m_48h_completed_blocks';

export const CrashPlannerTab: React.FC<Props> = ({ lang, onSelectWord, onJumpToLecture, onAskAi }) => {
  const [completed, setCompleted] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [dayFilter, setDayFilter] = useState<'all' | 'day1' | 'day2'>('all');
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      // ignore
    }
  }, [completed]);

  const toggleBlock = (id: string) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const doneCount = CRASH_48H_SCHEDULE.filter((b) => completed[b.id]).length;
  const pct = Math.round((doneCount / CRASH_48H_SCHEDULE.length) * 100);

  const visibleBlocks = CRASH_48H_SCHEDULE.filter((b) => {
    if (dayFilter === 'day1') return b.day.startsWith('Day 1');
    if (dayFilter === 'day2') return b.day.startsWith('Day 2');
    return true;
  });

  return (
    <div dir="rtl" className="mx-auto max-w-5xl space-y-6">
      {/* Clean Progress Header */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-arabic flex items-center gap-2 text-lg font-bold text-white">
              <Clock className="h-5 w-5 text-cyan-400" />
              {lang === 'he'
                ? 'תוכנית 48 שעות למבחן + תרגול גליונות HW1–HW5'
                : 'خطة الـ 48 ساعة للامتحان + تدريب وظائف HW1–HW5'}
            </h2>
            <p className="font-arabic mt-1 text-xs text-slate-400">
              {lang === 'he'
                ? '12 יחידות ממוקדות לפי הרצאות ד״ר צנזור (01–17) וסיכום 2015.'
                : '12 وحدة مركّزة مرتّبة حسب محاضرات د. تسينزور (01–17) وملخص 2015.'}
            </p>
          </div>
          <div className="text-left">
            <div className="text-2xl font-extrabold text-cyan-300">{pct}%</div>
            <div className="font-arabic text-xs text-slate-400">
              {doneCount} / {CRASH_48H_SCHEDULE.length} {lang === 'he' ? 'הושלמו' : 'مكتملة'}
            </div>
          </div>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-l from-cyan-500 to-emerald-400 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Clean Day Filter */}
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { id: 'all' as const, ar: 'كل الوحدات (12)', he: 'כל היחידות (12)' },
            { id: 'day1' as const, ar: 'اليوم الأول (ساعات 0–24)', he: 'יום 1 (שעות 0–24)' },
            { id: 'day2' as const, ar: 'اليوم الثاني (ساعات 24–48)', he: 'יום 2 (שעות 24–48)' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setDayFilter(f.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                dayFilter === f.id
                  ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/50'
                  : 'bg-slate-800/70 text-slate-400 hover:text-slate-200'
              }`}
            >
              {lang === 'he' ? f.he : f.ar}
            </button>
          ))}
        </div>
      </div>

      {/* Blocks Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {visibleBlocks.map((blk) => {
          const isDone = Boolean(completed[blk.id]);
          const hintShown = Boolean(revealedHints[blk.id]);

          return (
            <div
              key={blk.id}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                isDone
                  ? 'border-emerald-500/40 bg-emerald-950/15'
                  : 'border-slate-800 bg-slate-900/70'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-xs font-bold text-cyan-300">
                      {blk.hoursLabel}
                    </span>
                    <h3 className="font-hebrew mt-2 text-base font-bold text-white">
                      <MathText text={blk.titleHe} onSelectWord={onSelectWord} />
                    </h3>
                  </div>

                  <button
                    onClick={() => toggleBlock(blk.id)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      isDone
                        ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                        : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-cyan-500/50'
                    }`}
                  >
                    {isDone ? <CheckSquare className="h-4 w-4" /> : <Square className="h-4 w-4" />}
                    {isDone ? (lang === 'he' ? 'בוצע' : 'تم') : (lang === 'he' ? 'סמן כבוצע' : 'أتممت')}
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="flex items-center gap-1 rounded-md bg-slate-800/90 px-2.5 py-1 text-slate-300">
                    <BookOpen className="h-3.5 w-3.5 text-amber-400" />
                    {blk.summaryPdfSection}
                  </span>
                  <span className="rounded-md bg-slate-800/90 px-2.5 py-1 text-emerald-300">
                    {blk.hwRef}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {blk.lectureNumbers.map((num) => (
                    <button
                      key={num}
                      onClick={() => onJumpToLecture(num)}
                      className="flex items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs text-cyan-300 hover:bg-cyan-500/20"
                    >
                      <Play className="h-3 w-3" />
                      {lang === 'he' ? `הרצאה ${String(num).padStart(2, '0')}` : `محاضرة ${String(num).padStart(2, '0')}`}
                    </button>
                  ))}
                </div>

                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  {blk.highYieldTopics.map((topic, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-cyan-400">•</span>
                      <MathText text={topic} dir="rtl" onSelectWord={onSelectWord} />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 text-sm text-slate-100">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-arabic text-xs font-bold text-amber-400">
                    {lang === 'he' ? 'תרגיל מבחן מהיר' : 'تمرين امتحان سريع'}
                  </span>
                  <div className="flex items-center gap-3">
                    {onAskAi && (
                      <button
                        onClick={() =>
                          onAskAi(
                            `اشرح لي هذه الوحدة (${blk.titleHe}) وساعدني في حل هذا التمرين خطوة بخطوة بدون تلقين: ${blk.drillPromptHe}`
                          )
                        }
                        className="font-arabic flex items-center gap-1 text-xs text-emerald-300 hover:underline"
                      >
                        <Bot className="h-3.5 w-3.5" />
                        {lang === 'he' ? 'עזרה מ-AI' : 'اسأل AI'}
                      </button>
                    )}
                    <button
                      onClick={() =>
                        setRevealedHints((prev) => ({ ...prev, [blk.id]: !prev[blk.id] }))
                      }
                      className="flex items-center gap-1 text-xs text-cyan-300 hover:underline"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {hintShown
                        ? (lang === 'he' ? 'הסתר רמז' : 'إخفاء الحل')
                        : (lang === 'he' ? 'הצג רעיון לפתרון' : 'عرض فكرة الحل')}
                    </button>
                  </div>
                </div>
                <MathText text={blk.drillPromptHe} onSelectWord={onSelectWord} />
                {hintShown && (
                  <div className="mt-2.5 border-t border-slate-800 pt-2.5 text-xs text-emerald-300">
                    <MathText text={blk.drillSolutionHint} onSelectWord={onSelectWord} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
