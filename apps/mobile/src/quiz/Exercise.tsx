import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Answer, AnswerResult, Choice, ItemResult, QuizQuestion } from '@/types/lektie';
import { font, radius, useTheme } from '@/theme';
import { Tile, type TileState } from '@/ui/Tile';

/**
 * One question. Reports a complete answer (or undefined while it is incomplete) through
 * `onAnswer`. Once `result` is set it is read-only and shows every item's explanation.
 * Remount it per question (key = question id): partial answers live in local state.
 */
export function Exercise({
  question: q,
  onAnswer,
  result,
}: {
  question: QuizQuestion;
  onAnswer: (answer: Answer | undefined) => void;
  result?: AnswerResult;
}) {
  const props = { onAnswer, result };
  switch (q.type) {
    case 'choice':
      return <Pick options={q.options} multiple={q.multiple} {...props} />;
    case 'who_said':
      return (
        <View style={{ gap: 16 }}>
          <Quote text={q.quote} />
          <Pick options={q.options} multiple={false} {...props} />
        </View>
      );
    case 'true_false':
      return <TrueFalse statements={q.statements} {...props} />;
    case 'order':
      return <Order events={q.events} {...props} />;
    case 'match_pairs':
      return <Match left={q.left} right={q.right} {...props} />;
    case 'fill_blank':
      return <FillBlank text={q.text} blanks={q.blanks} {...props} />;
  }
}

type Props = { onAnswer: (a: Answer | undefined) => void; result?: AnswerResult };

const itemOf = (result: AnswerResult | undefined, id: string) =>
  result?.items.find((i) => i.id === id);

const LOOK: Record<ItemResult['result'], TileState> = {
  right: 'right',
  wrong: 'wrong',
  missed: 'missed',
  neutral: 'muted',
};

/** The explanation under an item after checking (rule 1: every answer explains itself). */
function Note({ item }: { item?: ItemResult }) {
  const th = useTheme();
  if (!item) return null;
  const good = item.result === 'right' || item.result === 'neutral';
  const label = { right: '', wrong: '', missed: 'Trebalo je odabrati. ', neutral: '' }[item.result];
  return (
    <View style={styles.note}>
      <MaterialCommunityIcons
        name={good ? 'check-circle' : item.result === 'missed' ? 'alert-circle' : 'close-circle'}
        size={20}
        color={good || item.result === 'missed' ? th.primary : th.danger}
      />
      <Text style={[styles.noteText, { color: th.text }]}>
        {label}
        {item.explanation}
      </Text>
    </View>
  );
}

function Label({ children }: { children: string }) {
  const th = useTheme();
  return <Text style={[styles.text, { color: th.text }]}>{children}</Text>;
}

function Pick({ options, multiple, onAnswer, result }: Props & { options: Choice[]; multiple: boolean }) {
  const th = useTheme();
  const [picked, setPicked] = useState<string[]>([]);
  const tap = (id: string) => {
    const next = multiple
      ? picked.includes(id)
        ? picked.filter((x) => x !== id)
        : [...picked, id]
      : [id];
    setPicked(next);
    onAnswer(next.length ? { selected: next } : undefined);
  };
  return (
    <View style={styles.list}>
      {multiple && !result && (
        <Text style={[styles.hint, { color: th.textMuted }]}>Odaberi sve točne odgovore.</Text>
      )}
      {options.map((o) => {
        const item = itemOf(result, o.id);
        return (
          <View key={o.id} style={styles.item}>
            <Tile
              label={o.text}
              state={item ? LOOK[item.result] : picked.includes(o.id) ? 'selected' : 'idle'}
              onPress={result ? undefined : () => tap(o.id)}>
              <Label>{o.text}</Label>
            </Tile>
            <Note item={item} />
          </View>
        );
      })}
    </View>
  );
}

function Quote({ text }: { text: string }) {
  const th = useTheme();
  return (
    <View style={[styles.quote, { backgroundColor: th.blueTint, borderColor: th.blue }]}>
      <MaterialCommunityIcons name="format-quote-open" size={28} color={th.blue} />
      <Text style={[styles.quoteText, { color: th.text }]}>{text}</Text>
    </View>
  );
}

