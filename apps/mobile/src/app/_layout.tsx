import {
  Nunito_600SemiBold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import * as api from '@/api';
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

/** Logged out: login. Students: pick a book, then map, tabs and quizzes. Parents: their children's progress. */
function Screens() {
  const th = useTheme();
  const { data: session, isPending } = useSession();
  const role = session?.user.role;
  const { data: enrollment } = useQuery({
    queryKey: ['enrollment'],
    queryFn: api.getEnrollment,
    enabled: role === 'STUDENT',
  });
  if (isPending) return null;
  const needsBook = enrollment === null; // undefined = still loading, the tabs show that
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: th.background } }}>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="login" />
      </Stack.Protected>
      <Stack.Protected guard={role === 'STUDENT' && needsBook}>
        <Stack.Screen name="start" />
      </Stack.Protected>
      <Stack.Protected guard={role === 'STUDENT' && !needsBook}>
        <Stack.Screen name="(tabs)" />
        {/* a swipe back must not silently throw away a quiz */}
        <Stack.Screen
          name="quiz"
          options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
        />
        <Stack.Screen name="parent-lock" />
      </Stack.Protected>
      <Stack.Protected guard={role === 'PARENT'}>
        <Stack.Screen name="parent" />
      </Stack.Protected>
    </Stack>
  );
}
