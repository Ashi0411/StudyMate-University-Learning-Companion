import { useState } from 'react';
import { Pressable, StyleSheet, View, type TextInputProps } from 'react-native';

import { AppText } from '@/components/AppText';
import { Input } from '@/components/Input';
import { spacing } from '@/constants/theme';
import { useAppTheme } from '@/hooks/useAppTheme';

type PasswordFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  autoComplete?: TextInputProps['autoComplete'];
};

export function PasswordField({ label, value, onChangeText, placeholder, autoComplete }: PasswordFieldProps) {
  const { colors } = useAppTheme();
  const [hidden, setHidden] = useState(true);

  return (
    <View style={styles.field}>
      <Input
        label={label}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={hidden}
        autoComplete={autoComplete}
        autoCapitalize="none"
        placeholder={placeholder}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={hidden ? `Show ${label}` : `Hide ${label}`}
        onPress={() => setHidden((current) => !current)}
        style={styles.toggle}>
        <AppText variant="caption" style={{ color: colors.primary }}>
          {hidden ? 'Show password' : 'Hide password'}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs,
  },
  toggle: {
    alignSelf: 'flex-end',
    minHeight: 32,
    justifyContent: 'center',
  },
});