function TrueFalse({ statements, onAnswer, result }: Props & { statements: Choice[] }) {
  const th = useTheme();
  const [values, setValues] = useState<Record<string, boolean>>({});
  const set = (id: string, value: boolean) => {
    const next = { ...values, [id]: value };
    setValues(next);
    onAnswer(statements.every((s) => s.id in next) ? { values: next } : undefined);
  };
  return (
    <View style={styles.list}>
      {statements.map((s) => {
        const item = itemOf(result, s.id);
        const pick = (value: boolean, text: string) => (
          <Tile
            label={`${s.text}: ${text}`}
            style={styles.tf}
            state={
              values[s.id] !== value
                ? 'idle'
                : item
                  ? LOOK[item.result]
                  : 'selected'
            }
            onPress={result ? undefined : () => set(s.id, value)}>
            <Text style={[styles.tfText, { color: th.text }]}>{text}</Text>
          </Tile>
        );
        return (
          <View key={s.id} style={[styles.card, { borderColor: th.border }]}>
            <Label>{s.text}</Label>
            <View style={styles.row}>
              <View style={{ flex: 1 }}>{pick(true, 'Točno')}</View>
              <View style={{ flex: 1 }}>{pick(false, 'Netočno')}</View>
            </View>
            <Note item={item} />
          </View>
        );
      })}
    </View>
  );
}

