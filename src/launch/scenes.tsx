import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame} from 'remotion';
import {useBass} from '../audio';
import {FONT_HEADING} from '../theme';
import {Burst} from '../ui';
import {AppWindow, DROP_SLOT, WIN_H, WIN_W} from './AppWindow';
import {PHONE_H, PHONE_TAP, PHONE_W, PhoneApp} from './Phone';
import {Headline, LIGHT, Mark, useLayout, usePop} from './kit';
import type {LaunchProps as P} from './schema';

const clampIn = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)} as const;
const CHIPS = [
  'Emails',
  'Chats',
  'Sticky notes',
  'Spreadsheets',
  'Reminders',
  'Calendars',
  'Docs',
  'To-dos',
  'Meetings',
  'Notes',
  'Tabs',
  'Lists',
];

/** Chaos: work scattered everywhere, then sucked into one point. */
export const Hook: React.FC<P> = () => {
  const frame = useCurrentFrame();
  const {width, height, portrait} = useLayout();
  const suck = interpolate(frame, [66, 86], [0, 1], clampIn);
  const first = usePop(4, 200);
  const second = usePop(40, 200);
  return (
    <AbsoluteFill>
      {CHIPS.map((c, i) => {
        const x0 = 40 + random(`x${i}`) * (width - 380);
        const y0 = 60 + random(`y${i}`) * (height - 200);
        const appear = popAt(frame, i * 2);
        const x = interpolate(suck, [0, 1], [x0 + Math.sin(frame / 9 + i) * 14, width / 2 - 100]);
        const y = interpolate(suck, [0, 1], [y0 + Math.cos(frame / 11 + i * 2) * 12, height / 2 - 40]);
        return (
          <div
            key={c}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              padding: '18px 30px',
              borderRadius: 18,
              background: LIGHT.card,
              border: `2px solid ${LIGHT.line}`,
              boxShadow: '0 12px 30px rgba(20, 23, 43, 0.10)',
              fontSize: 36,
              fontWeight: 600,
              color: LIGHT.sub,
              transform: `rotate(${(random(`r${i}`) - 0.5) * 24}deg) scale(${appear * (1 - suck)})`,
            }}
          >
            {c}
          </div>
        );
      })}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div
          style={{
            position: 'relative',
            padding: '30px 60px',
            borderRadius: 40,
            background: 'rgba(245, 246, 250, 0.92)',
            boxShadow: '0 0 80px 40px rgba(245, 246, 250, 0.9)',
          }}
        >
          <div
            style={{
              fontFamily: FONT_HEADING,
              fontWeight: 700,
              fontSize: portrait ? 110 : 120,
              letterSpacing: -3,
              color: LIGHT.ink,
              textAlign: 'center',
              lineHeight: 1.05,
            }}
          >
            <div style={{opacity: first}}>Too many tasks.</div>
            <div style={{opacity: second, transform: `translateY(${(1 - second) * 30}px)`, color: LIGHT.sub}}>Too many tabs.</div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// spring without a hook, so it can run inside map()
const popAt = (frame: number, delay: number) =>
  interpolate(frame - delay, [0, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});

export const Logo: React.FC<P> = ({appName, tagline, accent}) => {
  const frame = useCurrentFrame();
  const icon = usePop(0, 10);
  const draw = interpolate(frame, [8, 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{transform: `scale(${icon})`}}>
        <Mark size={220} accent={accent} draw={draw} />
      </div>
      <div
        style={{
          display: 'flex',
          marginTop: 40,
          fontFamily: FONT_HEADING,
          fontWeight: 700,
          fontSize: 150,
          letterSpacing: -4,
          color: LIGHT.ink,
        }}
      >
        {appName.split('').map((ch, i) => {
          const p = interpolate(frame - 14 - i * 3, [0, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <span key={i} style={{opacity: p, transform: `translateY(${(1 - p) * 40}px)`, display: 'inline-block'}}>
              {ch}
            </span>
          );
        })}
      </div>
      <Headline size={56} delay={36} style={{color: LIGHT.sub, fontWeight: 500, marginTop: 10}}>
        {tagline}
      </Headline>
    </AbsoluteFill>
  );
};

export const Product: React.FC<P> = ({accent, appName}) => {
  const {width, height, landscape, portrait} = useLayout();
  const desktopIn = usePop(0, 16);
  const phoneIn = usePop(portrait ? 0 : 8, 16);
  const enter = (p: number): React.CSSProperties => ({opacity: p, translate: `0 ${(1 - p) * 120}px`});

  // Landscape: the desktop app. Portrait: the phone app. Square: both, in sync.
  const desk = landscape
    ? (() => {
        const scale = Math.min((width * 0.88) / WIN_W, (height * 0.7) / WIN_H);
        return {scale, left: (width - WIN_W * scale) / 2, top: height * 0.58 - (WIN_H * scale) / 2};
      })()
    : portrait
      ? null
      : {scale: 0.6, left: width - 40 - WIN_W * 0.6, top: 290};
  const phone = landscape
    ? null
    : portrait
      ? (() => {
          const scale = (height * 0.64) / PHONE_H;
          return {scale, left: (width - PHONE_W * scale) / 2, top: height * 0.6 - (PHONE_H * scale) / 2};
        })()
      : {scale: 0.82, left: 40, top: 290};
  const headlineBottom = Math.min(desk?.top ?? Infinity, phone?.top ?? Infinity);
  const burst = desk
    ? {x: desk.left + DROP_SLOT.x * desk.scale, y: desk.top + DROP_SLOT.y * desk.scale}
    : {x: phone!.left + PHONE_TAP.x * phone!.scale + 120, y: phone!.top + PHONE_TAP.y * phone!.scale};

  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: headlineBottom,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Headline size={landscape ? 84 : 96} delay={6}>
          {portrait ? 'Tap. ' : 'Drag. Drop. '}
          <span style={{color: accent}}>Done.</span>
        </Headline>
      </div>
      {desk && (
        <div style={{position: 'absolute', left: desk.left, top: desk.top, width: WIN_W, height: WIN_H, ...enter(desktopIn)}}>
          <div
            style={{
              width: WIN_W,
              height: WIN_H,
              transform: `scale(${desk.scale * (0.92 + desktopIn * 0.08)})`,
              transformOrigin: 'top left',
            }}
          >
            <AppWindow accent={accent} appName={appName} />
          </div>
        </div>
      )}
      {phone && (
        <div style={{position: 'absolute', left: phone.left, top: phone.top, ...enter(phoneIn)}}>
          <div
            style={{
              width: PHONE_W,
              height: PHONE_H,
              transform: `scale(${phone.scale * (0.92 + phoneIn * 0.08)})`,
              transformOrigin: 'top left',
            }}
          >
            <PhoneApp accent={accent} />
          </div>
        </div>
      )}
      <Burst color={accent} delay={122} x={burst.x} y={burst.y} count={36} />
    </AbsoluteFill>
  );
};

