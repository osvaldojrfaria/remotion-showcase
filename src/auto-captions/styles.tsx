import type {Caption} from '@remotion/captions';
import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_HEADING} from '../theme';

export type Token = {text: string; fromMs: number; toMs: number};
export type Page = {startMs: number; endMs: number; tokens: Token[]};

const PUNCTUATION = /^[.,!?;:]+$/;

/**
 * Whisper captions -> pages. Punctuation is glued to the previous word, and a page ends at the end of a
 * sentence, after maxWords words, or (for long pages) at a comma, so a line never stops mid-phrase.
 */
export const makePages = (captions: Caption[], maxWords: number): Page[] => {
  const tokens: Token[] = [];
  for (const c of captions) {
    const text = c.text.trim();
    if (!text) continue;
    const last = tokens[tokens.length - 1];
    if (PUNCTUATION.test(text) && last) {
      last.text += text;
      last.toMs = Math.max(last.toMs, c.endMs);
    } else {
      tokens.push({text, fromMs: c.startMs, toMs: c.endMs});
    }
  }
  const pages: Page[] = [];
  let current: Token[] = [];
  const flush = () => {
    if (current.length) pages.push({startMs: current[0].fromMs, endMs: current[current.length - 1].toMs, tokens: current});
    current = [];
  };
  for (const t of tokens) {
    current.push(t);
    if (current.length >= maxWords || /[.!?]$/.test(t.text) || (maxWords > 4 && current.length >= 5 && /,$/.test(t.text))) flush();
  }
  flush();
  return pages;
};

type PageProps = {page: Page; accent: string};

const useMs = (page: Page) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, ms: (frame / fps) * 1000 + page.startMs};
};

const Words: React.FC<{page: Page; render: (t: Token, i: number) => React.ReactNode}> = ({page, render}) => (
  <>
    {page.tokens.map((t, i) => (
      <React.Fragment key={t.fromMs}>
        {i > 0 && ' '}
        {render(t, i)}
      </React.Fragment>
    ))}
  </>
);

/** 1–2 words at a time, big, uppercase, popping in. */
export const Pop: React.FC<PageProps> = ({page, accent}) => {
  const {frame, fps, ms} = useMs(page);
  const s = spring({frame, fps, config: {damping: 12, stiffness: 200}, durationInFrames: 8});
  return (
    <div
      style={{
        maxWidth: 940,
        fontFamily: FONT_HEADING,
        fontWeight: 700,
        fontSize: 124,
        lineHeight: 1.05,
        textTransform: 'uppercase',
        textAlign: 'center',
        WebkitTextStroke: '10px black',
        paintOrder: 'stroke',
        transform: `scale(${0.7 + s * 0.3})`,
      }}
    >
      <Words page={page} render={(t) => <span style={{color: t.fromMs <= ms && t.toMs > ms ? accent : COLORS.text}}>{t.text}</span>} />
    </div>
  );
};

/** A short phrase; the spoken word sits on an accent pill. */
export const Highlight: React.FC<PageProps> = ({page, accent}) => {
  const {ms} = useMs(page);
  return (
    <div style={{maxWidth: 940, fontFamily: FONT_HEADING, fontWeight: 700, fontSize: 84, lineHeight: 1.4, textAlign: 'center'}}>
      <Words
        page={page}
        render={(t) => {
          const on = t.fromMs <= ms && t.toMs > ms;
          return (
            <span
              style={{
                padding: '0 14px',
                margin: '0 -8px',
                borderRadius: 18,
                background: on ? accent : 'transparent',
                color: on ? COLORS.bg : COLORS.text,
                textShadow: on ? 'none' : '0 4px 18px rgba(0,0,0,0.6)',
              }}
            >
              {t.text}
            </span>
          );
        }}
      />
    </div>
  );
};

/** The whole sentence on screen; words fill in as they are spoken. */
export const Karaoke: React.FC<PageProps> = ({page, accent}) => {
  const {ms} = useMs(page);
  return (
    <div
      style={{
        maxWidth: 940,
        fontFamily: FONT_HEADING,
        fontWeight: 700,
        fontSize: 64,
        lineHeight: 1.3,
        textAlign: 'center',
        padding: '26px 40px',
        borderRadius: 32,
        background: 'rgba(11, 15, 26, 0.72)',
      }}
    >
      <Words
        page={page}
        render={(t) => {
          const on = t.fromMs <= ms && t.toMs > ms;
          return (
            <span
              style={{
                color: on ? accent : t.fromMs <= ms ? COLORS.text : 'rgba(244, 246, 251, 0.3)',
                textShadow: on ? `0 0 26px ${accent}` : 'none',
              }}
            >
              {t.text}
            </span>
          );
        }}
      />
    </div>
  );
};

export const STYLES = {
  pop: {Page: Pop, maxWords: 2},
  highlight: {Page: Highlight, maxWords: 4},
  karaoke: {Page: Karaoke, maxWords: 12},
};