/** Tap the events in the order they happened; tap a placed one to take it back. */
function Order({ events, onAnswer, result }: Props & { events: Choice[] }) {
  const th = useTheme();
  const [placed, setPlaced] = useState<string[]>([]);
  const update = (next: string[]) => {
    setPlaced(next);
    onAnswer(next.length === events.length ? { order: next } : undefined);
  };
  const text = (id: string) => events.find((e) => e.id === id)!.text;
  const solution = result && 'order' in result.solution ? result.solution.order : [];
  return (
    <View style={styles.list}>
      {!result && (
        <Text style={[styles.hint, { color: th.textMuted }]}>
          Dodiruj događaje redom kojim su se dogodili.
        </Text>
      )}
      {placed.map((id, i) => {
        const item = itemOf(result, id);
        return (
          <View key={id} style={styles.item}>
            <Tile
              label={`${i + 1}. ${text(id)}`}
              state={item ? LOOK[item.result] : 'selected'}
              onPress={result ? undefined : () => update(placed.filter((x) => x !== id))}>
              <View style={styles.row}>
                <Text style={[styles.num, { color: th.blue }]}>{i + 1}</Text>
                <View style={{ flex: 1 }}>
                  <Label>{text(id)}</Label>
                </View>
              </View>
            </Tile>
            {result?.correct && <Note item={item} />}
          </View>
        );
      })}
      {events
        .filter((e) => !placed.includes(e.id))
        .map((e) => (
          <Tile key={e.id} label={e.text} onPress={() => update([...placed, e.id])}>
            <Label>{e.text}</Label>
          </Tile>
        ))}
      {result && !result.correct && (
        <View style={[styles.card, { borderColor: th.primary }]}>
          <Text style={[styles.hint, { color: th.primary }]}>Točan redoslijed</Text>
          {solution.map((id, i) => (
            <View key={id} style={{ gap: 2 }}>
              <Label>{`${i + 1}. ${text(id)}`}</Label>
              <Text style={[styles.noteText, { color: th.textMuted }]}>
                {itemOf(result, id)?.explanation}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const PAIR_COLORS = ['#1888D8', '#E0A100', '#A970FF', '#FF9F1A', '#38A81A', '#E5484D'];

/** Tap a left item, then its partner on the right. Tap a matched item to undo. */
function Match({ left, right, onAnswer, result }: Props & { left: Choice[]; right: Choice[] }) {
  const th = useTheme();
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<string | null>(null);
  const commit = (next: Record<string, string>) => {
    setPairs(next);
    onAnswer(left.every((l) => l.id in next) ? { pairs: next } : undefined);
  };
  const unpair = (leftId: string) => {
    const next = { ...pairs };
    delete next[leftId];
    commit(next);
  };
  const tapLeft = (id: string) => (id in pairs ? unpair(id) : setPending(pending === id ? null : id));
  const tapRight = (id: string) => {
    const owner = Object.keys(pairs).find((l) => pairs[l] === id);
    if (owner) return unpair(owner);
    if (pending) {
      commit({ ...pairs, [pending]: id });
      setPending(null);
    }
  };
  const color = (leftId: string) => PAIR_COLORS[left.findIndex((l) => l.id === leftId) % PAIR_COLORS.length];
  const solution = result && 'pairs' in result.solution ? result.solution.pairs : {};

  return (
    <View style={styles.list}>
      {!result && (
        <Text style={[styles.hint, { color: th.textMuted }]}>Dodirni lijevo, pa desno što ide uz to.</Text>
      )}
      <View style={[styles.row, { alignItems: 'flex-start' }]}>
        <View style={styles.side}>
          {left.map((l) => {
            const item = itemOf(result, l.id);
            return (
              <Tile
                key={l.id}
                label={l.text}
                accent={color(l.id)}
                state={item ? LOOK[item.result] : l.id in pairs || pending === l.id ? 'selected' : 'idle'}
                onPress={result ? undefined : () => tapLeft(l.id)}>
                <Label>{l.text}</Label>
              </Tile>
            );
          })}
        </View>
        <View style={styles.side}>
          {right.map((r) => {
            const owner = Object.keys(pairs).find((l) => pairs[l] === r.id);
            const item = owner ? itemOf(result, owner) : undefined;
            return (
              <Tile
                key={r.id}
                label={r.text}
                accent={owner ? color(owner) : undefined}
                state={item ? LOOK[item.result] : owner ? 'selected' : 'idle'}
                onPress={result ? undefined : () => tapRight(r.id)}>
                <Label>{r.text}</Label>
              </Tile>
            );
          })}
        </View>
      </View>
      {result &&
        left.map((l) => (
          <View key={l.id} style={{ gap: 2 }}>
            <Text style={[styles.text, { color: th.text }]}>
              <Text style={{ fontFamily: font.black }}>{l.text}</Text> →{' '}
              {right.find((r) => r.id === solution[l.id])?.text}
            </Text>
            <Note item={itemOf(result, l.id)} />
          </View>
        ))}
    </View>
  );
}

/** Text with {{blank}} slots; tap a slot, then one of its options. */
function FillBlank({
  text,
  blanks,
  onAnswer,
  result,
}: Props & { text: string; blanks: { id: string; options: Choice[] }[] }) {
  const th = useTheme();
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [active, setActive] = useState(blanks[0]?.id);
  const choose = (blankId: string, optionId: string) => {
    const next = { ...chosen, [blankId]: optionId };
    setChosen(next);
    setActive(blanks.find((b) => !(b.id in next))?.id ?? blankId);
    onAnswer(blanks.every((b) => b.id in next) ? { blanks: next } : undefined);
  };
  const optionText = (blankId: string, optionId?: string) =>
    blanks.find((b) => b.id === blankId)?.options.find((o) => o.id === optionId)?.text;
  const solution = result && 'blanks' in result.solution ? result.solution.blanks : {};
  const parts = text.split(/\{\{(\w+)\}\}/); // odd indexes are blank ids
  const current = blanks.find((b) => b.id === active);

  return (
    <View style={styles.list}>
      <Text style={[styles.sentence, { color: th.text }]}>
        {parts.map((part, i) => {
          if (i % 2 === 0) return part;
          const item = itemOf(result, part);
          const value = optionText(part, chosen[part]);
          const [fg, bg] = item
            ? item.result === 'right'
              ? [th.primaryEdge, th.primaryTint]
              : [th.dangerEdge, th.dangerTint]
            : part === active
              ? [th.blue, th.blueTint]
              : [th.text, th.surface];
          return (
            <Text
              key={i}
              accessibilityRole="button"
              accessibilityLabel={value ? `Praznina: ${value}` : 'Prazno mjesto'}
              onPress={result ? undefined : () => setActive(part)}
              style={[styles.slot, { color: fg, backgroundColor: bg }]}>
              {`\u00A0${value ?? '_____'}\u00A0`}
            </Text>
          );
        })}
      </Text>
      {!result && current && (
        <View style={styles.chips}>
          {current.options.map((o) => (
            <Tile
              key={o.id}
              label={o.text}
              state={chosen[current.id] === o.id ? 'selected' : 'idle'}
              onPress={() => choose(current.id, o.id)}>
              <Label>{o.text}</Label>
            </Tile>
          ))}
        </View>
      )}
      {result &&
        blanks.map((b) => (
          <View key={b.id} style={{ gap: 2 }}>
            {itemOf(result, b.id)?.result === 'wrong' && (
              <Text style={[styles.text, { color: th.text }]}>
                Točno je: <Text style={{ fontFamily: font.black }}>{optionText(b.id, solution[b.id])}</Text>
              </Text>
            )}
            <Note item={itemOf(result, b.id)} />
          </View>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  item: { gap: 6 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  side: { flex: 1, gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  text: { fontFamily: font.regular, fontSize: 17, lineHeight: 23 },
  hint: { fontFamily: font.bold, fontSize: 15 },
  num: { fontFamily: font.black, fontSize: 18, width: 20 },
  note: { flexDirection: 'row', gap: 6, paddingHorizontal: 4 },
  noteText: { flex: 1, fontFamily: font.regular, fontSize: 15, lineHeight: 21 },
  card: { borderWidth: 2, borderRadius: radius, padding: 14, gap: 10 },
  tf: { minHeight: 48, alignItems: 'center', paddingVertical: 6 },
  tfText: { fontFamily: font.bold, fontSize: 16 },
  quote: { flexDirection: 'row', gap: 8, borderWidth: 2, borderRadius: radius, padding: 16 },
  quoteText: { flex: 1, fontFamily: font.bold, fontSize: 19, lineHeight: 26 },
  sentence: { fontFamily: font.regular, fontSize: 19, lineHeight: 34 },
  slot: { fontFamily: font.black },
});
