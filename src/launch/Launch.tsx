import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT_BODY} from '../theme';
import {Soundtrack} from '../audio';
import {LightBackdrop} from './kit';
import {Benefits, Cta, Hook, Logo, Product} from './scenes';
import type {LaunchProps} from './schema';

const SCENES: [React.FC<LaunchProps>, number][] = [
  [Hook, 90],
  [Logo, 75],
  [Product, 255],
  [Benefits, 150],
  [Cta, 105],
];
const TRANSITION = 15;
export const LAUNCH_DURATION = SCENES.reduce((sum, [, d]) => sum + d, 0) - TRANSITION * (SCENES.length - 1);

export const Launch: React.FC<LaunchProps> = (props) => (
  <Soundtrack music={props.music} start={props.musicStart}>
    <AbsoluteFill style={{fontFamily: FONT_BODY}}>
      <LightBackdrop accent={props.accent} />
      <TransitionSeries>
        {SCENES.flatMap(([Scene, d], i) => [
          ...(i > 0
            ? [
                i % 2 ? (
                  <TransitionSeries.Transition
                    key={`t${i}`}
                    presentation={wipe({direction: 'from-left'})}
                    timing={linearTiming({durationInFrames: TRANSITION})}
                  />
                ) : (
                  <TransitionSeries.Transition
                    key={`t${i}`}
                    presentation={slide({direction: 'from-right'})}
                    timing={linearTiming({durationInFrames: TRANSITION})}
                  />
                ),
              ]
            : []),
          <TransitionSeries.Sequence key={`s${i}`} durationInFrames={d}>
            <Scene {...props} />
          </TransitionSeries.Sequence>,
        ])}
      </TransitionSeries>
    </AbsoluteFill>
  </Soundtrack>
);
