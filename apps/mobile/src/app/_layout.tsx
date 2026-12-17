import {
  Nunito_600SemiBold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useSession } from '@/session';
import { useTheme } from '@/theme';

const queryClient = new QueryClient();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Nunito_600SemiBold, Nunito_800ExtraBold, Nunito_900Black });
  if (!fontsLoaded) return null;
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="auto" />
      <Screens />
    </QueryClientProvider>
  );
}

/** Logged out: login. Students: map, tabs and quizzes. Parents: their children's progress. */
function Screens() {
  const th = useTheme();
  const { data: session, isPending } = useSession();
  if (isPending) return null;
  const role = session?.user.role;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: th.background } }}>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="login" />
      </Stack.Protected>
      <Stack.Protected guard={role === 'STUDENT'}>
        <Stack.Screen name="(tabs)" />
        {/* a swipe back must not silently throw away a quiz */}
        <Stack.Screen
          name="quiz"
          options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
        />
      </Stack.Protected>
      <Stack.Protected guard={role === 'PARENT'}>
        <Stack.Screen name="parent" />
      </Stack.Protected>
    </Stack>
  );
}
