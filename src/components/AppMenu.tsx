import { router, usePathname, type Href } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { control, radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

const destinations: {
  label: string;
  href: Href;
  icon: { ios: 'house.fill' | 'graduationcap' | 'sparkles' | 'person.crop.circle.fill' | 'chart.bar.fill'; android: 'home' | 'school' | 'auto_awesome' | 'account_circle' | 'bar_chart'; web: 'home' | 'school' | 'auto_awesome' | 'account_circle' | 'bar_chart' };
}[] = [
  { label: 'Dashboard', href: '/', icon: { ios: 'house.fill', android: 'home', web: 'home' } },
  { label: 'Academics', href: '/planner', icon: { ios: 'graduationcap', android: 'school', web: 'school' } },
  { label: 'Results', href: '/gpa', icon: { ios: 'chart.bar.fill', android: 'bar_chart', web: 'bar_chart' } },
  { label: 'Assistant', href: '/assistant', icon: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' } },
  { label: 'Profile', href: '/more', icon: { ios: 'person.crop.circle.fill', android: 'account_circle', web: 'account_circle' } },
];

export function AppMenu() {
  const { colors, scheme, setScheme } = useAppTheme();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function go(href: Href) {
    setOpen(false);
    router.push(href);
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open menu"
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.trigger,
          { backgroundColor: pressed ? colors.sky : colors.lilac, borderColor: colors.lilac },
        ]}>
        <View style={[styles.bar, { backgroundColor: colors.lilacInk }]} />
        <View style={[styles.bar, styles.barShort, { backgroundColor: colors.mintInk }]} />
        <View style={[styles.bar, { backgroundColor: colors.lilacInk }]} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.panelHeader}>
              <View style={styles.brand}>
                <View style={[styles.mark, { backgroundColor: colors.accent }]} />
                <AppText variant="heading">StudyMate</AppText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close menu"
                onPress={() => setOpen(false)}
                style={({ pressed }) => [
                  styles.close,
                  { backgroundColor: pressed ? colors.muted : colors.background, borderColor: colors.border },
                ]}>
                <AppText variant="label" style={{ color: colors.primary }}>
                  Close
                </AppText>
              </Pressable>
            </View>

            <ScrollView style={styles.menuScroll} contentContainerStyle={styles.menuContent} keyboardShouldPersistTaps="handled">
              <View style={styles.links}>
                {destinations.map((item, index) => {
                  const selected = pathname === item.href || (item.href === '/' && pathname === '/index');
                  const well = [colors.lilac, colors.mint, colors.lemon, colors.sky, colors.mint][index] ?? colors.lilac;
                  const ink = [colors.lilacInk, colors.mintInk, colors.lemonInk, colors.skyInk, colors.mintInk][index] ?? colors.lilacInk;
                  return (
                    <Pressable
                      key={item.label}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => go(item.href)}
                      style={({ pressed }) => [
                        styles.link,
                        {
                          backgroundColor: selected || pressed ? colors.muted : 'transparent',
                          borderColor: selected ? colors.border : 'transparent',
                        },
                      ]}>
                      <View style={[styles.iconBubble, { backgroundColor: well }]}>
                        <SymbolView name={item.icon} tintColor={ink} size={18} />
                      </View>
                      <AppText variant="label" style={{ color: selected ? colors.lilacInk : colors.text }}>
                        {item.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>

              <View style={[styles.appearance, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <AppText variant="caption" tone="secondary">
                  Appearance
                </AppText>
                <View style={styles.modes}>
                  <ModeButton label="Light" selected={scheme === 'light'} onPress={() => setScheme('light')} />
                  <ModeButton label="Dark" selected={scheme === 'dark'} onPress={() => setScheme('dark')} />
                </View>
              </View>
            </ScrollView>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Close menu" style={styles.backdrop} onPress={() => setOpen(false)} />
        </View>
      </Modal>
    </>
  );
}

function ModeButton({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} mode`}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.mode,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}>
      <AppText variant="label" style={{ color: selected ? colors.onPrimary : colors.text }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  trigger: {
    width: control.minHeight,
    height: control.minHeight,
    borderWidth: 1,
    borderRadius: radius.pill,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 14,
  },
  bar: {
    width: 18,
    height: 2,
    borderRadius: radius.pill,
  },
  barShort: {
    width: 12,
  },
  overlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(18, 13, 32, 0.46)',
  },
  panel: {
    width: '84%',
    maxWidth: 340,
    height: '100%',
    borderRightWidth: 1,
    paddingTop: spacing.xxl,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  brand: {
    flex: 1,
    gap: spacing.sm,
  },
  mark: {
    width: 36,
    height: 4,
    borderRadius: radius.pill,
  },
  close: {
    minHeight: 40,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  links: {
    gap: spacing.xs,
  },
  link: {
    minHeight: control.minHeight,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBubble: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuScroll: {
    flex: 1,
  },
  menuContent: {
    gap: spacing.lg,
    paddingBottom: spacing.lg,
  },
  appearance: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  modes: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  mode: {
    flex: 1,
    minHeight: control.minHeight,
    borderWidth: 1,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    flex: 1,
  },
});
