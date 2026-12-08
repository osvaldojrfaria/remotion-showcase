import React from 'react';
import {Composition} from 'remotion';
import maya from '../data/year-in-review/maya.json';
import {YEAR_IN_REVIEW_DURATION, YearInReview} from './year-in-review/YearInReview';
import {yearInReviewSchema} from './year-in-review/schema';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="YearInReview"
    component={YearInReview}
    schema={yearInReviewSchema}
    defaultProps={maya}
    durationInFrames={YEAR_IN_REVIEW_DURATION}
    fps={30}
    width={1080}
    height={1920}
  />
);
