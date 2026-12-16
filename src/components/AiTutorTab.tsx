import React from 'react';
import { type LexiconEntry } from '../data/hebrewArabicLexicon';
import { type UiLang } from '../data/uiStrings';
import { AiChatPanel, type ChatMessage } from './AiChatPanel';

interface Props {
  lang: UiLang;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  pendingPrompt?: string | null;
  onConsumePendingPrompt?: () => void;
  lectureNumber?: number | null;
  onSelectWord: (word: string, entry: LexiconEntry | null, prefix?: string) => void;
}

export const AiTutorTab: React.FC<Props> = ({
  lang,
  messages,
  setMessages,
  pendingPrompt,
  onConsumePendingPrompt,
  lectureNumber,
  onSelectWord,
}) => {
  return (
    <div dir="rtl" className="mx-auto max-w-4xl">
      <AiChatPanel
        lang={lang}
        messages={messages}
        setMessages={setMessages}
        pendingPrompt={pendingPrompt}
        onConsumePendingPrompt={onConsumePendingPrompt}
        lectureNumber={lectureNumber}
        contextLabel={
          lang === 'he'
            ? 'מאומן על סיכום 2015, HW1–HW5, הרצאות 01–56 ובוחן אמצע תשפ״ז'
            : 'مدرّب على ملخص 2015، وظائف HW1–HW5، محاضرات 01–56، وبוחן אמצע תשפ״ז'
        }
        onSelectWord={onSelectWord}
      />
    </div>
  );
};
