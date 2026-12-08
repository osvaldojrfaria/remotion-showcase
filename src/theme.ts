import {loadFont as loadBody} from '@remotion/google-fonts/Inter';
import {loadFont as loadHeading} from '@remotion/google-fonts/SpaceGrotesk';

export const FONT_HEADING = loadHeading('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily;
export const FONT_BODY = loadBody('normal', {weights: ['400', '600'], subsets: ['latin']}).fontFamily;

export const COLORS = {
  bg: '#0B0F1A',
  panel: '#161D2E',
  line: '#26304A',
  text: '#F4F6FB',
  muted: '#8A93A8',
};
