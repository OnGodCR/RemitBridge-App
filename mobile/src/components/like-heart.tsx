import Svg, { Path } from 'react-native-svg';

import { Colors } from '@/constants/theme';

/**
 * The like heart (D281). Drawn here because Android's icon font has only outlines, so a
 * liked heart changed colour there and never filled in.
 */
export function LikeHeart({ size, liked, color }: { size: number; liked: boolean; color: string }) {
  const red = Colors.dark.series.series5.bar;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path
        d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
        fill={liked ? red : 'none'}
        stroke={liked ? red : color}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
