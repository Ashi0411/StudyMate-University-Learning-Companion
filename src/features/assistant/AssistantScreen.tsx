import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Header } from '@/components/Header';
import { ScreenContainer } from '@/components/ScreenContainer';
import { radius, spacing } from '@/constants/theme';
import { StorageNotice } from '@/features/academics/parts';
import { useAcademicRecord } from '@/features/academics/store';
import { useAppTheme } from '@/hooks/useAppTheme';

import { useKeyboardInset } from '@/hooks/useKeyboardInset';

import { replyTo } from './answer';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
};

const suggestions = [
  'What is my CGPA?',
  'What do I need for a first class?',
  'Add lecture notes 1-10 to Programming Fundamentals',
];

const welcome: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'You have already come a long way. Ask about your CGPA, a module, or a first class. You can add lecture notes by name, or say: Add lecture notes 1-10 to Programming Fundamentals. I use your saved grades, and I will keep cheering you on. First class means CGPA 3.70 or above.',
};

export function AssistantScreen() {
  const { colors } = useAppTheme();
  const academic = useAcademicRecord();
  const scroller = useRef<ScrollViewInstance>(null);
  const nextId = useRef(0);
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([welcome]);
  const keyboardInset = useKeyboardInset();

  useEffect(() => {
    scroller.current?.scrollToEnd({ animated: true });
  }, [messages, keyboardInset]);

  function send(text?: string) {
    const question = (text ?? draft).trim();
    if (!question || !academic.ready) return;
    nextId.current += 1;
    const userId = `user-${nextId.current}`;
    nextId.current += 1;
    const answerId = `assistant-${nextId.current}`;
    setMessages((current) => [
      ...current,
      { id: userId, role: 'user', text: question },
      { id: answerId, role: 'assistant', text: replyTo(academic.record.modules, question) },
    ]);
    setDraft('');
  }

  return (
    <ScreenContainer scroll={false} edges={['top', 'left', 'right']}>
      <Header title="Assistant" subtitle="Honest answers, and encouragement." />
      <StorageNotice message={academic.error} />
      <View style={[styles.chat, { marginBottom: keyboardInset }]}>
      <ScrollView
        ref={scroller}
        style={styles.thread}
        contentContainerStyle={styles.threadContent}
        keyboardShouldPersistTaps="handled">
        {messages.map((message) => {
          const mine = message.role === 'user';
          return (
            <View
              key={message.id}
              style={[
                styles.bubble,
                mine ? styles.mine : styles.theirs,
                {
                  backgroundColor: mine ? colors.primary : colors.surface,
                  borderColor: mine ? colors.primary : colors.border,
                },
              ]}>
              <AppText tone={mine ? 'inverse' : 'default'}>{message.text}</AppText>
            </View>
          );
        })}
      </ScrollView>
      {keyboardInset === 0 ? (
      <View style={styles.suggestions}>
        {suggestions.map((suggestion) => (
          <Pressable
            key={suggestion}
            accessibilityRole="button"
            accessibilityLabel={suggestion}
            disabled={!academic.ready}
            onPress={() => send(suggestion)}
            style={({ pressed }) => [
              styles.suggestion,
              { backgroundColor: colors.lilac, opacity: pressed ? 0.72 : 1 },
            ]}>
            <AppText variant="caption" style={{ color: colors.lilacInk }}>
              {suggestion}
            </AppText>
          </Pressable>
        ))}
      </View>
      ) : null}
      <View style={styles.composer}>
        <TextInput
          accessibilityLabel="Message"
          placeholder="Ask, or add lecture notes to a module"
          placeholderTextColor={colors.textSecondary}
          value={draft}
          onChangeText={setDraft}
          cursorColor={colors.text}
          selectionColor={colors.primary}
          onSubmitEditing={() => send()}
          returnKeyType="send"
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        />
        <Button
          label="Send"
          accessibilityLabel="Send message"
          size="compact"
          disabled={!draft.trim() || !academic.ready}
          onPress={() => send()}
        />
      </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  chat: {
    flex: 1,
    gap: spacing.lg,
  },
  thread: {
    flex: 1,
  },
  threadContent: {
    gap: spacing.sm,
    paddingBottom: spacing.sm,
  },
  bubble: {
    maxWidth: '88%',
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  mine: {
    alignSelf: 'flex-end',
  },
  theirs: {
    alignSelf: 'flex-start',
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  suggestion: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    fontSize: 16,
  },
});
