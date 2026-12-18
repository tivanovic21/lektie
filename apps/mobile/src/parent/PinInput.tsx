import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { radius, useTheme } from '@/theme';

const LENGTH = 4;

/** Four boxes over the phone's own number pad. Submits by itself on the last digit. */
export function PinInput({
  label,
  disabled,
  onComplete,
}: {
  label: string;
  disabled?: boolean;
  onComplete: (pin: string) => void;
}) {
  const th = useTheme();
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [pin, setPin] = useState('');
  return (
    <Pressable accessible={false} onPress={() => input.current?.focus()} style={styles.boxes}>
      {Array.from({ length: LENGTH }, (_, i) => (
        <View
          key={i}
          style={[
            styles.box,
            {
              backgroundColor: th.surface,
              borderColor: i === pin.length && !disabled ? th.blue : th.border,
            },
          ]}>
          {i < pin.length && <View style={[styles.digit, { backgroundColor: th.text }]} />}
        </View>
      ))}
      <TextInput
        ref={input}
        accessibilityLabel={label}
        value={pin}
        onChangeText={(text) => {
          const digits = text.replace(/\D/g, '').slice(0, LENGTH);
          if (disabled) return;
          if (digits.length < LENGTH) return setPin(digits);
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
  boxes: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  box: {
    width: 60,
    height: 68,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderRadius: radius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digit: { width: 16, height: 16, borderRadius: 8 },
  hidden: { position: 'absolute', width: '100%', height: '100%', color: 'transparent', opacity: 0.02 },
});
