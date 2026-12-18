import Svg, { Circle, Path, Rect } from 'react-native-svg';

// Drawn, colorful tab icons (32x32), one per tab.

export const MapIcon = ({ size = 32 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Rect x={3} y={5} width={26} height={23} rx={6} fill="#BCD5AE" />
    <Rect x={3} y={5} width={26} height={23} rx={6} fill="none" stroke="#7FA36B" strokeWidth={2} />
    <Path d="M7 24 C11 15 18 23 22 12" stroke="#FFF6DF" strokeWidth={4.5} fill="none" strokeLinecap="round" />
    <Circle cx={23} cy={11} r={4.5} fill="#D9645A" />
    <Circle cx={23} cy={11} r={1.7} fill="#FFFFFF" />
  </Svg>
);

export const ReviewIcon = ({ size = 32 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Rect x={5} y={6} width={17} height={22} rx={4} fill="#1888D8" transform="rotate(-12 13 17)" />
    <Rect x={11} y={4} width={17} height={22} rx={4} fill="#FFC83D" />
    <Path
      d="M24 13a4.5 4.5 0 1 1-1.4-3.3M23.6 6.8v3.4h-3.4"
      stroke="#FFFFFF"
      strokeWidth={2.4}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Rect x={14} y={20} width={11} height={2.6} rx={1.3} fill="#FFFFFF" opacity={0.85} />
  </Svg>
);

export const ChatIcon = ({ size = 32 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Path d="M6 5h20a4 4 0 0 1 4 4v11a4 4 0 0 1-4 4H14l-6 5v-5H6a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4z" fill="#A970FF" />
    <Circle cx={10.5} cy={14.5} r={2.2} fill="#FFFFFF" />
    <Circle cx={16} cy={14.5} r={2.2} fill="#FFFFFF" />
    <Circle cx={21.5} cy={14.5} r={2.2} fill="#FFFFFF" />
  </Svg>
);

export const ProfileIcon = ({ size = 32 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Circle cx={16} cy={16} r={13} fill="#FF9F1A" />
    <Circle cx={11.5} cy={14} r={2} fill="#5A3200" />
    <Circle cx={20.5} cy={14} r={2} fill="#5A3200" />
    <Path d="M10.5 19.5c3 3.5 8 3.5 11 0" stroke="#5A3200" strokeWidth={2.4} fill="none" strokeLinecap="round" />
  </Svg>
);

export const ChildrenIcon = ({ size = 32 }: { size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32">
    <Circle cx={11.5} cy={10} r={6} fill="#FF9F1A" />
    <Path d="M1.5 28c0-6.5 4-10 10-10s10 3.5 10 10z" fill="#FF9F1A" />
    <Circle cx={22.5} cy={14.5} r={5} fill="#1888D8" stroke="#FFFFFF" strokeWidth={1.5} />
    <Path d="M14 28.5c0-5 3-8 8.5-8s8 3 8 8z" fill="#1888D8" stroke="#FFFFFF" strokeWidth={1.5} />
  </Svg>
);