const Icon: React.FC<{kind: number; accent: string}> = ({kind, accent}) => (
  <svg width="72" height="72" viewBox="0 0 48 48">
    <rect width="48" height="48" rx="14" fill={`color-mix(in srgb, ${accent} 12%, white)`} />
    {kind === 0 && <path d="M26 8 L14 27 H23 L21 40 L34 20 H25 Z" fill={accent} />}
    {kind === 1 && (
      <g fill="none" stroke={accent} strokeWidth="3.5">
        <circle cx="24" cy="24" r="14" />
        <circle cx="24" cy="24" r="7" />
        <circle cx="24" cy="24" r="1.5" fill={accent} />
      </g>
    )}
    {kind === 2 && (
      <g fill={accent}>
        <circle cx="18" cy="18" r="6" />
        <circle cx="31" cy="20" r="5" />
        <path d="M7 37 C7 28 29 28 29 37 Z" />
        <path d="M27 36 C27 30 41 29 41 36 Z" opacity="0.6" />
      </g>
    )}
  </svg>
);

const BENEFITS = [
  ['Plan in seconds', 'Type a task, press enter. Done.'],
  ['Focus on today', 'One board for what matters now.'],
  ['Share with your team', 'Everyone sees the same plan.'],
];

export const Benefits: React.FC<P> = ({accent}) => {
  const {portrait, landscape} = useLayout();
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: portrait ? '0 70px' : '0 60px'}}>
      <Headline size={landscape ? 80 : 88} style={{marginBottom: portrait ? 70 : 60}}>
        Why teams love it
      </Headline>
      <div style={{display: 'flex', flexDirection: portrait ? 'column' : 'row', gap: 32, width: '100%', justifyContent: 'center'}}>
        {BENEFITS.map(([title, text], i) => (
          <BenefitCard key={title} title={title} text={text} i={i} accent={accent} wide={portrait} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const BenefitCard: React.FC<{title: string; text: string; i: number; accent: string; wide: boolean}> = ({title, text, i, accent, wide}) => {
  const p = usePop(14 + i * 14, 14);
  return (
    <div
      style={{
        flex: wide ? undefined : 1,
        maxWidth: wide ? undefined : 520,
        display: 'flex',
        flexDirection: wide ? 'row' : 'column',
        alignItems: wide ? 'center' : 'flex-start',
        gap: 24,
        padding: '36px 40px',
        borderRadius: 32,
        background: LIGHT.card,
        border: `2px solid ${LIGHT.line}`,
        boxShadow: '0 20px 50px rgba(20, 23, 43, 0.08)',
        opacity: p,
        transform: `translateY(${(1 - p) * 60}px) scale(${0.9 + p * 0.1})`,
      }}
    >
      <Icon kind={i} accent={accent} />
      <div>
        <div style={{fontFamily: FONT_HEADING, fontWeight: 700, fontSize: 44, color: LIGHT.ink, lineHeight: 1.1}}>{title}</div>
        <div style={{fontSize: 30, color: LIGHT.sub, marginTop: 10, lineHeight: 1.3}}>{text}</div>
      </div>
    </div>
  );
};

export const Cta: React.FC<P> = ({appName, tagline, accent, cta, platforms}) => {
  const frame = useCurrentFrame();
  const bass = useBass();
  const btn = usePop(20, 10);
  const pulse = 1 + Math.max(0, Math.sin((frame - 30) / 6)) * 0.03 * (frame > 30 ? 1 : 0) + bass * 0.03;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
        <Mark size={110} accent={accent} />
        <div style={{fontFamily: FONT_HEADING, fontWeight: 700, fontSize: 96, letterSpacing: -3, color: LIGHT.ink}}>{appName}</div>
      </div>
      <Headline size={64} delay={6} style={{marginTop: 30, color: LIGHT.sub, fontWeight: 500}}>
        {tagline}
      </Headline>
      <div
        style={{
          marginTop: 60,
          padding: '30px 80px',
          borderRadius: 999,
          background: accent,
          color: 'white',
          fontFamily: FONT_HEADING,
          fontWeight: 700,
          fontSize: 56,
          boxShadow: `0 20px 50px color-mix(in srgb, ${accent} 45%, transparent)`,
          opacity: btn,
          transform: `scale(${btn * pulse})`,
        }}
      >
        {cta} →
      </div>
      <Headline size={34} delay={34} style={{marginTop: 40, color: LIGHT.sub, fontWeight: 500, letterSpacing: 2}}>
        {platforms}
      </Headline>
    </AbsoluteFill>
  );
};
