import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useBass} from './audio';
import {COLORS, FONT_BODY, FONT_HEADING} from './theme';

type Kids = {children: React.ReactNode};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const useEnter = (delay = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping: 200}});
};

/** Fade + rise + unblur. */
export const Reveal: React.FC<Kids & {delay?: number; style?: React.CSSProperties}> = ({delay = 0, children, style}) => {
  const p = useEnter(delay);
  return (
    <div style={{opacity: p, transform: `translateY(${(1 - p) * 60}px)`, filter: `blur(${(1 - p) * 12}px)`, ...style}}>{children}</div>
  );
};

export const Scene: React.FC<Kids & {center?: boolean}> = ({children, center}) => (
  <AbsoluteFill
    style={{
      padding: '0 96px',
      justifyContent: 'center',
      alignItems: center ? 'center' : 'stretch',
      textAlign: center ? 'center' : 'left',
      fontFamily: FONT_BODY,
      color: COLORS.text,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Slow push-in for the whole scene. */
export const Camera: React.FC<Kids> = ({children}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{transform: `scale(${1 + frame * 0.0004})`}}>{children}</AbsoluteFill>;
};

export const Kicker: React.FC<Kids & {color: string}> = ({children, color}) => (
  <Reveal>
    <div style={{fontSize: 40, letterSpacing: 6, fontWeight: 600, color, textTransform: 'uppercase', marginBottom: 32}}>{children}</div>
  </Reveal>
);

export const Big: React.FC<Kids & {size?: number; style?: React.CSSProperties}> = ({children, size = 120, style}) => (
  <div
    style={{
      fontFamily: FONT_HEADING,
      fontWeight: 700,
      fontSize: size,
      lineHeight: 1.05,
      letterSpacing: -2,
      fontVariantNumeric: 'tabular-nums',
      ...style,
    }}
  >
    {children}
  </div>
);

export const Counter: React.FC<{value: number; decimals?: number; delay?: number; duration?: number}> = ({
  value,
  decimals = 0,
  delay = 0,
  duration = 45,
}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame - delay, [0, duration], [0, value], {...clamp, easing: Easing.out(Easing.cubic)});
  return <>{v.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals})}</>;
};

/** Huge outlined text filling the screen behind a scene; the outline breathes with the bass. */
export const Giant: React.FC<{text: string; color: string}> = ({text, color}) => {
  const frame = useCurrentFrame();
  const bass = useBass();
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', overflow: 'hidden'}}>
      <div
        style={{
          fontFamily: FONT_HEADING,
          fontWeight: 700,
          fontSize: 640,
          lineHeight: 1,
          letterSpacing: -24,
          color: 'transparent',
          WebkitTextStroke: `4px color-mix(in srgb, ${color} ${12 + bass * 18}%, transparent)`,
          transform: `rotate(-90deg) scale(${1.02 + frame * 0.0008})`,
          opacity: interpolate(frame, [0, 20], [0, 1], clamp),
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** Confetti burst from (x, y), deterministic. */
export const Burst: React.FC<{color: string; delay: number; x?: number; y?: number; count?: number}> = ({
  color,
  delay,
  x = 540,
  y = 960,
  count = 48,
}) => {
  const t = useCurrentFrame() - delay;
  if (t < 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: count}, (_, i) => {
        const a = random(`a${i}`) * Math.PI * 2;
        const d = (300 + random(`d${i}`) * 500) * (1 - Math.exp(-t / 10));
        const size = 12 + random(`z${i}`) * 18;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x + Math.cos(a) * d,
              top: y + Math.sin(a) * d + 0.35 * t * t,
              width: size,
              height: size * 0.5,
              borderRadius: 4,
              background: i % 3 === 0 ? COLORS.text : color,
              opacity: interpolate(t, [0, 35, 55], [1, 1, 0], clamp),
              transform: `rotate(${t * (6 + random(`r${i}`) * 12)}deg)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Continuous background behind every scene: two glows that pulse with the bass, plus film grain. */
export const Backdrop: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  const bass = useBass();
  const x1 = 50 + Math.sin(frame / 90) * 25;
  const y1 = 28 + Math.cos(frame / 110) * 12;
  const x2 = 50 + Math.cos(frame / 120) * 30;
  const y2 = 78 + Math.sin(frame / 95) * 10;
  const glow = (pct: number) => `color-mix(in srgb, ${accent} ${pct}%, transparent)`;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${x1}% ${y1}%, ${glow(14 + bass * 14)} 0%, transparent 55%), radial-gradient(circle at ${x2}% ${y2}%, ${glow(8 + bass * 10)} 0%, transparent 50%), ${COLORS.bg}`,
        }}
      />
      <Img
        src={staticFile('grain.png')}
        style={{
          position: 'absolute',
          width: '130%',
          height: '130%',
          objectFit: 'cover',
          opacity: 0.09,
          mixBlendMode: 'overlay',
          transform: `translate(${-random(`gx${Math.floor(frame / 2)}`) * 20}%, ${-random(`gy${Math.floor(frame / 2)}`) * 20}%)`,
        }}
      />
    </AbsoluteFill>
  );
};
