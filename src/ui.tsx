import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {COLORS, FONT_BODY, FONT_HEADING} from './theme';

type Kids = {children: React.ReactNode};

export const useEnter = (delay = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping: 200}});
};

export const Reveal: React.FC<Kids & {delay?: number; style?: React.CSSProperties}> = ({delay = 0, children, style}) => {
  const p = useEnter(delay);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * 60}px)`, ...style}}>{children}</div>;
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

export const Kicker: React.FC<Kids & {color: string}> = ({children, color}) => (
  <Reveal>
    <div style={{fontSize: 40, letterSpacing: 6, fontWeight: 600, color, textTransform: 'uppercase', marginBottom: 32}}>
      {children}
    </div>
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
  const v = interpolate(frame - delay, [0, duration], [0, value], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return <>{v.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals})}</>;
};

// Continuous background behind every scene: a slow-moving glow in the accent color.
export const Backdrop: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  const x = 50 + Math.sin(frame / 90) * 25;
  const y = 30 + Math.cos(frame / 110) * 15;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${x}% ${y}%, color-mix(in srgb, ${accent} 22%, transparent) 0%, transparent 55%), ${COLORS.bg}`,
      }}
    />
  );
};
