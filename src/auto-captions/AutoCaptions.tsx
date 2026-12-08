import React, {useMemo} from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig} from 'remotion';
import captions from '../../data/auto-captions/kennedy-moon.captions.json';
import {COLORS, FONT_BODY} from '../theme';
import type {AutoCaptionsProps} from './schema';
import {STYLES, makePages} from './styles';

const TAIL_MS = 600; // keeps the video within the 29.4 s clip
export const AUTO_CAPTIONS_DURATION = Math.ceil(((captions[captions.length - 1].endMs + TAIL_MS) / 1000) * 30);

export const AutoCaptions: React.FC<AutoCaptionsProps> = ({style, accent, footage, label, credit}) => {
  const {fps} = useVideoConfig();
  const {Page, maxWords} = STYLES[style];
  const pages = useMemo(() => makePages(captions, maxWords), [maxWords]);
  const src = staticFile(footage);
  return (
    <AbsoluteFill style={{background: COLORS.bg, fontFamily: FONT_BODY}}>
      {/* Blurred copy fills the vertical frame; the sharp 4:3 footage sits on top. */}
      <AbsoluteFill style={{overflow: 'hidden'}}>
        <OffthreadVideo
          src={src}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(40px) brightness(0.35)', transform: 'scale(1.25)'}}
        />
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          top: 170,
          width: '100%',
          textAlign: 'center',
          color: accent,
          fontSize: 36,
          fontWeight: 600,
          letterSpacing: 5,
        }}
      >
        {label}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 260,
          left: 60,
          width: 960,
          height: 720,
          borderRadius: 32,
          overflow: 'hidden',
          boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
        }}
      >
        <OffthreadVideo src={src} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      <AbsoluteFill style={{top: 1060, height: 640, padding: '0 70px', justifyContent: 'center', alignItems: 'center'}}>
        {pages.map((page, i) => {
          const next = pages[i + 1];
          const from = Math.round((page.startMs / 1000) * fps);
          const until = Math.round(((next ? next.startMs : page.endMs + TAIL_MS) / 1000) * fps);
          return (
            <Sequence key={page.startMs} from={from} durationInFrames={Math.max(1, until - from)} layout="none">
              <Page page={page} accent={accent} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <div style={{position: 'absolute', bottom: 80, width: '100%', textAlign: 'center', color: COLORS.muted, fontSize: 30}}>{credit}</div>
    </AbsoluteFill>
  );
};
