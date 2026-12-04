import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { control, radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

import { formatPercent, lectureStats } from './records';
import type { Lecture } from './types';

export function StorageNotice({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <Card>
      <AppText variant="label">Saved record</AppText>
      <AppText tone="secondary">{message}</AppText>
    </Card>
  );
}

export function ConfirmActions({
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <View style={styles.stack}>
      <AppText variant="label">{message}</AppText>
      <View style={styles.row}>
        <Button label={confirmLabel} onPress={onConfirm} style={styles.grow} />
        <Button label={cancelLabel} variant="secondary" onPress={onCancel} style={styles.grow} />
      </View>
    </View>
  );
}

export function ChoiceButton({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.choice,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}>
      <AppText variant="label" tone={selected ? 'inverse' : 'default'} style={styles.choiceText}>
        {label}
      </AppText>
    </Pressable>
  );
}

export function LectureProgress({ lectures }: { lectures: Lecture[] }) {
  const { colors } = useAppTheme();
  const stats = lectureStats(lectures);

  return (
    <View style={styles.stack}>
      <View style={styles.row}>
        <Stat label="Total" value={String(stats.total)} />
        <Stat label="Read" value={String(stats.read)} />
        <Stat label="Unread" value={String(stats.unread)} />
        <Stat label="Revision" value={String(stats.revision)} />
      </View>
      <AppText tone="secondary">
        {stats.ratio === null ? 'Add lectures to track reading progress.' : `${formatPercent(stats.ratio)} of lectures are read.`}
      </AppText>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Lecture reading progress"
        accessibilityValue={stats.ratio === null ? undefined : { min: 0, max: 100, now: Math.round(stats.ratio * 100) }}
        style={[styles.track, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.fill,
            {
              backgroundColor: colors.primary,
              width: stats.ratio === null ? '0%' : `${Math.round(stats.ratio * 100)}%`,
            },
          ]}
        />
      </View>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="caption" tone="secondary">
        {label}
      </AppText>
      <AppText variant="label">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  grow: {
    flexGrow: 1,
    flexBasis: 140,
  },
  choice: {
    minHeight: control.minHeight,
    flexGrow: 1,
    flexBasis: 108,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceText: {
    textAlign: 'center',
  },
  stat: {
    flexGrow: 1,
    flexBasis: 72,
    gap: spacing.xs,
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
