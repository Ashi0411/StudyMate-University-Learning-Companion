import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import 'react-native-reanimated';

import { useAuthSession } from '@/features/auth/useAuthSession';
import { useAppTheme } from '@/hooks/useAppTheme';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  // On web the server treats fonts as ready, while the browser's first render does not.
  // Waiting here makes those two renders disagree. SpaceMono is not used by the UI.
  if (!loaded && Platform.OS !== 'web') {
    return null;
  }

  return <RootLayoutNav />;
}

function RootLayoutNav() {
  const { scheme: colorScheme, colors } = useAppTheme();
  const authStatus = useAuthSession();
  const signedIn = authStatus === 'authenticated';
  const baseTheme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.primary,
    },
  };

  if (authStatus === 'loading') {
    return (
      <ThemeProvider value={navigationTheme}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Protected guard={signedIn} redirectTo="/login">
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="gpa" options={{ title: 'Academic Results' }} />
          <Stack.Screen name="semester/[year]/[term]" options={{ title: 'Semester' }} />
          <Stack.Screen name="module/[id]" options={{ title: 'Module' }} />
          <Stack.Screen name="timetable" options={{ title: 'Timetable' }} />
          <Stack.Screen name="english-planner" options={{ title: 'English Learning Planner' }} />
          <Stack.Screen name="learning-planner" options={{ title: 'AI Learning Planner' }} />
          <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
          <Stack.Screen name="profile" options={{ title: 'Profile' }} />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn} redirectTo="/more">
          <Stack.Screen name="(auth)/login" options={{ title: 'Login', headerBackVisible: false }} />
          <Stack.Screen name="(auth)/register" options={{ title: 'Register', headerBackVisible: false }} />
          <Stack.Screen name="(auth)/forgot-password" options={{ title: 'Forgot password', headerBackVisible: false }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
