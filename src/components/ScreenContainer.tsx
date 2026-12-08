import { useEffect, useRef, type ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edges } from 'react-native-safe-area-context';

import { AppLogo } from '@/components/AppLogo';
import { AppMenu } from '@/components/AppMenu';
import { AppText } from '@/components/AppText';
import { spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useKeyboardInset } from '@/hooks/useKeyboardInset';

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
  const keyboardInset = useKeyboardInset();
  const scroller = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    if (keyboardInset <= 0) return undefined;
    const frame = requestAnimationFrame(() => {
      if (Platform.OS === 'web') {
        if (typeof document === 'undefined') return;
        const active = document.activeElement;
        if (active instanceof HTMLElement) active.scrollIntoView({ block: 'center', inline: 'nearest' });
        return;
      }
      const input = TextInput.State.currentlyFocusedInput?.();
      const scroll = scroller.current;
      if (!input || !scroll || !('measureLayout' in input)) return;
      const measurable = input as unknown as {
        measureLayout: (
          relativeTo: ScrollViewInstance,
          onSuccess: (x: number, y: number, width: number, height: number) => void,
          onFail: () => void,
        ) => void;
      };
      measurable.measureLayout(
        scroll,
        (_x, y) => scroll.scrollTo({ y: Math.max(0, y - spacing.lg), animated: true }),
        () => undefined,
      );
    });
    return () => cancelAnimationFrame(frame);
  }, [keyboardInset]);

  const lifted = keyboardInset > 0 ? { paddingBottom: spacing.xxl + keyboardInset } : null;

  return (
    <SafeAreaView edges={edges} style={[styles.safe, { backgroundColor: colors.background }]}>
      <View style={styles.menuBar}>
        {showMenu ? <AppMenu /> : null}
        <AppLogo size={36} />
        <AppText variant="label">StudyMate</AppText>
      </View>
      {scroll ? (
        <ScrollView
          ref={scroller}
          style={styles.fill}
          contentContainerStyle={[styles.content, styles.contentUnderMenu, lifted, contentStyle]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.fill, styles.contentUnderMenu, lifted, contentStyle]}>{children}</View>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  contentUnderMenu: {
    paddingTop: spacing.md,
  },
});
