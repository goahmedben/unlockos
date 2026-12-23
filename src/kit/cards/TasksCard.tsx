import { useState } from 'react';
import { Text } from 'react-native';
import { useTheme } from '../theme/tokens';
import { CardDone, CardShell, OnCardAction } from './CardShell';
import { CheckItem, Checklist } from './Checklist';

export type TasksData = CardDone & { title: string; items: CheckItem[] };

/** A to-do list made from the conversation. Ticks report onAction('toggle', { index, checked }); Save reports 'save' with the list. */
export function TasksCard({ data, onAction }: { data: TasksData; onAction?: OnCardAction }) {
  const { t } = useTheme();
  const [items, setItems] = useState(data.items);
  const left = items.filter((i) => !i.checked).length;
  return (
    <CardShell icon="list" eyebrow="TASKS" title={data.title} done={data.done}
      right={<Text style={t.small}>{left ? `${left} left` : 'All done'}</Text>}
      action={onAction ? { label: 'Save list', onPress: () => onAction('save', items) } : undefined}>
      <Checklist items={items} onToggle={(index, checked) => { setItems((l) => l.map((x, k) => (k === index ? { ...x, checked } : x))); onAction?.('toggle', { index, checked }); }} />
    </CardShell>
  );
}
