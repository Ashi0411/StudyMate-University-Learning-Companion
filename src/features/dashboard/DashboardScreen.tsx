import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { useAccounts } from '@/features/account/store';

import { moduleHref, semesterHref } from '@/features/academics/AcademicsScreen';
import { HighlightStat, LectureProgress, SemesterLink } from '@/features/academics/parts';
import { academicSummary, formatCredits, formatGpa, weightedGpa, modulesInSemester } from '@/features/academics/records';
import { useAcademicRecord } from '@/features/academics/store';
import { academicSemesters, academicYears, semesterLabel } from '@/features/academics/types';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ScreenContainer } from '@/components/ScreenContainer';
import { control, radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

import { formatToday, greetingFor } from './model';

export function DashboardScreen() {
  const { colors } = useAppTheme();
  const { active } = useAccounts();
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
          <View style={[styles.mark, { backgroundColor: colors.accent }]} />
          <AppText variant="title">{active?.name ? `${greeting}, ${active.name}` : greeting}</AppText>
          <AppText tone="secondary">{dateLabel}</AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={active ? `${active.name}, open profile` : 'Open profile'}
          onPress={() => router.push('/more')}
          style={[styles.profile, { backgroundColor: colors.sky, borderColor: colors.sky }]}>
          {active?.photo ? (
            <Image accessibilityIgnoresInvertColors source={{ uri: active.photo }} style={styles.profilePhoto} />
          ) : (
            <SymbolView
              name={{ ios: 'person.crop.circle.fill', android: 'account_circle', web: 'account_circle' }}
              tintColor={colors.skyInk}
              size={28}
            />
          )}
          <AppText variant="caption" numberOfLines={2} style={{ color: colors.skyInk }}>
            {active?.name ?? 'Profile'}
          </AppText>
        </Pressable>
      </View>

      {error ? (
        <Card>
          <AppText tone="secondary">{error}</AppText>
        </Card>
      ) : null}

      <HighlightStat
        label="Overall CGPA"
        value={!ready ? '—' : formatGpa(summary.cgpa)}
        detail={!ready ? 'Loading saved results.' : summary.cgpa === null ? 'No results yet' : `${summary.gradedCount} graded modules`}
      />

      <View style={styles.grid}>
        <SummaryCard
          icon={{ ios: 'chart.bar.fill', android: 'bar_chart', web: 'bar_chart' }}
          well="mint"
          label="Completed credits"
          value={!ready ? '—' : summary.gradedCount === 0 ? '—' : formatCredits(summary.completedCredits)}
          detail={!ready ? 'Loading' : summary.gradedCount === 0 ? 'No graded modules' : 'Credits with a grade'}
        />
        <SummaryCard
          icon={{ ios: 'list.bullet', android: 'checklist', web: 'checklist' }}
          well="lemon"
          label="Total modules"
          value={!ready ? '—' : String(summary.moduleCount)}
          detail={!ready ? 'Loading' : summary.moduleCount === 0 ? 'None added' : `${summary.gradedCount} graded`}
        />
      </View>

      <Card>
        <AppText variant="heading" accessibilityRole="header">
          Lecture reading
        </AppText>
        {!ready ? (
          <AppText tone="secondary">Loading lecture progress.</AppText>
        ) : (
          <LectureProgress lectures={record.modules.flatMap((module) => module.lectures)} />
        )}
      </Card>

      <View style={styles.section}>
        <AppText variant="heading" accessibilityRole="header">
          Years 1–4
        </AppText>
        {academicYears.map((year) => (
          <Card key={year}>
            <AppText variant="heading" accessibilityRole="header">
              Year {year}
            </AppText>
            <View style={styles.semesterRow}>
              {academicSemesters.map((semester) => {
                const modules = modulesInSemester(record.modules, year, semester);
                const gpa = weightedGpa(modules);
                return (
                  <SemesterLink
                    key={semester}
                    label={`Semester ${semester}`}
                    accessibilityLabel={`Open Year ${year} Semester ${semester}`}
                    detail={
                      !ready
                        ? 'Loading'
                        : modules.length === 0
                          ? 'No modules yet'
                          : `${modules.length} ${modules.length === 1 ? 'module' : 'modules'} · GPA ${formatGpa(gpa)}`
                    }
                    onPress={() => router.push(semesterHref(year, semester))}
                  />
                );
              })}
            </View>
          </Card>
        ))}
        <Button label="Academic years" accessibilityLabel="Open all academic years" variant="secondary" onPress={() => router.push('/planner')} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <AppText variant="heading" accessibilityRole="header">
            Recent academic activity
          </AppText>
          <Button label="Results" accessibilityLabel="Open results" variant="secondary" onPress={() => router.push('/gpa')} />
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
  well,
  label,
  value,
  detail,
}: {
  icon: {
    ios: 'chart.bar.fill' | 'list.bullet';
    android: 'bar_chart' | 'checklist';
    web: 'bar_chart' | 'checklist';
  };
  well: 'mint' | 'lemon';
  label: string;
  value: string;
  detail: string;
}) {
  const { colors } = useAppTheme();
  const backgroundColor = well === 'mint' ? colors.mint : colors.lemon;
  const tintColor = well === 'mint' ? colors.mintInk : colors.lemonInk;

  return (
    <Card style={styles.summaryCard}>
      <View style={[styles.iconWell, { backgroundColor }]}>
        <SymbolView name={icon} tintColor={tintColor} size={22} />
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
  mark: {
    width: 36,
    height: 4,
    borderRadius: radius.pill,
    marginBottom: spacing.xs,
  },
  profile: {
    minHeight: control.minHeight,
    maxWidth: 112,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  profilePhoto: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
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
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: spacing.md,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  semesterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
