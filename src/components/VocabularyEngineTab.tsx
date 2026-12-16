import React, { useMemo, useState } from 'react';
import { BookA, Languages, Search } from 'lucide-react';
import { HEBREW_ARABIC_LEXICON, type LexiconEntry } from '../data/hebrewArabicLexicon';
import { type UiLang } from '../data/uiStrings';
import { MathText } from './MathText';

interface Props {
  lang: UiLang;
  onSelectWord: (word: string, entry: LexiconEntry | null, prefix?: string) => void;
}

const SAMPLE_HEBREW_EXAM_TEXT =
  'תהי $(a_n)$ סדרה חסומה. נניח בשלילה כי הסדרה אינה מתכנסת. על פי משפט בולצאנו-ויירשטראס קיימת לה תת-סדרה מתכנסת, אך כיוון שלכל $\\varepsilon > 0$ קיים $N$ כך שלכל $n > N$ מתקיים $|a_n - L| < \\varepsilon$, מכאן נובעת סתירה. מש"ל.';

export const VocabularyEngineTab: React.FC<Props> = ({ lang, onSelectWord }) => {
  const [query, setQuery] = useState('');
  const [posFilter, setPosFilter] = useState<string>('all');
  const [customHebrewText, setCustomHebrewText] = useState(SAMPLE_HEBREW_EXAM_TEXT);

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return Object.values(HEBREW_ARABIC_LEXICON).filter((item) => {
      if (posFilter !== 'all' && item.pos !== posFilter) return false;
      if (!q) return true;
      return (
        item.he.toLowerCase().includes(q) ||
        item.ar.toLowerCase().includes(q) ||
        item.en.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q)
      );
    });
  }, [query, posFilter]);

  return (
    <div dir="rtl" className="mx-auto max-w-5xl space-y-6">
      {/* Live Exam Question Analyzer */}
      <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-5">
        <div className="font-arabic flex items-center gap-2 text-base font-bold text-cyan-300">
          <Languages className="h-5 w-5" />
          {lang === 'he'
            ? 'מנתח שאלות מבחן והוכחות (עברית ← ערבית)'
            : 'محلّل أسئلة الامتحان والبراهين (عربي ↔ عبري)'}
        </div>
        <p className="font-arabic mt-1 text-xs text-slate-400">
          {lang === 'he'
            ? 'הדביקו כל שאלת מבחן או הוכחה בעברית (כולל LaTeX) ולחצו על כל מילה לתרגום מיידי לערבית.'
            : 'الصق أي سؤال امتحان أو برهان باللغة العبرية، ومرّر أو اضغط على أي كلمة (حتى أدوات الربط) لترجمتها الفورية للعربية.'}
        </p>

        <textarea
          dir="rtl"
          rows={3}
          value={customHebrewText}
          onChange={(e) => setCustomHebrewText(e.target.value)}
          className="font-hebrew mt-3 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-slate-100 focus:border-cyan-500 focus:outline-none"
          placeholder="הדביקו כאן שאלת מבחן או הוכחה בעברית..."
        />

        <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/90 p-4 text-base text-slate-100">
          <MathText text={customHebrewText} onSelectWord={onSelectWord} />
        </div>
      </div>

      {/* Dictionary Explorer */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-arabic flex items-center gap-2 text-base font-bold text-white">
            <BookA className="h-5 w-5 text-emerald-400" />
            {lang === 'he'
              ? `מילון שפת ההוכחות של ד״ר צנזור (${entries.length} מונחים)`
              : `قاموس لغة البراهين — د. أفيف تسينزور (${entries.length} مصطلح)`}
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'he' ? 'חיפוש בעברית / ערבית...' : 'ابحث بالعربية أو العبرية...'}
                className="rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-3 pr-9 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            <select
              value={posFilter}
              onChange={(e) => setPosFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-500 focus:outline-none"
            >
              <option value="all">{lang === 'he' ? 'הכל' : 'الكل'}</option>
              <option value="quantifier">{lang === 'he' ? 'כמתים (לכל / קיים)' : 'المكمّمات (לכל / קיים)'}</option>
              <option value="verb">{lang === 'he' ? 'פעלים (נגדיר / נסמן)' : 'أفعال البرهان (נגדיר / נסמן)'}</option>
              <option value="proof-connector">{lang === 'he' ? 'מילות קישור (מכאן / לכן)' : 'أدوات الربط (מכאן / לכן)'}</option>
              <option value="math-term">{lang === 'he' ? 'מונחים מתמטיים' : 'مصطلحات رياضية'}</option>
              <option value="phrase">{lang === 'he' ? 'ביטויים' : 'عبارات مفتاحية'}</option>
            </select>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => (
            <div
              key={entry.he}
              onClick={() => onSelectWord(entry.he, entry)}
              className="cursor-pointer rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 transition hover:border-cyan-500/50"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-hebrew text-base font-bold text-cyan-200">{entry.he}</span>
                <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                  {entry.pos}
                </span>
              </div>
              <div className="font-arabic mt-1 text-sm font-semibold text-emerald-300">
                {entry.ar}
              </div>
              <div dir="ltr" className="mt-1 text-left text-[11px] text-slate-400">
                {entry.note}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
