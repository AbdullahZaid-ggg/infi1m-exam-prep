import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import { CLASSIC_MISTAKES } from '../data/classicMistakes';
import { type LexiconEntry } from '../data/hebrewArabicLexicon';
import { type UiLang } from '../data/uiStrings';
import { MathText } from './MathText';

interface Props {
  lang: UiLang;
  onSelectWord: (word: string, entry: LexiconEntry | null, prefix?: string) => void;
}

export const MistakesDetectorTab: React.FC<Props> = ({ lang, onSelectWord }) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const solvedCount = CLASSIC_MISTAKES.filter((m) => {
    const picked = answers[m.id];
    return m.trapOptions.some((o) => o.id === picked && o.isCorrect);
  }).length;

  return (
    <div dir="rtl" className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5">
        <div>
          <h2 className="font-arabic flex items-center gap-2 text-lg font-bold text-rose-200">
            <ShieldAlert className="h-5 w-5 text-rose-400" />
            {lang === 'he'
              ? 'גלאי ״קשקוש בלבוש״ — טעויות נפוצות במבחן'
              : 'كاشف «קשקוש בלבוש» — الأخطاء القاتلة في الامتحان'}
          </h2>
          <p className="font-arabic mt-1 text-xs text-slate-300">
            {lang === 'he'
              ? 'זהו את מלכודות האלגברה, הלוגיקה והמונחים בעברית מתוך HW1–HW5 והרצאות 1–14.'
              : 'اكتشف فخاخ الجبر والمنطق والمصطلحات العبرية من HW1–HW5 والمحاضرات 1–14 قبل الامتحان.'}
          </p>
        </div>
        <div className="rounded-xl border border-rose-500/40 bg-slate-950/80 px-4 py-2 text-center">
          <div className="font-arabic text-xs text-slate-400">
            {lang === 'he' ? 'מלכודות שזיהיתם' : 'فخاخ تم اكتشافها'}
          </div>
          <div className="text-xl font-bold text-rose-300">
            {solvedCount} / {CLASSIC_MISTAKES.length}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {CLASSIC_MISTAKES.map((mistake) => {
          const pickedId = answers[mistake.id];
          const pickedOpt = mistake.trapOptions.find((o) => o.id === pickedId);

          return (
            <div
              key={mistake.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-cyan-300">
                    {mistake.sourceRef}
                  </span>
                  {pickedOpt?.isCorrect && (
                    <span className="font-arabic flex items-center gap-1 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      {lang === 'he' ? 'מלכודת זוהתה!' : 'تم كشف الفخ!'}
                    </span>
                  )}
                </div>

                <h3 className="font-hebrew mt-2 text-base font-bold text-rose-300">
                  <MathText text={mistake.titleHe} onSelectWord={onSelectWord} />
                </h3>

                <div className="mt-3 whitespace-pre-line rounded-xl border border-rose-500/30 bg-slate-950 p-3.5 text-sm text-slate-100">
                  <div className="font-arabic mb-1 flex items-center gap-1 text-xs font-bold text-rose-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {lang === 'he' ? 'פתרון חשוד:' : 'حلّ مشبوه:'}
                  </div>
                  <MathText text={mistake.badArgumentHe} onSelectWord={onSelectWord} />
                </div>

                <div dir="ltr" className="mt-3 text-left text-xs font-medium text-slate-200">
                  <MathText text={mistake.question} dir="ltr" onSelectWord={onSelectWord} />
                </div>

                <div className="mt-3 space-y-2">
                  {mistake.trapOptions.map((opt) => {
                    const active = pickedId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        dir="ltr"
                        onClick={() => setAnswers((prev) => ({ ...prev, [mistake.id]: opt.id }))}
                        className={`w-full rounded-xl border p-2.5 text-left text-xs transition ${
                          active
                            ? opt.isCorrect
                              ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-100'
                              : 'border-rose-500/60 bg-rose-500/15 text-rose-100'
                            : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        <MathText text={opt.label} dir="ltr" onSelectWord={onSelectWord} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {pickedOpt && (
                <div className="mt-4 space-y-2 border-t border-slate-800 pt-3">
                  {!pickedOpt.isCorrect && (
                    <div className="font-arabic flex items-center gap-2 text-xs text-rose-300">
                      <XCircle className="h-4 w-4 shrink-0" />
                      {lang === 'he' ? 'לא מדויק — בדקו שוב את הכלל!' : 'ليست هذه — دقق في القاعدة الرياضية!'}
                    </div>
                  )}
                  <div className="rounded-lg bg-slate-950/90 p-3 text-xs text-amber-200">
                    <MathText text={mistake.whyNonsenseHe} onSelectWord={onSelectWord} />
                  </div>
                  <div className="font-arabic rounded-lg bg-emerald-950/40 p-2.5 text-xs text-emerald-300">
                    {mistake.whyNonsenseAr}
                  </div>
                  <div className="rounded-lg border border-cyan-500/20 bg-cyan-500/5 p-2.5 text-xs text-cyan-100">
                    <span className="font-arabic font-bold text-cyan-300">
                      {lang === 'he' ? 'התיקון הנכון: ' : 'التصحيح السليم: '}
                    </span>
                    <MathText text={mistake.correctFixHe} onSelectWord={onSelectWord} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
