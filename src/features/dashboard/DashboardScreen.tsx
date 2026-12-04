import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { moduleHref, semesterHref } from '@/features/academics/AcademicsScreen';
import { LectureProgress } from '@/features/academics/parts';
import { academicSummary, formatCredits, formatGpa, formatPercent, weightedGpa, modulesInSemester } from '@/features/academics/records';
import { useAcademicRecord } from '@/features/academics/store';
import { academicSemesters, academicYears, semesterLabel } from '@/features/academics/types';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ScreenContainer } from '@/components/ScreenContainer';
import { control, radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

import { formatToday, greetingFor, studentName } from './model';

export function DashboardScreen() {
  const { colors } = useAppTheme();
  const { record, ready, error } = useAcademicRecord();
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
  }, []);

  const summary = academicSummary(record.modules);
  const recent = record.activities.slice(0, 5);
  const greeting = now ? greetingFor(now) : 'Hello';
  const dateLabel = now ? formatToday(now) : 'Today';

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
            {studentName ?? 'Add your name'}
          </AppText>
        </Pressable>
      </View>

      {error ? (
        <Card>
          <AppText tone="secondary">{error}</AppText>
        </Card>
      ) : null}

      <View style={styles.grid}>
        <SummaryCard
          icon={{ ios: 'graduationcap', android: 'school', web: 'school' }}
          label="Overall CGPA"
          value={!ready ? '—' : formatGpa(summary.cgpa)}
          detail={!ready ? 'Loading' : summary.cgpa === null ? 'No results yet' : `${summary.gradedCount} graded modules`}
        />
        <SummaryCard
          icon={{ ios: 'chart.bar.fill', android: 'bar_chart', web: 'bar_chart' }}
          label="Completed credits"
          value={!ready ? '—' : summary.gradedCount === 0 ? '—' : formatCredits(summary.completedCredits)}
          detail={!ready ? 'Loading' : summary.gradedCount === 0 ? 'No graded modules' : 'Credits with a grade'}
        />
        <SummaryCard
          icon={{ ios: 'list.bullet', android: 'checklist', web: 'checklist' }}
          label="Modules"
          value={!ready ? '—' : String(summary.moduleCount)}
          detail={!ready ? 'Loading' : summary.moduleCount === 0 ? 'None added' : 'Across all semesters'}
        />
        <SummaryCard
          icon={{ ios: 'chart.pie.fill', android: 'pie_chart', web: 'pie_chart' }}
          label="Lecture progress"
          value={!ready ? '—' : formatPercent(summary.lectures.ratio)}
          detail={
            !ready
              ? 'Loading'
              : summary.lectures.total === 0
                ? 'No lectures yet'
                : `${summary.lectures.read} of ${summary.lectures.total} read`
          }
        />
      </View>

      <Card>
        <AppText variant="heading" accessibilityRole="header">
          Lecture reading
        </AppText>
        {!ready ? <AppText tone="secondary">Loading lecture progress.</AppText> : <LectureProgress lectures={record.modules.flatMap((module) => module.lectures)} />}
      </Card>

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <AppText variant="heading" accessibilityRole="header">
            Recent academic activity
          </AppText>
          <Button label="Open results" variant="secondary" onPress={() => router.push('/gpa')} />
        </View>
        {!ready ? (
          <Card>
            <AppText variant="label">Loading activity</AppText>
          </Card>
        ) : recent.length === 0 ? (
          <Card>
            <AppText variant="label">No academic activity yet</AppText>
            <AppText tone="secondary">Modules, lectures, and grades you add will appear here.</AppText>
          </Card>
        ) : (
          recent.map((activity) => {
            const linked = activity.moduleId ? record.modules.some((module) => module.id === activity.moduleId) : false;
            return (
              <Card
                key={activity.id}
                onPress={linked && activity.moduleId ? () => router.push(moduleHref(activity.moduleId as string)) : undefined}>
                <AppText variant="label">{activity.summary}</AppText>
                <AppText tone="secondary">
                  {semesterLabel(activity.year, activity.semester)}
                  {now ? ` · ${formatActivityTime(activity.at)}` : ''}
                </AppText>
              </Card>
            );
          })
        )}
      </View>

      <View style={styles.section}>
        <AppText variant="heading" accessibilityRole="header">
          Years 1–4
        </AppText>
        {academicYears.map((year) => (
          <Card key={year}>
            <AppText variant="label">Year {year}</AppText>
            {academicSemesters.map((semester) => {
              const modules = modulesInSemester(record.modules, year, semester);
              const gpa = weightedGpa(modules);
              return (
                <View key={semester} style={styles.semesterRow}>
                  <View style={styles.semesterCopy}>
                    <AppText variant="label">Semester {semester}</AppText>
                    <AppText variant="caption" tone="secondary">
                      {!ready
                        ? 'Loading'
                        : modules.length === 0
                          ? 'No modules yet'
                          : `${modules.length} ${modules.length === 1 ? 'module' : 'modules'} · GPA ${formatGpa(gpa)}`}
                    </AppText>
                  </View>
                  <Button
                    label={`Open Year ${year} Semester ${semester}`}
                    variant="secondary"
                    onPress={() => router.push(semesterHref(year, semester))}
                    style={styles.open}
                  />
                </View>
              );
            })}
          </Card>
        ))}
        <Button label="Open all academic years" variant="secondary" onPress={() => router.push('/planner')} />
      </View>
    </ScreenContainer>
  );
}

function formatActivityTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function SummaryCard({
  icon,
  label,
  value,
  detail,
}: {
  icon: {
    ios: 'graduationcap' | 'chart.bar.fill' | 'list.bullet' | 'chart.pie.fill';
    android: 'school' | 'bar_chart' | 'checklist' | 'pie_chart';
    web: 'school' | 'bar_chart' | 'checklist' | 'pie_chart';
  };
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
  iconWell: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: spacing.md,
  },
  sectionHeading: {
    gap: spacing.sm,
  },
  semesterRow: {
    gap: spacing.sm,
  },
  semesterCopy: {
    gap: spacing.xs,
  },
  open: {
    alignSelf: 'flex-start',
  },
});
