import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { ScreenContainer } from '@/components/ScreenContainer';
import { AppText } from '@/components/AppText';

export function PlannerScreen() {
  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <Header title="University Planner" subtitle="Keep coursework and deadlines together." />
      <Card>
        <AppText variant="heading">Tasks</AppText>
        <AppText tone="secondary">Assignments you add will be listed here.</AppText>
      </Card>
    </ScreenContainer>
  );
}
