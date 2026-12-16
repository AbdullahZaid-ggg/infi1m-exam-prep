import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  Cloud,
  Languages,
  PlaySquare,
  Sparkles,
} from 'lucide-react';
import { type UiLang, UI_STRINGS, pickText } from '../data/uiStrings';

interface Props {
  lang: UiLang;
  onNavigate: (tab: 'planner' | 'proofLab' | 'vocab' | 'resources') => void;
}

export const StudyGuideTab: React.FC<Props> = ({ lang, onNavigate }) => {
  const steps = [
    {
      num: '1',
      icon: <Clock className="h-5 w-5 text-cyan-400" />,
      tab: 'planner' as const,
      titleAr: 'ابدأ بخطة الـ 48 ساعة',
      titleHe: 'התחילו מתוכנית ה-48 שעות',
      descAr: 'المادة مقسّمة إلى 12 وحدة دراسية مركّزة (ساعتان لكل وحدة) مرتبطة مباشرة بمحاضرات 01–17، ملخص 2015، ووظائف البيت HW1–HW5.',
      descHe: 'החומר מחולק ל-12 יחידות ממוקדות המקושרות ישירות להרצאות 01–17, סיכום 2015 ותרגילי הבית HW1–HW5.',
    },
    {
      num: '2',
      icon: <Languages className="h-5 w-5 text-emerald-400" />,
      tab: 'vocab' as const,
      titleAr: 'اقرأ أي نص عبري بالضغط على الكلمات',
      titleHe: 'לחצו על כל מילה בעברית לתרגום לערבית',
      descAr: 'في كل مكان بالموقع، كل كلمة عبرية (حتى أدوات الربط مثل מכאן، לכן، כך ש) قابلة للنقر أو التمرير لعرض ترجمتها العربية وشرحها الرياضي.',
      descHe: 'בכל מקום באתר, כל מילה בעברית ניתנת ללחיצה או מעבר עכבר לקבלת תרגום לערבית והסבר מתמטי.',
    },
    {
      num: '3',
      icon: <Sparkles className="h-5 w-5 text-amber-400" />,
      tab: 'proofLab' as const,
      titleAr: 'تدرّب على البراهين بدون تلقين + اكشف الفخاخ',
      titleHe: 'תרגלו הוכחות צעד-אחר-צעד וגלו טעויות נפוצות',
      descAr: 'مدرب البراهين يسألك لماذا نقسّم الحالات (مثلاً L=0 مقابل L≠0) ويفتح تلميحات تدريجية، وقسم "קשקוש בלבוש" يعرّفك على أخطاء الامتحان القاتلة.',
      descHe: 'מאמן ההוכחות מנחה אתכם שלב אחרי שלב, וגלאי ה״קשקוש בלבוש״ מונע טעויות קלאסיות מהמבחן.',
    },
    {
      num: '4',
      icon: <PlaySquare className="h-5 w-5 text-rose-400" />,
      tab: 'resources' as const,
      titleAr: 'شاهد المحاضرات واربط جوجل درايف و NotebookLM',
      titleHe: 'צפו בהרצאות וחברו את Google Drive ו-NotebookLM',
      descAr: 'محاضرات د. تسينزور مدمجة مع النصوص العبرية التلقائية وأزرار القفز الزمني، ويمكنك ربط مجلد المساق في جوجل درايف واستيراد ملخصات NotebookLM.',
      descHe: 'הרצאות ד״ר צנזור מוטמעות עם תמלול אוטומטי וקפיצה לזמנים, לצד חיבור ישיר לתיקיית הדרייב ול-NotebookLM.',
    },
  ];

  return (
    <div dir="rtl" className="mx-auto max-w-4xl space-y-6">
      {/* Calm Welcome Card */}
      <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-slate-900 to-slate-950 p-6 sm:p-8">
        <span className="inline-block rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
          {lang === 'he' ? 'מדריך מהיר · אינפי 1מ׳' : 'دليل الدراسة السريع · אינפי 1מ׳'}
        </span>
        <h2 className="font-arabic mt-3 text-2xl font-bold text-white">
          {pickText(UI_STRINGS.guide.heroTitle, lang)}
        </h2>
        <p className="font-arabic mt-2 text-sm leading-relaxed text-slate-300">
          {pickText(UI_STRINGS.guide.heroDesc, lang)}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            onClick={() => onNavigate('planner')}
            className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
          >
            {lang === 'he' ? 'התחל בתוכנית 48 השעות' : 'ابدأ خطة الـ 48 ساعة الآن'}
          </button>
          <button
            onClick={() => onNavigate('proofLab')}
            className="rounded-xl border border-slate-700 bg-slate-800/80 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-cyan-500/50"
          >
            {lang === 'he' ? 'עבור למעבדת ההוכחות' : 'انتقل لمختبر البراهين'}
          </button>
        </div>
      </div>

      {/* 4 Clean Steps */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {steps.map((s) => (
          <button
            key={s.num}
            onClick={() => onNavigate(s.tab)}
            className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 text-right transition hover:border-cyan-500/50 hover:bg-slate-900"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800">
                  {s.icon}
                </div>
                <span className="text-xs font-bold text-slate-500">0{s.num}</span>
              </div>

              {(lang === 'ar' || lang === 'both') && (
                <h3 className="font-arabic mt-3 text-base font-bold text-white group-hover:text-cyan-200">
                  {s.titleAr}
                </h3>
              )}
              {(lang === 'he' || lang === 'both') && (
                <h4 className="font-hebrew mt-0.5 text-sm font-semibold text-cyan-300">
                  {s.titleHe}
                </h4>
              )}

              {(lang === 'ar' || lang === 'both') && (
                <p className="font-arabic mt-2 text-xs leading-relaxed text-slate-300">
                  {s.descAr}
                </p>
              )}
              {(lang === 'he' || lang === 'both') && (
                <p className="font-hebrew mt-1.5 text-xs leading-relaxed text-slate-400">
                  {s.descHe}
                </p>
              )}
            </div>

            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-cyan-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{lang === 'he' ? 'פתח סעיף זה' : 'افتح هذا القسم'}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Quick Study Tips */}
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/15 p-5">
        <h3 className="font-arabic flex items-center gap-2 text-sm font-bold text-emerald-300">
          <BookOpen className="h-4 w-4" />
          {lang === 'he'
            ? 'איך להפיק את המקסימום ב-48 שעות?'
            : 'كيف تستفيد بأقصى شكل خلال 48 ساعة؟'}
        </h3>
        <ul className="font-arabic mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
          <li>
            • {lang === 'he'
              ? 'אל תנסו לשנן הוכחות בעל פה — השתמשו במאמן הסוקרטי כדי להבין למה בוחרים כל ε וכל N.'
              : 'لا تحفظ البراهين عن ظهر قلب — استخدم مدرب البراهين لتفهم سبب اختيار كل ε وكل N.'}
          </li>
          <li>
            • {lang === 'he'
              ? 'אם נתקעתם במילה בעברית בשאלת מבחן, לחצו עליה או הדביקו את השאלה ב״מילון התרגום״.'
              : 'إذا واجهت كلمة عبرية صعبة في سؤال امتحان، اضغط عليها فوراً أو الصق السؤال في القاموس التفاعلي.'}
          </li>
          <li>
            • {lang === 'he'
              ? 'בדקו את עצמכם בגלאי ה״קשקוש בלבוש״ לפני שאתם פותרים את גליונות HW1–HW5.'
              : 'اختبر نفسك في كاشف الأخطاء «קשקוש בלבוש» قبل حل وظائف HW1–HW5 حتى تتجنب خسارة العلامات.'}
          </li>
        </ul>
      </div>
    </div>
  );
};
