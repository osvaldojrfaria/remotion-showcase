import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import React, {createContext, useContext} from 'react';
import {Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

const Bass = createContext(0);

/** Low-frequency energy of the soundtrack at the current frame, 0..1 (always 0 without music). */
export const useBass = () => useContext(Bass);

const Analyzer: React.FC<{src: string; offset: number; children: React.ReactNode}> = ({src, offset, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const audioData = useAudioData(src);
  let bass = 0;
  if (audioData) {
    const bins = visualizeAudio({fps, frame: frame + offset, audioData, numberOfSamples: 32, smoothing: true});
    const level = (bins[0] + bins[1] + bins[2]) / 3;
    bass = Math.max(0, Math.min(1, (level - BASS_FLOOR) / BASS_RANGE));
  }
  return <Bass.Provider value={bass}>{children}</Bass.Provider>;
};
// Calibrated on Pixabay pop/electro tracks: low bins sit around 0.1 (quiet) to 0.85 (kick).
const BASS_FLOOR = 0.15;
const BASS_RANGE = 0.65;

// Music level under a voice-over.
const DUCKED = 0.13;

/** Plays the track (with fade in/out) and shares its bass level with every scene below. */
export const Soundtrack: React.FC<{music?: string; start?: number; duck?: boolean; children: React.ReactNode}> = ({
  music,
  start = 0,
  duck = false,
  children,
}) => {
  const {fps, durationInFrames} = useVideoConfig();
  if (!music) return <>{children}</>;
  const src = staticFile(`music/${music}`);
  const offset = Math.round(start * fps);
  const volume = (f: number) =>
    interpolate(f, [0, 6, durationInFrames - 40, durationInFrames - 1], [0, 1, 1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) * (duck ? DUCKED : 1);
  return (
    <Analyzer src={src} offset={offset}>
      <Audio src={src} trimBefore={offset} volume={volume} />
      {children}
    </Analyzer>
  );
};
