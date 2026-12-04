import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { ScreenContainer } from '@/components/ScreenContainer';

export function ModuleScreen({ title }: { title: string }) {
  return (
    <ScreenContainer edges={['left', 'right', 'bottom']}>
      <Card>
        <AppText variant="heading">{title}</AppText>
        <AppText tone="secondary">This section is ready for the next step.</AppText>
      </Card>
    </ScreenContainer>
  );
}
