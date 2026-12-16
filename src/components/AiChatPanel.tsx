import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import { type LexiconEntry } from '../data/hebrewArabicLexicon';
import { type UiLang } from '../data/uiStrings';
import { MathText } from './MathText';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  sources?: string[];
  model?: string;
}

interface Props {
  lang: UiLang;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  pendingPrompt?: string | null;
  onConsumePendingPrompt?: () => void;
  lectureNumber?: number | null;
  contextLabel?: string;
  compact?: boolean;
  onSelectWord: (word: string, entry: LexiconEntry | null, prefix?: string) => void;
}

const STARTER_QUESTIONS = [
  'اشرح لي برهان משפט הממוצעים של צזארו (HW4) خطوة بخطوة بالعربي مع المصطلحات العبرية.',
  'درّبني على أسئلة בוחן אמצע לדוגמה (תשפ"ז) الخمسة خطوة بخطوة مع الحلول!',
  'מה ההבדל בין הלמה של קנטור לבין משפט בולצאנו-ויירשטראס וקריטריון קושי?',
  'ما هي أخطر 3 أخطاء "קשקוש בלבוש" في HW1–HW5 وكيف أتجنبها في الامتحان؟',
];

const QUICK_FOLLOWUPS = [
  { labelAr: 'اشرح بأبسط صورة', labelHe: 'הסבר בפשטות', prompt: 'اشرح هذه الفكرة بأبسط صورة مع مثال عددي واضح.' },
  { labelAr: 'البرهان بالعبري الرسمي', labelHe: 'הוכחה פורמלית בעברית', prompt: 'اكتب لي البرهان الرسمي الكامل بالعبرية كما يطلبه د. צנזור في الامتحان.' },
  { labelAr: 'أعطني فخ امتحان', labelHe: 'תן לי מלכודת מבחן', prompt: 'أعطني فخ امتحان ("קשקוש בלבוש") شائع في هذا الموضوع وكيف أتجنبه.' },
  { labelAr: 'اختبرني بسؤال', labelHe: 'בחן אותי בשאלה', prompt: 'اسألني سؤالاً قصيراً على نمط בוחן אמצע لأتأكد من فهمي، ولا تعطني الحل قبل أن أجيب.' },
];

export const AiChatPanel: React.FC<Props> = ({
  lang,
  messages,
  setMessages,
  pendingPrompt,
  onConsumePendingPrompt,
  lectureNumber,
  contextLabel,
  compact = false,
  onSelectWord,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const sendQuestion = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;

    const historySnapshot = messages;
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          history: historySnapshot,
          lectureNumber: lectureNumber || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI request failed');
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply,
          sources: data.usedContextSources,
          model: data.usedModel,
        },
      ]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pendingPrompt && pendingPrompt.trim()) {
      const p = pendingPrompt;
      onConsumePendingPrompt?.();
      sendQuestion(p);
    }
  }, [pendingPrompt]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, loading]);

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard?.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  return (
    <div dir="rtl" className="flex h-full flex-col">
      {/* Top Status / Clear Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-slate-900/80 px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <div className="font-arabic text-xs font-bold text-emerald-300">
              {lang === 'he' ? 'עוזר AI · אינפי 1מ׳' : 'المساعد الذكي · עוזר אינפי 1מ׳'}
            </div>
            {contextLabel && (
              <div className="font-arabic text-[10px] text-slate-400">{contextLabel}</div>
            )}
          </div>
        </div>
        {messages.length > 0 && (
          <button
            onClick={() => {
              setMessages([]);
              setError(null);
            }}
            className="font-arabic flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-[11px] text-slate-300 hover:border-rose-500/40 hover:text-rose-200"
          >
            <RotateCcw className="h-3 w-3" />
            {lang === 'he' ? 'נקה שיחה' : 'محادثة جديدة'}
          </button>
        )}
      </div>

      {/* Messages Area */}
      <div
        className={`flex-1 space-y-3 overflow-y-auto pl-1 ${
          compact ? 'min-h-[260px]' : 'min-h-[380px] max-h-[60vh]'
        }`}
      >
        {messages.length === 0 && (
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <p className="font-arabic text-xs leading-relaxed text-slate-300">
              {lang === 'he'
                ? 'שאלו כל שאלה על החומר, ההוכחות, סיכום 2015, HW1–HW5 או בוחן האמצע.'
                : 'اسألني أي سؤال عن محاضرات د. تسينزور (01–56)، ملخص 2015، وظائف HW1–HW5، أو بוחן אמצע תשפ"ז.'}
            </p>
            <div className={`grid grid-cols-1 gap-2 ${compact ? '' : 'sm:grid-cols-2'}`}>
              {STARTER_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => sendQuestion(q)}
                  className="font-arabic rounded-xl border border-slate-800 bg-slate-950/75 p-2.5 text-right text-xs text-slate-200 transition hover:border-emerald-500/50 hover:bg-slate-900"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`rounded-2xl border p-3.5 ${
              msg.role === 'user'
                ? 'mr-6 border-cyan-500/35 bg-cyan-950/25'
                : 'ml-4 border-slate-800 bg-slate-900/90'
            }`}
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold">
                {msg.role === 'user' ? (
                  <>
                    <User className="h-3.5 w-3.5 text-cyan-400" />
                    <span className="font-arabic text-cyan-300">
                      {lang === 'he' ? 'אתה' : 'أنت'}
                    </span>
                  </>
                ) : (
                  <>
                    <Bot className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="font-arabic text-emerald-300">
                      {lang === 'he' ? 'העוזר החכם' : 'المساعد الذكي'}
                    </span>
                    {msg.model && (
                      <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono-code text-[10px] font-normal text-slate-400">
                        {msg.model}
                      </span>
                    )}
                  </>
                )}
              </div>

              {msg.role === 'assistant' && (
                <button
                  onClick={() => handleCopy(msg.text, idx)}
                  className="rounded p-1 text-slate-500 hover:bg-slate-800 hover:text-slate-200"
                  title="Copy"
                >
                  {copiedIdx === idx ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>

            <div className="whitespace-pre-line text-sm leading-relaxed text-slate-100">
              <MathText text={msg.text} onSelectWord={onSelectWord} />
            </div>

            {msg.sources && msg.sources.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1 border-t border-slate-800/80 pt-2">
                {msg.sources.map((src, sIdx) => (
                  <span
                    key={sIdx}
                    className="rounded bg-slate-800/90 px-2 py-0.5 text-[10px] text-slate-400"
                  >
                    {src}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="font-arabic flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5 text-xs text-emerald-300">
            <Loader2 className="h-4 w-4 animate-spin" />
            {lang === 'he'
              ? 'מחפש במקורות הקורס ומנסח הסבר עם LaTeX...'
              : 'جاري البحث في مصادر المساق وصياغة الشرح بالمعادلات...'}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Quick Follow-up Chips */}
      {messages.length > 0 && !loading && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {QUICK_FOLLOWUPS.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => sendQuestion(chip.prompt)}
              className="font-arabic rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-emerald-500/50 hover:text-emerald-200"
            >
              {lang === 'he' ? chip.labelHe : chip.labelAr}
            </button>
          ))}
        </div>
      )}

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendQuestion(input);
        }}
        className="mt-3 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            lang === 'he'
              ? 'שאלו שאלה על הוכחה, משפט או תרגיל...'
              : 'اكتب سؤالك هنا بالعربي أو العبري...'
          }
          className="font-arabic flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
          {lang === 'he' ? 'שלח' : 'إرسال'}
        </button>
      </form>
    </div>
  );
};
