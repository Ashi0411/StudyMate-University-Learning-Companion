import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { ScreenContainer } from '@/components/ScreenContainer';
import { spacing } from '@/constants/theme';

import { moduleHref } from './AcademicsScreen';
import { ModuleForm } from './ModuleForm';
import { ConfirmActions, StorageNotice } from './parts';
import { formatCredits, formatGpa, formatGradePoint, lectureStats, modulesInSemester, weightedGpa } from './records';
import { addModule, deleteModule, emptyModuleDraft, moduleDraftFrom, updateModule, useAcademicRecord } from './store';
import { semesterLabel, type ModuleDraft, type SemesterNumber, type YearNumber } from './types';

export function SemesterScreen({ year, semester }: { year: YearNumber | null; semester: SemesterNumber | null }) {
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

  return (
    <ScreenContainer edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title }} />
      <Header title={title} subtitle="Modules, credits, and results for this semester." />
      <StorageNotice message={error} />
      <Card>
        <AppText variant="label">Semester GPA</AppText>
        <AppText variant="heading">{!ready ? '—' : formatGpa(gpa)}</AppText>
        <AppText tone="secondary">
          {!ready ? 'Loading modules.' : gpa === null ? 'No graded modules in this semester yet.' : 'Weighted by module credits.'}
        </AppText>
      </Card>

      {draft ? (
        <Card>
          <AppText variant="heading" accessibilityRole="header">
            {editingId ? 'Edit module' : 'New module'}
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
      ) : (
        <Button label="Add module" onPress={openCreate} disabled={!ready} />
      )}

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
          const stats = lectureStats(module.lectures);
          const confirming = pendingDeleteId === module.id;
          return (
            <Card key={module.id}>
              <AppText variant="label">{module.name}</AppText>
              <AppText tone="secondary">
                {module.code ? `${module.code} · ` : ''}
                {formatCredits(module.credits)} credits · {module.grade ? `${module.grade} · ${formatGradePoint(module.grade)}` : 'No grade yet'}
              </AppText>
              <AppText tone="secondary">
                {stats.total === 0
                  ? 'No lectures yet'
                  : `${stats.read} read · ${stats.unread} unread · ${stats.revision} need revision`}
              </AppText>
              {confirming ? (
                <ConfirmActions
                  message={`Delete “${module.name}”?`}
                  confirmLabel="Confirm delete"
                  cancelLabel="Keep module"
                  onConfirm={() => confirmDelete(module.id)}
                  onCancel={() => setPendingDeleteId(null)}
                />
              ) : (
                <View style={styles.row}>
                  <Button label={`Open ${module.name}`} variant="secondary" onPress={() => router.push(moduleHref(module.id))} style={styles.grow} />
                  <Button label={`Edit ${module.name}`} variant="secondary" onPress={() => openEdit(module.id)} style={styles.grow} />
                  <Button label={`Delete ${module.name}`} variant="secondary" onPress={() => confirmDelete(module.id)} style={styles.grow} />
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
  grow: {
    flexGrow: 1,
    flexBasis: 140,
  },
});
