import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { font, radius, useTheme } from '@/theme';

/** One box per digit over the phone's own number pad. Submits by itself on the last digit. */
export function CodeInput({
  label,
  length,
  secret,
  disabled,
  onComplete,
}: {
  label: string;
  length: number;
  /** Show dots instead of digits (PIN). */
  secret?: boolean;
  disabled?: boolean;
  onComplete: (pin: string) => void;
}) {
  const th = useTheme();
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [pin, setPin] = useState('');
  return (
    <Pressable accessible={false} onPress={() => input.current?.focus()} style={styles.boxes}>
      {Array.from({ length }, (_, i) => (
        <View
          key={i}
          style={[
            styles.box,
            {
              backgroundColor: th.surface,
              borderColor: i === pin.length && !disabled ? th.blue : th.border,
            },
          ]}>
          {i < pin.length &&
            (secret ? (
              <View style={[styles.dot, { backgroundColor: th.text }]} />
            ) : (
              <Text style={[styles.digit, { color: th.text }]}>{pin[i]}</Text>
            ))}
        </View>
      ))}
      <TextInput
        ref={input}
        accessibilityLabel={label}
        value={pin}
        onChangeText={(text) => {
          const digits = text.replace(/\D/g, '').slice(0, length);
          if (disabled) return;
          if (digits.length < length) return setPin(digits);
          setPin('');
          onComplete(digits);
        }}
        autoFocus
        keyboardType="number-pad"
        // not a password field, so iOS never offers to save the PIN on the child's phone
        textContentType="oneTimeCode"
        autoComplete="off"
        caretHidden
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boxes: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  box: {
    flex: 1,
    maxWidth: 60,
    height: 68,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: radius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: { width: 16, height: 16, borderRadius: 8 },
  digit: { fontFamily: font.black, fontSize: 28 },
  hidden: { position: 'absolute', width: '100%', height: '100%', color: 'transparent', opacity: 0.02 },
});
