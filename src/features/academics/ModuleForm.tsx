import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { spacing } from '@/constants/theme';

import { ChoiceButton } from './parts';
import { formatGradePoint } from './records';
import { gradeScale, type GradeLetter, type ModuleDraft } from './types';

type ModuleFormProps = {
  draft: ModuleDraft;
  submitLabel: string;
  error: string | null;
  onChange: (draft: ModuleDraft) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  onGrade?: (grade: GradeLetter | null) => void;
};

export function ModuleForm({ draft, submitLabel, error, onChange, onSubmit, onCancel, onGrade }: ModuleFormProps) {
  function selectGrade(grade: GradeLetter | null) {
    if (onGrade) onGrade(grade);
    else onChange({ ...draft, grade });
  }

  return (
    <View style={styles.form}>
      <Input
        label="Module name"
        value={draft.name}
        onChangeText={(name) => onChange({ ...draft, name })}
        placeholder="Database Systems"
      />
      <Input
        label="Module code"
        value={draft.code}
        onChangeText={(code) => onChange({ ...draft, code })}
        placeholder="Optional"
        autoCapitalize="characters"
      />
      <Input
        label="Credits"
        value={draft.credits}
        onChangeText={(credits) => onChange({ ...draft, credits })}
        placeholder="3"
        keyboardType="decimal-pad"
      />
      <View style={styles.grades}>
        <AppText variant="label">Grade</AppText>
        <AppText tone="secondary">
          {draft.grade ? `Grade point ${formatGradePoint(draft.grade)}` : 'Leave unset until a result is recorded.'}
        </AppText>
        <View style={styles.row}>
          <ChoiceButton label="No grade" selected={draft.grade === null} onPress={() => selectGrade(null)} />
          {gradeScale.map((item) => (
            <ChoiceButton
              key={item.grade}
              label={`${item.grade} · ${item.point.toFixed(2)}`}
              selected={draft.grade === item.grade}
              onPress={() => selectGrade(item.grade)}
            />
          ))}
        </View>
      </View>
      {error ? <AppText tone="secondary">{error}</AppText> : null}
      <View style={styles.row}>
        <Button label={submitLabel} onPress={onSubmit} style={styles.grow} />
        {onCancel ? <Button label="Cancel" variant="secondary" onPress={onCancel} style={styles.grow} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  grades: {
    gap: spacing.sm,
  },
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
