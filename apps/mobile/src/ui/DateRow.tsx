import DateTimePicker from '@react-native-community/datetimepicker';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { inDays, isoDay } from '@/dates';
import { font, useTheme } from '@/theme';

/** A date the parent can change; the API then plans the unread chapters again. */
export function DateRow({ label, date, save }: { label: string; date: string; save: (date: string) => Promise<unknown> }) {
  const th = useTheme();
  const dark = useColorScheme() === 'dark';
  const queryClient = useQueryClient();
  const change = useMutation({
    mutationFn: save,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['children'] }),
        queryClient.invalidateQueries({ queryKey: ['enrollment'] }),
      ]),
  });
  return (
    <View style={{ gap: 4 }}>
      <View style={styles.row}>
        <Text style={[styles.label, { color: th.text }]}>{label}</Text>
        <DateTimePicker
          value={new Date(`${change.isPending ? change.variables : date}T00:00:00`)}
          mode="date"
          display="compact"
          minimumDate={inDays(1)}
          locale="hr-HR"
          accentColor={th.blue}
          themeVariant={dark ? 'dark' : 'light'}
          disabled={change.isPending}
          onValueChange={(_, picked) => isoDay(picked) !== date && change.mutate(isoDay(picked))}
        />
      </View>
      {change.isError && (
        <Text accessibilityLiveRegion="polite" style={[styles.error, { color: th.danger }]}>
          Datum nije spremljen. Pokušajte ponovno.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  label: { flex: 1, fontFamily: font.bold, fontSize: 17 },
  error: { fontFamily: font.bold, fontSize: 15 },
});
