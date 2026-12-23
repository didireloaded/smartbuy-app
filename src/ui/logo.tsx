import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { color } from '@/theme';
import { NAME_ART, NAME_BOX, S_ART, S_BOX } from '@/ui/logo-art';
/** How wide the S and the whole name are for their height. */
export const S_WIDE = S_BOX[0] / S_BOX[1], NAME_WIDE = NAME_BOX[0] / NAME_BOX[1];
const VIEW = `0 0 ${NAME_BOX.join(' ')}`, AS_LETTER = `scale(${NAME_BOX[1] / S_BOX[1]})`;
/** The S on its own. */
export const Mark = ({ height, tint = color.white }: { height: number; tint?: string }) => <Svg width={height * S_WIDE} height={height} viewBox={`0 0 ${S_BOX.join(' ')}`}><Path d={S_ART} fill={tint} /></Svg>;
/** The letters after the S, where they stand in the name. The opening moves them on their own. */
export const Letters = ({ height }: { height: number }) => <Svg width={height * NAME_WIDE} height={height} viewBox={VIEW}><Path d={NAME_ART} fill={color.white} /></Svg>;
/** SmartBuy in white, for photos and red. Its S is a till slip, as tall as the whole name. This isn't Woermann Brock's logo. */
export const Brand = ({ height = 36 }: { height?: number }) => (
  <View accessible accessibilityRole="header" accessibilityLabel="SmartBuy" style={{ width: height * NAME_WIDE, height }}><Svg width={height * NAME_WIDE} height={height} viewBox={VIEW}><Path d={S_ART} transform={AS_LETTER} fill={color.white} /><Path d={NAME_ART} fill={color.white} /></Svg></View>
);
