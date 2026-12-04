import { router } from 'expo-router';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Header } from '@/components/Header';
import { ScreenContainer } from '@/components/ScreenContainer';

const links = [
  { href: '/login', label: 'Login' },
  { href: '/register', label: 'Register' },
  { href: '/gpa', label: 'Academic Results' },
  { href: '/timetable', label: 'Timetable' },
  { href: '/english-planner', label: 'English Learning Planner' },
  { href: '/learning-planner', label: 'AI Learning Planner' },
  { href: '/notifications', label: 'Notifications' },
  { href: '/profile', label: 'Profile' },
] as const;

export default function MoreRoute() {
  return (
    <ScreenContainer edges={['top', 'left', 'right']}>
      <Header title="More" subtitle="The rest of your study tools." />
      {links.map((link) => (
        <Card key={link.href} onPress={() => router.push(link.href)}>
          <AppText variant="label">{link.label}</AppText>
        </Card>
      ))}
    </ScreenContainer>
  );
}
