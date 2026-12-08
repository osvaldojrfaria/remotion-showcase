import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_HEADING} from './theme';

type Word = {text: string; start: number; end: number};

/** Karaoke-style captions: the spoken word lights up in the accent color, in sync with the voice. */
export const Captions: React.FC<{words: Word[]; accent: string}> = ({words, accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  // Exactly one highlighted word: the last one that has started (none during pauses).
  let current = -1;
  words.forEach((w, i) => {
    if (t >= w.start) current = i;
  });
  if (current >= 0 && t > words[current].end + 0.25) current = -1;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 110}}>
      <div
        style={{
          maxWidth: 920,
          textAlign: 'center',
          fontFamily: FONT_HEADING,
          fontWeight: 700,
          fontSize: 52,
          lineHeight: 1.25,
          padding: '18px 34px',
          borderRadius: 28,
          background: 'rgba(11, 15, 26, 0.75)',
          opacity: interpolate(frame, [0, 6], [0, 1], {extrapolateRight: 'clamp'}),
        }}
      >
        {words.map((w, i) => {
          const spoken = t >= w.start;
          const isCurrent = i === current;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                marginRight: 14,
                color: isCurrent ? accent : spoken ? COLORS.text : 'rgba(244, 246, 251, 0.28)',
                textShadow: isCurrent ? `0 0 24px ${accent}` : 'none',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
