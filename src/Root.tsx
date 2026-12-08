import React from 'react';
import {Composition} from 'remotion';
import pop from '../data/auto-captions/pop.json';
import legacyCpp from '../data/case-study/legacy-cpp.json';
import tasquo from '../data/launch/tasquo.json';
import maya from '../data/year-in-review/maya.json';
import {AUTO_CAPTIONS_DURATION, AutoCaptions} from './auto-captions/AutoCaptions';
import {autoCaptionsSchema} from './auto-captions/schema';
import {CASE_STUDY_DURATION, CaseStudy} from './case-study/CaseStudy';
import {caseStudySchema} from './case-study/schema';
import {LAUNCH_DURATION, Launch} from './launch/Launch';
import {launchSchema} from './launch/schema';
import {YearInReview, totalDuration} from './year-in-review/YearInReview';
import {yearInReviewSchema} from './year-in-review/schema';

// Demo 3: one component, three formats.
const FORMATS = [
  ['LaunchLandscape', 1920, 1080],
  ['LaunchPortrait', 1080, 1920],
  ['LaunchSquare', 1080, 1080],
] as const;

export const RemotionRoot: React.FC = () => (
  <>
    {/* Demo 1: personalized video from data (duration follows the voice-over when there is one) */}
    <Composition
      id="YearInReview"
      component={YearInReview}
      schema={yearInReviewSchema}
      defaultProps={maya}
      durationInFrames={totalDuration(maya)}
      calculateMetadata={({props}) => ({durationInFrames: totalDuration(props)})}
      fps={30}
      width={1080}
      height={1920}
    />
    {/* Demo 2: real speech, local transcription, three caption styles */}
    <Composition
      id="AutoCaptions"
      component={AutoCaptions}
      schema={autoCaptionsSchema}
      defaultProps={pop as React.ComponentProps<typeof AutoCaptions>}
      durationInFrames={AUTO_CAPTIONS_DURATION}
      fps={30}
      width={1080}
      height={1920}
    />
    {FORMATS.map(([id, width, height]) => (
      <Composition
        key={id}
        id={id}
        component={Launch}
        schema={launchSchema}
        defaultProps={tasquo}
        durationInFrames={LAUNCH_DURATION}
        fps={30}
        width={width}
        height={height}
      />
    ))}
    {/* Demo 4: a code case study told in 36 seconds, all text from JSON */}
    <Composition
      id="CaseStudy"
      component={CaseStudy}
      schema={caseStudySchema}
      defaultProps={legacyCpp}
      durationInFrames={CASE_STUDY_DURATION}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
