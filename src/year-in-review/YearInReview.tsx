import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Backdrop} from '../ui';
import {Distance, Intro, Months, Outro, Rank, Records} from './scenes';
import type {YearInReviewProps} from './schema';

// [scene, duration in frames at 30 fps]
const SCENES: [React.FC<YearInReviewProps>, number][] = [
  [Intro, 90],
  [Distance, 120],
  [Months, 150],
  [Records, 120],
  [Rank, 110],
  [Outro, 90],
];
const TRANSITION = 15;

export const YEAR_IN_REVIEW_DURATION = SCENES.reduce((sum, [, d]) => sum + d, 0) - TRANSITION * (SCENES.length - 1);

export const YearInReview: React.FC<YearInReviewProps> = (props) => (
  <AbsoluteFill>
    <Backdrop accent={props.accent} />
    <TransitionSeries>
      {SCENES.flatMap(([Scene, d], i) => [
        ...(i > 0
          ? [
              <TransitionSeries.Transition
                key={`t${i}`}
                presentation={slide({direction: i % 2 ? 'from-bottom' : 'from-right'})}
                timing={linearTiming({durationInFrames: TRANSITION})}
              />,
            ]
          : []),
        <TransitionSeries.Sequence key={`s${i}`} durationInFrames={d}>
          <Scene {...props} />
        </TransitionSeries.Sequence>,
      ])}
    </TransitionSeries>
  </AbsoluteFill>
);
