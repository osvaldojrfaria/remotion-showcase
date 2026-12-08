import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_BODY, FONT_HEADING} from '../theme';
import {LIGHT, Mark} from './kit';

// The app UI is designed at 1400x860 and scaled to the frame.
export const WIN_W = 1400;
export const WIN_H = 860;
const BAR = 56;
const SIDE = 270;
const GAP = 28;
const COL_W = (WIN_W - SIDE - 80 - GAP * 2) / 3;
const CARD_H = 92;
const colX = (i: number) => SIDE + 40 + i * (COL_W + GAP);
const cardY = (j: number) => BAR + 120 + j * (CARD_H + 16);

/** The slot the dragged card lands in, in window coordinates. */
export const DROP_SLOT = {x: colX(2) + COL_W / 2, y: cardY(2) + CARD_H / 2};

export type Task = {title: string; tag: string; color: string};
export const TODO: Task[] = [
  {title: 'Write launch post', tag: 'Marketing', color: '#E8590C'},
  {title: 'Plan next sprint', tag: 'Team', color: '#1C7ED6'},
];
export const DOING: Task[] = [
  {title: 'Prepare demo', tag: 'Product', color: '#7048E8'},
  {title: 'Fix login bug', tag: 'Bug', color: '#E03131'},
];
export const DONE: Task[] = [
  {title: 'Book the venue', tag: 'Events', color: '#2F9E44'},
  {title: 'Weekly team sync', tag: 'Team', color: '#1C7ED6'},
];
export const TOTAL = TODO.length + DOING.length + DONE.length;

