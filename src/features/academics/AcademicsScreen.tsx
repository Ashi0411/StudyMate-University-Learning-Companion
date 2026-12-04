import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { ScreenContainer } from '@/components/ScreenContainer';
import { spacing } from '@/constants/theme';

import { HighlightStat, SemesterLink, StorageNotice } from './parts';
import { academicSummary, formatCredits, formatGpa, modulesInSemester, weightedGpa } from './records';
import { useAcademicRecord } from './store';
import { academicYears, academicSemesters, type SemesterNumber, type YearNumber } from './types';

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
      <HighlightStat
        label="Overall CGPA"
        value={!ready ? '—' : formatGpa(summary.cgpa)}
        detail={
          !ready
            ? 'Loading your saved record.'
            : summary.cgpa === null
              ? 'GPA appears after a module has a grade.'
              : `${formatCredits(summary.completedCredits)} completed credits · ${summary.gradedCount} graded modules`
        }
      />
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
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  semesters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
