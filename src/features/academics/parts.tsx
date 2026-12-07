import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { control, radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

import { formatPercent, lectureStats } from './records';
import { readingStatuses, type Lecture, type ReadingStatus } from './types';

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
        <Button label={confirmLabel} size="compact" onPress={onConfirm} />
        <Button label={cancelLabel} size="compact" variant="secondary" onPress={onCancel} />
      </View>
    </View>
  );
}

export function ChoiceButton({
  label,
  selected,
  done = false,
  onPress,
  accent,
}: {
  label: string;
  selected: boolean;
  done?: boolean;
  onPress: () => void;
  accent?: { background: string; foreground: string };
}) {
  const { colors } = useAppTheme();
  const marked = selected || done;
  const backgroundColor = selected ? (accent?.background ?? colors.primary) : colors.surface;
  const borderColor = marked ? (accent?.foreground ?? colors.primary) : colors.border;
  const textColor = marked ? (accent?.foreground ?? colors.onPrimary) : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={marked ? `${label}, done` : label}
      accessibilityState={{ selected, checked: marked }}
      onPress={onPress}
      style={[styles.choice, { backgroundColor, borderColor }]}>
      <View style={styles.choiceContent}>
        {marked ? (
          <AppText variant="label" style={{ color: textColor }} accessibilityElementsHidden>
            ✓
          </AppText>
        ) : null}
        <AppText variant="label" style={[styles.choiceText, { color: textColor }]}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

export function HighlightStat({
  label,
  value,
  detail,
  valueVariant = 'display',
}: {
  label: string;
  value: string;
  detail: string;
  valueVariant?: 'display' | 'heading';
}) {
  const { colors } = useAppTheme();

  return (
    <Card tone="highlight">
      <AppText variant="caption" style={{ color: colors.onHighlightMuted }}>
        {label}
      </AppText>
      <AppText variant={valueVariant} style={{ color: colors.onHighlight }}>
        {value}
      </AppText>
      <AppText variant="caption" style={{ color: colors.onHighlightMuted }}>
        {detail}
      </AppText>
    </Card>
  );
}

export function ReadingBadge({ status }: { status: ReadingStatus }) {
  const { colors } = useAppTheme();
  const palette = {
    not_read: { background: colors.neutralSoft, foreground: colors.neutral },
    read: { background: colors.sky, foreground: colors.skyInk },
    needs_revision: { background: colors.warningSoft, foreground: colors.warning },
    complete: { background: colors.successSoft, foreground: colors.success },
  }[status];
  const label = readingStatuses.find((item) => item.status === status)?.label ?? status;

  return (
    <View style={[styles.badge, { backgroundColor: palette.background }]}>
      <AppText variant="caption" style={{ color: palette.foreground, fontWeight: '700' }} accessibilityElementsHidden>
        ✓
      </AppText>
      <AppText variant="caption" style={{ color: palette.foreground, fontWeight: '600' }}>
        {label}
      </AppText>
    </View>
  );
}

export function statusPalette(status: ReadingStatus, colors: ReturnType<typeof useAppTheme>['colors']) {
  if (status === 'complete') return { background: colors.successSoft, foreground: colors.success };
  if (status === 'read') return { background: colors.sky, foreground: colors.skyInk };
  if (status === 'needs_revision') return { background: colors.warningSoft, foreground: colors.warning };
  return { background: colors.neutralSoft, foreground: colors.neutral };
}

export function SemesterLink({
  label,
  detail,
  accessibilityLabel,
  onPress,
}: {
  label: string;
  detail: string;
  accessibilityLabel: string;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.semesterLink,
        {
          backgroundColor: pressed ? colors.muted : colors.background,
          borderColor: colors.border,
        },
      ]}>
      <AppText variant="label">{label}</AppText>
      <AppText variant="caption" tone="secondary">
        {detail}
      </AppText>
    </Pressable>
  );
}

export function LectureProgress({ lectures, variant = 'full' }: { lectures: Lecture[]; variant?: 'full' | 'compact' }) {
  const stats = lectureStats(lectures);
  const summary =
    stats.ratio === null
      ? 'Add lectures to track progress.'
      : `${stats.complete} of ${stats.total} complete · ${formatPercent(stats.ratio)}`;

  if (variant === 'compact') {
    return (
      <View style={styles.stack}>
        <AppText variant="caption" tone="secondary">
          {stats.total === 0 ? 'No lectures yet' : summary}
        </AppText>
        <ProgressTrack ratio={stats.ratio} />
      </View>
    );
  }

  return (
    <View style={styles.stack}>
      <View style={styles.row}>
        <Stat label="Total" value={String(stats.total)} />
        <Stat label="Read" value={String(stats.read)} tone="read" />
        <Stat label="Revision" value={String(stats.revision)} tone="revision" />
        <Stat label="Complete" value={String(stats.complete)} tone="complete" />
      </View>
      <AppText tone="secondary">{summary}</AppText>
      <ProgressTrack ratio={stats.ratio} />
    </View>
  );
}

function ProgressTrack({ ratio }: { ratio: number | null }) {
  const { colors } = useAppTheme();

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Lecture reading progress"
      accessibilityValue={ratio === null ? undefined : { min: 0, max: 100, now: Math.round(ratio * 100) }}
        style={[styles.track, { backgroundColor: colors.lilac }]}>
      <View
        style={[
          styles.fill,
          {
            backgroundColor: colors.lilacInk,
            width: ratio === null ? '0%' : `${Math.round(ratio * 100)}%`,
          },
        ]}
      />
    </View>
  );
}

function Stat({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: string;
  tone?: 'default' | 'read' | 'unread' | 'revision' | 'complete';
}) {
  const { colors } = useAppTheme();
  const color =
    tone === 'complete'
      ? colors.success
      : tone === 'read'
        ? colors.skyInk
        : tone === 'revision'
          ? colors.warning
          : tone === 'unread'
            ? colors.neutral
            : colors.text;

  return (
    <View style={styles.stat}>
      <AppText variant="caption" tone="secondary">
        {label}
      </AppText>
      <AppText variant="label" style={{ color }}>
        {value}
      </AppText>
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
  choice: {
    minHeight: control.minHeight,
    flexGrow: 1,
    flexBasis: 108,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  choiceText: {
    textAlign: 'center',
  },
  stat: {
    flexGrow: 1,
    flexBasis: 72,
    gap: spacing.xs,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  semesterLink: {
    flexGrow: 1,
    flexBasis: 140,
    minHeight: control.minHeight,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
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
