import React from 'react';
import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT_BODY, FONT_HEADING} from '../theme';
import {DOING, DONE, TODO, TOTAL, type Task} from './AppWindow';
import {LIGHT, Mark} from './kit';

// The mobile app is designed on a 420x870 phone and scaled to the frame.
export const PHONE_W = 420;
export const PHONE_H = 870;
const BEZEL = 14;
const SCREEN_W = PHONE_W - BEZEL * 2;
const PAD = 20;
const LIST_Y = 240;
const CARD_H = 88;
const CARD_GAP = 12;
const CHECK_X = PAD + 16 + 17;

/** Where the finger taps (the first card's checkbox), in phone coordinates. */
export const PHONE_TAP = {x: BEZEL + CHECK_X, y: BEZEL + LIST_Y + CARD_H / 2};

const ease = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)} as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const slot = (j: number) => LIST_Y + j * (CARD_H + CARD_GAP);

const MobileCard: React.FC<{task: Task; y: number; x?: number; opacity?: number; checked?: number; done?: boolean; glow?: string}> = ({
  task,
  y,
  x = 0,
  opacity = 1,
  checked = 0,
  done,
  glow,
}) => (
  <div
    style={{
      position: 'absolute',
      left: PAD + x,
      top: y,
      width: SCREEN_W - PAD * 2,
      height: CARD_H,
      boxSizing: 'border-box',
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      padding: '0 16px',
      borderRadius: 18,
      background: LIGHT.card,
      border: `2px solid ${LIGHT.line}`,
      boxShadow: glow ? `0 10px 30px color-mix(in srgb, ${glow} 35%, transparent)` : '0 4px 10px rgba(20, 23, 43, 0.05)',
      opacity,
    }}
  >
    <div
      style={{
        width: 34,
        height: 34,
        flexShrink: 0,
        borderRadius: 17,
        border: `3px solid ${checked > 0 ? LIGHT.done : LIGHT.line}`,
        background: `color-mix(in srgb, ${LIGHT.done} ${checked * 100}%, white)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
      }}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" style={{opacity: checked, transform: `scale(${0.5 + checked * 0.5})`}}>
        <path d="M5 12.5 L10 17 L19 7" stroke="white" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
    <div>
      <div style={{fontSize: 21, fontWeight: 600, color: done ? LIGHT.sub : LIGHT.ink, textDecoration: done ? 'line-through' : 'none'}}>
        {task.title}
      </div>
      <div
        style={{
          display: 'inline-block',
          marginTop: 6,
          padding: '2px 10px',
          borderRadius: 999,
          fontSize: 14,
          fontWeight: 600,
          color: task.color,
          background: `color-mix(in srgb, ${task.color} 12%, white)`,
        }}
      >
        {task.tag}
      </div>
    </div>
  </div>
);

const NavIcon: React.FC<{i: number; color: string}> = ({i, color}) => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    {i === 0 && (
      <>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M3 10 H21 M8 3 V7 M16 3 V7" />
      </>
    )}
    {i === 1 && (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7 V12 L15 14" />
      </>
    )}
    {i === 2 && <path d="M3 7 C3 5.9 3.9 5 5 5 H10 L12 7 H19 C20.1 7 21 7.9 21 9 V18 C21 19.1 20.1 20 19 20 H5 C3.9 20 3 19.1 3 18 Z" />}
    {i === 3 && (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20 C2.5 15.5 15.5 15.5 15.5 20 M16 4.5 A3.5 3.5 0 0 1 16 11.5 M18 15 C20.5 15.6 21.5 17.5 21.5 20" />
      </>
    )}
  </svg>
);

/**
 * The same moment as the desktop board, on a phone: tap the checkbox of "Prepare demo", it slides out of Doing,
 * the tabs switch to Done and the card lands there with a check. Same frame numbers as AppWindow, so both stay in sync.
 */
export const PhoneApp: React.FC<{accent: string}> = ({accent}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const checkFill = interpolate(f, [62, 74], [0, 1], ease);
  const slideOut = interpolate(f, [82, 104], [0, 1], ease);
  const shiftUp = interpolate(f, [96, 112], [0, 1], ease);
  const toDone = interpolate(f, [114, 128], [0, 1], ease);
  const landed = f >= 122 ? spring({frame: f - 122, fps, config: {damping: 12}}) : 0;
  const doingCount = DOING.length - (f >= 90 ? 1 : 0);
  const doneCount = DONE.length + (f >= 110 ? 1 : 0);
  const progress = interpolate(f, [120, 150], [DONE.length / TOTAL, (DONE.length + 1) / TOTAL], ease);
  const fingerIn = interpolate(f, [34, 56], [0, 1], ease);
  const fingerOut = interpolate(f, [76, 92], [0, 1], ease);
  const press = f >= 58 && f < 68 ? 1 : 0;
  const ripple = interpolate(f, [60, 78], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tabW = (SCREEN_W - PAD * 2 - 8) / 3;
  const finger = {
    x: lerp(PHONE_W + 80, PHONE_TAP.x, fingerIn) + fingerOut * 120,
    y: lerp(PHONE_H + 80, PHONE_TAP.y, fingerIn) + fingerOut * 160,
  };

  return (
    <div
      style={{
        position: 'relative',
        width: PHONE_W,
        height: PHONE_H,
        boxSizing: 'border-box',
        padding: BEZEL,
        borderRadius: 66,
        background: '#0E1018',
        boxShadow: '0 40px 100px rgba(20, 23, 43, 0.25)',
        fontFamily: FONT_BODY,
      }}
    >
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 52, overflow: 'hidden', background: LIGHT.bg}}>
        {/* status bar + camera */}
        <div style={{position: 'absolute', left: 32, top: 16, fontSize: 17, fontWeight: 700, color: LIGHT.ink}}>9:41</div>
        <div
          style={{position: 'absolute', left: SCREEN_W / 2 - 60, top: 11, width: 120, height: 34, borderRadius: 17, background: '#0E1018'}}
        />
        <div style={{position: 'absolute', right: 28, top: 20, width: 28, height: 13, borderRadius: 4, border: `2px solid ${LIGHT.ink}`}} />
        {/* header */}
        <div style={{position: 'absolute', left: PAD, right: PAD, top: 64, display: 'flex', alignItems: 'center', gap: 12}}>
          <Mark size={40} accent={accent} />
          <div style={{fontFamily: FONT_HEADING, fontWeight: 700, fontSize: 34, color: LIGHT.ink, flex: 1}}>Today</div>
          <div style={{width: 40, height: 40, borderRadius: 20, background: `linear-gradient(135deg, ${accent}, #F783AC)`}} />
        </div>
        {/* progress */}
        <div style={{position: 'absolute', left: PAD, right: PAD, top: 124}}>
          <div style={{fontSize: 16, fontWeight: 600, color: LIGHT.sub, marginBottom: 8}}>
            {doneCount} of {TOTAL} done
          </div>
          <div style={{height: 10, borderRadius: 5, background: LIGHT.line, overflow: 'hidden'}}>
            <div style={{width: `${progress * 100}%`, height: '100%', borderRadius: 5, background: accent}} />
          </div>
        </div>
        {/* tabs */}
        <div
          style={{
            position: 'absolute',
            left: PAD,
            right: PAD,
            top: 176,
            height: 48,
            padding: 4,
            borderRadius: 16,
            background: '#E9EBF3',
            display: 'flex',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 4,
              left: 4 + lerp(tabW, tabW * 2, toDone),
              width: tabW,
              height: 40,
              borderRadius: 12,
              background: LIGHT.card,
              boxShadow: '0 2px 8px rgba(20, 23, 43, 0.10)',
            }}
          />
          {[
            ['To do', TODO.length],
            ['Doing', doingCount],
            ['Done', doneCount],
          ].map(([name, count], i) => {
            const active = i === (toDone > 0.5 ? 2 : 1);
            return (
              <div
                key={name}
                style={{
                  position: 'relative',
                  width: tabW,
                  lineHeight: '40px',
                  textAlign: 'center',
                  fontSize: 17,
                  fontWeight: 700,
                  color: active ? LIGHT.ink : LIGHT.sub,
                }}
              >
                {name} <span style={{color: active ? accent : LIGHT.sub}}>{count}</span>
              </div>
            );
          })}
        </div>
        {/* Doing list */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - toDone, transform: `translateX(${-toDone * 60}px)`}}>
          <MobileCard task={DOING[1]} y={lerp(slot(1), slot(0), shiftUp)} />
          <MobileCard task={DOING[0]} y={slot(0)} x={slideOut * SCREEN_W} opacity={1 - slideOut * 0.6} checked={checkFill} />
        </div>
        {/* Done list */}
        <div style={{position: 'absolute', inset: 0, opacity: toDone, transform: `translateX(${(1 - toDone) * 60}px)`}}>
          {landed > 0 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                transform: `scale(${0.85 + landed * 0.15})`,
                transformOrigin: `50% ${slot(0) + CARD_H / 2}px`,
                opacity: landed,
              }}
            >
              <MobileCard task={DOING[0]} y={slot(0)} checked={1} done glow={accent} />
            </div>
          )}
          {DONE.map((t, j) => (
            <MobileCard key={t.title} task={t} y={lerp(slot(j), slot(j + 1), Math.min(1, landed * 1.5))} checked={1} done />
          ))}
        </div>
        {/* bottom navigation */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: 92,
            background: LIGHT.card,
            borderTop: `2px solid ${LIGHT.line}`,
            display: 'flex',
            justifyContent: 'space-around',
            paddingTop: 12,
          }}
        >
          {['Today', 'Upcoming', 'Projects', 'Team'].map((label, i) => (
            <div
              key={label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
                fontSize: 13,
                fontWeight: 600,
                color: i === 0 ? accent : LIGHT.sub,
              }}
            >
              <NavIcon i={i} color={i === 0 ? accent : LIGHT.sub} />
              {label}
            </div>
          ))}
        </div>
      </div>
      {/* finger */}
      <div
        style={{
          position: 'absolute',
          left: finger.x - 32,
          top: finger.y - 32,
          width: 64,
          height: 64,
          borderRadius: 32,
          background: 'rgba(20, 23, 43, 0.22)',
          border: '3px solid rgba(255, 255, 255, 0.9)',
          opacity: fingerIn * (1 - fingerOut),
          transform: `scale(${1 - press * 0.18})`,
        }}
      />
      {ripple > 0 && ripple < 1 && (
        <div
          style={{
            position: 'absolute',
            left: PHONE_TAP.x - 32 - ripple * 40,
            top: PHONE_TAP.y - 32 - ripple * 40,
            width: 64 + ripple * 80,
            height: 64 + ripple * 80,
            borderRadius: '50%',
            border: `3px solid ${accent}`,
            opacity: 1 - ripple,
          }}
        />
      )}
    </div>
  );
};
