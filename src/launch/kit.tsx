import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {useBass} from '../audio';
import {FONT_BODY, FONT_HEADING} from '../theme';

export const LIGHT = {
  bg: '#F5F6FA',
  ink: '#14172B',
  sub: '#5B6178',
  line: '#E3E6EF',
  card: '#FFFFFF',
  done: '#22A06B',
};

/** Same code, three formats: everything reads the frame size from here. */
export const useLayout = () => {
  const {width, height} = useVideoConfig();
  const portrait = height > width * 1.2;
  const landscape = width > height * 1.2;
  return {width, height, portrait, landscape, square: !portrait && !landscape};
};

export const usePop = (delay = 0, damping = 14) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping}});
};

export const Headline: React.FC<{children: React.ReactNode; size?: number; delay?: number; style?: React.CSSProperties}> = ({
  children,
  size = 96,
  delay = 0,
  style,
}) => {
  const p = usePop(delay, 200);
  return (
    <div
      style={{
        fontFamily: FONT_HEADING,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1.05,
        letterSpacing: -2,
        color: LIGHT.ink,
        textAlign: 'center',
        opacity: p,
        transform: `translateY(${(1 - p) * 40}px)`,
        filter: `blur(${(1 - p) * 10}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** App icon: rounded square with a check that draws itself. */
export const Mark: React.FC<{size: number; accent: string; draw?: number}> = ({size, accent, draw = 1}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs>
      <linearGradient id="mark" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={`color-mix(in srgb, ${accent} 70%, white)`} />
        <stop offset="1" stopColor={accent} />
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="28" fill="url(#mark)" />
    <path
      d="M28 52 L44 67 L73 36"
      stroke="white"
      strokeWidth="11"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - draw}
    />
  </svg>
);

/** Light background: dotted grid and two soft accent glows that pulse with the bass. */
export const LightBackdrop: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  const bass = useBass();
  const glow = (pct: number) => `color-mix(in srgb, ${accent} ${pct}%, transparent)`;
  return (
    <AbsoluteFill style={{background: LIGHT.bg, fontFamily: FONT_BODY}}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${LIGHT.line} 2px, transparent 2px)`,
          backgroundSize: '36px 36px',
          backgroundPosition: `${frame * 0.3}px ${frame * 0.3}px`,
          opacity: 0.9,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${20 + Math.sin(frame / 80) * 8}% 20%, ${glow(10 + bass * 10)} 0%, transparent 45%), radial-gradient(circle at ${80 + Math.cos(frame / 90) * 8}% 85%, ${glow(8 + bass * 10)} 0%, transparent 45%)`,
          opacity: interpolate(frame, [0, 15], [0, 1], {extrapolateRight: 'clamp'}),
        }}
      />
    </AbsoluteFill>
  );
};
