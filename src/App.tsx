import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Clock,
  Cloud,
  Compass,
  GraduationCap,
  Languages,
  PlaySquare,
  Sparkles,
  X,
} from 'lucide-react';
import { PREFIX_ARABIC_MEANINGS, type LexiconEntry } from './data/hebrewArabicLexicon';
import { type UiLang, UI_STRINGS, pickText } from './data/uiStrings';
import { StudyGuideTab } from './components/StudyGuideTab';
import { CrashPlannerTab } from './components/CrashPlannerTab';
import { SocraticCoachTab } from './components/SocraticCoachTab';
import { MistakesDetectorTab } from './components/MistakesDetectorTab';
import { VocabularyEngineTab } from './components/VocabularyEngineTab';
import { YouTubeLecturesTab } from './components/YouTubeLecturesTab';
import { DriveNotebookTab } from './components/DriveNotebookTab';
import { AiTutorTab } from './components/AiTutorTab';
import { AiChatPanel, type ChatMessage } from './components/AiChatPanel';

type TabId = 'guide' | 'planner' | 'proofLab' | 'vocab' | 'ai' | 'resources';

interface PinnedWord {
  word: string;
  entry: LexiconEntry | null;
  prefix?: string;
}

export function App() {
  const [lang, setLang] = useState<UiLang>('both');
  const [activeTab, setActiveTab] = useState<TabId>('guide');
  const [proofSubTab, setProofSubTab] = useState<'coach' | 'mistakes'>('coach');
  const [resourceSubTab, setResourceSubTab] = useState<'youtube' | 'drive'>('youtube');
  const [jumpLecture, setJumpLecture] = useState<number | null>(null);
  const [aiLectureContext, setAiLectureContext] = useState<number | null>(null);
  const [aiMessages, setAiMessages] = useState<ChatMessage[]>([]);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [pinnedWord, setPinnedWord] = useState<PinnedWord | null>(null);

  const handleSelectWord = (word: string, entry: LexiconEntry | null, prefix?: string) => {
    setPinnedWord({ word, entry, prefix });
  };

  const handleJumpToLecture = (lectureNumber: number) => {
    setJumpLecture(lectureNumber);
    setResourceSubTab('youtube');
    setActiveTab('resources');
  };

  const openAiWithPrompt = (prompt: string, lectureNum: number | null = null) => {
    if (lectureNum !== null) setAiLectureContext(lectureNum);
    setPendingAiPrompt(prompt);
    if (activeTab !== 'ai') {
      setAiDrawerOpen(true);
    }
  };

  const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'guide', label: pickText(UI_STRINGS.tabs.guide, lang), icon: <Compass className="h-4 w-4" /> },
    { id: 'planner', label: pickText(UI_STRINGS.tabs.planner, lang), icon: <Clock className="h-4 w-4" /> },
    { id: 'proofLab', label: pickText(UI_STRINGS.tabs.proofLab, lang), icon: <Sparkles className="h-4 w-4" /> },
    { id: 'vocab', label: pickText(UI_STRINGS.tabs.vocab, lang), icon: <Languages className="h-4 w-4" /> },
    { id: 'ai', label: pickText(UI_STRINGS.tabs.ai, lang), icon: <Bot className="h-4 w-4" /> },
    { id: 'resources', label: pickText(UI_STRINGS.tabs.resources, lang), icon: <PlaySquare className="h-4 w-4" /> },
  ];

  const currentTabLabel = tabs.find((t) => t.id === activeTab)?.label || '';

  return (
    <div dir="rtl" className="min-h-screen bg-[#060913] text-slate-100">
      {/* Clean Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-[#060913]/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500 text-slate-950 shadow-lg shadow-cyan-500/20">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-arabic text-base font-extrabold tracking-tight text-white sm:text-lg">
                  {pickText(UI_STRINGS.appTitle, lang)}
                </h1>
                <p className="font-arabic text-xs text-slate-400">
                  {pickText(UI_STRINGS.appSubtitle, lang)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-lg border border-slate-800 bg-slate-900 p-0.5 text-xs">
                {(
                  [
                    { id: 'both', label: 'عربي + עברית' },
                    { id: 'ar', label: 'عربي' },
                    { id: 'he', label: 'עברית' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setLang(opt.id)}
                    className={`rounded-md px-2.5 py-1 font-semibold transition ${
                      lang === opt.id
                        ? 'bg-cyan-500/20 text-cyan-200'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <a
                href="https://notebook.google.com/notebook/3cb28901-79ef-446f-a389-4b67bb41853c"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
              >
                <BookOpen className="h-3.5 w-3.5" />
                NotebookLM
              </a>
            </div>
          </div>

          <nav className="mt-3 flex flex-wrap gap-1.5">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`font-arabic flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/50'
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 pb-28">
        {activeTab === 'guide' && (
          <StudyGuideTab lang={lang} onNavigate={(t) => setActiveTab(t)} />
        )}

        {activeTab === 'planner' && (
          <CrashPlannerTab
            lang={lang}
            onSelectWord={handleSelectWord}
            onJumpToLecture={handleJumpToLecture}
            onAskAi={(prompt) => openAiWithPrompt(prompt)}
          />
        )}

        {activeTab === 'proofLab' && (
          <div className="space-y-5">
            <div className="mx-auto flex max-w-5xl gap-2">
              <button
                onClick={() => setProofSubTab('coach')}
                className={`font-arabic flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  proofSubTab === 'coach'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                }`}
              >
                <Sparkles className="h-4 w-4" />
                {lang === 'he' ? 'מאמן ההוכחות הסוקרטי' : 'مدرب البراهين (خطوة بخطوة)'}
              </button>
              <button
                onClick={() => setProofSubTab('mistakes')}
                className={`font-arabic flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  proofSubTab === 'mistakes'
                    ? 'bg-rose-500 text-white'
                    : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                }`}
              >
                <AlertTriangle className="h-4 w-4" />
                {lang === 'he' ? 'גלאי ״קשקוש בלבוש״' : 'كاشف الأخطاء «קשקוש בלבוש»'}
              </button>
            </div>
            {proofSubTab === 'coach' ? (
              <SocraticCoachTab lang={lang} onSelectWord={handleSelectWord} />
            ) : (
              <MistakesDetectorTab lang={lang} onSelectWord={handleSelectWord} />
            )}
          </div>
        )}

        {activeTab === 'vocab' && (
          <VocabularyEngineTab lang={lang} onSelectWord={handleSelectWord} />
        )}

        {activeTab === 'ai' && (
          <AiTutorTab
            lang={lang}
            messages={aiMessages}
            setMessages={setAiMessages}
            pendingPrompt={pendingAiPrompt}
            onConsumePendingPrompt={() => setPendingAiPrompt(null)}
            lectureNumber={aiLectureContext}
            onSelectWord={handleSelectWord}
          />
        )}

        {activeTab === 'resources' && (
          <div className="space-y-5">
            <div className="mx-auto flex max-w-6xl gap-2">
              <button
                onClick={() => setResourceSubTab('youtube')}
                className={`font-arabic flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  resourceSubTab === 'youtube'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                }`}
              >
                <PlaySquare className="h-4 w-4" />
                {lang === 'he' ? 'הרצאות וידאו ותמלול (01–56)' : 'محاضرات الفيديو والنصوص (01–56)'}
              </button>
              <button
                onClick={() => setResourceSubTab('drive')}
                className={`font-arabic flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  resourceSubTab === 'drive'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                }`}
              >
                <Cloud className="h-4 w-4" />
                {lang === 'he' ? 'Google Drive ו-NotebookLM' : 'جوجل درايف و NotebookLM'}
              </button>
            </div>
            {resourceSubTab === 'youtube' ? (
              <YouTubeLecturesTab
                initialLectureNumber={jumpLecture}
                onSelectWord={handleSelectWord}
                onAskAiAboutLecture={(num, titleHe) =>
                  openAiWithPrompt(
                    `اشرح لي أهم أفكار وبراهين محاضرة ${num} (${titleHe}) بالعربي مع المصطلحات العبرية و LaTeX.`,
                    num
                  )
                }
              />
            ) : (
              <DriveNotebookTab onSelectWord={handleSelectWord} />
            )}
          </div>
        )}
      </main>

      {/* Global Floating AI Button (Accessible from ANY tab) */}
      {activeTab !== 'ai' && !aiDrawerOpen && (
        <button
          onClick={() => setAiDrawerOpen(true)}
          className="font-arabic fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-3 text-xs font-extrabold text-slate-950 shadow-xl shadow-emerald-500/25 transition hover:scale-105"
        >
          <Bot className="h-4 w-4" />
          {lang === 'he' ? 'עוזר AI' : 'اسأل AI · עוזר'}
        </button>
      )}

      {/* Global Slide-Over AI Study Drawer */}
      {aiDrawerOpen && activeTab !== 'ai' && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-lg flex-col border-r border-slate-800 bg-[#060913] p-4 shadow-2xl">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-arabic text-xs font-bold text-slate-400">
                {lang === 'he' ? `עזרה מהירה (${currentTabLabel})` : `مساعدة فورية (${currentTabLabel})`}
              </span>
              <button
                onClick={() => setAiDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="min-h-0 flex-1">
              <AiChatPanel
                lang={lang}
                messages={aiMessages}
                setMessages={setAiMessages}
                pendingPrompt={pendingAiPrompt}
                onConsumePendingPrompt={() => setPendingAiPrompt(null)}
                lectureNumber={aiLectureContext}
                contextLabel={currentTabLabel}
                compact
                onSelectWord={handleSelectWord}
              />
            </div>
          </div>
        </div>
      )}

      {/* Pinned Bilingual Word Inspector Bar */}
      {pinnedWord && (
        <div className="fixed bottom-4 left-1/2 z-40 w-[94%] max-w-2xl -translate-x-1/2 rounded-2xl border border-cyan-500/50 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-hebrew text-lg font-bold text-cyan-200">
                  {pinnedWord.word}
                </span>
                {pinnedWord.entry ? (
                  <>
                    <span className="font-arabic text-lg font-bold text-emerald-300">
                      {pinnedWord.entry.ar}
                    </span>
                    <span className="rounded bg-cyan-500/15 px-2 py-0.5 text-xs text-cyan-300">
                      {pinnedWord.entry.en}
                    </span>
                  </>
                ) : (
                  <span className="font-arabic text-xs text-slate-400">
                    غير موجودة في القاموس السريع — يمكنك سؤال AI عنها مباشرة!
                  </span>
                )}
                <button
                  onClick={() =>
                    openAiWithPrompt(
                      `ما معنى المصطلح العبري «${pinnedWord.word}» في אינפי 1מ׳ وكيف يُستخدم في البراهين؟ أعطني مثالاً بـ LaTeX.`
                    )
                  }
                  className="font-arabic flex items-center gap-1 rounded-lg bg-emerald-500/20 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500/30"
                >
                  <Bot className="h-3 w-3" />
                  اسأل AI
                </button>
              </div>
              {pinnedWord.prefix && (
                <div className="font-arabic text-xs text-amber-300">
                  بادئة «{pinnedWord.prefix}» = {PREFIX_ARABIC_MEANINGS[pinnedWord.prefix] || pinnedWord.prefix}
                </div>
              )}
              {pinnedWord.entry && (
                <p dir="ltr" className="text-left text-xs text-slate-300">
                  {pinnedWord.entry.note}
                </p>
              )}
            </div>
            <button
              onClick={() => setPinnedWord(null)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
