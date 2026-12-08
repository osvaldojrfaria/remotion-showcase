import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {useBass} from '../audio';
import {COLORS, FONT_HEADING} from '../theme';
import {Big, Burst, Kicker, Reveal, useEnter} from '../ui';
import type {CaseStudyProps} from './schema';

const FONT_MONO = loadMono('normal', {weights: ['400', '700'], subsets: ['latin']}).fontFamily;
const RED = '#FF5A5F';
const GREEN = '#3DDC97';
const BAR_MAX = 760;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

const Frame: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{padding: '0 140px', justifyContent: 'center', color: COLORS.text}}>{children}</AbsoluteFill>
);

const Headline: React.FC<{children: React.ReactNode; delay?: number; size?: number}> = ({children, delay = 0, size = 64}) => (
  <Reveal delay={delay}>
    <Big size={size} style={{letterSpacing: -1, maxWidth: 1500, textWrap: 'balance'}}>
      {children}
    </Big>
  </Reveal>
);

const Panel: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      background: COLORS.panel,
      border: `2px solid ${COLORS.line}`,
      borderRadius: 24,
      fontFamily: FONT_MONO,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Hook: React.FC<CaseStudyProps> = ({kicker, title, subtitle, accent}) => (
  <Frame>
    <Kicker color={accent}>{kicker}</Kicker>
    <Reveal delay={8}>
      <Big size={136} style={{textWrap: 'balance'}}>
        {title}
      </Big>
    </Reveal>
    <Reveal delay={24}>
      <div style={{fontSize: 46, color: COLORS.muted, marginTop: 40, maxWidth: 1300, lineHeight: 1.35, textWrap: 'balance'}}>
        {subtitle}
      </div>
    </Reveal>
  </Frame>
);

/** Legacy code types itself, then the run dies. */
export const Problem: React.FC<CaseStudyProps> = ({problem}) => {
  const frame = useCurrentFrame();
  const text = problem.code.join('\n');
  const typed = Math.round(interpolate(frame, [10, 80], [0, text.length], clamp));
  const crash = useEnter(92);
  const shake = frame >= 92 && frame < 104 ? Math.sin(frame * 2.5) * 10 : 0;
  return (
    <Frame>
      <Headline>{problem.headline}</Headline>
      <div style={{display: 'flex', flexDirection: 'column', gap: 28, marginTop: 56, transform: `translateX(${shake}px)`}}>
        <Panel style={{padding: '36px 44px', fontSize: 34, lineHeight: 1.5, whiteSpace: 'pre', minHeight: 380}}>
          {text.slice(0, typed)}
          <span style={{opacity: frame % 30 < 15 ? 1 : 0}}>▍</span>
        </Panel>
        <Panel
          style={{
            padding: '26px 44px',
            fontSize: 36,
            fontWeight: 700,
            color: RED,
            borderColor: RED,
            opacity: crash,
            transform: `scale(${0.96 + crash * 0.04})`,
            boxShadow: `0 0 ${crash * 60}px color-mix(in srgb, ${RED} 35%, transparent)`,
          }}
        >
          $ ./cdr_rater tariffs.csv cdrs.csv
          <br />
          {problem.error}
        </Panel>
      </div>
    </Frame>
  );
};

export const Findings: React.FC<CaseStudyProps> = ({findings, accent}) => {
  const bass = useBass();
  return (
    <Frame>
      <Headline>{findings.headline}</Headline>
      <div style={{display: 'flex', gap: 36, marginTop: 72}}>
        {findings.items.map((item, i) => (
          <Reveal key={item.label} delay={18 + i * 14} style={{flex: 1}}>
            <div
              style={{
                background: COLORS.panel,
                border: `2px solid color-mix(in srgb, ${accent} ${30 + bass * 40}%, ${COLORS.line})`,
                borderRadius: 28,
                padding: '48px 44px',
                height: 330,
              }}
            >
              <Big size={128} style={{color: i === findings.items.length - 1 ? RED : COLORS.text}}>
                {item.value}
              </Big>
              <div style={{fontSize: 38, color: COLORS.muted, marginTop: 24, lineHeight: 1.3}}>{item.label}</div>
            </div>
          </Reveal>
        ))}
      </div>
    </Frame>
  );
};

