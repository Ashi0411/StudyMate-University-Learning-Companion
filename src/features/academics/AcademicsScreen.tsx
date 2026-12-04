import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { ScreenContainer } from '@/components/ScreenContainer';
import { spacing } from '@/constants/theme';

import { StorageNotice } from './parts';
import { academicSummary, formatCredits, formatGpa, modulesInSemester, weightedGpa } from './records';
import { useAcademicRecord } from './store';
import { academicYears, academicSemesters, semesterLabel, type SemesterNumber, type YearNumber } from './types';

export function semesterHref(year: YearNumber, semester: SemesterNumber): Href {
  return `/semester/${year}/${semester}` as Href;
}

export function moduleHref(id: string): Href {
  return `/module/${id}` as Href;
}

export function AcademicsScreen() {
  const { record, ready, error } = useAcademicRecord();
  const summary = academicSummary(record.modules);

  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <Header title="Academic years" subtitle="Four years and eight semesters." />
      <StorageNotice message={error} />
      <Card>
        <AppText variant="label">Overall CGPA</AppText>
        <AppText variant="heading">{!ready ? '—' : formatGpa(summary.cgpa)}</AppText>
        <AppText tone="secondary">
          {!ready
            ? 'Loading your saved record.'
            : summary.cgpa === null
              ? 'GPA appears after a module has a grade.'
              : `${formatCredits(summary.completedCredits)} completed credits · ${summary.gradedCount} graded modules`}
        </AppText>
      </Card>
      {academicYears.map((year) => (
        <Card key={year}>
          <AppText variant="heading" accessibilityRole="header">
            Year {year}
          </AppText>
          <View style={styles.semesters}>
            {academicSemesters.map((semester) => {
              const modules = modulesInSemester(record.modules, year, semester);
              const gpa = weightedGpa(modules);
              return (
                <View key={semester} style={styles.semester}>
                  <AppText variant="label">{semesterLabel(year, semester)}</AppText>
                  <AppText tone="secondary">
                    {!ready
                      ? 'Loading'
                      : modules.length === 0
                        ? 'No modules yet'
                        : `${modules.length} ${modules.length === 1 ? 'module' : 'modules'} · GPA ${formatGpa(gpa)}`}
                  </AppText>
                  <Button
                    label={`Open Year ${year} Semester ${semester}`}
                    variant="secondary"
                    onPress={() => router.push(semesterHref(year, semester))}
                  />
                </View>
              );
            })}
          </View>
        </Card>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  semesters: {
    gap: spacing.lg,
  },
  semester: {
    gap: spacing.sm,
  },
});
