import { useId } from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

/**
 * The light both sites are drawn with (D284): a wash of mint at the top of a page, a lit
 * green panel, and a button lit from above. Decoration, so none takes a touch or is read
 * out. Each fills whatever it is put in; the parent clips its own corners.
 */
const useSvgId = () => `lit${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

const fill = { style: StyleSheet.absoluteFill, width: '100%', height: '100%', pointerEvents: 'none', accessible: false } as const;

/** Mint at the top, the page's own colour at the foot; behind a whole screen it's gone by halfway. */
export function Wash({ full }: { full?: boolean }) {
  const t = useTheme();
  const id = useSvgId();
  return (
    <Svg {...fill}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={t.wash} />
          <Stop offset={full ? '0.55' : '0.95'} stopColor={t.background} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

/** Deep green with a glow low on the right, clear of the words. */
export function Lit() {
  const t = useTheme();
  const id = useSvgId();
  return (
    <Svg {...fill}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={t.hero} />
          <Stop offset="1" stopColor={t.heroEnd} />
        </LinearGradient>
        <RadialGradient id={`${id}g`} cx="1" cy="1.1" r="0.75">
          <Stop offset="0" stopColor={t.heroGlow} stopOpacity={0.26} />
          <Stop offset="1" stopColor={t.heroGlow} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
      <Rect width="100%" height="100%" fill={`url(#${id}g)`} />
    </Svg>
  );
}

/** The primary button's face. */
export function ButtonLight() {
  const t = useTheme();
  const id = useSvgId();
  return (
    <Svg {...fill}>
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={t.primaryTop} />
          <Stop offset="0.6" stopColor={t.primary} />
          <Stop offset="1" stopColor={t.primaryEnd} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}
