import { router } from 'expo-router';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { ScreenContainer } from '@/components/ScreenContainer';
import { AppText } from '@/components/AppText';

export function DashboardScreen() {
  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <Header title="Dashboard" subtitle="Your university work, in one place." />
      <Card>
        <AppText variant="heading">Today</AppText>
        <AppText tone="secondary">
          Classes, tasks, and study plans will appear here as you add them.
        </AppText>
      </Card>
      <Button label="Open planner" onPress={() => router.push('/planner')} />
    </ScreenContainer>
  );
}
