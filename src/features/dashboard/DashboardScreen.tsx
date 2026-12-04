import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ScreenContainer } from '@/components/ScreenContainer';
import { control, radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

import { parseDateKey, priorityLabel, taskProgress, tasksInWeek, tasksOnDate, upcomingTasks } from '@/features/planner/schedule';
import { setStudyTaskCompleted, useStudyTasks } from '@/features/planner/taskStore';

import { academicRecord, formatToday, greetingFor, studentName } from './model';

const actions = [
  {
    label: 'Create study plan',
    href: '/planner',
    icon: { ios: 'list.bullet', android: 'checklist', web: 'checklist' },
  },
  {
    label: 'Add study session',
    href: '/planner',
    icon: { ios: 'plus.circle.fill', android: 'add_task', web: 'add_task' },
  },
  {
    label: 'Add exam',
    href: '/planner',
    icon: { ios: 'calendar.badge.plus', android: 'edit_calendar', web: 'edit_calendar' },
  },
  {
    label: 'Open lecture notes',
    href: '/notes',
    icon: { ios: 'note.text', android: 'description', web: 'description' },
  },
  {
    label: 'GPA calculator',
    href: '/gpa',
    icon: { ios: 'chart.bar.fill', android: 'calculate', web: 'calculate' },
  },
] as const;

export function DashboardScreen() {
  const { colors } = useAppTheme();
  const { tasks, ready } = useStudyTasks();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
  }, []);

  const todayTasks = now ? tasksOnDate(tasks, now) : [];
  const weekTasks = now ? tasksInWeek(tasks, now) : [];
  const comingUp = now ? upcomingTasks(tasks, now).slice(0, 4) : [];
  const progress = taskProgress(todayTasks);
  const weekProgress = taskProgress(weekTasks);
  const greeting = now ? greetingFor(now) : 'Hello';
  const dateLabel = now ? formatToday(now) : 'Today';
  const nameLabel = studentName ?? 'Add your name';

  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <View style={styles.welcome}>
        <View style={styles.welcomeCopy}>
          <AppText variant="title">{greeting}</AppText>
          <AppText tone="secondary">{dateLabel}</AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={studentName ? `${studentName}, open profile` : 'Add your name in profile'}
          onPress={() => router.push('/profile')}
          style={[styles.profile, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <SymbolView
            name={{ ios: 'person.crop.circle.fill', android: 'account_circle', web: 'account_circle' }}
            tintColor={colors.primary}
            size={28}
          />
          <AppText variant="caption" style={{ color: colors.primary }}>
            {nameLabel}
          </AppText>
        </Pressable>
      </View>

      <View style={styles.grid}>
        <SummaryCard
          icon={{ ios: 'graduationcap', android: 'school', web: 'school' }}
          label="Current CGPA"
          value={academicRecord.cgpa === null ? '—' : academicRecord.cgpa.toFixed(2)}
          detail={academicRecord.cgpa === null ? 'Not recorded' : 'Overall'}
        />
        <SummaryCard
          icon={{ ios: 'chart.bar.fill', android: 'bar_chart', web: 'bar_chart' }}
          label="Semester GPA"
          value={academicRecord.semesterGpa === null ? '—' : academicRecord.semesterGpa.toFixed(2)}
          detail={academicRecord.semesterGpa === null ? 'Not recorded' : 'This semester'}
        />
        <SummaryCard
          icon={{ ios: 'chart.pie.fill', android: 'pie_chart', web: 'pie_chart' }}
          label="Study progress"
          value={!ready || progress.ratio === null ? '—' : `${Math.round(progress.ratio * 100)}%`}
          detail={!ready ? 'Loading' : progress.ratio === null ? 'No tasks yet' : 'Completed today'}
        />
        <SummaryCard
          icon={{ ios: 'calendar', android: 'event', web: 'event' }}
          label="Upcoming study"
          value={!ready || !now ? '—' : String(upcomingTasks(tasks, now).length)}
          detail={!ready || !now ? 'Loading' : comingUp.length === 0 ? 'Nothing ahead' : 'Pending sessions'}
        />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <AppText variant="heading" accessibilityRole="header">
            Today's study schedule
          </AppText>
          <Button label="Open planner" variant="secondary" onPress={() => router.push('/planner')} />
        </View>
        {!ready || !now ? (
          <Card>
            <AppText variant="label">Loading today’s plan</AppText>
            <AppText tone="secondary">Your saved study tasks will appear here.</AppText>
          </Card>
        ) : todayTasks.length === 0 ? (
          <Card>
            <AppText variant="label">No sessions today</AppText>
            <AppText tone="secondary">
              Study tasks you add in the planner will show the subject, time, and priority here.
            </AppText>
          </Card>
        ) : (
          todayTasks.map((task) => (
            <Card key={task.id} style={task.completed ? { opacity: 0.72 } : undefined}>
              <AppText variant="label" tone={task.completed ? 'secondary' : 'default'}>
                {task.title}
              </AppText>
              <AppText tone="secondary">
                {task.subject} · {task.startTime}–{task.endTime} · {priorityLabel(task.priority)} ·{' '}
                {task.completed ? 'Completed' : 'Pending'}
              </AppText>
              <Button
                label={task.completed ? 'Reopen' : `Mark ${task.title} complete`}
                variant="secondary"
                onPress={() => setStudyTaskCompleted(task.id, !task.completed)}
              />
            </Card>
          ))
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <AppText variant="heading" accessibilityRole="header">
            Upcoming study
          </AppText>
          <Button label="Open planner" variant="secondary" onPress={() => router.push('/planner')} />
        </View>
        {!ready || !now ? (
          <Card>
            <AppText variant="label">Loading upcoming study</AppText>
          </Card>
        ) : comingUp.length === 0 ? (
          <Card>
            <AppText variant="label">No upcoming study</AppText>
            <AppText tone="secondary">Pending tasks scheduled after today will be listed here.</AppText>
          </Card>
        ) : (
          comingUp.map((task) => (
            <Card key={task.id}>
              <AppText variant="label">{task.title}</AppText>
              <AppText tone="secondary">
                {task.subject} · {formatToday(parseDateKey(task.date))} · {task.startTime}–{task.endTime} ·{' '}
                {priorityLabel(task.priority)}
              </AppText>
            </Card>
          ))
        )}
      </View>

      <Card>
        <AppText variant="heading" accessibilityRole="header">
          Study progress
        </AppText>
        <ProgressRow
          label="Daily task completion"
          value={!ready ? 'Loading' : progress.total === 0 ? 'No sessions today' : `${progress.completed} of ${progress.total}`}
        />
        <ProgressRow
          label="Weekly study progress"
          value={
            !ready
              ? 'Loading'
              : weekProgress.total === 0
                ? 'No study tasks this week'
                : `${weekProgress.completed} of ${weekProgress.total} completed`
          }
        />
        <ProgressRow
          label="Completed versus pending"
          value={!ready ? 'Loading' : progress.total === 0 ? 'No tasks yet' : `${progress.completed} completed · ${progress.pending} pending`}
        />
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Today's study completion"
          accessibilityValue={
            progress.ratio === null
              ? undefined
              : { min: 0, max: 100, now: Math.round(progress.ratio * 100) }
          }
          style={[styles.track, { backgroundColor: colors.border }]}>
          <View
            style={[
              styles.fill,
              {
                backgroundColor: colors.primary,
                width: progress.ratio === null ? '0%' : `${Math.round(progress.ratio * 100)}%`,
              },
            ]}
          />
        </View>
      </Card>

      <View style={styles.section}>
        <AppText variant="heading" accessibilityRole="header">
          Quick actions
        </AppText>
        {actions.map((action) => (
          <Card key={action.label} onPress={() => router.push(action.href)} style={styles.action}>
            <View style={styles.actionRow}>
              <View style={[styles.iconWell, { backgroundColor: colors.background }]}>
                <SymbolView name={action.icon} tintColor={colors.primary} size={22} />
              </View>
              <AppText variant="label">{action.label}</AppText>
            </View>
          </Card>
        ))}
      </View>
    </ScreenContainer>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: { ios: 'graduationcap' | 'chart.bar.fill' | 'chart.pie.fill' | 'calendar'; android: 'school' | 'bar_chart' | 'pie_chart' | 'event'; web: 'school' | 'bar_chart' | 'pie_chart' | 'event' };
  label: string;
  value: string;
  detail: string;
}) {
  const { colors } = useAppTheme();

  return (
    <Card style={styles.summaryCard}>
      <View style={[styles.iconWell, { backgroundColor: colors.background }]}>
        <SymbolView name={icon} tintColor={colors.primary} size={22} />
      </View>
      <AppText variant="caption" tone="secondary">
        {label}
      </AppText>
      <AppText variant="heading">{value}</AppText>
      <AppText variant="caption" tone="secondary">
        {detail}
      </AppText>
    </Card>
  );
}

function ProgressRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.progressRow}>
      <AppText variant="label">{label}</AppText>
      <AppText tone="secondary">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  welcome: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  welcomeCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  profile: {
    minHeight: control.minHeight,
    maxWidth: 112,
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  summaryCard: {
    flexGrow: 1,
    flexBasis: '46%',
    minWidth: 140,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeading: {
    gap: spacing.sm,
  },
  iconWell: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
  progressRow: {
    gap: spacing.xs,
  },
  action: {
    minHeight: control.minHeight,
    justifyContent: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
});