const ease = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)} as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Card: React.FC<{task: Task; x: number; y: number; done?: boolean; lift?: number; check?: number}> = ({
  task,
  x,
  y,
  done,
  lift = 0,
  check = 0,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: COL_W,
      height: CARD_H,
      boxSizing: 'border-box',
      padding: '16px 20px',
      borderRadius: 16,
      background: LIGHT.card,
      border: `2px solid ${LIGHT.line}`,
      boxShadow: `0 ${4 + lift * 20}px ${10 + lift * 40}px rgba(20, 23, 43, ${0.06 + lift * 0.16})`,
      transform: `scale(${1 + lift * 0.04}) rotate(${lift * -2}deg)`,
      zIndex: lift > 0 ? 10 : 1,
    }}
  >
    <div style={{fontSize: 24, fontWeight: 600, color: done ? LIGHT.sub : LIGHT.ink, textDecoration: done ? 'line-through' : 'none'}}>
      {task.title}
    </div>
    <div
      style={{
        display: 'inline-block',
        marginTop: 10,
        padding: '3px 12px',
        borderRadius: 999,
        fontSize: 17,
        fontWeight: 600,
        color: task.color,
        background: `color-mix(in srgb, ${task.color} 12%, white)`,
      }}
    >
      {task.tag}
    </div>
    {check > 0 && (
      <div
        style={{
          position: 'absolute',
          right: 16,
          top: 24,
          width: 44,
          height: 44,
          borderRadius: 22,
          background: LIGHT.done,
          transform: `scale(${check})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="26" height="26" viewBox="0 0 24 24">
          <path d="M5 12.5 L10 17 L19 7" stroke="white" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    )}
  </div>
);

const Cursor: React.FC<{x: number; y: number; press: number}> = ({x, y, press}) => (
  <svg
    width="44"
    height="60"
    viewBox="0 0 30 42"
    style={{
      position: 'absolute',
      left: x,
      top: y,
      zIndex: 20,
      transform: `scale(${1 - press * 0.15})`,
      transformOrigin: 'top left',
      filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.25))',
    }}
  >
    <path d="M1 1 L1 33 L9.5 25 L15 38 L21 35.5 L15.5 23 L27 23 Z" fill={LIGHT.ink} stroke="white" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

/**
 * The product moment: the cursor picks "Prepare demo" from Doing, drops it in Done, the card gets a check
 * and today's progress goes up. f = frames since the scene started.
 */
export const AppWindow: React.FC<{accent: string; appName: string}> = ({accent, appName}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const from = {x: colX(1), y: cardY(0)};
  const to = {x: colX(2), y: cardY(DONE.length)};
  const drag = interpolate(f, [66, 116], [0, 1], ease);
  const card = {x: lerp(from.x, to.x, drag), y: lerp(from.y, to.y, drag)};
  const lift =
    f < 60
      ? 0
      : f < 118
        ? spring({frame: f - 60, fps, config: {damping: 14}, durationInFrames: 8})
        : 1 - spring({frame: f - 118, fps, config: {damping: 14}, durationInFrames: 8});
  const released = f >= 118;
  const check = released ? spring({frame: f - 120, fps, config: {damping: 10}}) : 0;
  const doneCount = DONE.length + (released ? 1 : 0);
  const progress = interpolate(f, [120, 150], [DONE.length / TOTAL, (DONE.length + 1) / TOTAL], ease);
  const shiftUp = interpolate(f, [80, 100], [0, 1], ease);

  // Cursor: in from the corner, grab the card (center), follow it, then drift away.
  const grab = {x: from.x + COL_W * 0.55, y: from.y + CARD_H * 0.5};
  const approach = interpolate(f, [18, 58], [0, 1], ease);
  const leave = interpolate(f, [140, 175], [0, 1], ease);
  const cursor =
    f < 66
      ? {x: lerp(WIN_W + 60, grab.x, approach), y: lerp(WIN_H + 60, grab.y, approach)}
      : {x: card.x + COL_W * 0.55 + leave * 160, y: card.y + CARD_H * 0.5 + leave * 120};
  const press = f >= 60 && f < 118 ? 1 : 0;

  return (
    <div
      style={{
        position: 'relative',
        width: WIN_W,
        height: WIN_H,
        borderRadius: 28,
        overflow: 'hidden',
        background: LIGHT.bg,
        border: `2px solid ${LIGHT.line}`,
        boxShadow: '0 40px 100px rgba(20, 23, 43, 0.18)',
        fontFamily: FONT_BODY,
      }}
    >
      {/* window bar */}
      <div
        style={{
          height: BAR,
          background: LIGHT.card,
          borderBottom: `2px solid ${LIGHT.line}`,
          display: 'flex',
          alignItems: 'center',
          padding: '0 22px',
          gap: 10,
        }}
      >
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
          <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />
        ))}
        <div style={{marginLeft: 20, fontSize: 20, color: LIGHT.sub, fontWeight: 600}}>{appName} · Today</div>
      </div>
      {/* sidebar */}
      <div
        style={{
          position: 'absolute',
          top: BAR,
          left: 0,
          width: SIDE,
          bottom: 0,
          background: LIGHT.card,
          borderRight: `2px solid ${LIGHT.line}`,
          padding: 28,
          boxSizing: 'border-box',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 36}}>
          <Mark size={46} accent={accent} />
          <div style={{fontFamily: FONT_HEADING, fontWeight: 700, fontSize: 30, color: LIGHT.ink}}>{appName}</div>
        </div>
        {['Today', 'Upcoming', 'Projects', 'Team'].map((item, i) => (
          <div
            key={item}
            style={{
              padding: '14px 18px',
              borderRadius: 14,
              marginBottom: 6,
              fontSize: 22,
              fontWeight: 600,
              color: i === 0 ? accent : LIGHT.sub,
              background: i === 0 ? `color-mix(in srgb, ${accent} 10%, white)` : 'transparent',
            }}
          >
            {item}
          </div>
        ))}
        <div style={{position: 'absolute', left: 28, right: 28, bottom: 36}}>
          <div style={{fontSize: 18, color: LIGHT.sub, fontWeight: 600, marginBottom: 10}}>
            Today · {doneCount}/{TOTAL} done
          </div>
          <div style={{height: 12, borderRadius: 6, background: LIGHT.line, overflow: 'hidden'}}>
            <div style={{width: `${progress * 100}%`, height: '100%', borderRadius: 6, background: accent}} />
          </div>
        </div>
      </div>
      {/* board */}
      {['To do', 'Doing', 'Done'].map((name, i) => {
        const count = i === 0 ? TODO.length : i === 1 ? DOING.length - (f >= 66 ? 1 : 0) : doneCount;
        return (
          <div
            key={name}
            style={{
              position: 'absolute',
              left: colX(i),
              top: BAR + 50,
              fontFamily: FONT_HEADING,
              fontSize: 26,
              fontWeight: 700,
              color: LIGHT.ink,
            }}
          >
            {name} <span style={{color: LIGHT.sub, fontWeight: 500}}>{count}</span>
          </div>
        );
      })}
      {TODO.map((t, j) => (
        <Card key={t.title} task={t} x={colX(0)} y={cardY(j)} />
      ))}
      <Card task={DOING[1]} x={colX(1)} y={lerp(cardY(1), cardY(0), shiftUp)} />
      {DONE.map((t, j) => (
        <Card key={t.title} task={t} x={colX(2)} y={cardY(j)} done />
      ))}
      <Card task={DOING[0]} x={card.x} y={card.y} lift={lift} done={released} check={check} />
      <Cursor x={cursor.x} y={cursor.y} press={press} />
    </div>
  );
};
