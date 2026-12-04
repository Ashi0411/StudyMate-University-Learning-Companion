import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { Input } from '@/components/Input';
import { ScreenContainer } from '@/components/ScreenContainer';
import { control, radius, spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

import {
  addDays,
  formatDay,
  formatShortDay,
  overlappingTasks,
  priorityLabel,
  taskProgress,
  tasksOnDate,
  validateTaskInput,
  weekDates,
} from './schedule';
import { addStudyTask, deleteStudyTask, setStudyTaskCompleted, updateStudyTask, useStudyTasks } from './taskStore';
import { priorities, type Priority, type StudyTask, type TaskInput } from './types';

type PlannerView = 'day' | 'week';

const blankInput = (date: string): TaskInput => ({
  title: '',
  subject: '',
  description: '',
  date,
  startTime: '',
  endTime: '',
  priority: 'medium',
});

export function PlannerScreen() {
  const { tasks, ready, error } = useStudyTasks();
  const [selected, setSelected] = useState<Date | null>(null);
  const [view, setView] = useState<PlannerView>('day');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<TaskInput | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [overlapWarning, setOverlapWarning] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setSelected((current) => current ?? startToday());
  }, []);

  const activeDay = selected ?? null;
  const visibleTasks = activeDay ? (view === 'day' ? tasksOnDate(tasks, activeDay) : tasksInRange(tasks, activeDay)) : [];
  const progress = taskProgress(visibleTasks);

  function openCreate() {
    if (!activeDay) return;
    setEditingId(null);
    setDraft(blankInput(toKey(activeDay)));
    setFormError(null);
    setOverlapWarning(null);
  }

  function openEdit(task: StudyTask) {
    setEditingId(task.id);
    setDraft({
      title: task.title,
      subject: task.subject,
      description: task.description,
      date: task.date,
      startTime: task.startTime,
      endTime: task.endTime,
      priority: task.priority,
    });
    setFormError(null);
    setOverlapWarning(null);
  }

  function changeDraft(patch: Partial<TaskInput>) {
    setDraft((current) => (current ? { ...current, ...patch } : current));
    setFormError(null);
    setOverlapWarning(null);
  }

  function saveDraft() {
    if (!draft) return;
    const invalid = validateTaskInput(draft);
    if (invalid) {
      setFormError(invalid);
      setOverlapWarning(null);
      return;
    }
    const overlaps = overlappingTasks(tasks, draft, editingId ?? undefined);
    if (overlaps.length > 0 && !overlapWarning) {
      setOverlapWarning(
        `This overlaps with ${overlaps.map((task) => `${task.title} (${task.startTime}–${task.endTime})`).join(', ')}. Save again to keep both sessions.`,
      );
      return;
    }
    const result = editingId ? updateStudyTask(editingId, draft) : addStudyTask(draft);
    if (result) {
      setFormError(result);
      return;
    }
    setDraft(null);
    setEditingId(null);
    setFormError(null);
    setOverlapWarning(null);
  }

  function confirmDelete(task: StudyTask) {
    if (pendingDeleteId === task.id) {
      deleteStudyTask(task.id);
      setPendingDeleteId(null);
      return;
    }
    setPendingDeleteId(task.id);
  }

  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <Header title="Study Planner" subtitle="Organize daily and weekly study, then mark what you finish." />
      {error ? <AppText tone="secondary">{error}</AppText> : null}

      <View style={styles.row}>
        <Button label="Daily" variant={view === 'day' ? 'primary' : 'secondary'} onPress={() => setView('day')} style={styles.flex} />
        <Button label="Weekly" variant={view === 'week' ? 'primary' : 'secondary'} onPress={() => setView('week')} style={styles.flex} />
      </View>

      <View style={styles.row}>
        <Button
          label="Previous"
          variant="secondary"
          style={styles.flex}
          disabled={!activeDay}
          onPress={() => activeDay && setSelected(addDays(activeDay, view === 'day' ? -1 : -7))}
        />
        <Button
          label="Today"
          variant="secondary"
          style={styles.flex}
          onPress={() => setSelected(startToday())}
        />
        <Button
          label="Next"
          variant="secondary"
          style={styles.flex}
          disabled={!activeDay}
          onPress={() => activeDay && setSelected(addDays(activeDay, view === 'day' ? 1 : 7))}
        />
      </View>

      <AppText variant="heading" accessibilityRole="header">
        {activeDay ? (view === 'day' ? formatDay(activeDay) : weekLabel(activeDay)) : 'Today'}
      </AppText>
      <AppText tone="secondary">
        {!ready || !activeDay
          ? 'Loading your study plan…'
          : progress.total === 0
            ? 'Nothing scheduled for this view.'
            : `${progress.completed} completed · ${progress.pending} pending`}
      </AppText>

      {draft ? (
        <Card>
          <AppText variant="heading">{editingId ? 'Edit task' : 'New study task'}</AppText>
          <Input label="Task title" value={draft.title} onChangeText={(title) => changeDraft({ title })} />
          <Input label="Subject or module" value={draft.subject} onChangeText={(subject) => changeDraft({ subject })} />
          <Input
            label="Description (optional)"
            value={draft.description}
            multiline
            onChangeText={(description) => changeDraft({ description })}
          />
          <Input
            label="Study date (YYYY-MM-DD)"
            value={draft.date}
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={(date) => changeDraft({ date })}
          />
          <Input
            label="Start time (HH:mm)"
            value={draft.startTime}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="09:00"
            onChangeText={(startTime) => changeDraft({ startTime })}
          />
          <Input
            label="End time (HH:mm)"
            value={draft.endTime}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="10:30"
            onChangeText={(endTime) => changeDraft({ endTime })}
          />
          <AppText variant="label">Priority</AppText>
          <View style={styles.row}>
            {priorities.map((priority) => (
              <PriorityChoice
                key={priority}
                priority={priority}
                selected={draft.priority === priority}
                onPress={() => changeDraft({ priority })}
              />
            ))}
          </View>
          {formError ? <AppText tone="secondary">{formError}</AppText> : null}
          {overlapWarning ? <AppText tone="secondary">{overlapWarning}</AppText> : null}
          <Button label={overlapWarning ? 'Save anyway' : editingId ? 'Save changes' : 'Save task'} onPress={saveDraft} />
          <Button
            label="Cancel"
            variant="secondary"
            onPress={() => {
              setDraft(null);
              setEditingId(null);
              setFormError(null);
              setOverlapWarning(null);
            }}
          />
        </Card>
      ) : (
        <Button label="Create study task" onPress={openCreate} disabled={!ready || !activeDay} />
      )}

      {ready && activeDay && view === 'day' ? (
        <DayTaskList
          tasks={tasksOnDate(tasks, activeDay)}
          pendingDeleteId={pendingDeleteId}
          onEdit={openEdit}
          onDelete={confirmDelete}
          onCancelDelete={() => setPendingDeleteId(null)}
          onToggle={(task) => setStudyTaskCompleted(task.id, !task.completed)}
        />
      ) : null}

      {ready && activeDay && view === 'week'
        ? weekDates(activeDay).map((day) => (
            <View key={toKey(day)} style={styles.section}>
              <AppText variant="label">{formatDay(day)}</AppText>
              <DayTaskList
                tasks={tasksOnDate(tasks, day)}
                pendingDeleteId={pendingDeleteId}
                onEdit={openEdit}
                onDelete={confirmDelete}
                onCancelDelete={() => setPendingDeleteId(null)}
                onToggle={(task) => setStudyTaskCompleted(task.id, !task.completed)}
              />
            </View>
          ))
        : null}
    </ScreenContainer>
  );
}

