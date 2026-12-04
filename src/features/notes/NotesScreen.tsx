import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { ScreenContainer } from '@/components/ScreenContainer';
import { AppText } from '@/components/AppText';

export function NotesScreen() {
  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <Header title="Lecture Notes" subtitle="Organize materials by course." />
      <Card>
        <AppText variant="heading">Materials</AppText>
        <AppText tone="secondary">Notes you save will be grouped here.</AppText>
      </Card>
    </ScreenContainer>
  );
}