/** The git log fills in, one green check per commit. */
export const Commits: React.FC<CaseStudyProps> = ({commits}) => {
  const frame = useCurrentFrame();
  return (
    <Frame>
      <Headline size={58}>{commits.headline}</Headline>
      <Panel style={{marginTop: 48, padding: '28px 40px', fontSize: 30, lineHeight: 1.75}}>
        {commits.list.map((c, i) => {
          const p = interpolate(frame, [20 + i * 12, 32 + i * 12], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
          return (
            <div key={c.sha} style={{display: 'flex', gap: 28, opacity: p, transform: `translateX(${(1 - p) * 40}px)`}}>
              <span style={{color: GREEN, fontWeight: 700}}>✓</span>
              <span style={{color: '#F2C94C'}}>{c.sha}</span>
              <span>{c.message}</span>
            </div>
          );
        })}
      </Panel>
    </Frame>
  );
};

/** Bars grow to scale; the last one is tiny, then the speedup lands. */
export const Speed: React.FC<CaseStudyProps> = ({speed, accent}) => {
  const frame = useCurrentFrame();
  const max = Math.max(...speed.bars.map((b) => b.value));
  const shown = Math.round(interpolate(frame, [130, 165], [1, speed.speedup], {...clamp, easing: Easing.out(Easing.cubic)}));
  const pop = useEnter(130);
  return (
    <Frame>
      <Headline size={58}>{speed.headline}</Headline>
      <div style={{display: 'flex', alignItems: 'center', gap: 80, marginTop: 64}}>
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 36}}>
          {speed.bars.map((b, i) => {
            const grow = interpolate(frame, [24 + i * 28, 54 + i * 28], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
            const isLast = i === speed.bars.length - 1;
            const color = isLast ? accent : i === 0 ? RED : COLORS.muted;
            return (
              <div key={b.label} style={{opacity: Math.min(1, grow * 3)}}>
                <div style={{fontSize: 32, color: COLORS.muted, marginBottom: 12}}>{b.label}</div>
                <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
                  <div
                    style={{
                      height: 56,
                      width: Math.max(10, (b.value / max) * BAR_MAX * grow),
                      background: color,
                      borderRadius: 12,
                    }}
                  />
                  <span style={{fontFamily: FONT_HEADING, fontWeight: 700, fontSize: 44, color}}>
                    {(b.value * grow).toFixed(b.value < 1 ? 2 : 1)} {speed.unit}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{width: 420, textAlign: 'center', opacity: pop, transform: `scale(${0.6 + pop * 0.4})`}}>
          <Big size={200} style={{color: accent}}>
            {shown}×
          </Big>
          <div style={{fontSize: 40, fontWeight: 600}}>faster</div>
        </div>
      </div>
      <Reveal delay={150}>
        <div style={{fontSize: 34, color: COLORS.muted, marginTop: 56}}>{speed.note}</div>
      </Reveal>
    </Frame>
  );
};

export const Checks: React.FC<CaseStudyProps> = ({checks, accent}) => (
  <Frame>
    <Headline>{checks.headline}</Headline>
    <div style={{display: 'flex', flexWrap: 'wrap', gap: 28, marginTop: 64, maxWidth: 1500}}>
      {checks.items.map((item, i) => (
        <Reveal key={item} delay={16 + i * 9}>
          <div
            style={{
              fontSize: 44,
              fontWeight: 600,
              padding: '22px 40px',
              borderRadius: 999,
              border: `2px solid ${accent}`,
              background: `color-mix(in srgb, ${accent} 14%, transparent)`,
            }}
          >
            <span style={{color: GREEN, marginRight: 18}}>✓</span>
            {item}
          </div>
        </Reveal>
      ))}
    </div>
  </Frame>
);

export const Outro: React.FC<CaseStudyProps> = ({repo, closing, accent}) => (
  <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', textAlign: 'center', color: COLORS.text}}>
    <Burst color={accent} delay={10} x={960} y={540} count={56} />
    <Reveal>
      <Big size={84}>{closing}</Big>
    </Reveal>
    <Reveal delay={18}>
      <div style={{fontFamily: FONT_MONO, fontSize: 44, color: accent, marginTop: 48}}>{repo}</div>
    </Reveal>
  </AbsoluteFill>
);