function DayTaskList({
  tasks,
  pendingDeleteId,
  onEdit,
  onDelete,
  onCancelDelete,
  onToggle,
}: {
  tasks: StudyTask[];
  pendingDeleteId: string | null;
  onEdit: (task: StudyTask) => void;
  onDelete: (task: StudyTask) => void;
  onCancelDelete: () => void;
  onToggle: (task: StudyTask) => void;
}) {
  if (tasks.length === 0) {
    return (
      <Card>
        <AppText variant="label">Nothing planned</AppText>
        <AppText tone="secondary">Add a study task for this day when you are ready.</AppText>
      </Card>
    );
  }

  return (
    <>
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          confirmingDelete={pendingDeleteId === task.id}
          onEdit={onEdit}
          onDelete={onDelete}
          onCancelDelete={onCancelDelete}
          onToggle={onToggle}
        />
      ))}
    </>
  );
}

function TaskCard({
  task,
  confirmingDelete,
  onEdit,
  onDelete,
  onCancelDelete,
  onToggle,
}: {
  task: StudyTask;
  confirmingDelete: boolean;
  onEdit: (task: StudyTask) => void;
  onDelete: (task: StudyTask) => void;
  onCancelDelete: () => void;
  onToggle: (task: StudyTask) => void;
}) {
  return (
    <Card style={task.completed ? styles.completed : undefined}>
      <AppText variant="label" tone={task.completed ? 'secondary' : 'default'}>
        {task.title}
      </AppText>
      <AppText tone="secondary">
        {task.subject} · {task.startTime}–{task.endTime} · {priorityLabel(task.priority)} ·{' '}
        {task.completed ? 'Completed' : 'Pending'}
      </AppText>
      {task.description ? <AppText tone="secondary">{task.description}</AppText> : null}
      {confirmingDelete ? <AppText tone="secondary">Delete “{task.title}”?</AppText> : null}
      <View style={styles.row}>
        {confirmingDelete ? (
          <>
            <Button label="Confirm delete" style={styles.flex} onPress={() => onDelete(task)} />
            <Button label="Keep task" variant="secondary" style={styles.flex} onPress={onCancelDelete} />
          </>
        ) : (
          <>
            <Button
              label={task.completed ? 'Reopen' : 'Complete'}
              variant="secondary"
              style={styles.flex}
              onPress={() => onToggle(task)}
            />
            <Button label="Edit" variant="secondary" style={styles.flex} onPress={() => onEdit(task)} />
            <Button label="Delete" variant="secondary" style={styles.flex} onPress={() => onDelete(task)} />
          </>
        )}
      </View>
    </Card>
  );
}

function PriorityChoice({
  priority,
  selected,
  onPress,
}: {
  priority: Priority;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${priorityLabel(priority)} priority`}
      onPress={onPress}
      style={[
        styles.priority,
        {
          borderColor: selected ? colors.primary : colors.border,
          backgroundColor: selected ? colors.primary : colors.surface,
        },
      ]}>
      <AppText variant="label" tone={selected ? 'inverse' : 'default'} style={selected ? undefined : { color: colors.text }}>
        {priorityLabel(priority)}
      </AppText>
    </Pressable>
  );
}

function startToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function toKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function weekLabel(date: Date) {
  const days = weekDates(date);
  return `${formatShortDay(days[0])} – ${formatShortDay(days[6])}`;
}

function tasksInRange(tasks: StudyTask[], date: Date) {
  const days = weekDates(date).map(toKey);
  return tasks.filter((task) => days.includes(task.date));
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  flex: {
    flexGrow: 1,
    flexBasis: 96,
  },
  section: {
    gap: spacing.sm,
  },
  completed: {
    opacity: 0.72,
  },
  priority: {
    minHeight: control.minHeight,
    flexGrow: 1,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
