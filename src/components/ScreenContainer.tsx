import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edges } from 'react-native-safe-area-context';

import { AppMenu } from '@/components/AppMenu';
import { spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

type ScreenContainerProps = {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edges;
  menu?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
};

export function ScreenContainer({
  children,
  scroll = true,
  edges = ['left', 'right'],
  menu,
  contentStyle,
}: ScreenContainerProps) {
  const { colors } = useAppTheme();
  const showMenu = menu ?? (Array.isArray(edges) && edges.includes('top'));

  return (
    <SafeAreaView edges={edges} style={[styles.safe, { backgroundColor: colors.background }]}>
      {showMenu ? (
        <View style={styles.menuBar}>
          <AppMenu />
        </View>
      ) : null}
      {scroll ? (
        <ScrollView
          style={styles.fill}
          contentContainerStyle={[styles.content, showMenu ? styles.contentUnderMenu : null, contentStyle]}
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.fill, showMenu ? styles.contentUnderMenu : null, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  fill: {
    flex: 1,
  },
  content: {
    flexDirection: 'column',
    width: '100%',
    maxWidth: 880,
    alignSelf: 'center',
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  menuBar: {
    width: '100%',
    maxWidth: 880,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  contentUnderMenu: {
    paddingTop: spacing.md,
  },
});
