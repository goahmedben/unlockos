import { CardDone, CardFacts, CardShell, OnCardAction } from './CardShell';

export type ReminderData = CardDone & {
  text: string;
  /** "Tomorrow, 9:00". */
  when: string;
  /** "Every weekday". */
  repeat?: string;
  /** "When I leave home". */
  trigger?: string;
};

/** A reminder to confirm before it's set. Actions: set, change. */
export function ReminderCard({ data, onAction }: { data: ReminderData; onAction?: OnCardAction }) {
  return (
    <CardShell icon="clock" glow="thinking" eyebrow="REMINDER" title={data.text} sub={data.when} done={data.done}
      action={onAction ? { label: 'Set reminder', onPress: () => onAction('set') } : undefined}
      secondary={onAction ? { label: 'Change', onPress: () => onAction('change') } : undefined}>
      {data.repeat || data.trigger ? <CardFacts items={[data.repeat, data.trigger]} /> : null}
    </CardShell>
  );
}
