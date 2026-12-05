import { AppLogo } from '@/components/AppLogo';
import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { ScreenContainer } from '@/components/ScreenContainer';

export function AssistantScreen() {
  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <Header title="AI Learning Assistant" subtitle="Summaries, explanations, and practice questions." />
      <Card>
        <AppLogo size={72} />
        <AppText variant="heading">Not connected</AppText>
        <AppText tone="secondary">
          Summaries and questions will be available after an AI provider is connected.
        </AppText>
      </Card>
    </ScreenContainer>
  );
}
