import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Text, View } from '@/components/Themed';

const links = [
  { href: '/login', label: 'Login' },
  { href: '/register', label: 'Register' },
  { href: '/gpa', label: 'GPA Calculator' },
  { href: '/timetable', label: 'Timetable' },
  { href: '/english-planner', label: 'English Learning Planner' },
  { href: '/learning-planner', label: 'AI Learning Planner' },
  { href: '/notifications', label: 'Notifications' },
  { href: '/profile', label: 'Profile' },
] as const;

export default function MoreRoute() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>More</Text>
      {links.map((link) => (
        <Link key={link.href} href={link.href} style={styles.link}>
          <Text style={styles.linkText}>{link.label}</Text>
        </Link>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  link: {
    marginTop: 15,
    paddingVertical: 8,
  },
  linkText: {
    fontSize: 16,
    color: '#2e78b7',
  },
});
