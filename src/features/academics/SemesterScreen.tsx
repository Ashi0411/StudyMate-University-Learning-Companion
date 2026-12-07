import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { ScreenContainer } from '@/components/ScreenContainer';
import { radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

import { moduleHref } from './AcademicsScreen';
import { ModuleForm } from './ModuleForm';
import { ConfirmActions, HighlightStat, LectureProgress, StorageNotice } from './parts';
import { formatCredits, formatGpa, formatGradePoint, modulesInSemester, weightedGpa } from './records';
import { addModule, deleteModule, emptyModuleDraft, moduleDraftFrom, updateModule, useAcademicRecord } from './store';
import { semesterLabel, type ModuleDraft, type SemesterNumber, type YearNumber } from './types';

export function SemesterScreen({ year, semester }: { year: YearNumber | null; semester: SemesterNumber | null }) {
  const { colors } = useAppTheme();
  const { record, ready, error } = useAcademicRecord();
  const [draft, setDraft] = useState<ModuleDraft | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  if (!year || !semester) {
    return (
      <ScreenContainer edges={['left', 'right', 'bottom']}>
        <Header title="Semester" subtitle="This semester is outside the four-year structure." />
      </ScreenContainer>
    );
  }

  const modules = modulesInSemester(record.modules, year, semester);
  const gpa = weightedGpa(modules);
  const title = semesterLabel(year, semester);

  function openCreate() {
    setEditingId(null);
    setDraft(emptyModuleDraft());
    setFormError(null);
    setPendingDeleteId(null);
  }

  function openEdit(id: string) {
    const module = modules.find((item) => item.id === id);
    if (!module) return;
    setEditingId(id);
    setDraft(moduleDraftFrom(module));
    setFormError(null);
    setPendingDeleteId(null);
  }

  function saveModule() {
    if (!draft) return;
    const result = editingId ? updateModule(editingId, draft) : addModule(year as YearNumber, semester as SemesterNumber, draft);
    setFormError(result);
    if (!result) {
      setDraft(null);
      setEditingId(null);
    }
  }

  function confirmDelete(id: string) {
    if (pendingDeleteId === id) {
      deleteModule(id);
      if (editingId === id) {
        setDraft(null);
        setEditingId(null);
      }
      setPendingDeleteId(null);
      return;
    }
    setPendingDeleteId(id);
  }

  function moduleForm(title: string) {
    if (!draft) return null;
    return (
      <Card>
        <AppText variant="heading" accessibilityRole="header">
          {title}
        </AppText>
        <ModuleForm
          draft={draft}
          submitLabel={editingId ? 'Save module' : 'Add module'}
          error={formError}
          onChange={(next) => {
            setDraft(next);
            setFormError(null);
          }}
          onSubmit={saveModule}
          onCancel={() => {
            setDraft(null);
            setEditingId(null);
            setFormError(null);
          }}
        />
      </Card>
    );
  }

  return (
    <ScreenContainer edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title }} />
      <Header title={title} subtitle="Modules, credits, and results for this semester." />
      <StorageNotice message={error} />
      <HighlightStat
        label="Semester GPA"
        value={!ready ? '—' : formatGpa(gpa)}
        detail={!ready ? 'Loading modules.' : gpa === null ? 'No graded modules in this semester yet.' : 'Weighted by module credits.'}
        valueVariant="heading"
      />

      {draft && !editingId ? moduleForm('New module') : <Button label="Add module" onPress={openCreate} disabled={!ready} />}

      {!ready ? (
        <Card>
          <AppText variant="label">Loading modules</AppText>
        </Card>
      ) : modules.length === 0 ? (
        <Card>
          <AppText variant="label">No modules yet</AppText>
          <AppText tone="secondary">Add a module to record its credits, grade, and lectures.</AppText>
        </Card>
      ) : (
        modules.map((module) => {
          const confirming = pendingDeleteId === module.id;
          if (editingId === module.id) return <View key={module.id}>{moduleForm('Edit module')}</View>;
          return (
            <Card key={module.id}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Open ${module.name}`}
                onPress={() => router.push(moduleHref(module.id))}
                style={({ pressed }) => [styles.openArea, pressed ? styles.pressed : null]}>
                <View style={styles.moduleTop}>
                  <View style={styles.moduleCopy}>
                    {module.code ? (
                      <View style={[styles.code, { backgroundColor: colors.sky }]}>
                        <AppText variant="caption" style={{ color: colors.skyInk }}>
                          {module.code}
                        </AppText>
                      </View>
                    ) : null}
                    <AppText variant="label">{module.name}</AppText>
                    <AppText variant="caption" tone="secondary">
                      {formatCredits(module.credits)} credits
                      {module.grade ? ` · Grade point ${formatGradePoint(module.grade)}` : ' · No grade yet'}
                    </AppText>
                  </View>
                  <View style={[styles.grade, { backgroundColor: module.grade ? colors.lilac : colors.lemon }]}>
                    <AppText variant="label" style={{ color: module.grade ? colors.lilacInk : colors.lemonInk }}>
                      {module.grade ?? '—'}
                    </AppText>
                  </View>
                </View>
                <LectureProgress lectures={module.lectures} variant="compact" />
              </Pressable>
              {confirming ? (
                <ConfirmActions
                  message={`Delete “${module.name}”?`}
                  confirmLabel="Delete"
                  cancelLabel="Keep"
                  onConfirm={() => confirmDelete(module.id)}
                  onCancel={() => setPendingDeleteId(null)}
                />
              ) : (
                <View style={styles.row}>
                  <Button
                    label="Edit"
                    accessibilityLabel={`Edit ${module.name}`}
                    size="compact"
                    variant="secondary"
                    onPress={() => openEdit(module.id)}
                  />
                  <Button
                    label="Delete"
                    accessibilityLabel={`Delete ${module.name}`}
                    size="compact"
                    variant="secondary"
                    onPress={() => confirmDelete(module.id)}
                  />
                </View>
              )}
            </Card>
          );
        })
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  openArea: {
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.72,
  },
  moduleTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  moduleCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  code: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  grade: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
});
