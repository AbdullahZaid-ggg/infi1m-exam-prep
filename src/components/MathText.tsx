import React, { useState } from 'react';
import katex from 'katex';
import { lookupHebrewToken, PREFIX_ARABIC_MEANINGS, type LexiconEntry } from '../data/hebrewArabicLexicon';

interface MathTextProps {
  text: string;
  className?: string;
  dir?: 'rtl' | 'ltr' | 'auto';
  onSelectWord?: (word: string, entry: LexiconEntry | null, prefix?: string) => void;
}

type Segment =
  | { type: 'display-math'; content: string }
  | { type: 'inline-math'; content: string }
  | { type: 'bold'; content: string }
  | { type: 'text'; content: string };

function splitMathSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  // Support $$...$$, \[...\], $...$, \(...\), and **bold**
  const regex = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$[^$\n]+?\$|\\\([\s\S]+?\\\)|\*\*[^*\n]+?\*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: input.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('$$')) {
      segments.push({ type: 'display-math', content: token.slice(2, -2).trim() });
    } else if (token.startsWith('\\[')) {
      segments.push({ type: 'display-math', content: token.slice(2, -2).trim() });
    } else if (token.startsWith('\\(')) {
      segments.push({ type: 'inline-math', content: token.slice(2, -2).trim() });
    } else if (token.startsWith('**')) {
      segments.push({ type: 'bold', content: token.slice(2, -2) });
    } else {
      segments.push({ type: 'inline-math', content: token.slice(1, -1).trim() });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', content: input.slice(lastIndex) });
  }
  return segments;
}

const HEBREW_CHAR_RE = /[\u0590-\u05FF]/;

const HebrewWord: React.FC<{
  word: string;
  onSelectWord?: (word: string, entry: LexiconEntry | null, prefix?: string) => void;
}> = ({ word, onSelectWord }) => {
  const [hovered, setHovered] = useState(false);
  const { entry, strippedPrefix } = lookupHebrewToken(word);

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <span
        onClick={(e) => {
          e.stopPropagation();
          onSelectWord?.(word, entry, strippedPrefix);
        }}
        className={`cursor-pointer rounded px-0.5 transition-colors ${
          entry
            ? 'border-b border-dotted border-cyan-400/50 hover:bg-cyan-500/20 hover:text-cyan-200'
            : 'hover:bg-slate-700/60 hover:text-white'
        }`}
      >
        {word}
      </span>
      {hovered && (
        <span
          dir="rtl"
          className="pointer-events-none absolute bottom-full right-1/2 z-50 mb-1.5 w-max max-w-xs translate-x-1/2 rounded-lg border border-cyan-500/40 bg-slate-950/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md"
        >
          {entry ? (
            <span className="flex flex-col gap-0.5 text-right">
              <span className="flex items-center justify-between gap-3">
                <span className="font-arabic text-sm font-bold text-emerald-300">{entry.ar}</span>
                <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[10px] text-cyan-300">
                  {entry.pos}
                </span>
              </span>
              {strippedPrefix && (
                <span className="font-arabic text-[11px] text-amber-300">
                  بادئة «{strippedPrefix}» = {PREFIX_ARABIC_MEANINGS[strippedPrefix] || strippedPrefix}
                </span>
              )}
              <span dir="ltr" className="text-[11px] text-slate-300">
                {entry.en} — {entry.note}
              </span>
            </span>
          ) : (
            <span dir="ltr" className="text-[11px] text-slate-300">
              Click to inspect «{word}» in Bilingual Lexicon
            </span>
          )}
        </span>
      )}
    </span>
  );
};

export const MathText: React.FC<MathTextProps> = ({
  text,
  className = '',
  dir = 'rtl',
  onSelectWord,
}) => {
  const segments = splitMathSegments(text);

  const renderTextWithHebrew = (raw: string, keyPrefix: string) => {
    const parts = raw.split(/(\s+)/);
    return parts.map((part, pIdx) => {
      if (!part || /^\s+$/.test(part)) {
        return <React.Fragment key={`${keyPrefix}-${pIdx}`}>{part}</React.Fragment>;
      }
      if (HEBREW_CHAR_RE.test(part)) {
        return <HebrewWord key={`${keyPrefix}-${pIdx}`} word={part} onSelectWord={onSelectWord} />;
      }
      return <React.Fragment key={`${keyPrefix}-${pIdx}`}>{part}</React.Fragment>;
    });
  };

  return (
    <span dir={dir} className={`font-hebrew leading-relaxed ${className}`}>
      {segments.map((seg, idx) => {
        if (seg.type === 'display-math' || seg.type === 'inline-math') {
          let html = '';
          try {
            html = katex.renderToString(seg.content, {
              displayMode: seg.type === 'display-math',
              throwOnError: false,
            });
          } catch {
            html = seg.content;
          }
          if (seg.type === 'display-math') {
            return (
              <span
                key={idx}
                className="my-2 block rounded-lg bg-slate-950/60 px-3 py-1.5"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          }
          return (
            <span
              key={idx}
              className="mx-1 inline-block align-middle text-cyan-100"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }

        if (seg.type === 'bold') {
          return (
            <strong key={idx} className="font-bold text-white">
              {renderTextWithHebrew(seg.content, `b-${idx}`)}
            </strong>
          );
        }

        return <React.Fragment key={idx}>{renderTextWithHebrew(seg.content, `t-${idx}`)}</React.Fragment>;
      })}
    </span>
  );
};
