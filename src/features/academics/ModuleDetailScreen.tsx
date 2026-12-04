import { Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { Input } from '@/components/Input';
import { ScreenContainer } from '@/components/ScreenContainer';
import { spacing } from '@/constants/theme';

import { ModuleForm } from './ModuleForm';
import { ChoiceButton, ConfirmActions, LectureProgress, StorageNotice } from './parts';
import { formatGradePoint, nextLectureTitle, readingLabel } from './records';
import {
  addLecture,
  deleteLecture,
  moduleDraftFrom,
  setLectureStatus,
  suggestedLectureTitle,
  updateLecture,
  updateModule,
  useAcademicRecord,
} from './store';
import { readingStatuses, semesterLabel, type GradeLetter, type ModuleDraft } from './types';

export function ModuleDetailScreen({ moduleId }: { moduleId: string | null }) {
  const { record, ready, error } = useAcademicRecord();
  const module = record.modules.find((item) => item.id === moduleId) ?? null;
  const [draft, setDraft] = useState<ModuleDraft | null>(null);
  const [editing, setEditing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [lectureTitle, setLectureTitle] = useState('');
  const [lectureOpen, setLectureOpen] = useState(false);
  const [editingLectureId, setEditingLectureId] = useState<string | null>(null);
  const [lectureError, setLectureError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const activeDraft = draft ?? (module ? moduleDraftFrom(module) : null);

  function selectGrade(grade: GradeLetter | null) {
    if (!module) return;
    const result = updateModule(module.id, {
      name: module.name,
      code: module.code,
      credits: String(module.credits),
      grade,
    });
    setFormError(result);
    if (!result) setDraft({ ...(activeDraft ?? moduleDraftFrom(module)), grade });
  }

  function saveModule() {
    if (!module || !activeDraft) return;
    const result = updateModule(module.id, activeDraft);
    setFormError(result);
    if (!result) setEditing(false);
  }

  function openLectureForm(lectureId?: string) {
    if (!module) return;
    setLectureError(null);
    setPendingDeleteId(null);
    if (lectureId) {
      const lecture = module.lectures.find((item) => item.id === lectureId);
      if (!lecture) return;
      setEditingLectureId(lectureId);
      setLectureTitle(lecture.title);
    } else {
      setEditingLectureId(null);
      setLectureTitle(suggestedLectureTitle(module.id) || nextLectureTitle(module.lectures));
    }
    setLectureOpen(true);
  }

  function saveLecture() {
    if (!module) return;
    const result = editingLectureId
      ? updateLecture(module.id, editingLectureId, lectureTitle)
      : addLecture(module.id, lectureTitle);
    setLectureError(result);
    if (!result) {
      setLectureOpen(false);
      setEditingLectureId(null);
      setLectureTitle('');
    }
  }

  function confirmDeleteLecture(lectureId: string) {
    if (!module) return;
    if (pendingDeleteId === lectureId) {
      deleteLecture(module.id, lectureId);
      if (editingLectureId === lectureId) {
        setLectureOpen(false);
        setEditingLectureId(null);
      }
      setPendingDeleteId(null);
      return;
    }
    setPendingDeleteId(lectureId);
  }

  if (!moduleId) {
    return (
      <ScreenContainer edges={['left', 'right', 'bottom']}>
        <Header title="Module" subtitle="This module could not be opened." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: module?.name ?? 'Module' }} />
      <Header
        title={module?.name ?? 'Module'}
        subtitle={module ? `${semesterLabel(module.year, module.semester)}${module.code ? ` · ${module.code}` : ''}` : 'Loading module'}
      />
      <StorageNotice message={error} />
      {!ready ? (
        <Card>
          <AppText variant="label">Loading module</AppText>
        </Card>
      ) : !module || !activeDraft ? (
        <Card>
          <AppText variant="label">Module unavailable</AppText>
          <AppText tone="secondary">This module is not in the saved academic record.</AppText>
        </Card>
      ) : (
        <>
          <Card>
            <AppText variant="label">Result</AppText>
            <AppText variant="heading">{module.grade ? `${module.grade} · ${formatGradePoint(module.grade)}` : 'No grade yet'}</AppText>
            <AppText tone="secondary">{module.credits} credits. Recorded grades are included in the GPA.</AppText>
          </Card>

          {editing ? (
            <Card>
              <AppText variant="heading" accessibilityRole="header">
                Edit module
              </AppText>
              <ModuleForm
                draft={activeDraft}
                submitLabel="Save module"
                error={formError}
                onChange={(next) => {
                  setDraft(next);
                  setFormError(null);
                }}
                onGrade={selectGrade}
                onSubmit={saveModule}
                onCancel={() => {
                  setDraft(moduleDraftFrom(module));
                  setEditing(false);
                  setFormError(null);
                }}
              />
            </Card>
          ) : (
            <Button
              label={`Edit ${module.name}`}
              variant="secondary"
              onPress={() => {
                setDraft(moduleDraftFrom(module));
                setEditing(true);
                setFormError(null);
              }}
            />
          )}

          <Card>
            <AppText variant="heading" accessibilityRole="header">
              Lecture reading
            </AppText>
            <LectureProgress lectures={module.lectures} />
          </Card>

          {lectureOpen ? (
            <Card>
              <AppText variant="heading" accessibilityRole="header">
                {editingLectureId ? 'Edit lecture' : 'New lecture'}
              </AppText>
              <Input label="Lecture title" value={lectureTitle} onChangeText={setLectureTitle} placeholder="Lecture 01" />
              {lectureError ? <AppText tone="secondary">{lectureError}</AppText> : null}
              <View style={styles.row}>
                <Button label={editingLectureId ? 'Save lecture' : 'Add lecture'} onPress={saveLecture} style={styles.grow} />
                <Button
                  label="Cancel"
                  variant="secondary"
                  onPress={() => {
                    setLectureOpen(false);
                    setEditingLectureId(null);
                    setLectureError(null);
                  }}
                  style={styles.grow}
                />
              </View>
            </Card>
          ) : (
            <Button label="Add lecture" onPress={() => openLectureForm()} />
          )}

          {module.lectures.length === 0 ? (
            <Card>
              <AppText variant="label">No lectures yet</AppText>
              <AppText tone="secondary">Add Lecture 01 and record whether you have read it.</AppText>
            </Card>
          ) : (
            module.lectures.map((lecture) => {
              const confirming = pendingDeleteId === lecture.id;
              return (
                <Card key={lecture.id} style={lecture.status === 'read' ? styles.read : undefined}>
                  <AppText variant="label">{lecture.title}</AppText>
                  <AppText tone="secondary">{readingLabel(lecture.status)}</AppText>
                  <View style={styles.row}>
                    {readingStatuses.map((status) => (
                      <ChoiceButton
                        key={status.status}
                        label={`${status.mark} ${status.label}`}
                        selected={lecture.status === status.status}
                        onPress={() => setLectureStatus(module.id, lecture.id, status.status)}
                      />
                    ))}
                  </View>
                  {confirming ? (
                    <ConfirmActions
                      message={`Delete “${lecture.title}”?`}
                      confirmLabel="Confirm delete"
                      cancelLabel="Keep lecture"
                      onConfirm={() => confirmDeleteLecture(lecture.id)}
                      onCancel={() => setPendingDeleteId(null)}
                    />
                  ) : (
                    <View style={styles.row}>
                      <Button label={`Edit ${lecture.title}`} variant="secondary" onPress={() => openLectureForm(lecture.id)} style={styles.grow} />
                      <Button
                        label={`Delete ${lecture.title}`}
                        variant="secondary"
                        onPress={() => confirmDeleteLecture(lecture.id)}
                        style={styles.grow}
                      />
                    </View>
                  )}
                </Card>
              );
            })
          )}
        </>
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
  read: {
    opacity: 0.84,
  },
});
