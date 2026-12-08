import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {useBass} from '../audio';
import {COLORS} from '../theme';
import {Big, Burst, Counter, Giant, Kicker, Reveal, Scene, useEnter} from '../ui';
import type {YearInReviewProps as P} from './schema';

const MONTH_INITIALS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)} as const;
const mix = (c: string, pct: number, other = 'transparent') => `color-mix(in srgb, ${c} ${pct}%, ${other})`;

export const Intro: React.FC<P> = ({name, year, accent}) => (
  <>
    <Giant text={String(year)} color={accent} />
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
  </>
);

/** A running route that draws itself across the lower part of the screen. */
const Route: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [5, 70], [0, 1], clamp);
  const d = 'M -40 1540 C 160 1380, 320 1720, 520 1560 S 820 1330, 1000 1470 S 1160 1600, 1180 1520';
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <path d={d} pathLength={1} stroke={mix(accent, 25)} strokeWidth={34} fill="none" strokeLinecap="round" />
        <path
          d={d}
          pathLength={1}
          stroke={accent}
          strokeWidth={12}
          fill="none"
          strokeLinecap="round"
          strokeDasharray="1 1"
          strokeDashoffset={1 - p}
          style={{filter: `drop-shadow(0 0 18px ${accent})`}}
        />
      </svg>
    </AbsoluteFill>
  );
};

export const Distance: React.FC<P> = ({totalKm, runs, hours, accent}) => {
  const bass = useBass();
  return (
    <>
      <Route accent={accent} />
      <Scene>
        <Kicker color={accent}>Distance</Kicker>
        <Big size={260} style={{transform: `scale(${1 + bass * 0.04})`, transformOrigin: 'left center'}}>
          <Counter value={totalKm} delay={8} duration={50} />
        </Big>
        <Big size={90} style={{color: COLORS.muted, fontWeight: 500}}>
          kilometers
        </Big>
        <Reveal delay={55} style={{marginTop: 60, fontSize: 52}}>
          in <b>{runs}</b> runs · <b>{hours}</b> hours
        </Reveal>
      </Scene>
    </>
  );
};

export const Months: React.FC<P> = ({monthlyKm, accent}) => {
  const frame = useCurrentFrame();
  const max = Math.max(...monthlyKm);
  const best = monthlyKm.indexOf(max);
  const H = 700;
  const label = useEnter(58);
  return (
    <Scene>
      <Kicker color={accent}>Month by month</Kicker>
      <div style={{position: 'relative', display: 'flex', alignItems: 'flex-end', gap: 18, height: H, marginTop: 20}}>
        {[0.25, 0.5, 0.75].map((f) => (
          <div
            key={f}
            style={{position: 'absolute', left: 0, right: 0, bottom: 70 + (H - 70) * f - 50, borderTop: `2px dashed ${COLORS.line}`}}
          />
        ))}
        {monthlyKm.map((km, i) => {
          const g = interpolate(frame - 10 - i * 4, [0, 30], [0, 1], clamp);
          const isBest = i === best;
          return (
            <div
              key={i}
              style={{
                position: 'relative',
                flex: 1,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-end',
              }}
            >
              {isBest && (
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 600,
                    color: accent,
                    marginBottom: 12,
                    opacity: label,
                    transform: `scale(${0.6 + label * 0.4})`,
                  }}
                >
                  {Math.round(km)}
                </div>
              )}
              <div
                style={{
                  width: '100%',
                  height: (km / max) * (H - 120) * g,
                  borderRadius: 14,
                  background: isBest
                    ? `linear-gradient(to top, ${accent}, ${mix(accent, 55, 'white')})`
                    : `linear-gradient(to top, ${COLORS.line}, ${mix(COLORS.line, 70, COLORS.muted)})`,
                  boxShadow: isBest ? `0 0 ${30 + label * 30}px ${mix(accent, 70)}` : 'none',
                }}
              />
              <div style={{marginTop: 16, fontSize: 34, fontWeight: 600, color: isBest ? accent : COLORS.muted}}>{MONTH_INITIALS[i]}</div>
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

const Card: React.FC<{label: string; value: string; unit: string; delay: number; accent: string}> = ({
  label,
  value,
  unit,
  delay,
  accent,
}) => {
  const frame = useCurrentFrame();
  const p = useEnter(delay);
  const shine = interpolate(frame - delay - 12, [0, 28], [-60, 160], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: `linear-gradient(135deg, ${mix(COLORS.panel, 92, accent)}, ${COLORS.panel})`,
        border: `2px solid ${mix(accent, 25, COLORS.line)}`,
        borderRadius: 36,
        padding: '56px 60px 56px 72px',
        marginBottom: 40,
        opacity: p,
        transform: `translateX(${(1 - p) * 120}px)`,
      }}
    >
      <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 12, background: accent}} />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(105deg, transparent ${shine - 20}%, rgba(255,255,255,0.10) ${shine}%, transparent ${shine + 20}%)`,
        }}
      />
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
  const bass = useBass();
  const R = 300;
  const S = 2 * R + 80;
  const C = 2 * Math.PI * R;
  const fill = interpolate(frame - 8, [0, 50], [0, (100 - topPercent) / 100], clamp);
  return (
    <>
      <Scene center>
        <Kicker color={accent}>Among all runners</Kicker>
        <div style={{position: 'relative', width: S, height: S}}>
          <svg
            width={S}
            height={S}
            style={{transform: 'rotate(-90deg)', filter: `drop-shadow(0 0 ${20 + bass * 30}px ${mix(accent, 80)})`}}
          >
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
      <Burst color={accent} delay={58} y={900} />
    </>
  );
};

export const Outro: React.FC<P> = ({name, year, accent, narration}) => (
  <>
    <Giant text={String(year + 1)} color={accent} />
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
        {narration && <div style={{marginTop: 10}}>Voice: elevenlabs.io</div>}
      </Reveal>
    </Scene>
    <Burst color={accent} delay={14} y={760} count={60} />
  </>
);
