import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Soundtrack} from '../audio';
import {FONT_BODY} from '../theme';
import {Backdrop, Camera} from '../ui';
import {Checks, Commits, Findings, Hook, Outro, Problem, Speed} from './scenes';
import type {CaseStudyProps} from './schema';

// Durations in frames at 30 fps, sized for reading time: one idea per scene.
const SCENES: [React.FC<CaseStudyProps>, number][] = [
  [Hook, 120],
  [Problem, 180],
  [Findings, 150],
  [Commits, 210],
  [Speed, 225],
  [Checks, 150],
  [Outro, 135],
];
const TRANSITION = 15;
export const CASE_STUDY_DURATION = SCENES.reduce((sum, [, d]) => sum + d, 0) - TRANSITION * (SCENES.length - 1);

export const CaseStudy: React.FC<CaseStudyProps> = (props) => (
  <Soundtrack music={props.music} start={props.musicStart}>
    <AbsoluteFill style={{fontFamily: FONT_BODY}}>
      <Backdrop accent={props.accent} />
      <TransitionSeries>
        {SCENES.flatMap(([Scene, d], i) => [
          ...(i > 0
            ? [
                <TransitionSeries.Transition
                  key={`t${i}`}
                  presentation={i % 2 ? slide({direction: 'from-right'}) : fade()}
                  timing={linearTiming({durationInFrames: TRANSITION})}
                />,
              ]
            : []),
          <TransitionSeries.Sequence key={`s${i}`} durationInFrames={d}>
            <Camera>
              <Scene {...props} />
            </Camera>
          </TransitionSeries.Sequence>,
        ])}
      </TransitionSeries>
    </AbsoluteFill>
  </Soundtrack>
);
