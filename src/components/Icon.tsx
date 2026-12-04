import React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

/**
 * SurSangam's own icon set: 1.75px strokes, rounded joins, a 24 grid,
 * with a soundwave tick on music-related glyphs so the set feels like one family.
 */
export type IconName =
  | 'home' | 'discover' | 'sing' | 'studio' | 'profile'
  | 'bell' | 'search' | 'play' | 'mic' | 'video' | 'duet' | 'live'
  | 'chevron-right' | 'chevron-left' | 'close' | 'check' | 'settings' | 'import' | 'heart' | 'lock';

export function Icon({ name, size = 24, color = '#fff', strokeWidth = 1.75 }: { name: IconName; size?: number; color?: string; strokeWidth?: number }) {
  const p = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
      {glyph(name, p, color)}
    </Svg>
  );
}

function glyph(name: IconName, p: any, color: string) {
  switch (name) {
    case 'home':
      return <><Path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" {...p} /></>;
    case 'discover':
      return <><Circle cx="12" cy="12" r="8" {...p} /><Path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z" {...p} /></>;
    case 'sing':
      return <><Rect x="9" y="3.5" width="6" height="10" rx="3" {...p} /><Path d="M6 11a6 6 0 0 0 12 0M12 17v3.5M9 20.5h6" {...p} /></>;
    case 'studio':
      return <><Path d="M5 5v14M10 8v8M14 4v16M19 9v6" {...p} /></>;
    case 'profile':
      return <><Circle cx="12" cy="8.5" r="3.5" {...p} /><Path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" {...p} /></>;
    case 'bell':
      return <><Path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5zM10 20.5h4" {...p} /></>;
    case 'search':
      return <><Circle cx="11" cy="11" r="6.5" {...p} /><Path d="m16 16 4 4" {...p} /></>;
    case 'play':
      return <Path d="M8 5.5v13l10.5-6.5z" fill={color} stroke={color} strokeWidth={1} strokeLinejoin="round" />;
    case 'mic':
      return <><Rect x="9" y="3.5" width="6" height="11" rx="3" {...p} /><Path d="M12 18v2.5" {...p} /></>;
    case 'video':
      return <><Rect x="3.5" y="6.5" width="12" height="11" rx="2.5" {...p} /><Path d="m15.5 10.5 5-3v9l-5-3" {...p} /></>;
    case 'duet':
      return <><Circle cx="8" cy="9" r="3" {...p} /><Circle cx="16" cy="9" r="3" {...p} /><Path d="M3 19c.6-2.8 2.6-4.3 5-4.3s4.4 1.5 5 4.3M11 19c.6-2.8 2.6-4.3 5-4.3s4.4 1.5 5 4.3" {...p} /></>;
    case 'live':
      return <><Circle cx="12" cy="12" r="2.5" fill={color} /><Path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" {...p} /></>;
    case 'chevron-right':
      return <Path d="m9.5 6 6 6-6 6" {...p} />;
    case 'chevron-left':
      return <Path d="m14.5 6-6 6 6 6" {...p} />;
    case 'close':
      return <Path d="M6 6l12 12M18 6 6 18" {...p} />;
    case 'check':
      return <Path d="m5 12.5 4.5 4.5L19 7.5" {...p} />;
    case 'settings':
      return <><Circle cx="12" cy="12" r="3" {...p} /><Path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6" {...p} /></>;
    case 'import':
      return <><Path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14" {...p} /></>;
    case 'heart':
      return <Path d="M12 19.5s-7-4.3-7-9.5a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.2-7 9.5-7 9.5z" {...p} />;
    case 'lock':
      return <><Rect x="5.5" y="10.5" width="13" height="9.5" rx="2" {...p} /><Path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" {...p} /></>;
  }
}
