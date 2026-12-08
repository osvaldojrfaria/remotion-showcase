import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {Soundtrack} from '../audio';
import {Captions} from '../captions';
import {Backdrop, Camera} from '../ui';
import {Distance, Intro, Months, Outro, Rank, Records} from './scenes';
import type {YearInReviewProps} from './schema';

const FPS = 30;
// [scene, minimum duration in frames]
const SCENES: [React.FC<YearInReviewProps>, number][] = [
  [Intro, 90],
  [Distance, 120],
  [Months, 150],
  [Records, 120],
  [Rank, 110],
  [Outro, 90],
];
const TRANSITION = 15;
// With narration, each scene waits for the incoming transition, then lasts as long as its line.
const LEAD = TRANSITION;
const TAIL = TRANSITION + 6;

export const sceneDurations = (props: YearInReviewProps) =>
  SCENES.map(([, min], i) => {
    const line = props.narration?.scenes[i];
    return line ? Math.max(min, LEAD + Math.ceil(line.duration * FPS) + TAIL) : min;
  });

export const totalDuration = (props: YearInReviewProps) =>
  sceneDurations(props).reduce((sum, d) => sum + d, 0) - TRANSITION * (SCENES.length - 1);

export const YearInReview: React.FC<YearInReviewProps> = (props) => {
  const durations = sceneDurations(props);
  return (
    <Soundtrack music={props.music} start={props.musicStart} duck={Boolean(props.narration)}>
      <AbsoluteFill>
        <Backdrop accent={props.accent} />
        <TransitionSeries>
          {SCENES.flatMap(([Scene], i) => {
            const line = props.narration?.scenes[i];
            return [
              ...(i > 0
                ? [
                    <TransitionSeries.Transition
                      key={`t${i}`}
                      presentation={slide({direction: i % 2 ? 'from-bottom' : 'from-right'})}
                      timing={linearTiming({durationInFrames: TRANSITION})}
                    />,
                  ]
                : []),
              <TransitionSeries.Sequence key={`s${i}`} durationInFrames={durations[i]}>
                <Camera>
                  <Scene {...props} />
                </Camera>
                {line && (
                  <Sequence from={LEAD}>
                    <Audio src={staticFile(line.file)} />
                    <Captions words={line.words} accent={props.accent} />
                  </Sequence>
                )}
              </TransitionSeries.Sequence>,
            ];
          })}
        </TransitionSeries>
      </AbsoluteFill>
    </Soundtrack>
  );
};
