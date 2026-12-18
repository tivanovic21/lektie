import {
  Nunito_600SemiBold,
  Nunito_800ExtraBold,
  Nunito_900Black,
  useFonts,
} from '@expo-google-fonts/nunito';
import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AppState } from 'react-native';

import { useSession } from '@/session';
import { useTheme } from '@/theme';

const queryClient = new QueryClient();

// Back in the app: load fresh data, so a change on the parent's phone shows on the child's and vice versa.
focusManager.setEventListener((setFocused) => {
  const sub = AppState.addEventListener('change', (state) => setFocused(state === 'active'));
  return () => sub.remove();
});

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

/** Logged out: login. Students and parents both get the tabs; each also has their own side of connecting. */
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
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="look" />
        <Stack.Screen name="outfit" />
        {/* a swipe back must not silently throw away a quiz */}
        <Stack.Screen
          name="quiz"
          options={{ presentation: 'fullScreenModal', gestureEnabled: false }}
        />
      </Stack.Protected>
      <Stack.Protected guard={role === 'STUDENT'}>
        <Stack.Screen name="parents" />
        <Stack.Screen name="parent-lock" />
      </Stack.Protected>
      <Stack.Protected guard={role === 'PARENT'}>
        <Stack.Screen name="add-child" />
      </Stack.Protected>
    </Stack>
  );
}
