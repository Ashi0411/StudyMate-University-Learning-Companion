import { router, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { semesterHref } from '@/features/academics/AcademicsScreen';
import { academicSummary, formatCredits, formatGpa, modulesInSemester, weightedGpa } from '@/features/academics/records';
import { useAcademicRecord } from '@/features/academics/store';
import { academicSemesters, academicYears, semesterLabel } from '@/features/academics/types';
import { HighlightStat, SemesterLink } from '@/features/academics/parts';
import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { ScreenContainer } from '@/components/ScreenContainer';
import { spacing } from '@/constants/theme';

export function GpaScreen() {
  const { record, ready, error } = useAcademicRecord();
  const summary = academicSummary(record.modules);

  return (
    <ScreenContainer edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: 'Academic Results' }} />
      <Header title="Academic results" subtitle="Semester GPA and overall CGPA from recorded grades." />
      {error ? (
        <Card>
          <AppText tone="secondary">{error}</AppText>
        </Card>
      ) : null}
      <HighlightStat
        label="Overall CGPA"
        value={!ready ? '—' : formatGpa(summary.cgpa)}
        detail={
          !ready
            ? 'Loading saved results.'
            : summary.cgpa === null
              ? 'No results yet. A module is included after you record its grade.'
              : `${formatCredits(summary.completedCredits)} completed credits · ${summary.gradedCount} graded ${summary.gradedCount === 1 ? 'module' : 'modules'}`
        }
      />
      <AppText variant="caption" tone="secondary">
        GPA = sum of credit × grade point, divided by the sum of those credits.
      </AppText>
      {academicYears.map((year) => (
        <View key={year} style={styles.year}>
          <AppText variant="heading" accessibilityRole="header">
            Year {year}
          </AppText>
          <View style={styles.semesters}>
            {academicSemesters.map((semester) => {
              const modules = modulesInSemester(record.modules, year, semester);
              const graded = modules.filter((module) => module.grade !== null);
              const credits = graded.reduce((sum, module) => sum + module.credits, 0);
              return (
                <Card key={semester} style={styles.semesterCard}>
                  <AppText variant="caption" tone="secondary">
                    {semesterLabel(year, semester)}
                  </AppText>
                  <AppText variant="heading">{!ready ? '—' : formatGpa(weightedGpa(modules))}</AppText>
                  <AppText tone="secondary">
                    {!ready
                      ? 'Loading'
                      : graded.length === 0
                        ? 'No results yet'
                        : `${formatCredits(credits)} credits · ${graded.length} graded ${graded.length === 1 ? 'module' : 'modules'}`}
                  </AppText>
                  <SemesterLink
                    label="Open"
                    accessibilityLabel={`Open Year ${year} Semester ${semester}`}
                    detail="Modules and grades"
                    onPress={() => router.push(semesterHref(year, semester))}
                  />
                </Card>
              );
            })}
          </View>
        </View>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  year: {
    gap: spacing.md,
  },
  semesters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  semesterCard: {
    flexGrow: 1,
    flexBasis: 240,
  },
});
