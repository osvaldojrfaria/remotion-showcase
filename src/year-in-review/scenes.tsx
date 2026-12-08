import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COLORS} from '../theme';
import {Big, Counter, Kicker, Reveal, Scene, useEnter} from '../ui';
import type {YearInReviewProps as P} from './schema';

const MONTH_INITIALS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)} as const;

export const Intro: React.FC<P> = ({name, year, accent}) => (
  <Scene>
    <Reveal>
      <Big size={150}>Hey {name},</Big>
    </Reveal>
    <Reveal delay={18}>
      <Big size={96} style={{color: COLORS.muted, fontWeight: 500, marginTop: 24}}>
        this was your <span style={{color: accent}}>{year}</span> in running.
      </Big>
    </Reveal>
  </Scene>
);

export const Distance: React.FC<P> = ({totalKm, runs, hours, accent}) => (
  <Scene>
    <Kicker color={accent}>Distance</Kicker>
    <Big size={260}>
      <Counter value={totalKm} delay={8} duration={50} />
    </Big>
    <Big size={90} style={{color: COLORS.muted, fontWeight: 500}}>
      kilometers
    </Big>
    <Reveal delay={55} style={{marginTop: 60, fontSize: 52}}>
      in <b>{runs}</b> runs · <b>{hours}</b> hours
    </Reveal>
  </Scene>
);

export const Months: React.FC<P> = ({monthlyKm, accent}) => {
  const frame = useCurrentFrame();
  const max = Math.max(...monthlyKm);
  const best = monthlyKm.indexOf(max);
  const H = 700;
  return (
    <Scene>
      <Kicker color={accent}>Month by month</Kicker>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 18, height: H, marginTop: 20}}>
        {monthlyKm.map((km, i) => {
          const g = interpolate(frame - 10 - i * 4, [0, 30], [0, 1], clamp);
          return (
            <div
              key={i}
              style={{flex: 1, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end'}}
            >
              <div style={{width: '100%', height: (km / max) * (H - 70) * g, borderRadius: 14, background: i === best ? accent : COLORS.line}} />
              <div style={{marginTop: 16, fontSize: 34, fontWeight: 600, color: i === best ? accent : COLORS.muted}}>{MONTH_INITIALS[i]}</div>
            </div>
          );
        })}
      </div>
      <Reveal delay={70} style={{marginTop: 56}}>
        <div style={{fontSize: 44, color: COLORS.muted}}>Strongest month</div>
        <Big size={110}>{MONTH_NAMES[best]}</Big>
        <Big size={80} style={{color: accent, marginTop: 8}}>
          {Math.round(max)} km
        </Big>
      </Reveal>
    </Scene>
  );
};

const Card: React.FC<{label: string; value: string; unit: string; delay: number; accent: string}> = ({label, value, unit, delay, accent}) => {
  const p = useEnter(delay);
  return (
    <div
      style={{
        background: COLORS.panel,
        border: `2px solid ${COLORS.line}`,
        borderRadius: 36,
        padding: '56px 60px',
        marginBottom: 40,
        opacity: p,
        transform: `translateX(${(1 - p) * 120}px)`,
      }}
    >
      <div style={{fontSize: 42, color: COLORS.muted}}>{label}</div>
      <Big size={150} style={{marginTop: 10}}>
        {value}
        <span style={{fontSize: 64, color: accent, marginLeft: 16}}>{unit}</span>
      </Big>
    </div>
  );
};

export const Records: React.FC<P> = ({longestRunKm, fastestPace, accent}) => (
  <Scene>
    <Kicker color={accent}>Personal records</Kicker>
    <Card label="Longest run" value={longestRunKm.toFixed(1)} unit="km" delay={10} accent={accent} />
    <Card label="Fastest pace" value={fastestPace} unit="/km" delay={28} accent={accent} />
  </Scene>
);

export const Rank: React.FC<P> = ({topPercent, accent}) => {
  const frame = useCurrentFrame();
  const R = 300;
  const S = 2 * R + 60;
  const C = 2 * Math.PI * R;
  const fill = interpolate(frame - 8, [0, 50], [0, (100 - topPercent) / 100], clamp);
  return (
    <Scene center>
      <Kicker color={accent}>Among all runners</Kicker>
      <div style={{position: 'relative', width: S, height: S}}>
        <svg width={S} height={S} style={{transform: 'rotate(-90deg)'}}>
          <circle cx={S / 2} cy={S / 2} r={R} stroke={COLORS.line} strokeWidth={36} fill="none" />
          <circle
            cx={S / 2}
            cy={S / 2}
            r={R}
            stroke={accent}
            strokeWidth={36}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - fill)}
          />
        </svg>
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <div style={{fontSize: 56, color: COLORS.muted}}>Top</div>
          <Big size={220}>{topPercent}%</Big>
        </AbsoluteFill>
      </div>
      <Reveal delay={50} style={{marginTop: 60, fontSize: 52}}>
        You ran more than {100 - topPercent}% of runners.
      </Reveal>
    </Scene>
  );
};

export const Outro: React.FC<P> = ({name, year, accent}) => (
  <Scene>
    <Reveal>
      <Big size={130}>
        See you in <span style={{color: accent}}>{year + 1}</span>,
      </Big>
    </Reveal>
    <Reveal delay={12}>
      <Big size={130}>{name}.</Big>
    </Reveal>
    <Reveal delay={40} style={{marginTop: 90, fontSize: 38, color: COLORS.muted}}>
      Generated from data with Remotion
    </Reveal>
  </Scene>
);
