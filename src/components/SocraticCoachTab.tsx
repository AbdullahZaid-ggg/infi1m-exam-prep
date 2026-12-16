import React, { useState } from 'react';
import { CheckCircle2, ChevronLeft, Eye, HelpCircle, Lightbulb, Sparkles, XCircle } from 'lucide-react';
import { SOCRATIC_PROOFS, type SocraticProof } from '../data/socraticProofs';
import { type LexiconEntry } from '../data/hebrewArabicLexicon';
import { type UiLang } from '../data/uiStrings';
import { MathText } from './MathText';

interface Props {
  lang: UiLang;
  onSelectWord: (word: string, entry: LexiconEntry | null, prefix?: string) => void;
}

export const SocraticCoachTab: React.FC<Props> = ({ lang, onSelectWord }) => {
  const [selectedProofId, setSelectedProofId] = useState<string>(SOCRATIC_PROOFS[0].id);
  const [unlockedStepIdx, setUnlockedStepIdx] = useState<number>(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [revealedHints, setRevealedHints] = useState<Record<string, number>>({});
  const [helperInputs, setHelperInputs] = useState<Record<string, string>>({});
  const [showFullProof, setShowFullProof] = useState<boolean>(false);

  const proof: SocraticProof =
    SOCRATIC_PROOFS.find((p) => p.id === selectedProofId) || SOCRATIC_PROOFS[0];

  const handleSelectProof = (id: string) => {
    setSelectedProofId(id);
    setUnlockedStepIdx(0);
    setSelectedOptions({});
    setRevealedHints({});
    setShowFullProof(false);
  };

  const handleChooseOption = (stepId: string, optionId: string, isCorrect: boolean, stepIdx: number) => {
    setSelectedOptions((prev) => ({ ...prev, [stepId]: optionId }));
    if (isCorrect && stepIdx === unlockedStepIdx && stepIdx < proof.steps.length - 1) {
      setUnlockedStepIdx(stepIdx + 1);
    }
  };

  const revealNextHint = (stepId: string, maxHints: number) => {
    setRevealedHints((prev) => ({
      ...prev,
      [stepId]: Math.min((prev[stepId] || 0) + 1, maxHints),
    }));
  };

  return (
    <div dir="rtl" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Proof Selector */}
      <div className="space-y-3 lg:col-span-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
          <h2 className="font-arabic flex items-center gap-2 text-sm font-bold text-cyan-300">
            <Sparkles className="h-4 w-4" />
            {lang === 'he' ? 'הוכחות מרכזיות למבחן' : 'البراهين الأساسية للامتحان'}
          </h2>
          <p className="font-arabic mt-1 text-xs text-slate-400">
            {lang === 'he'
              ? 'המאמן מדריך אתכם צעד-אחר-צעד בלי להאכיל בכפית.'
              : 'تدريب خطوة بخطوة بأسلوب د. تسينزور بدون تلقين. اضغط على أي كلمة عبرية لترجمتها.'}
          </p>
          <div className="mt-3 space-y-2">
            {SOCRATIC_PROOFS.map((item) => {
              const active = item.id === proof.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectProof(item.id)}
                  className={`w-full rounded-xl border p-3 text-right transition ${
                    active
                      ? 'border-cyan-500/60 bg-cyan-500/10 text-white'
                      : 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="text-[11px] font-semibold text-cyan-400">{item.lectureRef}</div>
                  <div className="mt-1 text-sm font-bold text-slate-100">
                    <MathText text={item.titleHe} onSelectWord={onSelectWord} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Steps */}
      <div className="space-y-5 lg:col-span-8">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
              {proof.lectureRef}
            </span>
            <button
              onClick={() => setShowFullProof((v) => !v)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/50"
            >
              <Eye className="h-3.5 w-3.5" />
              {showFullProof
                ? (lang === 'he' ? 'הסתר הוכחה מלאה' : 'إخفاء البرهان الكامل')
                : (lang === 'he' ? 'הצג הוכחה מלאה' : 'عرض البرهان الكامل')}
            </button>
          </div>

          <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-base text-slate-100">
            <MathText text={proof.theoremHe} onSelectWord={onSelectWord} />
          </div>

          <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
            <MathText text={proof.censorTip} onSelectWord={onSelectWord} />
          </div>
        </div>

        <div className="space-y-4">
          {proof.steps.map((step, idx) => {
            const isUnlocked = idx <= unlockedStepIdx;
            const chosenId = selectedOptions[step.id];
            const chosenOpt = step.options.find((o) => o.id === chosenId);
            const hintCount = revealedHints[step.id] || 0;

            if (!isUnlocked) {
              return (
                <div
                  key={step.id}
                  className="font-arabic rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-4 text-xs text-slate-500"
                >
                  {lang === 'he'
                    ? `שלב ${idx + 1} נעול — השלימו את שלב ${idx} כדי לפתוח.`
                    : `الخطوة ${idx + 1} مقفلة — أكمل الخطوة ${idx} أعلاه لفتحها.`}
                </div>
              );
            }

            return (
              <div key={step.id} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-arabic text-xs font-bold text-cyan-400">
                    {lang === 'he'
                      ? `שלב ${idx + 1} מתוך ${proof.steps.length}`
                      : `الخطوة ${idx + 1} من ${proof.steps.length}`}
                  </span>
                  <button
                    onClick={() => revealNextHint(step.id, step.progressiveHints.length)}
                    disabled={hintCount >= step.progressiveHints.length}
                    className="flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-300 hover:bg-amber-500/20 disabled:opacity-40"
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    {lang === 'he' ? 'רמז' : 'تلميح'} ({hintCount}/{step.progressiveHints.length})
                  </button>
                </div>

                {(lang === 'he' || lang === 'both') && (
                  <div className="mt-3 text-base font-semibold text-white">
                    <MathText text={step.coachPromptHe} onSelectWord={onSelectWord} />
                  </div>
                )}
                {(lang === 'ar' || lang === 'both') && (
                  <div className="font-arabic mt-1.5 text-sm font-medium text-emerald-300">
                    {step.coachPromptAr}
                  </div>
                )}

                {step.helperInputPlaceholder && (
                  <div className="mt-3">
                    <label className="font-arabic mb-1 block text-xs text-slate-400">
                      {lang === 'he'
                        ? 'נסחו לעצמכם את סדרת העזר / בחירת ה-ε:'
                        : 'اكتب صيغة المتتالية المساعدة أو اختيار ε (اختياري):'}
                    </label>
                    <input
                      dir="ltr"
                      type="text"
                      value={helperInputs[step.id] || ''}
                      onChange={(e) =>
                        setHelperInputs((prev) => ({ ...prev, [step.id]: e.target.value }))
                      }
                      placeholder={step.helperInputPlaceholder}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                )}

                {hintCount > 0 && (
                  <div className="mt-3 space-y-2">
                    {step.progressiveHints.slice(0, hintCount).map((hint, hIdx) => (
                      <div
                        key={hIdx}
                        className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-200"
                      >
                        <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                        <MathText text={hint} dir="ltr" onSelectWord={onSelectWord} />
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 space-y-2">
                  {step.options.map((opt) => {
                    const isPicked = chosenId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        dir="ltr"
                        onClick={() => handleChooseOption(step.id, opt.id, opt.isCorrect, idx)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition ${
                          isPicked
                            ? opt.isCorrect
                              ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-100'
                              : 'border-rose-500/60 bg-rose-500/10 text-rose-100'
                            : 'border-slate-800 bg-slate-950/60 text-slate-200 hover:border-slate-600'
                        }`}
                      >
                        <ChevronLeft className="mt-0.5 h-4 w-4 shrink-0 rotate-180 text-cyan-400" />
                        <MathText text={opt.label} dir="ltr" onSelectWord={onSelectWord} />
                      </button>
                    );
                  })}
                </div>

                {chosenOpt && (
                  <div
                    dir="ltr"
                    className={`mt-3 flex items-start gap-2 rounded-xl border p-3 text-sm ${
                      chosenOpt.isCorrect
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                        : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    }`}
                  >
                    {chosenOpt.isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    )}
                    <MathText text={chosenOpt.feedback} dir="ltr" onSelectWord={onSelectWord} />
                  </div>
                )}

                {chosenOpt?.isCorrect && (
                  <div className="mt-3 rounded-xl border border-cyan-500/30 bg-slate-950 p-3.5 text-sm text-slate-100">
                    <div className="font-arabic mb-1 text-xs font-bold text-cyan-400">
                      {lang === 'he' ? 'הניסוח הרשמי בטכניון:' : 'الصياغة الرسمية في التخنيون:'}
                    </div>
                    <MathText text={step.formalStepHe} onSelectWord={onSelectWord} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {showFullProof && (
          <div className="rounded-2xl border border-emerald-500/40 bg-slate-900/90 p-5">
            <h4 className="font-arabic mb-3 text-sm font-bold text-emerald-300">
              {lang === 'he' ? 'הוכחה מלאה (סגנון ד״ר אביב צנזור)' : 'البرهان الكامل (بأسلوب د. أفيف تسينزور)'}
            </h4>
            <div className="whitespace-pre-line rounded-xl bg-slate-950 p-4 text-base text-slate-100">
              <MathText text={proof.fullFormalProofHe} onSelectWord={onSelectWord} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
