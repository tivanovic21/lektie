import { useQueryClient } from '@tanstack/react-query';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Children } from '@/parent/Children';
import { logout, useSession } from '@/session';
import { font, useTheme } from '@/theme';
import { Button } from '@/ui/Button';

/** Home for a parent logged in on their own phone. */
export default function Parent() {
  const th = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  return (
    <ScrollView
      style={{ backgroundColor: th.background }}
      contentContainerStyle={[styles.content, { paddingTop: top + 16, paddingBottom: bottom + 24 }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: th.text }]}>
        Bok, {session?.user.displayName}!
      </Text>
      <Children />
      <Button tone="neutral" label="Odjava" onPress={() => logout(queryClient)} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, gap: 24 },
  title: { fontFamily: font.black, fontSize: 30 },
});
