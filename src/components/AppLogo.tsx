import { Image, type ImageStyle, type StyleProp } from 'react-native';

import { radius } from '@/constants/theme';

const source = require('../../assets/images/logo.png');

type AppLogoProps = {
  size?: number;
  style?: StyleProp<ImageStyle>;
};

export function AppLogo({ size = 40, style }: AppLogoProps) {
  return (
    <Image
      accessibilityIgnoresInvertColors
      accessibilityLabel="StudyMate logo"
      source={source}
      style={[{ width: size, height: Math.round(size * 1.34), borderRadius: radius.md }, style]}
    />
  );
}
